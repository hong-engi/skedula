// 계정: 이메일로 받은 6자리 코드로 로그인해 기기끼리 같은 목록을 쓴다.
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { SyncState } from '../lib/store';
import { Button, field } from '../components/ui';
import { s } from './TodayScreen';

const SYNC_TEXT: Record<SyncState, string> = {
  local: '이 기기에만 저장하고 있어요. 동기화하려면 Supabase 설정이 필요해요.',
  'signed-out': '로그인하면 데스크톱과 모바일이 같은 목록을 써요.',
  syncing: '맞추는 중…', synced: '모든 기기와 맞췄어요.', error: '동기화하지 못했어요. 잠시 뒤 다시 시도해 주세요.',
};

export function AccountScreen({ session, sync, refresh }: { session: Session | null; sync: SyncState; refresh: () => void }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState('');

  const send = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim() });
    if (error) setMsg('코드를 보내지 못했어요: ' + error.message); else { setSent(true); setMsg('메일로 온 6자리 코드를 적어 주세요.'); }
  };
  const verify = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    setMsg(error ? '코드가 맞지 않아요.' : '');
  };

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h2}>동기화</Text>
      <Text style={s.muted}>{SYNC_TEXT[sync]}</Text>
      {supabase && session && (
        <View style={[s.empty, { marginTop: 12 }]}>
          <Text style={s.muted}>{session.user.email}</Text>
          <Button title="지금 맞추기" onPress={refresh} />
          <Button title="로그아웃" onPress={() => supabase?.auth.signOut()} />
        </View>
      )}
      {supabase && !session && (
        <View style={{ marginTop: 12, maxWidth: 360 }}>
          <Text style={field.label}>이메일</Text>
          <TextInput style={field.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" accessibilityLabel="이메일" />
          {sent && <>
            <Text style={field.label}>코드</Text>
            <TextInput style={field.input} value={code} onChangeText={setCode} keyboardType="number-pad" accessibilityLabel="로그인 코드" />
          </>}
          <View style={[s.addRow, { flexDirection: 'row', gap: 8 }]}>
            <Button title={sent ? '코드 다시 받기' : '코드 받기'} onPress={send} />
            {sent && <Button title="로그인" kind="primary" onPress={verify} />}
          </View>
        </View>
      )}
      {!!msg && <Text style={[s.muted, { marginTop: 10 }]}>{msg}</Text>}
    </ScrollView>
  );
}
