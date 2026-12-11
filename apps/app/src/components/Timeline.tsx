// 오늘 시간표: 24시간 눈금, 약속·이동·작업 블록, 현재 시각 선.
// 빈 곳을 누르면 30분, 끌면 그 범위(15분 단위)로 작업 시간을 잡는다.
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { clock, layoutEvents, rangeBetween, rangeText, snap15, type ScheduleItem } from '@skedula/core';
import { color } from '../theme';

const HOUR = 48; // 30분 = 24px
const HEIGHT = HOUR * 24;
const toY = (m: number) => (m / 60) * HOUR;
const toMin = (y: number) => snap15((y / HOUR) * 60);

type Props = { items: ScheduleItem[]; now: Date; onPick: (item: ScheduleItem) => void; onRange: (at: number, len: number) => void };

export function Timeline({ items, now, onPick, onRange }: Props) {
  const scroll = useRef<ScrollViewInstance>(null);
  const [ghost, setGhost] = useState<[number, number] | null>(null);
  const drag = useRef({ y: 0, moved: false });
  const minute = now.getHours() * 60 + now.getMinutes();
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (height) scroll.current?.scrollTo({ y: Math.max(0, toY(minute) - height * 0.45), animated: false });
  }, [height > 0]);

  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    // 휴대폰에서는 세로로 끌면 스크롤이 이긴다. 데스크톱(웹)에서는 마우스로 끌어 범위를 잡는다.
    onPanResponderTerminationRequest: () => Platform.OS !== 'web',
    onPanResponderGrant: e => {
      drag.current = { y: e.nativeEvent.locationY, moved: false };
      setGhost(rangeBetween(toMin(drag.current.y), toMin(drag.current.y)));
    },
    onPanResponderMove: (_e, g) => {
      if (Math.abs(g.dy) > 4) drag.current.moved = true;
      const a = toMin(drag.current.y), b = toMin(drag.current.y + g.dy);
      setGhost(rangeBetween(a, b));
    },
    onPanResponderRelease: (_e, g) => {
      const a = toMin(drag.current.y);
      const [at, len] = drag.current.moved ? rangeBetween(a, toMin(drag.current.y + g.dy)) : [Math.min(Math.floor((drag.current.y / HOUR) * 4) * 15, 1410), 30];
      setGhost(null); onRange(at, len);
    },
    onPanResponderTerminate: () => setGhost(null),
  }), [onRange]);

  return (
    <ScrollView ref={scroll} style={s.scroll} onLayout={e => setHeight(e.nativeEvent.layout.height)} accessibilityLabel="시간표">
      <View style={s.grid} {...pan.panHandlers}>
        {Array.from({ length: 25 }, (_, h) => (
          <View key={h} pointerEvents="none" style={[s.tick, { top: h * HOUR }]}>
            <Text style={s.tickText}>{clock(h * 60)}</Text>
          </View>
        ))}
        <View style={s.lanes} pointerEvents="box-none">
          {layoutEvents(items).map(e => (
            <Pressable key={e.key} disabled={e.done} onPress={() => onPick(e)}
              accessibilityLabel={`${e.title} · ${rangeText(e)}`}
              style={[s.event, e.fixed && s.fixed, e.buffer && s.buffer, e.done && s.done, {
                top: toY(e.at), height: Math.max(toY(e.len), 14),
                left: `${(e.lane / e.lanes) * 100}%`, width: `${(e.span / e.lanes) * 100}%`,
              }]}>
              <Text numberOfLines={2} style={[s.eventText, e.done && s.strike]}>{e.title} · {rangeText(e)}</Text>
            </Pressable>
          ))}
          {ghost && (
            <View pointerEvents="none" style={[s.ghost, { top: toY(ghost[0]), height: toY(ghost[1]) }]}>
              <Text style={s.eventText}>{rangeText({ at: ghost[0], len: ghost[1] })}</Text>
            </View>
          )}
        </View>
        <View pointerEvents="none" style={[s.now, { top: toY(minute) }]} accessibilityLabel={'현재 ' + clock(minute)} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, borderWidth: 1, borderColor: color.line, borderRadius: 12, backgroundColor: color.card },
  grid: { height: HEIGHT + 16, marginVertical: 8 },
  tick: { position: 'absolute', left: 0, right: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line, flexDirection: 'row' },
  tickText: { fontSize: 11, color: color.muted, width: 48, marginTop: -8, backgroundColor: color.card, paddingLeft: 6 },
  lanes: { position: 'absolute', left: 52, right: 8, top: 0, bottom: 0 },
  event: { position: 'absolute', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: '#dcebe2', borderWidth: 1, borderColor: '#fff', overflow: 'hidden' },
  fixed: { backgroundColor: '#e3e8f2' },
  buffer: { backgroundColor: '#f1f1ec', borderStyle: 'dashed', borderColor: color.line },
  done: { opacity: 0.55 },
  eventText: { fontSize: 12, color: color.text },
  strike: { textDecorationLine: 'line-through' },
  ghost: { position: 'absolute', left: 0, right: 0, borderRadius: 6, backgroundColor: 'rgba(56,118,162,0.18)', borderWidth: 1, borderColor: color.accent, paddingHorizontal: 6 },
  now: { position: 'absolute', left: 48, right: 0, height: 2, backgroundColor: '#b72d36' },
});
