// 약속(고정 일정)과 시간표 배치. 날짜는 현지 YYYY-MM-DD, 시각은 자정부터 분.
import { addDays, dayKey, randomId } from './tasks.js';

/**
 * @typedef {Object} Appointment
 * @property {string} id
 * @property {string} title
 * @property {string} date    첫 날짜
 * @property {number} at      시작(분)
 * @property {number} len     길이(분)
 * @property {''|'daily'|'weekly'} repeat
 * @property {number} travel  앞에 붙는 이동 시간(분)
 * @property {boolean} [deleted]
 * @property {string} updatedAt
 */

const weekday = key => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };

/** 이 약속이 그날 있는지 (반복 포함) */
export function occurs(a, date) {
  return date === a.date || (date > a.date &&
    (a.repeat === 'daily' || (a.repeat === 'weekly' && weekday(date) === weekday(a.date))));
}

/** 그날 시간표에 놓일 약속과 이동 블록. 자정 넘는 이동 시간은 전날 끝에 붙인다. */
export function calendarBlocks(appointments, date) {
  const blocks = [];
  for (const a of appointments) {
    if (a.deleted) continue;
    if (occurs(a, date)) {
      blocks.push({ key: a.id, title: a.title, at: a.at, len: a.len, fixed: true, source: a });
      const len = Math.min(a.at, a.travel);
      if (len) blocks.push({ key: a.id + ':travel', title: '이동 · ' + a.title, at: a.at - len, len, fixed: true, buffer: true, source: a });
    }
    if (a.travel > a.at && occurs(a, addDays(date, 1))) {
      const len = a.travel - a.at;
      blocks.push({ key: a.id + ':travel-prev', title: '이동 · ' + a.title, at: 1440 - len, len, fixed: true, buffer: true, source: a });
    }
  }
  return blocks;
}

/** 그날 시간순 항목: 약속·이동 + (그날 고른) 작업 시간 */
export function scheduledItems(appointments, tasks, date) {
  const items = calendarBlocks(appointments, date);
  for (const t of tasks) {
    if (!t.deleted && t.at != null && t.len != null && t.todayDate === date)
      items.push({ key: t.id, title: t.title, at: t.at, len: t.len, done: t.done, task: t });
  }
  return items.sort((a, b) => a.at - b.at || Number(!!b.buffer) - Number(!!a.buffer));
}

/** 겹치는 블록을 나란히 놓는다: lane(열 번호), lanes(그 묶음의 열 수), span(차지하는 열 수) */
export function layoutEvents(items) {
  const out = [];
  let cluster = [], ends = [];
  const place = () => {
    for (const [e, lane] of cluster) {
      let span = 1;
      while (lane + span < ends.length && !cluster.some(([o, col]) => col === lane + span && o.at < e.at + e.len && e.at < o.at + o.len)) span++;
      out.push({ ...e, lane, lanes: ends.length, span });
    }
    cluster = []; ends = [];
  };
  for (const e of [...items].sort((a, b) => a.at - b.at)) {
    if (ends.length && Math.max(...ends) <= e.at) place();
    let lane = ends.findIndex(end => end <= e.at);
    if (lane < 0) lane = ends.length;
    ends[lane] = e.at + e.len;
    cluster.push([e, lane]);
  }
  place();
  return out;
}

/** [at, at+len)과 겹치는 첫 항목 (ignoreKey는 제외) */
export const findClash = (items, at, len, ignoreKey) =>
  items.find(i => i.key !== ignoreKey && i.at < at + len && at < i.at + i.len) ?? null;

/** 화면 위치를 15분 단위로 */
export const snap15 = minute => Math.max(0, Math.min(1440, Math.round(minute / 15) * 15));
/** 두 점으로 만든 범위 [시작, 길이], 최소 15분 */
export function rangeBetween(a, b) {
  const start = Math.min(a, b, 1425);
  return [start, Math.max(15, Math.max(a, b) - start)];
}

export const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const rangeText = i => clock(i.at) + '–' + clock(i.at + i.len);
export const repeatText = r => (r === 'daily' ? '매일' : r === 'weekly' ? '매주' : '');

/** 월요일 시작 주의 첫 날 */
export const weekStart = key => addDays(key, -((weekday(key) + 6) % 7));
export const weekDays = key => Array.from({ length: 7 }, (_, i) => addDays(weekStart(key), i));

/** 달력 칸(월요일 시작). 다음 달로만 넘어가는 마지막 주는 뺀다. */
export function monthGrid(key) {
  const first = key.slice(0, 7) + '-01', month = first.slice(0, 7), start = weekStart(first), cells = [];
  for (let i = 0; i < 42; i++) {
    const date = addDays(start, i), inMonth = date.startsWith(month);
    if (i % 7 === 0 && date > first && !inMonth) break;
    cells.push({ date, inMonth });
  }
  return cells;
}
export function addMonths(key, n) {
  const [y, m] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1 + n, 1));
}
/** 그날 마감인 미완료 할 일 */
export const dueOn = (tasks, date) => tasks.filter(t => !t.deleted && !t.done && t.kind !== '메모' && t.due === date);

export function newAppointment(f, now = new Date()) {
  return {
    id: f.id ?? randomId(), title: f.title.trim(), date: f.date, at: f.at, len: f.len,
    repeat: f.repeat ?? '', travel: f.travel ?? 0, updatedAt: now.toISOString(),
  };
}
