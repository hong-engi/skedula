// 할 일 / 버킷리스트 전체 목록
import { ScrollView, Text, View } from 'react-native';
import { compareTasks, type Task } from '@skedula/core';
import { TaskRow } from '../components/TaskRow';
import { Button } from '../components/ui';
import { s } from './TodayScreen';

type Props = { kind: Task['kind']; tasks: Task[]; now: Date; onChange: (t: Task) => void; onEdit: (t: Task) => void; onAdd: () => void; onTime: (t: Task) => void };

export function ListScreen({ kind, tasks, now, onChange, onEdit, onAdd, onTime }: Props) {
  const items = tasks.filter(t => t.kind === kind).sort(compareTasks(now));
  return (
    <ScrollView contentContainerStyle={s.page}>
      {items.length === 0 && <Text style={s.muted}>아직 항목이 없습니다.</Text>}
      {items.map(t => <TaskRow key={t.id} task={t} now={now} onChange={onChange} onEdit={onEdit} onTime={onTime} />)}
      <View style={s.addRow}><Button title={kind === '버킷리스트' ? '＋ 하고 싶은 일' : '＋ 할 일'} kind="primary" onPress={onAdd} /></View>
    </ScrollView>
  );
}
