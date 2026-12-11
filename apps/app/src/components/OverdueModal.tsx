// 앱을 열 때 마감이 지난 일을 알리고, 하나씩 삭제하거나 기한을 늘린다.
import { useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import { addDays, dayKey, dueText, extendDue, type Task } from '@skedula/core';
import { Button, field } from './ui';
import { color } from '../theme';

type Props = { tasks: Task[]; now: Date; open: boolean; onSave: (t: Task) => void; onDelete: (t: Task) => void; onLater: () => void };

export function OverdueModal({ tasks, now, open, onSave, onDelete, onLater }: Props) {
  return (
    <Modal visible={open && tasks.length > 0} transparent animationType="fade" onRequestClose={onLater}>
      <View style={s.backdrop}>
        <View style={s.card} accessibilityViewIsModal accessibilityLabel="마감이 지난 일">
          <Text style={s.heading}>마감이 지난 일</Text>
          <Text style={s.lead}>지울지, 기한을 늘릴지 골라 주세요.</Text>
          {tasks.map(t => <Item key={t.id} task={t} now={now} onSave={onSave} onDelete={onDelete} />)}
          <View style={s.footer}><Button title="나중에" onPress={onLater} /></View>
        </View>
      </View>
    </Modal>
  );
}

function Item({ task, now, onSave, onDelete }: { task: Task; now: Date; onSave: (t: Task) => void; onDelete: (t: Task) => void }) {
  const [date, setDate] = useState(addDays(dayKey(now), 1));
  const [error, setError] = useState('');
  const extend = () => {
    const next = /^\d{4}-\d{2}-\d{2}$/.test(date) ? extendDue(task, date, now) : null;
    if (next) onSave(next); else setError('지금보다 뒤의 날짜를 2026-12-31처럼 적어 주세요.');
  };
  return (
    <View style={s.item}>
      <View style={s.info}>
        <Text style={s.title}>{task.title}</Text>
        <Text style={s.due}>{dueText(task, now)}</Text>
        {!!error && <Text style={s.due}>{error}</Text>}
      </View>
      <TextInput style={[field.input, s.date]} value={date} onChangeText={setDate} accessibilityLabel={`${task.title} 새 마감일`} />
      <Button title="기한 연장" onPress={extend} accessibilityLabel={`${task.title} 기한 연장`} />
      <Button title="삭제" kind="danger" onPress={() => onDelete(task)} accessibilityLabel={`${task.title} 삭제`} />
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 600, backgroundColor: color.bg, borderRadius: 14, padding: 20 },
  heading: { fontSize: 18, fontWeight: '700', color: color.text },
  lead: { color: color.muted, marginTop: 4, marginBottom: 10 },
  item: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingVertical: 10, borderTopWidth: 1, borderTopColor: color.line },
  info: { flexGrow: 1, flexBasis: 160 },
  title: { fontSize: 15, fontWeight: '600', color: color.text },
  due: { fontSize: 12, color: color.danger, marginTop: 2 },
  date: { width: 120 },
  footer: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
});
