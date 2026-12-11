import test from 'node:test';
import assert from 'node:assert/strict';
import { tickAt, applyClock, dragHour } from '../src/index.js';

test('시계판 위치를 눈금으로 바꾼다', () => {
  assert.equal(tickAt(0, -50, 0), 0);
  assert.equal(tickAt(50, 0, 0), 3);
  assert.equal(tickAt(0, 50, 1), 30);
  assert.equal(tickAt(2, 2, 0), null);
});

test('시와 분을 바꾸고 종료 0시는 24:00으로 둔다', () => {
  assert.deepEqual(applyClock([600, 660], 0, 0, 14), [840, 660]);
  assert.deepEqual(applyClock([600, 660], 1, 1, 45), [600, 705]);
  assert.deepEqual(applyClock([1320, 1380], 1, 0, 0), [1320, 1440]);
  assert.deepEqual(applyClock([1380, 1440], 1, 1, 0), [1380, 1440]);
});

test('시계를 한 바퀴 넘겨 돌리면 오전과 오후가 바뀐다', () => {
  assert.equal(dragHour(15, null, 4), 16);
  assert.equal(dragHour(11, 11, 0), 12);
  assert.equal(dragHour(0, 0, 11), 23);
});
