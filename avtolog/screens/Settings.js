import React, { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { Screen, Card, Btn, Field, Chip, Chips, H, Muted, C } from '../components/ui';
import { FUELS, fmtKm, monthStart, ymd, num } from '../lib/util';

export default function Settings() {
  const [vehicles, setVehicles] = useState([]);
  const [name, setName] = useState('');
  const [fuel, setFuel] = useState('bencin');
  const [cons, setCons] = useState('');
  const [goal, setGoal] = useState('');
  const [curGoal, setCurGoal] = useState(null);

  const load = useCallback(async () => {
    const [v, g] = await Promise.all([
      supabase.from('vehicles').select('*').order('created_at'),
      supabase.from('goals').select('target_km').eq('month', ymd(monthStart())).maybeSingle(),
    ]);
    setVehicles(v.data || []); setCurGoal(g.data?.target_km ?? null);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const addVehicle = async () => {
    const c = num(cons);
    if (!name.trim() || name.trim().length > 50) return Alert.alert('Napaka', 'Ime vozila je obvezno (do 50 znakov).');
    if (!(c >= 1 && c <= 30)) return Alert.alert('Napaka', 'Poraba mora biti med 1 in 30 l/100 km.');
    const { error } = await supabase.from('vehicles').insert({ name: name.trim(), fuel_type: fuel, avg_consumption: c });
    if (error) return Alert.alert('Napaka', error.message);
    setName(''); setCons(''); load();
  };
  const delVehicle = (v) => Alert.alert(`Izbriši ${v.name}?`, 'Izbrisane bodo tudi vse vožnje in točenja tega vozila.', [
    { text: 'Prekliči' }, { text: 'Izbriši', style: 'destructive', onPress: async () => { await supabase.from('vehicles').delete().eq('id', v.id); load(); } },
  ]);

  const saveGoal = async () => {
    const g = num(goal);
    if (!(g > 0)) return Alert.alert('Napaka', 'Cilj mora biti večji od 0.');
    const { error } = await supabase.from('goals').upsert({ month: ymd(monthStart()), target_km: g }, { onConflict: 'user_id,month' });
    if (error) return Alert.alert('Napaka', error.message);
    setGoal(''); load();
  };

  const delTrips = () => Alert.alert('Izbriši vse vožnje?', 'Odstranjene bodo vse vožnje in GPS točke.', [
    { text: 'Prekliči' }, { text: 'Izbriši', style: 'destructive', onPress: async () => {
      const { error } = await supabase.from('trips').delete().not('id', 'is', null);
      Alert.alert(error ? 'Napaka' : 'Izbrisano', error?.message || 'Vse vožnje so izbrisane.');
    } },
  ]);
  const delAccount = () => Alert.alert('Izbriši račun?', 'Trajno bodo izbrisani račun in vsi podatki.', [
    { text: 'Prekliči' }, { text: 'Izbriši račun', style: 'destructive', onPress: async () => {
      const { error } = await supabase.rpc('delete_my_account');
      if (error) return Alert.alert('Napaka', error.message);
      await supabase.auth.signOut();
    } },
  ]);

  return (
    <Screen>
      <Card>
        <H>Mesečni cilj</H>
        <Muted style={{ marginBottom: 8 }}>{curGoal ? `Trenutni cilj: ${fmtKm(curGoal)}` : 'Cilj še ni nastavljen.'}</Muted>
        <Field label="Cilj (km) za ta mesec" value={goal} onChangeText={setGoal} keyboardType="decimal-pad" />
        <Btn title="Shrani cilj" onPress={saveGoal} />
      </Card>

      <Card>
        <H>Vozila</H>
        {vehicles.map((v) => (
          <View key={v.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ color: C.text }}>{v.name} · {v.fuel_type} · {v.avg_consumption} l/100 km</Text>
            <Text style={{ color: C.danger, padding: 6 }} onPress={() => delVehicle(v)}>Izbriši</Text>
          </View>
        ))}
        <Field label="Ime vozila" value={name} onChangeText={setName} maxLength={50} />
        <Chips>{FUELS.map((f) => <Chip key={f} label={f} active={fuel === f} onPress={() => setFuel(f)} />)}</Chips>
        <Field label="Povprečna poraba (l/100 km)" value={cons} onChangeText={setCons} keyboardType="decimal-pad" />
        <Btn title="Dodaj vozilo" onPress={addVehicle} />
      </Card>

      <Card>
        <H>Zasebnost in račun</H>
        <Muted style={{ marginBottom: 10 }}>Lokacija se beleži samo med vožnjo, ki jo začnete, in se ne deli z drugimi.</Muted>
        <Btn kind="ghost" title="Izbriši vse vožnje" onPress={delTrips} />
        <Btn kind="danger" title="Izbriši račun" onPress={delAccount} />
        <Btn kind="ghost" title="Odjava" onPress={() => supabase.auth.signOut()} />
      </Card>
    </Screen>
  );
}
