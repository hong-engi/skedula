import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { dayKey, overdueTasks, type Task } from '@skedula/core';
import { useStore } from './src/lib/store';
import { useNow } from './src/lib/useNow';
import { TodayScreen } from './src/screens/TodayScreen';
import { ListScreen } from './src/screens/ListScreen';
import { AccountScreen } from './src/screens/AccountScreen';
import { TaskEditor } from './src/components/TaskEditor';
import { OverdueModal } from './src/components/OverdueModal';
import { color } from './src/theme';

const PAGES = ['오늘', '할 일', '버킷리스트', '계정'] as const;
type Page = (typeof PAGES)[number];

export default function App() {
  const store = useStore();
  const now = useNow();
  const [page, setPage] = useState<Page>('오늘');
  const [editing, setEditing] = useState<{ task: Task | null } | null>(null);
  // 앱을 연 뒤 한 번 묻고, '나중에'를 누르면 앱을 다시 열 때까지 묻지 않는다
  const [overdueAsked, setOverdueAsked] = useState(false);
  const [overdueOpen, setOverdueOpen] = useState(false);
  const overdue = overdueTasks(store.tasks, now);
  useEffect(() => {
    if (store.loaded && !overdueAsked) { setOverdueAsked(true); setOverdueOpen(overdue.length > 0); }
  }, [store.loaded, overdueAsked, overdue.length]);

  const wide = useWindowDimensions().width >= 760;
  const kind: Task['kind'] = page === '버킷리스트' ? '버킷리스트' : '할 일';
  const common = { tasks: store.tasks, now, onChange: store.upsert, onEdit: (t: Task) => setEditing({ task: t }), onAdd: () => setEditing({ task: null }) };

  const nav = PAGES.map(p => (
    <Pressable key={p} onPress={() => setPage(p)} accessibilityRole="tab" accessibilityState={{ selected: page === p }}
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
            <Text style={s.date}>{now.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })}</Text>
            <Text style={s.h1}>{page}</Text>
          </View>
          {page === '오늘' && <TodayScreen {...common} autoShow={store.autoShow} setAutoShow={store.setAutoShow} goTasks={() => setPage('할 일')} />}
          {(page === '할 일' || page === '버킷리스트') && <ListScreen {...common} kind={kind} />}
          {page === '계정' && <AccountScreen session={store.session} sync={store.sync} refresh={store.refresh} />}
        </View>
      </View>
      {!wide && <View style={s.tabs} accessibilityRole="tablist">{nav}</View>}
      <TaskEditor open={!!editing} task={editing?.task ?? null} kind={kind}
        todayDate={page === '오늘' ? dayKey(now) : null}
        onSave={store.upsert} onDelete={store.remove} onClose={() => setEditing(null)} />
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
  header: { paddingHorizontal: 20, paddingTop: 20 },
  date: { color: color.muted, fontSize: 13 },
  h1: { color: color.text, fontSize: 28, fontWeight: '700', marginTop: 2 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: color.line, backgroundColor: color.card },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderTopWidth: 2, borderTopColor: color.side },
  tabText: { color: color.muted, fontSize: 13 },
  tabTextActive: { color: color.text, fontWeight: '700' },
});
