import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { color } from '../theme';

export function Button({ title, kind = 'plain', ...rest }: PressableProps & { title: string; kind?: 'plain' | 'primary' | 'danger' }) {
  return (
    <Pressable accessibilityRole="button" {...rest} style={[s.btn, kind === 'primary' && s.primary, rest.disabled && { opacity: 0.45 }]}>
      <Text style={[s.text, kind === 'primary' && s.primaryText, kind === 'danger' && s.danger]}>{title}</Text>
    </Pressable>
  );
}

export const field = StyleSheet.create({
  label: { fontSize: 13, color: color.muted, marginTop: 10, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: color.line, borderRadius: 8, padding: 9, fontSize: 15, color: color.text, backgroundColor: color.card },
});

const s = StyleSheet.create({
  btn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: color.line, backgroundColor: color.card },
  primary: { backgroundColor: color.side, borderColor: color.side },
  text: { color: color.text, fontSize: 14 },
  primaryText: { color: '#fff', fontWeight: '600' },
  danger: { color: color.danger },
});
