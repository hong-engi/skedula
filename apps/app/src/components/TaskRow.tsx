import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dayKey, dueText, daysLeft, heat, isPickedToday, type Task } from '@skedula/core';
import { color } from '../theme';

type Props = { task: Task; now: Date; reason?: string; onChange: (t: Task) => void; onEdit: (t: Task) => void; onTime?: (t: Task) => void };

const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export function TaskRow({ task: t, now, reason, onChange, onEdit, onTime }: Props) {
  const picked = isPickedToday(t, now);
  const h = heat(t, now);
  return (
    <View style={[s.row, { borderLeftColor: mix(h), backgroundColor: tint(h) }, t.done && s.done]}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: t.done }} accessibilityLabel={`${t.title} 완료`}
        onPress={() => onChange({ ...t, done: !t.done })} hitSlop={8}>
        <Text style={s.check}>{t.done ? '☑' : '☐'}</Text>
      </Pressable>
      <Text style={s.level} accessibilityLabel={`중요도 ${t.level}점`}>{t.level}</Text>
      <Pressable style={s.info} onPress={() => onEdit(t)} accessibilityLabel={`${t.title} 편집`}>
        <Text style={[s.title, t.done && s.strike]}>{t.title}</Text>
        {!!reason && <Text style={s.reason}>{reason}</Text>}
        {t.at != null && t.len != null && picked && <Text style={s.meta}>{clock(t.at)}–{clock(t.at + t.len)}</Text>}
      </Pressable>
      {!!t.due && <Text style={[s.due, daysLeft(t, now) <= 3 && s.urgent]}>{dueText(t, now)}</Text>}
      {!t.done && !(picked && t.at != null) && (
        <Pressable onPress={() => onChange({ ...t, todayDate: picked ? null : dayKey(now), at: null, len: null })} hitSlop={8}
          accessibilityLabel={picked ? '오늘 선택 해제' : '오늘로 고르기'}>
          <Text style={s.star}>{picked ? '★' : '☆'}</Text>
        </Pressable>
      )}
      {!t.done && onTime && (
        <Pressable onPress={() => onTime(t)} hitSlop={8} accessibilityLabel="작업 시간 편집"><Text style={s.star}>◷</Text></Pressable>
      )}
      {!t.done && picked && t.at != null && (
        <Pressable onPress={() => onChange({ ...t, at: null, len: null })} hitSlop={8} accessibilityLabel="시간 배정 취소"><Text style={s.star}>×</Text></Pressable>
      )}
    </View>
  );
}

// 중요도와 남은 시간이 클수록 붉게
const lerp = (a: number, b: number, k: number) => Math.round(a + (b - a) * k);
const blend = (from: number[], to: number[], k: number) => `rgb(${from.map((v, i) => lerp(v, to[i], k)).join(',')})`;
const mix = (k: number) => blend([214, 220, 216], [183, 45, 54], k);
const tint = (k: number) => blend([255, 255, 255], [249, 213, 211], k);

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginVertical: 4, borderRadius: 10,
    borderWidth: 1, borderColor: color.line, borderLeftWidth: 3 },
  done: { opacity: 0.6 },
  check: { fontSize: 18, color: color.text },
  level: { width: 24, textAlign: 'center', fontWeight: '700', color: color.muted },
  info: { flex: 1, minWidth: 0 },
  title: { fontSize: 15, color: color.text },
  strike: { textDecorationLine: 'line-through' },
  reason: { fontSize: 12, color: color.danger, marginTop: 3 },
  meta: { fontSize: 12, color: color.muted, marginTop: 3 },
  due: { fontSize: 12, color: color.muted },
  urgent: { color: color.danger },
  star: { fontSize: 18, color: color.text, paddingHorizontal: 4 },
});
