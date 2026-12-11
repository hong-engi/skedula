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

import type { Appointment } from '@skedula/core';
export type AppointmentRow = {
  id: string; title: string; date: string; at_min: number; len_min: number;
  repeat: Appointment['repeat']; travel_min: number; deleted: boolean; updated_at: string;
};
export const fromApptRow = (r: AppointmentRow): Appointment => ({
  id: r.id, title: r.title, date: r.date, at: r.at_min, len: r.len_min, repeat: r.repeat,
  travel: r.travel_min, deleted: r.deleted, updatedAt: new Date(r.updated_at).toISOString(),
});
export const toApptRow = (a: Appointment): AppointmentRow => ({
  id: a.id, title: a.title, date: a.date, at_min: a.at, len_min: a.len, repeat: a.repeat,
  travel_min: a.travel, deleted: !!a.deleted, updated_at: a.updatedAt,
});
