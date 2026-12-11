// 할 일 추가·편집 창: 이름, 중요도(1–10), 마감일·시각, 종류
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import { DEFAULT_LEVEL, newTask, type Task } from '@skedula/core';
import { Button, field } from './ui';
import { color } from '../theme';

type Props = {
  task: Task | null; open: boolean; kind?: Task['kind']; todayDate?: string | null;
  onSave: (t: Task) => void; onDelete: (t: Task) => void; onClose: () => void;
};
const DATE = /^\d{4}-\d{2}-\d{2}$/, TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function TaskEditor({ task, open, kind = '할 일', todayDate = null, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState(DEFAULT_LEVEL);
  const [due, setDue] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!open) return;
    setTitle(task?.title ?? ''); setLevel(task?.level ?? DEFAULT_LEVEL);
    setDue(task?.due ?? ''); setDueTime(task?.dueTime ?? ''); setError('');
  }, [open, task]);

  const save = () => {
    if (!title.trim()) return setError('이름을 적어 주세요.');
    if (due && !DATE.test(due)) return setError('마감일은 2026-12-31처럼 적어 주세요.');
    if (dueTime && !TIME.test(dueTime)) return setError('마감 시각은 17:00처럼 적어 주세요.');
    if (dueTime && !due) return setError('마감 시각을 쓰려면 마감일도 적어 주세요.');
    const fields = { title: title.trim(), level, due: due || null, dueTime: dueTime || null };
    onSave(task ? { ...task, ...fields } : newTask({ ...fields, kind, todayDate }));
    onClose();
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={s.card} accessibilityViewIsModal>
          <Text style={s.heading}>{task ? '할 일 편집' : kind === '버킷리스트' ? '버킷리스트 추가' : '할 일 추가'}</Text>
          <Text style={field.label}>이름</Text>
          <TextInput style={field.input} value={title} onChangeText={setTitle} maxLength={200} autoFocus accessibilityLabel="이름" />
          <Text style={field.label}>중요도 (1–10)</Text>
          <View style={s.stepper}>
            <Button title="−" onPress={() => setLevel(Math.max(1, level - 1))} accessibilityLabel="중요도 낮추기" />
            <Text style={s.level}>{level}</Text>
            <Button title="+" onPress={() => setLevel(Math.min(10, level + 1))} accessibilityLabel="중요도 높이기" />
          </View>
          <View style={s.pair}>
            <View style={s.flex}>
              <Text style={field.label}>마감일 · 선택</Text>
              <TextInput style={field.input} value={due} onChangeText={setDue} placeholder="2026-12-31" accessibilityLabel="마감일" />
            </View>
            <View style={s.flex}>
              <Text style={field.label}>마감 시각 · 선택</Text>
              <TextInput style={field.input} value={dueTime} onChangeText={setDueTime} placeholder="17:00" accessibilityLabel="마감 시각" />
            </View>
          </View>
          {!!error && <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text>}
          <View style={s.footer}>
            {task && <Button title="삭제" kind="danger" onPress={() => { onDelete(task); onClose(); }} />}
            <View style={s.flex} />
            <Button title="취소" onPress={onClose} />
            <Button title="저장" kind="primary" onPress={save} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 460, backgroundColor: color.bg, borderRadius: 14, padding: 20 },
  heading: { fontSize: 18, fontWeight: '700', color: color.text },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  level: { fontSize: 18, fontWeight: '700', minWidth: 24, textAlign: 'center', color: color.text },
  pair: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  error: { color: color.danger, marginTop: 10 },
  footer: { flexDirection: 'row', gap: 8, marginTop: 18, alignItems: 'center' },
});
