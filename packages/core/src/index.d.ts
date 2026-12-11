export interface Task {
  id: string;
  title: string;
  kind: '할 일' | '버킷리스트' | '메모';
  level: number;
  due: string | null;
  dueTime: string | null;
  todayDate: string | null;
  at: number | null;
  len: number | null;
  done: boolean;
  /** 지운 일. 다른 기기에 지운 사실을 전하려고 남긴다 */
  deleted?: boolean;
  updatedAt: string;
}
export const DEFAULT_LEVEL: number;
export const AUTO_LEVEL: number;
export function dayKey(date: Date): string;
export function addDays(key: string, days: number): string;
export function daysLeft(t: Pick<Task, 'due'>, now: Date): number;
export function hoursLeft(t: Pick<Task, 'due' | 'dueTime'>, now: Date): number;
export function isOverdue(t: Task, now: Date): boolean;
export function isPickedToday(t: Task, now: Date): boolean;
export function dueText(t: Task, now: Date): string;
export function heat(t: Task, now: Date): number;
export function compareTasks(now: Date): (a: Task, b: Task) => number;
export function autoReason(t: Task, now: Date): string;
export function todayLists(tasks: Task[], now: Date, auto?: boolean): { picked: Task[]; suggested: Task[] };
export function overdueTasks(tasks: Task[], now: Date): Task[];
export function extendDue(t: Task, newDue: string, now: Date): Task | null;
export function newTask(fields: Partial<Task> & { title: string }, now?: Date): Task;
export function mergeTasks(a: Task[], b: Task[]): Task[];
export function randomId(): string;

export interface Appointment {
  id: string; title: string; date: string; at: number; len: number;
  repeat: '' | 'daily' | 'weekly'; travel: number; deleted?: boolean; updatedAt: string;
}
export interface ScheduleItem {
  key: string; title: string; at: number; len: number;
  fixed?: boolean; buffer?: boolean; done?: boolean; source?: Appointment; task?: Task;
}
export type PlacedItem = ScheduleItem & { lane: number; lanes: number; span: number };
export function occurs(a: Appointment, date: string): boolean;
export function calendarBlocks(appointments: Appointment[], date: string): ScheduleItem[];
export function scheduledItems(appointments: Appointment[], tasks: Task[], date: string): ScheduleItem[];
export function layoutEvents(items: ScheduleItem[]): PlacedItem[];
export function findClash(items: ScheduleItem[], at: number, len: number, ignoreKey?: string): ScheduleItem | null;
export function snap15(minute: number): number;
export function rangeBetween(a: number, b: number): [number, number];
export function clock(m: number): string;
export function rangeText(i: { at: number; len: number }): string;
export function repeatText(r: Appointment['repeat']): string;
export function weekStart(key: string): string;
export function weekDays(key: string): string[];
export function monthGrid(key: string): { date: string; inMonth: boolean }[];
export function addMonths(key: string, n: number): string;
export function dueOn(tasks: Task[], date: string): Task[];
export function newAppointment(f: Partial<Appointment> & { title: string; date: string; at: number; len: number }, now?: Date): Appointment;
export function tickAt(x: number, y: number, unit: 0 | 1): number | null;
export function applyClock(values: [number, number], endpoint: 0 | 1, unit: 0 | 1, n: number): [number, number];
export function dragHour(hour: number, lastTick: number | null, tick: number): number;
export function isPm(minute: number): boolean;
