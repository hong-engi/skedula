export interface Task {
  id: string;
  title: string;
  kind: '할 일' | '버킷리스트';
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
