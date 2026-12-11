// 12시간 시계로 시작·종료 시각 고르기. 시/분 버튼으로 바꿀 곳을 고르고 시계판을 돌린다.
import { useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { applyClock, dragHour, isPm, tickAt } from '@skedula/core';
import { color } from '../theme';

type Props = { value: [number, number]; onChange: (v: [number, number]) => void };
const SIZE = 210;

export function RangeClock({ value, onChange }: Props) {
  const [endpoint, setEndpoint] = useState<0 | 1>(0);
  const [unit, setUnit] = useState<0 | 1>(0);
  const live = useRef({ value, endpoint, unit, lastTick: null as number | null });
  live.current = { ...live.current, value, endpoint, unit };

  const set = (n: number, ep = live.current.endpoint, u = live.current.unit) => onChange(applyClock(live.current.value, ep, u, n));
  const point = (x: number, y: number) => {
    const { value: v, endpoint: ep, unit: u, lastTick } = live.current;
    const tick = tickAt(x - SIZE / 2, y - SIZE / 2, u);
    if (tick == null || tick === lastTick) return;
    set(u ? tick : dragHour(Math.floor(v[ep] / 60) % 24, lastTick, tick));
    live.current.lastTick = tick;
  };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => { live.current.lastTick = null; point(e.nativeEvent.locationX, e.nativeEvent.locationY); },
    onPanResponderMove: e => point(e.nativeEvent.locationX, e.nativeEvent.locationY),
    onPanResponderRelease: () => { live.current.lastTick = null; },
  }), []);

  const current = unit ? value[endpoint] % 60 : Math.floor(value[endpoint] / 60);
  const angle = (current * 360) / (unit ? 60 : 12);
  return (
    <View style={s.wrap}>
      <View style={s.fields}>
        {(['시작', '종료'] as const).map((label, i) => {
          const ep = i as 0 | 1, v = value[ep], pm = isPm(v);
          return (
            <View key={label} style={s.group}>
              <Text style={s.caption}>{label}</Text>
              <Pressable style={s.period} onPress={() => { setEndpoint(ep); setUnit(0); set((Math.floor(v / 60) + 12) % 24, ep, 0); }}
                accessibilityLabel={`${label} ${pm ? '오후' : '오전'} · 오전/오후 전환`}>
                <Text style={s.periodText}>{pm ? '오후' : '오전'}</Text>
              </Pressable>
              {([0, 1] as const).map(u => {
                const n = u ? v % 60 : Math.floor(v / 60);
                const text = u ? String(n).padStart(2, '0') : String(n % 12 || 12);
                const on = endpoint === ep && unit === u;
                return (
                  <View key={u} style={s.partRow}>
                    {u === 1 && <Text style={s.colon}>:</Text>}
                    <Pressable onPress={() => { setEndpoint(ep); setUnit(u); }} style={[s.part, on && s.partOn]}
                      accessibilityState={{ selected: on }} accessibilityLabel={`${label} ${text}${u ? '분' : '시'} 조정`}>
                      <Text style={[s.partText, on && s.partTextOn]}>{text}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>
      <View style={s.face} {...pan.panHandlers} accessibilityRole="adjustable"
        accessibilityLabel={(endpoint ? '종료' : '시작') + (unit ? ' 분' : ' 시각')}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => {
          const step = e.nativeEvent.actionName === 'increment' ? 1 : -1, count = unit ? 60 : 24;
          set((current + step + count) % count);
        }}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return (
            <Text key={i} pointerEvents="none" style={[s.mark, { left: SIZE / 2 + SIZE * 0.39 * Math.sin(a) - 14, top: SIZE / 2 - SIZE * 0.39 * Math.cos(a) - 10 }]}>
              {unit ? String(i * 5).padStart(2, '0') : String(i || 12)}
            </Text>
          );
        })}
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${angle}deg` }] }]}>
          <View style={s.hand} />
        </View>
        <View pointerEvents="none" style={s.pin} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12 },
  fields: { flexDirection: 'row', gap: 18 },
  group: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  caption: { fontSize: 12, color: color.muted, marginRight: 4 },
  period: { paddingHorizontal: 6, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: color.line },
  periodText: { fontSize: 13, color: color.text },
  partRow: { flexDirection: 'row', alignItems: 'center' },
  colon: { color: color.text, marginHorizontal: 1 },
  part: { paddingHorizontal: 6, paddingVertical: 4, borderRadius: 6 },
  partOn: { backgroundColor: color.side },
  partText: { fontSize: 17, fontWeight: '600', color: color.text, fontVariant: ['tabular-nums'] },
  partTextOn: { color: '#fff' },
  face: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  mark: { position: 'absolute', width: 28, textAlign: 'center', fontSize: 13, color: color.muted },
  hand: { position: 'absolute', left: SIZE / 2 - 1.5, top: SIZE * 0.16, width: 3, height: SIZE * 0.34, borderRadius: 2, backgroundColor: color.side },
  pin: { position: 'absolute', left: SIZE / 2 - 5, top: SIZE / 2 - 5, width: 10, height: 10, borderRadius: 5, backgroundColor: color.side },
});
