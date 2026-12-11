// 약속 추가·편집: 이름, 날짜, 시작·종료, 반복, 이동 시간. 반복 약속은 전체를 함께 바꾼다.
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { clock, newAppointment, type Appointment } from '@skedula/core';
import { Button, field } from './ui';
import { color } from '../theme';

type Props = { open: boolean; appt: Appointment | null; date: string; onSave: (a: Appointment) => void; onDelete: (a: Appointment) => void; onClose: () => void };
const DATE = /^\d{4}-\d{2}-\d{2}$/, TIME = /^([01]\d|2[0-3]):[0-5]\d$|^24:00$/;
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const REPEATS: [Appointment['repeat'], string][] = [['', '한 번'], ['daily', '매일'], ['weekly', '매주']];

export function AppointmentEditor({ open, appt, date, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(date);
  const [start, setStart] = useState('10:00');
  const [end, setEnd] = useState('11:00');
  const [repeat, setRepeat] = useState<Appointment['repeat']>('');
  const [travel, setTravel] = useState('0');
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!open) return;
    setTitle(appt?.title ?? ''); setDay(appt?.date ?? date);
    setStart(clock(appt?.at ?? 600)); setEnd(clock(appt ? appt.at + appt.len : 660));
    setRepeat(appt?.repeat ?? ''); setTravel(String(appt?.travel ?? 0)); setError(''); setConfirming(false);
  }, [open]);

  const save = () => {
    if (!title.trim()) return setError('이름을 적어 주세요.');
    if (!DATE.test(day)) return setError('날짜는 2026-12-31처럼 적어 주세요.');
    if (!TIME.test(start) || !TIME.test(end)) return setError('시각은 15:00처럼 적어 주세요.');
    const at = toMin(start), len = toMin(end) - at, mins = Number(travel);
    if (len <= 0) return setError('같은 날의 더 늦은 종료 시각을 선택하세요.');
    if (!Number.isInteger(mins) || mins < 0 || mins > 720) return setError('이동 시간은 0–720분으로 적어 주세요.');
    const fields = { title: title.trim(), date: day, at, len, repeat, travel: mins };
    onSave(appt ? { ...appt, ...fields } : newAppointment(fields));
    onClose();
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={s.card} accessibilityViewIsModal>
          <Text style={s.heading}>{appt ? (appt.repeat ? '반복 일정 전체 편집' : '약속 편집') : '새 약속'}</Text>
          <Text style={field.label}>이름</Text>
          <TextInput style={field.input} value={title} onChangeText={setTitle} maxLength={100} autoFocus accessibilityLabel="약속 이름" />
          <Text style={field.label}>날짜</Text>
          <TextInput style={field.input} value={day} onChangeText={setDay} placeholder="2026-12-31" accessibilityLabel="날짜" />
          <View style={s.pair}>
            <View style={s.flex}><Text style={field.label}>시작</Text>
              <TextInput style={field.input} value={start} onChangeText={setStart} placeholder="10:00" accessibilityLabel="시작" /></View>
            <View style={s.flex}><Text style={field.label}>종료</Text>
              <TextInput style={field.input} value={end} onChangeText={setEnd} placeholder="11:00" accessibilityLabel="종료" /></View>
          </View>
          <View style={s.pair}>
            <View style={s.flex}><Text style={field.label}>반복</Text>
              <View style={s.seg}>{REPEATS.map(([v, label]) => (
                <Pressable key={label} onPress={() => setRepeat(v)} style={[s.segItem, repeat === v && s.segOn]} accessibilityState={{ selected: repeat === v }}>
                  <Text style={[s.segText, repeat === v && s.segTextOn]}>{label}</Text>
                </Pressable>))}</View></View>
            <View style={s.flex}><Text style={field.label}>이동 시간(분)</Text>
              <TextInput style={field.input} value={travel} onChangeText={setTravel} keyboardType="number-pad" accessibilityLabel="이동 시간(분)" /></View>
          </View>
          {!!error && <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text>}
          {confirming && appt && (
            <View style={s.confirm}>
              <Text style={s.error}>{appt.repeat ? '반복 일정 전체를 삭제할까요?' : '약속을 삭제할까요?'}</Text>
              <Button title="삭제" kind="danger" onPress={() => { onDelete(appt); onClose(); }} />
              <Button title="그대로 두기" onPress={() => setConfirming(false)} />
            </View>
          )}
          <View style={s.footer}>
            {appt && !confirming && <Button title="삭제" kind="danger" onPress={() => setConfirming(true)} />}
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
  pair: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: color.line, borderRadius: 8, overflow: 'hidden' },
  segItem: { flex: 1, paddingVertical: 9, alignItems: 'center', backgroundColor: color.card },
  segOn: { backgroundColor: color.side },
  segText: { fontSize: 13, color: color.text },
  segTextOn: { color: '#fff' },
  error: { color: color.danger, marginTop: 10 },
  confirm: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8 },
  footer: { flexDirection: 'row', gap: 8, marginTop: 18, alignItems: 'center' },
});
