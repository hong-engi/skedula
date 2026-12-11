import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarBlocks, scheduledItems, layoutEvents, findClash, monthGrid, weekDays, newAppointment, newTask, rangeBetween } from '../src/index.js';

const appt = f => newAppointment({ title: '약속', date: '2026-12-11', at: 900, len: 30, ...f });

test('반복 약속은 매일·같은 요일에 보이고 시작일 전에는 없다', () => {
  const daily = appt({ repeat: 'daily' }), weekly = appt({ repeat: 'weekly' });
  assert.equal(calendarBlocks([daily], '2026-12-12').length, 1);
  assert.equal(calendarBlocks([daily], '2026-12-10').length, 0);
  assert.equal(calendarBlocks([weekly], '2026-12-18').length, 1);
  assert.equal(calendarBlocks([weekly], '2026-12-17').length, 0);
});

test('1월 1일 00:10 약속의 30분 이동은 전날 23:40–24:00과 당일 00:00–00:10으로 나뉜다', () => {
  const a = appt({ title: '새해', date: '2027-01-01', at: 10, travel: 30 });
  assert.deepEqual(calendarBlocks([a], '2026-12-31').map(b => [b.title, b.at, b.len]), [['이동 · 새해', 1420, 20]]);
  assert.deepEqual(calendarBlocks([a], '2027-01-01').map(b => [b.title, b.at, b.len]), [['새해', 10, 30], ['이동 · 새해', 0, 10]]);
});

test('그날 항목은 약속과 그날 고른 작업을 시간순으로 합치고 겹침을 찾는다', () => {
  const work = newTask({ id: 'w', title: '문서', todayDate: '2026-12-11', at: 600, len: 60 });
  const other = newTask({ id: 'o', title: '어제 작업', todayDate: '2026-12-10', at: 600, len: 60 });
  const items = scheduledItems([appt({ title: '치과' })], [work, other], '2026-12-11');
  assert.deepEqual(items.map(i => i.title), ['문서', '치과']);
  assert.equal(findClash(items, 630, 30, 'none').title, '문서');
  assert.equal(findClash(items, 630, 30, 'w'), null);
});

test('겹치는 블록은 나란히, 따로 있는 블록은 한 열로 놓인다', () => {
  const placed = layoutEvents([{ key: 'a', at: 0, len: 60 }, { key: 'b', at: 30, len: 60 }, { key: 'c', at: 120, len: 30 }]);
  assert.deepEqual(placed.map(p => [p.key, p.lane, p.lanes]), [['a', 0, 2], ['b', 1, 2], ['c', 0, 1]]);
  assert.deepEqual(rangeBetween(600, 540), [540, 60]);
  assert.deepEqual(rangeBetween(1440, 1440), [1425, 15]);
});

test('달력은 월요일에 시작하고 주간은 월–일 7일이다', () => {
  const grid = monthGrid('2026-12-11');
  assert.equal(grid[0].date, '2026-11-30');
  assert.equal(grid.length, 35);
  assert.deepEqual([weekDays('2026-12-11')[0], weekDays('2026-12-11')[6]], ['2026-12-07', '2026-12-13']);
});
