import React, { useCallback, useState } from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { Screen, Card, Btn, H, Muted, C } from '../components/ui';
import { fmtKm, fmtDur, fmtDate, monthStart, ymd } from '../lib/util';

export default function Dashboard({ navigation }) {
  const [d, setD] = useState({ km: 0, count: 0, last: null, goal: null });

  useFocusEffect(useCallback(() => {
    (async () => {
      const ms = monthStart();
      const [m, l, g] = await Promise.all([
        supabase.from('trips').select('distance_km').gte('start_time', ms.toISOString()),
        supabase.from('trips').select('*').order('start_time', { ascending: false }).limit(1),
        supabase.from('goals').select('target_km').eq('month', ymd(ms)).maybeSingle(),
      ]);
      const rows = m.data || [];
      setD({ km: rows.reduce((a, r) => a + Number(r.distance_km), 0), count: rows.length, last: l.data?.[0] || null, goal: g.data?.target_km ? Number(g.data.target_km) : null });
    })();
  }, []));

  const avg = d.count ? d.km / d.count : 0;
  const pct = d.goal ? Math.min(100, (d.km / d.goal) * 100) : 0;
  const over = d.goal && d.km > d.goal;

  return (
    <Screen>
      <Btn big title="▶  Začni vožnjo" onPress={() => navigation.navigate('ActiveTrip')} />
      <View style={{ flexDirection: 'row' }}>
        <Btn kind="ghost" title="Ročni vnos" style={{ flex: 1, marginRight: 8 }} onPress={() => navigation.navigate('ManualTrip')} />
        <Btn kind="ghost" title="Demo vožnja" style={{ flex: 1 }} onPress={() => navigation.navigate('ActiveTrip', { demo: true })} />
      </View>

      <Card>
        <H>Ta mesec</H>
        <Text style={{ fontSize: 34, fontWeight: '800', color: C.primary }}>{fmtKm(d.km)}</Text>
        <Muted>{d.count} voženj · povprečno {fmtKm(avg)} na vožnjo</Muted>
      </Card>

      <Card>
        <H>Mesečni cilj</H>
        {d.goal ? (
          <>
            <View style={{ height: 14, backgroundColor: '#e8edf7', borderRadius: 7, overflow: 'hidden', marginBottom: 6 }}>
              <View style={{ width: `${pct}%`, height: 14, backgroundColor: over ? C.danger : C.ok }} />
            </View>
            <Text style={{ color: over ? C.danger : C.text, fontWeight: over ? '700' : '400' }}>
              {over ? `⚠️ Cilj presežen! ` : ''}{fmtKm(d.km)} od {fmtKm(d.goal)} ({Math.round((d.km / d.goal) * 100)} %)
            </Text>
          </>
        ) : <Muted>Cilj nastavite v Nastavitvah.</Muted>}
      </Card>

      <Card>
        <H>Zadnja vožnja</H>
        {d.last ? (
          <TouchableOpacity onPress={() => navigation.navigate('TripDetail', { id: d.last.id })}>
            <Text style={{ fontWeight: '700', color: C.text }}>{fmtKm(d.last.distance_km)} · {d.last.purpose}</Text>
            <Muted>{fmtDate(d.last.start_time)} · {fmtDur(d.last.duration_min)}</Muted>
          </TouchableOpacity>
        ) : <Muted>Še ni voženj.</Muted>}
      </Card>
    </Screen>
  );
}
