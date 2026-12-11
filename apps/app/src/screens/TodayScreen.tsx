// 오늘: 오늘로 고른 일과, 고르기 전이라도 챙길 일(오늘 마감, 마감 없이 중요한 일, 마감 지난 일)
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { autoReason, todayLists, type Task } from '@skedula/core';
import { TaskRow } from '../components/TaskRow';
import { Button } from '../components/ui';
import { color } from '../theme';

type Props = {
  tasks: Task[]; now: Date; autoShow: boolean; setAutoShow: (on: boolean) => void;
  onChange: (t: Task) => void; onEdit: (t: Task) => void; onAdd: () => void; goTasks: () => void;
};

export function TodayScreen({ tasks, now, autoShow, setAutoShow, onChange, onEdit, onAdd, goTasks }: Props) {
  const { picked, suggested } = todayLists(tasks, now, autoShow);
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h2}>오늘로 고른 일</Text>
      {picked.length === 0 && (
        <View style={s.empty}>
          <Text style={s.muted}>오늘 하기로 고른 일이 없습니다.</Text>
          <Button title="할 일에서 고르기" onPress={goTasks} />
        </View>
      )}
      {picked.map(t => <TaskRow key={t.id} task={t} now={now} onChange={onChange} onEdit={onEdit} />)}
      {suggested.length > 0 && <Text style={[s.h2, s.sub]}>챙길 일</Text>}
      {suggested.map(t => <TaskRow key={t.id} task={t} now={now} reason={autoReason(t, now)} onChange={onChange} onEdit={onEdit} />)}
      <View style={s.toggle}>
        <Switch value={autoShow} onValueChange={setAutoShow} accessibilityLabel="챙길 일 자동 표시" />
        <Text style={s.muted}>챙길 일 자동 표시</Text>
      </View>
      <View style={s.addRow}><Button title="＋ 오늘 할 일" kind="primary" onPress={onAdd} /></View>
    </ScrollView>
  );
}

export const s = StyleSheet.create({
  page: { padding: 20, paddingBottom: 40 },
  h2: { fontSize: 16, fontWeight: '700', color: color.text, marginBottom: 6 },
  sub: { marginTop: 18, fontSize: 13, color: color.muted },
  empty: { gap: 8, alignItems: 'flex-start', marginVertical: 6 },
  muted: { color: color.muted, fontSize: 13 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18 },
  addRow: { marginTop: 14, alignItems: 'flex-start' },
});
