// 저장소. 항상 이 기기(AsyncStorage)에 먼저 저장하고,
// 로그인되어 있으면 Supabase와 합친 뒤 실시간으로 다른 기기의 변경을 받는다.
// 지운 항목은 deleted로 남겨 다른 기기에서 되살아나지 않게 한다.
import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { mergeTasks, type Appointment, type Task } from '@skedula/core';
import { supabase } from './supabase';
import { fromApptRow, fromRow, toApptRow, toRow } from './remote';

export type SyncState = 'local' | 'signed-out' | 'syncing' | 'synced' | 'error';
type Item = { id: string; updatedAt: string; deleted?: boolean };
type Spec<T> = { table: string; localKey: string; fromRow: (r: any) => T; toRow: (t: T) => object };

function useSynced<T extends Item>(spec: Spec<T>, session: Session | null, report: (s: SyncState) => void) {
  const [items, setItems] = useState<T[]>([]);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(items);
  ref.current = items;
  const saveLocal = (next: T[]) => AsyncStorage.setItem(spec.localKey, JSON.stringify(next));

  useEffect(() => {
    AsyncStorage.getItem(spec.localKey).then(raw => { if (raw) setItems(JSON.parse(raw)); setLoaded(true); });
  }, []);

  const pull = useCallback(async () => {
    if (!supabase || !session) return;
    report('syncing');
    const { data, error } = await supabase.from(spec.table).select('*');
    if (error) return report('error');
    const remote = (data as any[]).map(spec.fromRow);
    const merged = mergeTasks(remote as any, ref.current as any) as unknown as T[];
    const remoteAt = new Map(remote.map(t => [t.id, t.updatedAt]));
    const toPush = merged.filter(t => remoteAt.get(t.id) !== t.updatedAt);
    if (toPush.length) {
      const { error: e } = await supabase.from(spec.table).upsert(toPush.map(spec.toRow));
      if (e) return report('error');
    }
    setItems(merged); saveLocal(merged); report('synced');
  }, [session]);

  useEffect(() => {
    if (!supabase || !session || !loaded) return;
    pull();
    const channel = supabase.channel(spec.table + '-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: spec.table }, () => pull())
      .subscribe();
    return () => { supabase?.removeChannel(channel); };
  }, [session, loaded, pull]);

  const upsert = useCallback((t: T) => {
    const stamped = { ...t, updatedAt: new Date().toISOString() };
    const list = ref.current;
    const next = list.some(x => x.id === t.id) ? list.map(x => (x.id === t.id ? stamped : x)) : [...list, stamped];
    ref.current = next; setItems(next); saveLocal(next);
    if (supabase && session)
      supabase.from(spec.table).upsert(spec.toRow(stamped)).then(({ error }) => report(error ? 'error' : 'synced'));
  }, [session]);
  const remove = useCallback((t: T) => upsert({ ...t, deleted: true }), [upsert]);

  return { items: items.filter(t => !t.deleted), loaded, upsert, remove, pull };
}

const TASKS: Spec<Task> = { table: 'tasks', localKey: 'skedula.tasks.v1', fromRow, toRow };
const APPTS: Spec<Appointment> = { table: 'appointments', localKey: 'skedula.appointments.v1', fromRow: fromApptRow, toRow: toApptRow };
const AUTO_KEY = 'skedula.autoToday';

export function useStore() {
  const [session, setSession] = useState<Session | null>(null);
  const [sync, setSync] = useState<SyncState>(supabase ? 'signed-out' : 'local');
  const [autoShow, setAutoShowState] = useState(true);
  useEffect(() => {
    AsyncStorage.getItem(AUTO_KEY).then(v => setAutoShowState(v !== 'off'));
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); if (!s) setSync('signed-out'); });
    return () => data.subscription.unsubscribe();
  }, []);
  const tasks = useSynced(TASKS, session, setSync);
  const appts = useSynced(APPTS, session, setSync);
  const setAutoShow = useCallback((on: boolean) => { setAutoShowState(on); AsyncStorage.setItem(AUTO_KEY, on ? 'on' : 'off'); }, []);
  return {
    tasks: tasks.items, upsert: tasks.upsert, remove: tasks.remove,
    appointments: appts.items, upsertAppointment: appts.upsert, removeAppointment: appts.remove,
    loaded: tasks.loaded && appts.loaded, autoShow, setAutoShow, session, sync,
    refresh: () => { tasks.pull(); appts.pull(); },
  };
}
