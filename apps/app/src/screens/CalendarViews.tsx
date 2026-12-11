// 캘린더의 주간·월간 보기
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { addDays, addMonths, dayKey, dueOn, monthGrid, rangeText, repeatText, scheduledItems, weekDays, weekStart,
  type Appointment, type ScheduleItem, type Task } from '@skedula/core';
import { color } from '../theme';

type Common = { tasks: Task[]; appointments: Appointment[]; now: Date; anchor: string; setAnchor: (d: string) => void };
const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const short = (k: string) => parse(k).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });

function Pager({ label, onPrev, onNext, back, onBack, prevLabel, nextLabel }: {
  label: string; onPrev: () => void; onNext: () => void; back?: string; onBack: () => void; prevLabel: string; nextLabel: string;
}) {
  return (
    <View style={s.bar}>
      <View style={s.pager}>
        <Pressable onPress={onPrev} accessibilityLabel={prevLabel} hitSlop={8}><Text style={s.arrow}>‹</Text></Pressable>
        <Text style={s.range} accessibilityLiveRegion="polite">{label}</Text>
        <Pressable onPress={onNext} accessibilityLabel={nextLabel} hitSlop={8}><Text style={s.arrow}>›</Text></Pressable>
      </View>
      {back && <Pressable onPress={onBack} style={s.back}><Text style={s.backText}>{back}</Text></Pressable>}
    </View>
  );
}

export function WeekView({ tasks, appointments, now, anchor, setAnchor, onItem, onTask, onAdd }: Common & {
  onItem: (i: ScheduleItem) => void; onTask: (t: Task) => void; onAdd: (date: string) => void;
}) {
  const today = dayKey(now), days = weekDays(anchor), [start, end] = [days[0], days[6]];
  const label = short(start) + ' – ' + (start.slice(0, 7) === end.slice(0, 7) ? Number(end.slice(-2)) + '일' : short(end));
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Pager label={label} prevLabel="이전 주" nextLabel="다음 주" onPrev={() => setAnchor(addDays(anchor, -7))} onNext={() => setAnchor(addDays(anchor, 7))}
        back={weekStart(today) !== start ? '이번 주로' : undefined} onBack={() => setAnchor(today)} />
      {days.map(date => (
        <View key={date} style={[s.day, date === today && s.isToday]}>
          <View style={s.dayLabel}>
            <Text style={s.dayNum}>{date.slice(-2)}</Text>
            <Text style={s.weekday}>{parse(date).toLocaleDateString('ko-KR', { weekday: 'short' })}</Text>
          </View>
          <View style={s.agenda}>
            {scheduledItems(appointments, tasks, date).map(i => (
              <Pressable key={i.key} onPress={() => onItem(i)} style={s.entry}>
                <Text style={[s.entryText, i.buffer && s.travel]}>
                  <Text style={s.time}>{rangeText(i)}</Text>　{i.title}{i.source?.repeat ? ' · ' + repeatText(i.source.repeat) : ''}
                </Text>
              </Pressable>
            ))}
            {dueOn(tasks, date).map(t => (
              <Pressable key={'due' + t.id} onPress={() => onTask(t)} style={s.entry}>
                <Text style={s.entryText}><Text style={s.time}>{('마감 ' + (t.dueTime ?? '')).trim()}</Text>　{t.title}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={() => onAdd(date)} accessibilityLabel={date + ' 약속 추가'} hitSlop={6}><Text style={s.add}>＋</Text></Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

export function MonthView({ tasks, appointments, now, anchor, setAnchor, onDay }: Common & { onDay: (date: string) => void }) {
  const today = dayKey(now), first = anchor.slice(0, 7) + '-01';
  const label = parse(first).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' });
  const cells = monthGrid(anchor);
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Pager label={label} prevLabel="이전 달" nextLabel="다음 달" onPrev={() => setAnchor(addMonths(anchor, -1))} onNext={() => setAnchor(addMonths(anchor, 1))}
        back={anchor.slice(0, 7) !== today.slice(0, 7) ? '이번 달로' : undefined} onBack={() => setAnchor(today)} />
      <View style={s.grid}>
        {'월화수목금토일'.split('').map(w => <Text key={w} style={s.head}>{w}</Text>)}
        {cells.map(({ date, inMonth }) => {
          const entries = [
            ...scheduledItems(appointments, tasks, date).filter(i => !i.buffer).map(i => i.title),
            ...dueOn(tasks, date).map(t => '마감 · ' + t.title),
          ];
          return (
            <Pressable key={date} onPress={() => onDay(date)} accessibilityLabel={date + ' 주간 보기'}
              style={[s.cell, !inMonth && s.outside, date === today && s.cellToday]}>
              <Text style={s.cellNum}>{Number(date.slice(-2))}</Text>
              {entries.slice(0, 2).map((e, i) => <Text key={i} numberOfLines={1} style={s.cellEntry}>{e}</Text>)}
              {entries.length > 2 && <Text style={s.more}>+{entries.length - 2}</Text>}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, paddingBottom: 40 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  pager: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  arrow: { fontSize: 24, color: color.text, paddingHorizontal: 6 },
  range: { fontSize: 14, color: color.muted, fontVariant: ['tabular-nums'] },
  back: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: color.line },
  backText: { fontSize: 13, color: color.text },
  day: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: color.line },
  isToday: { backgroundColor: '#eef3ec' },
  dayLabel: { width: 36, alignItems: 'center' },
  dayNum: { fontSize: 17, fontWeight: '700', color: color.text },
  weekday: { fontSize: 11, color: color.muted },
  agenda: { flex: 1, gap: 4 },
  entry: { paddingVertical: 2 },
  entryText: { fontSize: 14, color: color.text },
  time: { fontVariant: ['tabular-nums'], color: color.muted },
  travel: { color: color.muted, fontStyle: 'italic' },
  add: { fontSize: 18, color: color.muted, paddingHorizontal: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  head: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 12, color: color.muted, paddingVertical: 4 },
  cell: { width: `${100 / 7}%`, minHeight: 78, padding: 4, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line, backgroundColor: color.card },
  outside: { opacity: 0.45 },
  cellToday: { backgroundColor: '#eef3ec' },
  cellNum: { fontSize: 13, fontWeight: '700', color: color.text },
  cellEntry: { fontSize: 11, color: color.text },
  more: { fontSize: 11, color: color.muted },
});
