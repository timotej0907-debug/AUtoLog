import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';
import { Screen, Card, Btn, Field, C } from '../components/ui';

export default function AuthScreen() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(e)) return Alert.alert('Napaka', 'Vnesite veljaven e-naslov.');
    if (password.length < 8) return Alert.alert('Napaka', 'Geslo mora imeti vsaj 8 znakov.');
    setBusy(true);
    const { data, error } = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email: e, password })
      : await supabase.auth.signUp({ email: e, password });
    setBusy(false);
    if (error) return Alert.alert('Napaka', error.message);
    if (mode === 'register' && !data.session) Alert.alert('Registracija uspela', 'Potrdite e-naslov preko povezave v e-pošti in se prijavite.');
  };

  return (
    <Screen style={{ paddingTop: 80 }}>
      <Text style={{ fontSize: 36, fontWeight: '800', color: C.primary, textAlign: 'center' }}>🚗 AvtoLog</Text>
      <Text style={{ textAlign: 'center', color: C.muted, marginBottom: 24 }}>Spremljanje voženj, kilometrov in stroškov</Text>
      <Card>
        <Field label="E-naslov" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Field label="Geslo (vsaj 8 znakov)" value={password} onChangeText={setPassword} secureTextEntry />
        <Btn title={mode === 'login' ? 'Prijava' : 'Registracija'} onPress={submit} disabled={busy} />
        <Btn kind="ghost" title={mode === 'login' ? 'Nimam računa – registracija' : 'Že imam račun – prijava'}
          onPress={() => setMode(mode === 'login' ? 'register' : 'login')} />
      </Card>
    </Screen>
  );
}
