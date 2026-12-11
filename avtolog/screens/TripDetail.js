import React, { useEffect, useRef, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import MapView, { Polyline, Marker } from 'react-native-maps';
import { supabase } from '../lib/supabase';
import { Screen, Card, Btn, Chip, Chips, Muted, H, C } from '../components/ui';
import { PURPOSES, fmtKm, fmtDur, fmtDate } from '../lib/util';

export default function TripDetail({ route, navigation }) {
  const { id } = route.params;
  const [trip, setTrip] = useState(null);
  const [coords, setCoords] = useState([]);
  const map = useRef(null);

  useEffect(() => {
    (async () => {
      const { data: t } = await supabase.from('trips').select('*, vehicles(name)').eq('id', id).single();
      setTrip(t);
      const { data: p } = await supabase.from('trip_points').select('latitude,longitude').eq('trip_id', id).order('recorded_at').limit(5000);
      setCoords((p || []).map((x) => ({ latitude: x.latitude, longitude: x.longitude })));
    })();
  }, [id]);

  const setPurpose = async (purpose) => {
    const { error } = await supabase.from('trips').update({ purpose }).eq('id', id);
    if (error) return Alert.alert('Napaka', error.message);
    setTrip({ ...trip, purpose });
  };
  const remove = () => Alert.alert('Izbriši vožnjo?', 'Izbrisane bodo tudi vse GPS točke.', [
    { text: 'Prekliči' },
    { text: 'Izbriši', style: 'destructive', onPress: async () => { await supabase.from('trips').delete().eq('id', id); navigation.goBack(); } },
  ]);

  if (!trip) return null;
  return (
    <Screen>
      {coords.length > 1 ? (
        <View style={{ height: 260, borderRadius: 14, overflow: 'hidden', marginBottom: 14 }}>
          <MapView ref={map} style={{ flex: 1 }} onMapReady={() => map.current?.fitToCoordinates(coords, { edgePadding: { top: 40, right: 40, bottom: 40, left: 40 }, animated: false })}>
            <Polyline coordinates={coords} strokeWidth={5} strokeColor={C.primary} />
            <Marker coordinate={coords[0]} title="Začetek" pinColor="green" />
            <Marker coordinate={coords[coords.length - 1]} title="Konec" pinColor="red" />
          </MapView>
        </View>
      ) : <Card><Muted>{trip.source === 'manual' ? 'Ročno vnesena vožnja – brez poti.' : 'Pot ni na voljo.'}</Muted></Card>}

      <Card>
        <Text style={{ fontSize: 30, fontWeight: '800', color: C.primary }}>{fmtKm(trip.distance_km)}</Text>
        <Muted>{fmtDate(trip.start_time)} · {trip.vehicles?.name}</Muted>
        <Muted>Trajanje: {fmtDur(trip.duration_min)} · Povp. hitrost: {trip.avg_speed ? `${Number(trip.avg_speed).toFixed(1).replace('.', ',')} km/h` : '–'}</Muted>
        {(trip.start_label || trip.end_label) && <Muted>{trip.start_label || '?'} → {trip.end_label || '?'}</Muted>}
      </Card>
      <Card>
        <H>Namen</H>
        <Chips>{PURPOSES.map((p) => <Chip key={p} label={p} active={trip.purpose === p} onPress={() => setPurpose(p)} />)}</Chips>
      </Card>
      <Btn kind="danger" title="Izbriši vožnjo" onPress={remove} />
    </Screen>
  );
}
