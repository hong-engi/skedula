// 앱의 Task와 Supabase tasks 테이블 행 사이 변환
import type { Task } from '@skedula/core';

export type TaskRow = {
  id: string; title: string; kind: Task['kind']; level: number;
  due: string | null; due_time: string | null; today_date: string | null;
  at_min: number | null; len_min: number | null; done: boolean; deleted: boolean; updated_at: string;
};

export const fromRow = (r: TaskRow): Task => ({
  id: r.id, title: r.title, kind: r.kind, level: r.level, due: r.due, dueTime: r.due_time,
  todayDate: r.today_date, at: r.at_min, len: r.len_min, done: r.done, deleted: r.deleted,
  updatedAt: new Date(r.updated_at).toISOString(),
});

export const toRow = (t: Task): TaskRow => ({
  id: t.id, title: t.title, kind: t.kind, level: t.level, due: t.due, due_time: t.dueTime,
  today_date: t.todayDate, at_min: t.at, len_min: t.len, done: t.done, deleted: !!t.deleted, updated_at: t.updatedAt,
});
