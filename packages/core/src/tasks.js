// Skedula의 할 일 규칙. 화면·저장소와 상관없이 같은 결과를 내도록 순수 함수로 둔다.
// 모든 함수는 기준 시각 now(Date)를 받아서, 테스트에서 시간을 고정할 수 있다.

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {'할 일'|'버킷리스트'|'메모'} kind  메모는 메모함에 담아 둔 생각
 * @property {number} level        중요도 1–10, 새 할 일은 5
 * @property {string|null} due     마감일 YYYY-MM-DD
 * @property {string|null} dueTime 마감 시각 HH:MM
 * @property {string|null} todayDate 오늘로 고른 날 YYYY-MM-DD (그날만 '오늘로 고른 일')
 * @property {number|null} at      작업 시작(자정부터 분), todayDate 날에만 쓴다
 * @property {number|null} len     작업 길이(분)
 * @property {boolean} done
 * @property {string} updatedAt   ISO 시각
 */

export const DEFAULT_LEVEL = 5;
export const AUTO_LEVEL = 8; // 마감이 없어도 '챙길 일'로 보여줄 최소 중요도

const pad = n => String(n).padStart(2, '0');
/** 현지 날짜 YYYY-MM-DD */
export function dayKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export function addDays(key, days) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}
function localDate(key, time) {
  const [y, m, d] = key.split('-').map(Number);
  const [hh, mm] = (time || '23:59').split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm, time ? 0 : 59, time ? 0 : 999);
}

export function daysLeft(t, now) {
  if (!t.due) return Infinity;
  const [y, m, d] = t.due.split('-').map(Number);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((new Date(y, m - 1, d) - start) / 86400000);
}
export function hoursLeft(t, now) {
  if (!t.due) return Infinity;
  return (localDate(t.due, t.dueTime) - now) / 3600000;
}
export const isOverdue = (t, now) => !t.done && !!t.due && hoursLeft(t, now) < 0;
export const isPickedToday = (t, now) => t.todayDate === dayKey(now);

export function dueText(t, now) {
  const d = daysLeft(t, now);
  if (!Number.isFinite(d)) return '마감 없음';
  const rel = d < 0 ? `${-d}일 지남`
    : d === 0 ? (isOverdue(t, now) ? '마감 지남' : '오늘 마감')
    : d === 1 ? '내일 마감' : `D−${d}`;
  return rel + (t.dueTime ? ' ' + t.dueTime : '');
}

/** 카드 색 강도 0–1: 중요도와 남은 시간 */
export function heat(t, now) {
  if (t.done) return 0;
  const priority = (t.level - 1) / 9;
  const proximity = 2 ** (-Math.max(0, hoursLeft(t, now)) / 24);
  return 0.3 * priority + proximity * (0.55 + 0.15 * priority);
}

const band = (t, now) => { const d = daysLeft(t, now); return d <= 0 ? 0 : d <= 3 ? 1 : 2; };
/** 완료는 뒤로, 마감 임박 → 중요도 → 남은 날 순 */
export const compareTasks = now => (a, b) =>
  Number(a.done) - Number(b.done) || band(a, now) - band(b, now) ||
  b.level - a.level || daysLeft(a, now) - daysLeft(b, now) || 0;

/** '챙길 일'로 자동 표시하는 이유, 아니면 '' */
export function autoReason(t, now) {
  if (t.done || isPickedToday(t, now) || t.kind !== '할 일') return '';
  if (isOverdue(t, now)) return '마감 지남';
  if (t.due && daysLeft(t, now) === 0) return `오늘 ${t.dueTime ? t.dueTime + ' ' : ''}마감`;
  if (!t.due && t.level >= AUTO_LEVEL) return '마감 없음 · 중요';
  return '';
}

/** 오늘 화면 목록: 고른 일과 챙길 일(auto가 꺼지면 비움) */
export function todayLists(tasks, now, auto = true) {
  const cmp = compareTasks(now);
  const picked = tasks.filter(t => isPickedToday(t, now)).sort(cmp);
  const suggested = auto ? tasks.filter(t => autoReason(t, now)).sort(cmp) : [];
  return { picked, suggested };
}

/** 앱을 열 때 삭제나 기한 연장을 물어볼 일 */
export const overdueTasks = (tasks, now) => tasks.filter(t => t.kind !== '메모' && isOverdue(t, now));

/** 기한 연장: 새 마감이 지금보다 뒤여야 한다. 맞지 않으면 null */
export function extendDue(t, newDue, now) {
  const next = { ...t, due: newDue };
  return newDue && !isOverdue(next, now) ? next : null;
}

export function newTask(fields, now = new Date()) {
  return {
    id: fields.id ?? randomId(), title: fields.title.trim(), kind: fields.kind ?? '할 일',
    level: fields.level ?? DEFAULT_LEVEL, due: fields.due || null, dueTime: fields.dueTime || null,
    todayDate: fields.todayDate ?? null, at: fields.at ?? null, len: fields.len ?? null,
    done: false, updatedAt: now.toISOString(),
  };
}
export function randomId() {
  return globalThis.crypto?.randomUUID?.() ??
    'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
}

/** 두 목록을 id로 합친다. 같은 id면 updatedAt이 늦은 쪽을 남긴다. */
export function mergeTasks(a, b) {
  const byId = new Map(a.map(t => [t.id, t]));
  for (const t of b) {
    const old = byId.get(t.id);
    if (!old || t.updatedAt > old.updatedAt) byId.set(t.id, t);
  }
  return [...byId.values()];
}
