// 메모함: 떠오른 생각을 담아 두었다가 할 일이나 버킷리스트로 옮긴다.
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { newTask, type Task } from '@skedula/core';
import { Button, field } from '../components/ui';
import { s } from './TodayScreen';
import { color } from '../theme';

export function InboxScreen({ tasks, onChange, onDelete }: { tasks: Task[]; onChange: (t: Task) => void; onDelete: (t: Task) => void }) {
  const [idea, setIdea] = useState('');
  const memos = tasks.filter(t => t.kind === '메모');
  const capture = () => { if (!idea.trim()) return; onChange(newTask({ title: idea, kind: '메모' })); setIdea(''); };
  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput style={[field.input, { flex: 1 }]} value={idea} onChangeText={setIdea} placeholder="떠오른 생각…" maxLength={200}
          onSubmitEditing={capture} submitBehavior="submit" accessibilityLabel="빠른 메모" />
        <Button title="담기" kind="primary" onPress={capture} />
      </View>
      {memos.length === 0 && <Text style={[s.muted, { marginTop: 14 }]}>아직 담아 둔 메모가 없습니다.</Text>}
      {memos.map(m => (
        <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: color.line }}>
          <Text style={{ flex: 1, fontSize: 15, color: color.text }}>{m.title}</Text>
          <Button title="할 일로" onPress={() => onChange({ ...m, kind: '할 일' })} />
          <Button title="버킷리스트로" onPress={() => onChange({ ...m, kind: '버킷리스트' })} />
          <Pressable onPress={() => onDelete(m)} accessibilityLabel="메모 삭제" hitSlop={8}><Text style={{ fontSize: 18, color: color.muted, paddingHorizontal: 4 }}>×</Text></Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
