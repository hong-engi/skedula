// 12시간 시계로 시작·종료 시각을 고르는 계산. 시각은 자정부터 분(0–1440).

/** 시계판 중심 기준 (x, y)를 눈금 번호로. unit 0=시(12칸), 1=분(60칸). 중심 가까이면 null */
export function tickAt(x, y, unit) {
  if (Math.hypot(x, y) < 10) return null;
  const count = unit ? 60 : 12;
  return (Math.round(Math.atan2(x, -y) * count / (2 * Math.PI)) + count) % count;
}

/** values[endpoint]의 시(0–23) 또는 분(0–59)을 n으로 바꾼 새 [시작, 종료]. 종료 0시는 24:00으로 본다. */
export function applyClock(values, endpoint, unit, n) {
  const next = [...values], old = next[endpoint];
  if (unit) next[endpoint] = old === 1440 ? (n === 0 ? 1440 : n) : Math.floor(old / 60) * 60 + n;
  else {
    next[endpoint] = n * 60 + (old % 60);
    if (endpoint && next[endpoint] === 0) next[endpoint] = 1440;
  }
  return next;
}

/** 시계판을 돌릴 때 새 시(0–23). 첫 눈금은 지금 오전/오후 안에서, 이후로는 한 바퀴를 넘으면 오전↔오후가 바뀐다. */
export function dragHour(hour, lastTick, tick) {
  if (lastTick == null) return (hour >= 12 ? 12 : 0) + tick;
  const delta = ((tick - lastTick + 18) % 12) - 6;
  return (hour + delta + 24) % 24;
}

export const isPm = minute => minute % 1440 >= 720;
