import test from 'node:test';
import assert from 'node:assert/strict';
import { autoReason, todayLists, overdueTasks, extendDue, dueText, daysLeft, newTask, addDays } from '../src/index.js';

const at = (h, m = 0) => new Date(2026, 11, 11, h, m); // 2026-12-11 현지 시각
const today = '2026-12-11';
const sample = () => [
  newTask({ id: 'a', title: '치과', todayDate: today, at: 900, len: 60 }),
  newTask({ id: 'b', title: '회신 보내기', due: today, dueTime: '17:00' }),
  newTask({ id: 'c', title: '제품 방향 문서 쓰기', level: 10, due: '2027-01-10' }),
  newTask({ id: 'd', title: '포트폴리오 정리', level: 10 }),
  newTask({ id: 'e', title: '사진 산책', kind: '버킷리스트', level: 10 }),
];
const titles = list => list.map(t => t.title);

test('오늘 마감과 마감 없는 중요 과제를 고르기 전부터 챙길 일로 보여준다', () => {
  const { picked, suggested } = todayLists(sample(), at(9));
  assert.deepEqual(titles(picked), ['치과']);
  assert.deepEqual(suggested.map(t => [t.title, autoReason(t, at(9))]),
    [['회신 보내기', '오늘 17:00 마감'], ['포트폴리오 정리', '마감 없음 · 중요']]);
});

test('오늘로 고른 일은 한 번만 보이고, 어제 고른 일은 오늘 목록에 없다', () => {
  const tasks = sample();
  tasks[3].todayDate = today;
  tasks[2].todayDate = addDays(today, -1);
  const { picked, suggested } = todayLists(tasks, at(9));
  assert.deepEqual(titles(picked), ['포트폴리오 정리', '치과']);
  assert.deepEqual(titles(suggested), ['회신 보내기']);
});

test('자동 표시를 끄면 챙길 일은 비고 고른 일은 남는다', () => {
  const tasks = sample(); tasks[3].todayDate = today;
  const { picked, suggested } = todayLists(tasks, at(9), false);
  assert.deepEqual(titles(picked), ['포트폴리오 정리', '치과']);
  assert.deepEqual(suggested, []);
});

test('마감이 지난 미완료 일만 물어볼 목록에 넣고 챙길 일에는 마감 지남으로 둔다', () => {
  const tasks = [...sample(),
    newTask({ id: 'f', title: '어제 정산', due: '2026-12-10' }),
    { ...newTask({ id: 'g', title: '끝난 일', due: '2026-12-10' }), done: true },
    newTask({ id: 'h', title: '오늘 밤 마감', due: today })];
  assert.deepEqual(titles(overdueTasks(tasks, at(18))), ['회신 보내기', '어제 정산']);
  assert.equal(autoReason(tasks[1], at(18)), '마감 지남');
  assert.equal(dueText(tasks[5], at(18)), '1일 지남');
});

test('기한 연장은 지금보다 뒤일 때만 받는다', () => {
  const reply = sample()[1];
  assert.equal(extendDue(reply, today, at(18)), null);
  assert.equal(extendDue(reply, '2026-12-12', at(18)).due, '2026-12-12');
  assert.equal(daysLeft({ due: '2027-01-01' }, at(23, 59)), 21);
});

test('두 기기의 목록을 합치면 나중에 바뀐 쪽이 남는다', async () => {
  const { mergeTasks } = await import('../src/index.js');
  const old = { ...newTask({ id: 'x', title: '옛 이름' }), updatedAt: '2026-12-11T00:00:00Z' };
  const fresh = { ...old, title: '새 이름', updatedAt: '2026-12-11T01:00:00Z' };
  const other = newTask({ id: 'y', title: '다른 기기' });
  assert.deepEqual(mergeTasks([fresh], [old, other]).map(t => t.title), ['새 이름', '다른 기기']);
  assert.deepEqual(mergeTasks([old], [fresh]).map(t => t.title), ['새 이름']);
});
