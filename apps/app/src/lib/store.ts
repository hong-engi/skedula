// 할 일 저장소. 항상 이 기기(AsyncStorage)에 먼저 저장하고,
// 로그인되어 있으면 Supabase와 합친 뒤 실시간으로 다른 기기의 변경을 받는다.
import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { mergeTasks, type Task } from '@skedula/core';
import { supabase } from './supabase';
import { fromRow, toRow, type TaskRow } from './remote';

const LOCAL_KEY = 'skedula.tasks.v1';
const AUTO_KEY = 'skedula.autoToday';

export type SyncState = 'local' | 'signed-out' | 'syncing' | 'synced' | 'error';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [autoShow, setAutoShowState] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [sync, setSync] = useState<SyncState>(supabase ? 'signed-out' : 'local');
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const saveLocal = (next: Task[]) => AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(next));

  useEffect(() => {
    (async () => {
      const [raw, auto] = await Promise.all([AsyncStorage.getItem(LOCAL_KEY), AsyncStorage.getItem(AUTO_KEY)]);
      if (raw) setTasks(JSON.parse(raw));
      setAutoShowState(auto !== 'off');
      setLoaded(true);
    })();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  // 로그인하면 서버 목록과 합치고, 이 기기에만 있던 변경을 올린 뒤 실시간 구독
  const pull = useCallback(async () => {
    if (!supabase || !session) return;
    setSync('syncing');
    const { data, error } = await supabase.from('tasks').select('*');
    if (error) { setSync('error'); return; }
    const remote = (data as TaskRow[]).map(fromRow);
    const merged = mergeTasks(remote, tasksRef.current);
    const remoteById = new Map(remote.map(t => [t.id, t]));
    const toPush = merged.filter(t => remoteById.get(t.id)?.updatedAt !== t.updatedAt);
    if (toPush.length) {
      const { error: pushError } = await supabase.from('tasks').upsert(toPush.map(toRow));
      if (pushError) { setSync('error'); return; }
    }
    setTasks(merged); saveLocal(merged); setSync('synced');
  }, [session]);

  useEffect(() => {
    if (!supabase) return;
    if (!session) { setSync('signed-out'); return; }
    if (!loaded) return;
    pull();
    const channel = supabase.channel('tasks-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => pull())
      .subscribe();
    return () => { supabase?.removeChannel(channel); };
  }, [session, loaded, pull]);

  const commit = useCallback((next: Task[], changed: Task[]) => {
    setTasks(next); saveLocal(next);
    if (!supabase || !session) return;
    supabase.from('tasks').upsert(changed.map(toRow)).then(({ error }) => setSync(error ? 'error' : 'synced'));
  }, [session]);

  const upsert = useCallback((t: Task) => {
    const stamped = { ...t, updatedAt: new Date().toISOString() };
    const list = tasksRef.current;
    const next = list.some(x => x.id === t.id) ? list.map(x => (x.id === t.id ? stamped : x)) : [...list, stamped];
    commit(next, [stamped]);
  }, [commit]);

  // 지운 일은 표시만 해 두어 다른 기기에서 되살아나지 않게 한다
  const remove = useCallback((t: Task) => upsert({ ...t, deleted: true }), [upsert]);

  const setAutoShow = useCallback((on: boolean) => {
    setAutoShowState(on); AsyncStorage.setItem(AUTO_KEY, on ? 'on' : 'off');
  }, []);

  const visible = tasks.filter(t => !t.deleted);
  return { tasks: visible, loaded, upsert, remove, autoShow, setAutoShow, session, sync, refresh: pull };
}
