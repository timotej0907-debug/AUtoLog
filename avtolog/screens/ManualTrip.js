import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { Screen, Btn, Field, Chip, Chips, Muted } from '../components/ui';
import { PURPOSES, ymd, validDate, num } from '../lib/util';

export default function ManualTrip({ navigation }) {
  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState(null);
  const [date, setDate] = useState(ymd(new Date()));
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [km, setKm] = useState('');
  const [purpose, setPurpose] = useState('drugo');

  useEffect(() => { supabase.from('vehicles').select('*').order('created_at').then(({ data }) => { setVehicles(data || []); setVehicleId(data?.[0]?.id || null); }); }, []);

  const save = async () => {
    const k = num(km);
    if (!vehicleId) return Alert.alert('Napaka', 'Najprej dodajte vozilo v Nastavitvah.');
    if (!validDate(date)) return Alert.alert('Napaka', 'Datum vnesite kot LLLL-MM-DD.');
    if (!(k > 0 && k < 3000)) return Alert.alert('Napaka', 'Kilometri morajo biti večji od 0 in manjši od 3000.');
    const { error } = await supabase.from('trips').insert({
      vehicle_id: vehicleId, start_time: new Date(`${date}T12:00:00`).toISOString(), distance_km: k, purpose,
      start_label: from.trim() || null, end_label: to.trim() || null, source: 'manual',
    });
    if (error) return Alert.alert('Napaka', error.message);
    navigation.goBack();
  };

  return (
    <Screen>
      <Field label="Datum (LLLL-MM-DD)" value={date} onChangeText={setDate} />
      <Field label="Začetna lokacija" value={from} onChangeText={setFrom} />
      <Field label="Končna lokacija" value={to} onChangeText={setTo} />
      <Field label="Kilometri" value={km} onChangeText={setKm} keyboardType="decimal-pad" />
      <Muted style={{ marginBottom: 6 }}>Namen</Muted>
      <Chips>{PURPOSES.map((p) => <Chip key={p} label={p} active={purpose === p} onPress={() => setPurpose(p)} />)}</Chips>
      <Muted style={{ marginBottom: 6 }}>Vozilo</Muted>
      <Chips>{vehicles.map((v) => <Chip key={v.id} label={v.name} active={vehicleId === v.id} onPress={() => setVehicleId(v.id)} />)}</Chips>
      <Btn title="Shrani vožnjo" onPress={save} />
    </Screen>
  );
}
