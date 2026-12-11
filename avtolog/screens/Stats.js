import React, { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { Screen, Card, Btn, Field, Chip, Chips, H, Muted, C } from '../components/ui';
import { BarChart, PieChart } from '../components/Charts';
import { PURPOSES, MONTHS, fmtKm, fmtEur, ymd, validDate, num, monthKey } from '../lib/util';

export default function Stats() {
  const [months, setMonths] = useState([]);   // [{key,label,km,cost}]
  const [byPurpose, setByPurpose] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState(null);
  const [liters, setLiters] = useState('');
  const [price, setPrice] = useState('');
  const [date, setDate] = useState(ymd(new Date()));

  const load = useCallback(async () => {
    const now = new Date();
    const keys = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 5 + i, 1));
    const since = keys[0];
    const [t, f, v] = await Promise.all([
      supabase.from('trips').select('distance_km,start_time,purpose').gte('start_time', since.toISOString()),
      supabase.from('fuel_logs').select('liters,price_per_liter,date').gte('date', ymd(since)),
      supabase.from('vehicles').select('id,name').order('created_at'),
    ]);
    const km = {}, cost = {}, pur = {};
    (t.data || []).forEach((r) => { const k = monthKey(r.start_time); km[k] = (km[k] || 0) + Number(r.distance_km); pur[r.purpose] = (pur[r.purpose] || 0) + Number(r.distance_km); });
    (f.data || []).forEach((r) => { const k = r.date.slice(0, 7); cost[k] = (cost[k] || 0) + Number(r.liters) * Number(r.price_per_liter); });
    setMonths(keys.map((d) => { const k = ymd(d).slice(0, 7); return { key: k, label: MONTHS[d.getMonth()], km: km[k] || 0, cost: cost[k] || 0 }; }));
    setByPurpose(PURPOSES.map((p) => ({ label: p, value: pur[p] || 0 })));
    setVehicles(v.data || []);
    setVehicleId((cur) => cur || v.data?.[0]?.id || null);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const addFuel = async () => {
    const l = num(liters), p = num(price);
    if (!vehicleId) return Alert.alert('Napaka', 'Najprej dodajte vozilo v Nastavitvah.');
    if (!(l > 0 && l < 500) || !(p > 0 && p < 20)) return Alert.alert('Napaka', 'Vnesite veljavno količino (l) in ceno (€/l).');
    if (!validDate(date)) return Alert.alert('Napaka', 'Datum vnesite kot LLLL-MM-DD.');
    const { error } = await supabase.from('fuel_logs').insert({ vehicle_id: vehicleId, liters: l, price_per_liter: p, date });
    if (error) return Alert.alert('Napaka', error.message);
    setLiters(''); setPrice(''); load();
  };

  const cur = months[months.length - 1];
  const perKm = cur && cur.km > 0 ? cur.cost / cur.km : null;

  return (
    <Screen>
      <Card>
        <H>Kilometri po mesecih</H>
        <BarChart data={months.map((m) => ({ label: m.label, value: m.km }))} />
      </Card>
      <Card>
        <H>Razdelitev po namenu (6 mesecev)</H>
        <PieChart data={byPurpose} />
      </Card>

      <Card>
        <H>Stroški goriva</H>
        <Text style={{ fontSize: 28, fontWeight: '800', color: C.primary }}>{perKm != null ? `${perKm.toFixed(3).replace('.', ',')} €/km` : '– €/km'}</Text>
        <Muted>Ta mesec: {fmtEur(cur?.cost)} za {fmtKm(cur?.km)}</Muted>
        <View style={{ marginTop: 10 }}>
          {months.slice().reverse().map((m) => (
            <Muted key={m.key}>{m.label}: {fmtEur(m.cost)}{m.km > 0 && m.cost > 0 ? ` · ${(m.cost / m.km).toFixed(3).replace('.', ',')} €/km` : ''}</Muted>
          ))}
        </View>
      </Card>

      <Card>
        <H>Vnos točenja</H>
        <Chips>{vehicles.map((v) => <Chip key={v.id} label={v.name} active={vehicleId === v.id} onPress={() => setVehicleId(v.id)} />)}</Chips>
        <Field label="Litri" value={liters} onChangeText={setLiters} keyboardType="decimal-pad" />
        <Field label="Cena (€/l)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
        <Field label="Datum (LLLL-MM-DD)" value={date} onChangeText={setDate} />
        <Btn title="Dodaj točenje" onPress={addFuel} />
      </Card>
    </Screen>
  );
}
