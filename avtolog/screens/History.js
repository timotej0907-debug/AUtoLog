import React, { useCallback, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { Screen, Card, Field, Chip, Chips, Muted, C } from '../components/ui';
import { PURPOSES, fmtKm, fmtDate, fmtDur, validDate } from '../lib/util';

export default function History({ navigation }) {
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [vehicleId, setVehicleId] = useState(null);
  const [purpose, setPurpose] = useState(null);

  const load = useCallback(async () => {
    let query = supabase.from('trips').select('*, vehicles(name)').order('start_time', { ascending: false }).limit(200);
    if (validDate(from)) query = query.gte('start_time', new Date(`${from}T00:00:00`).toISOString());
    if (validDate(to)) query = query.lte('start_time', new Date(`${to}T23:59:59`).toISOString());
    if (vehicleId) query = query.eq('vehicle_id', vehicleId);
    if (purpose) query = query.eq('purpose', purpose);
    const t = q.trim().replace(/[,()%]/g, ' ');
    if (t) query = query.or(`start_label.ilike.%${t}%,end_label.ilike.%${t}%`);
    const { data } = await query;
    setTrips(data || []);
  }, [q, from, to, vehicleId, purpose]);

  useFocusEffect(useCallback(() => {
    supabase.from('vehicles').select('id,name').then(({ data }) => setVehicles(data || []));
    load();
  }, [load]));

  const toggle = (cur, v, set) => set(cur === v ? null : v);

  return (
    <Screen>
      <Field placeholder="Išči po lokaciji…" value={q} onChangeText={setQ} />
      <View style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1, marginRight: 8 }}><Field placeholder="Od (LLLL-MM-DD)" value={from} onChangeText={setFrom} /></View>
        <View style={{ flex: 1 }}><Field placeholder="Do (LLLL-MM-DD)" value={to} onChangeText={setTo} /></View>
      </View>
      <Chips>{PURPOSES.map((p) => <Chip key={p} label={p} active={purpose === p} onPress={() => toggle(purpose, p, setPurpose)} />)}</Chips>
      {vehicles.length > 1 && <Chips>{vehicles.map((v) => <Chip key={v.id} label={v.name} active={vehicleId === v.id} onPress={() => toggle(vehicleId, v.id, setVehicleId)} />)}</Chips>}

      {trips.length === 0 && <Muted>Ni voženj za izbrane filtre.</Muted>}
      {trips.map((t) => (
        <TouchableOpacity key={t.id} onPress={() => navigation.navigate('TripDetail', { id: t.id })}>
          <Card style={{ marginBottom: 10 }}>
            <Text style={{ fontWeight: '700', fontSize: 16, color: C.text }}>{fmtKm(t.distance_km)} · {t.purpose}</Text>
            <Muted>{fmtDate(t.start_time)} · {fmtDur(t.duration_min)} · {t.vehicles?.name}</Muted>
            {(t.start_label || t.end_label) && <Muted>{t.start_label || '?'} → {t.end_label || '?'}</Muted>}
          </Card>
        </TouchableOpacity>
      ))}
    </Screen>
  );
}
