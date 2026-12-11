// 작업 시간 배정: 어떤 할 일을 언제 할지 고른다. 새 작업도 바로 만들 수 있다.
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { findClash, newTask, rangeText, type ScheduleItem, type Task } from '@skedula/core';
import { RangeClock } from './RangeClock';
import { Button, field } from './ui';
import { color } from '../theme';

type Props = {
  open: boolean; task: Task | null; at: number; len: number; date: string;
  candidates: Task[]; items: ScheduleItem[];
  onSave: (t: Task) => void; onClear: (t: Task) => void; onClose: () => void;
};

export function TimeEditor({ open, task, at, len, date, candidates, items, onSave, onClear, onClose }: Props) {
  const [range, setRange] = useState<[number, number]>([at, at + len]);
  const [choice, setChoice] = useState<string>('new');
  const [title, setTitle] = useState('');
  useEffect(() => {
    if (!open) return;
    setRange([at, at + len]); setTitle('');
    setChoice(task?.id ?? candidates.find(t => t.at == null || t.todayDate !== date)?.id ?? 'new');
  }, [open]);

  const chosen = choice === 'new' ? null : candidates.find(t => t.id === choice) ?? task;
  const [start, end] = range;
  const valid = end > start && (choice !== 'new' || !!title.trim());
  const clash = end > start ? findClash(items, start, end - start, chosen?.id) : null;
  const hint = end <= start ? '종료 시각을 시작보다 늦게 선택하세요.'
    : [chosen?.at != null && chosen.todayDate === date ? '기존 배정 ' + rangeText(chosen as { at: number; len: number }) : '',
       clash ? '겹치는 일정 · ' + clash.title : ''].filter(Boolean).join(' / ');

  const save = () => {
    if (!valid) return;
    const base = chosen ?? newTask({ title, todayDate: date });
    onSave({ ...base, todayDate: date, at: start, len: end - start });
    onClose();
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <ScrollView style={s.card} contentContainerStyle={{ padding: 20 }} accessibilityViewIsModal>
          <Text style={s.heading}>작업 시간</Text>
          {!task && <>
            <Text style={field.label}>할 일</Text>
            <View style={s.choices}>
              {[...candidates.map(t => ({ id: t.id, label: t.title })), { id: 'new', label: '새 작업…' }].map(c => (
                <Pressable key={c.id} onPress={() => setChoice(c.id)} style={[s.chip, choice === c.id && s.chipOn]}
                  accessibilityState={{ selected: choice === c.id }}>
                  <Text style={[s.chipText, choice === c.id && s.chipTextOn]}>{c.label}</Text>
                </Pressable>
              ))}
            </View>
            {choice === 'new' && <TextInput style={field.input} value={title} onChangeText={setTitle} placeholder="새 작업 이름" maxLength={200} accessibilityLabel="이름" />}
          </>}
          {task && <Text style={s.taskName}>{task.title}</Text>}
          <View style={{ marginTop: 14 }}><RangeClock value={range} onChange={setRange} /></View>
          {!!hint && <Text style={[s.hint, end <= start && s.bad]} accessibilityLiveRegion="polite">{hint}</Text>}
          <View style={s.footer}>
            {task && task.at != null && <Button title="배정 취소" kind="danger" onPress={() => { onClear(task); onClose(); }} />}
            <View style={{ flex: 1 }} />
            <Button title="취소" onPress={onClose} />
            <Button title="저장" kind="primary" onPress={save} disabled={!valid} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 480, maxHeight: '92%', backgroundColor: color.bg, borderRadius: 14, flexGrow: 0 },
  heading: { fontSize: 18, fontWeight: '700', color: color.text },
  taskName: { marginTop: 8, fontSize: 15, color: color.text, fontWeight: '600' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  chip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 16, borderWidth: 1, borderColor: color.line, backgroundColor: color.card },
  chipOn: { backgroundColor: color.side, borderColor: color.side },
  chipText: { fontSize: 13, color: color.text },
  chipTextOn: { color: '#fff' },
  hint: { marginTop: 10, fontSize: 13, color: color.muted, textAlign: 'center' },
  bad: { color: color.danger },
  footer: { flexDirection: 'row', gap: 8, marginTop: 18, alignItems: 'center' },
});
