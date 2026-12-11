import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { dayKey, overdueTasks, scheduledItems, type Appointment, type ScheduleItem, type Task } from '@skedula/core';
import { useStore } from './src/lib/store';
import { useNow } from './src/lib/useNow';
import { TodayScreen } from './src/screens/TodayScreen';
import { ListScreen } from './src/screens/ListScreen';
import { AccountScreen } from './src/screens/AccountScreen';
import { InboxScreen } from './src/screens/InboxScreen';
import { MonthView, WeekView } from './src/screens/CalendarViews';
import { TaskEditor } from './src/components/TaskEditor';
import { TimeEditor } from './src/components/TimeEditor';
import { AppointmentEditor } from './src/components/AppointmentEditor';
import { OverdueModal } from './src/components/OverdueModal';
import { color } from './src/theme';

const PAGES = ['캘린더', '메모함', '할 일', '버킷리스트', '계정'] as const;
const VIEWS = ['오늘', '주간', '월간'] as const;
type Page = (typeof PAGES)[number];
type View_ = (typeof VIEWS)[number];

export default function App() {
  const store = useStore();
  const now = useNow();
  const today = dayKey(now);
  const [page, setPage] = useState<Page>('캘린더');
  const [view, setView] = useState<View_>('오늘');
  const [anchor, setAnchor] = useState(today);
  const [editing, setEditing] = useState<{ task: Task | null } | null>(null);
  const [timing, setTiming] = useState<{ task: Task | null; at: number; len: number } | null>(null);
  const [booking, setBooking] = useState<{ appt: Appointment | null; date: string } | null>(null);
  const [memoIndex, setMemoIndex] = useState(0);
  // 앱을 연 뒤 한 번 묻고, '나중에'를 누르면 앱을 다시 열 때까지 묻지 않는다
  const [overdueAsked, setOverdueAsked] = useState(false);
  const [overdueOpen, setOverdueOpen] = useState(false);
  const overdue = overdueTasks(store.tasks, now);
  useEffect(() => {
    if (store.loaded && !overdueAsked) { setOverdueAsked(true); setOverdueOpen(overdue.length > 0); }
  }, [store.loaded, overdueAsked, overdue.length]);

  const wide = useWindowDimensions().width >= 760;
  const kind: Task['kind'] = page === '버킷리스트' ? '버킷리스트' : '할 일';
  const items = scheduledItems(store.appointments, store.tasks, today);
  const candidates = store.tasks.filter(t => t.kind !== '메모' && !t.done);
  const openTime = (t: Task) => setTiming({ task: t, at: t.todayDate === today && t.at != null ? t.at : 660, len: t.len ?? 30 });
  const pick = (i: ScheduleItem) => {
    if (i.task) openTime(i.task);
    else if (i.source) setBooking({ appt: i.source, date: i.source.date });
  };
  const common = { tasks: store.tasks, now, onChange: store.upsert, onEdit: (t: Task) => setEditing({ task: t }), onAdd: () => setEditing({ task: null }), onTime: openTime };
  const cal = { tasks: store.tasks, appointments: store.appointments, now, anchor, setAnchor };
  const memos = store.tasks.filter(t => t.kind === '메모');
  const memo = memos.length ? memos[memoIndex % memos.length] : null;

  const go = (p: Page, v?: View_) => { setPage(p); if (v) setView(v); if (v === '오늘') setAnchor(today); };
  const nav = PAGES.map(p => (
    <Pressable key={p} onPress={() => go(p)} accessibilityRole="tab" accessibilityState={{ selected: page === p }}
      style={[wide ? s.sideItem : s.tabItem, page === p && (wide ? s.sideActive : s.tabActive)]}>
      <Text style={[wide ? s.sideText : s.tabText, page === p && !wide && s.tabTextActive]}>{p}</Text>
    </Pressable>
  ));

  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="dark" />
      <View style={[s.body, wide && s.row]}>
        {wide && <View style={s.side}><Text style={s.brand}>Skedula</Text>{nav}</View>}
        <View style={s.main}>
          <View style={s.header}>
            <View style={{ flex: 1 }}>
              <Text style={s.date}>{now.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })}</Text>
              <Text style={s.h1}>{page}</Text>
            </View>
            {page === '캘린더' && memo && (
              <View style={s.memo} accessibilityLabel="메모함 미리보기">
                <Pressable onPress={() => go('메모함')} style={{ flexShrink: 1 }}><Text numberOfLines={1} style={s.memoText}>{memo.title}</Text></Pressable>
                {memos.length > 1 && <Pressable onPress={() => setMemoIndex(memoIndex + 1)} accessibilityLabel="다음 메모" hitSlop={8}><Text style={s.memoNext}>›</Text></Pressable>}
              </View>
            )}
            {page === '캘린더' && view !== '오늘' && (
              <Pressable onPress={() => setBooking({ appt: null, date: view === '주간' ? anchor : today })} style={s.addAppt}><Text style={s.addApptText}>＋ 약속</Text></Pressable>
            )}
          </View>
          {page === '캘린더' && (
            <View style={s.views} accessibilityRole="tablist">
              {VIEWS.map(v => (
                <Pressable key={v} onPress={() => go('캘린더', v)} style={[s.viewBtn, view === v && s.viewOn]} accessibilityState={{ selected: view === v }}>
                  <Text style={[s.viewText, view === v && s.viewTextOn]}>{v}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {page === '캘린더' && view === '오늘' && (
            <TodayScreen {...common} autoShow={store.autoShow} setAutoShow={store.setAutoShow} goTasks={() => go('할 일')}
              items={items} onPick={pick} onRange={(at, len) => setTiming({ task: null, at, len })} wide={wide} />
          )}
          {page === '캘린더' && view === '주간' && (
            <WeekView {...cal} onItem={pick} onTask={t => setEditing({ task: t })} onAdd={date => setBooking({ appt: null, date })} />
          )}
          {page === '캘린더' && view === '월간' && <MonthView {...cal} onDay={date => { setAnchor(date); setView('주간'); }} />}
          {page === '메모함' && <InboxScreen tasks={store.tasks} onChange={store.upsert} onDelete={store.remove} />}
          {(page === '할 일' || page === '버킷리스트') && <ListScreen {...common} kind={kind} />}
          {page === '계정' && <AccountScreen session={store.session} sync={store.sync} refresh={store.refresh} />}
        </View>
      </View>
      {!wide && <View style={s.tabs} accessibilityRole="tablist">{nav}</View>}
      <TaskEditor open={!!editing} task={editing?.task ?? null} kind={kind}
        todayDate={page === '캘린더' ? today : null}
        onSave={store.upsert} onDelete={store.remove} onClose={() => setEditing(null)} />
      <TimeEditor open={!!timing} task={timing?.task ?? null} at={timing?.at ?? 660} len={timing?.len ?? 30} date={today}
        candidates={candidates} items={items} onSave={store.upsert}
        onClear={t => store.upsert({ ...t, at: null, len: null })} onClose={() => setTiming(null)} />
      <AppointmentEditor open={!!booking} appt={booking?.appt ?? null} date={booking?.date ?? today}
        onSave={store.upsertAppointment} onDelete={store.removeAppointment} onClose={() => setBooking(null)} />
      <OverdueModal open={overdueOpen} tasks={overdue} now={now} onSave={store.upsert} onDelete={store.remove}
        onLater={() => setOverdueOpen(false)} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  body: { flex: 1 },
  row: { flexDirection: 'row' },
  side: { width: 170, backgroundColor: color.side, paddingTop: 32, paddingHorizontal: 14 },
  brand: { color: '#fff', fontSize: 26, fontWeight: '700', marginBottom: 36, marginLeft: 8 },
  sideItem: { paddingVertical: 10, paddingHorizontal: 10, borderRadius: 8, marginBottom: 4 },
  sideActive: { backgroundColor: 'rgba(255,255,255,0.14)' },
  sideText: { color: '#fff', fontSize: 15 },
  main: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  date: { color: color.muted, fontSize: 13 },
  h1: { color: color.text, fontSize: 28, fontWeight: '700', marginTop: 2 },
  memo: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: 260, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  memoText: { fontSize: 13, color: color.text },
  memoNext: { fontSize: 18, color: color.muted },
  addAppt: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: color.side },
  addApptText: { color: '#fff', fontWeight: '600' },
  views: { flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingTop: 10 },
  viewBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1, borderColor: color.line, backgroundColor: color.card },
  viewOn: { backgroundColor: color.side, borderColor: color.side },
  viewText: { fontSize: 13, color: color.text },
  viewTextOn: { color: '#fff' },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: color.line, backgroundColor: color.card },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderTopWidth: 2, borderTopColor: color.side },
  tabText: { color: color.muted, fontSize: 13 },
  tabTextActive: { color: color.text, fontWeight: '700' },
});
