import React, { useEffect, useRef, useState } from 'react';
import { Alert, Text, View, ActivityIndicator } from 'react-native';
import MapView, { Polyline, Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { supabase } from '../lib/supabase';
import { Btn, Card, Chip, Chips, H, Muted, C } from '../components/ui';
import { acceptPoint, PURPOSES, fmtKm, fmtDur } from '../lib/util';

const DEMO_START = { latitude: 45.5469, longitude: 13.7294 }; // Koper

export default function ActiveTrip({ navigation, route }) {
  const demo = !!route.params?.demo;
  const [coords, setCoords] = useState([]);
  const [km, setKm] = useState(0);
  const [tick, setTick] = useState(Date.now());
  const [finishing, setFinishing] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState(null);
  const [purpose, setPurpose] = useState('drugo');
  const [saving, setSaving] = useState(false);
  const [finalMin, setFinalMin] = useState(0);

  const pts = useRef([]);           // sprejete točke
  const meters = useRef(0);
  const sub = useRef(null);
  const timer = useRef(null);
  const map = useRef(null);
  const startTs = useRef(Date.now());

  const onPoint = (p) => {
    const prev = pts.current[pts.current.length - 1];
    const { ok, d } = acceptPoint(prev, p);
    if (!ok) return;
    pts.current.push(p);
    meters.current += d;
    setKm(meters.current / 1000);
    setCoords(pts.current.map(({ latitude, longitude }) => ({ latitude, longitude })));
    map.current?.animateCamera({ center: { latitude: p.latitude, longitude: p.longitude }, zoom: 16 });
  };

  const stopSources = () => { sub.current?.remove(); sub.current = null; clearInterval(timer.current); };

  useEffect(() => {
    const clock = setInterval(() => setTick(Date.now()), 1000);
    (async () => {
      const { data } = await supabase.from('vehicles').select('*').order('created_at');
      setVehicles(data || []); setVehicleId(data?.[0]?.id || null);

      if (demo) { // simulirana pot: 5 s na korak, ~30 km/h
        let i = 0, lat = DEMO_START.latitude, lon = DEMO_START.longitude, ts = Date.now();
        startTs.current = ts;
        timer.current = setInterval(() => {
          i++; ts += 5000;
          lat += 0.0004 + Math.sin(i / 8) * 0.0001; lon += 0.0004 + Math.cos(i / 6) * 0.0001;
          onPoint({ latitude: lat, longitude: lon, accuracy: 5, speed: 8.5, timestamp: ts });
        }, 700);
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Dovoljenje zavrnjeno', 'Brez dostopa do lokacije vožnje ni mogoče beležiti. Vožnjo lahko vnesete ročno.');
        navigation.replace('ManualTrip');
        return;
      }
      startTs.current = Date.now();
      sub.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 3000, distanceInterval: 10 }, // zmerno vzorčenje (baterija)
        (l) => onPoint({ latitude: l.coords.latitude, longitude: l.coords.longitude, accuracy: l.coords.accuracy, speed: l.coords.speed, timestamp: l.timestamp })
      );
    })();
    return () => { clearInterval(clock); stopSources(); };
  }, []);

  const first = pts.current[0], last = pts.current[pts.current.length - 1];
  const elapsedMin = first && last && demo ? (last.timestamp - first.timestamp) / 60000 : (tick - startTs.current) / 60000;

  const finish = () => { stopSources(); setFinalMin(elapsedMin); setFinishing(true); };

  const discard = () => navigation.goBack();

  const save = async () => {
    if (!vehicleId) return Alert.alert('Ni vozila', 'Najprej dodajte vozilo v Nastavitvah.');
    if (km < 0.05) return Alert.alert('Prekratka vožnja', 'Prevoženih je manj kot 50 m. Vožnja ne bo shranjena.', [{ text: 'V redu', onPress: discard }]);
    setSaving(true);
    const startT = new Date(first.timestamp), endT = new Date(last.timestamp);
    const durMin = Math.max(1 / 60, (last.timestamp - first.timestamp) / 60000);
    const { data: trip, error } = await supabase.from('trips').insert({
      vehicle_id: vehicleId, start_time: startT.toISOString(), end_time: endT.toISOString(),
      distance_km: Number(km.toFixed(2)), duration_min: Number(durMin.toFixed(1)), avg_speed: Number((km / (durMin / 60)).toFixed(1)),
      purpose, start_label: 'GPS začetek', end_label: 'GPS konec', source: 'gps',
    }).select().single();
    if (error) { setSaving(false); return Alert.alert('Napaka pri shranjevanju', error.message); }
    const rows = pts.current.map((p) => ({ trip_id: trip.id, latitude: p.latitude, longitude: p.longitude, recorded_at: new Date(p.timestamp).toISOString(), speed: p.speed }));
    for (let i = 0; i < rows.length; i += 500) {
      const { error: e2 } = await supabase.from('trip_points').insert(rows.slice(i, i + 500));
      if (e2) { setSaving(false); return Alert.alert('Napaka pri shranjevanju točk', e2.message); }
    }
    setSaving(false);
    navigation.replace('TripDetail', { id: trip.id });
  };

  if (finishing) {
    return (
      <View style={{ flex: 1, padding: 16, backgroundColor: C.bg }}>
        <Card>
          <H>Vožnja končana</H>
          <Text style={{ fontSize: 28, fontWeight: '800', color: C.primary }}>{fmtKm(km)}</Text>
          <Muted>{fmtDur(finalMin)} · povprečno {finalMin > 0 ? (km / (finalMin / 60)).toFixed(1).replace('.', ',') : '–'} km/h</Muted>
        </Card>
        <Card>
          <Text style={{ color: C.muted, marginBottom: 6 }}>Namen</Text>
          <Chips>{PURPOSES.map((p) => <Chip key={p} label={p} active={purpose === p} onPress={() => setPurpose(p)} />)}</Chips>
          <Text style={{ color: C.muted, marginVertical: 6 }}>Vozilo</Text>
          {vehicles.length ? <Chips>{vehicles.map((v) => <Chip key={v.id} label={v.name} active={vehicleId === v.id} onPress={() => setVehicleId(v.id)} />)}</Chips>
            : <Muted>Ni vozil – dodajte jih v Nastavitvah in nato ponovite.</Muted>}
        </Card>
        {saving ? <ActivityIndicator /> : <>
          <Btn kind="ok" big title="Shrani vožnjo" onPress={save} />
          <Btn kind="ghost" title="Zavrži" onPress={() => Alert.alert('Zavrži vožnjo?', '', [{ text: 'Prekliči' }, { text: 'Zavrži', style: 'destructive', onPress: discard }])} />
        </>}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapView ref={map} style={{ flex: 1 }} showsUserLocation={!demo}
        initialRegion={{ ...DEMO_START, latitudeDelta: 0.02, longitudeDelta: 0.02 }}>
        <Polyline coordinates={coords} strokeWidth={5} strokeColor={C.primary} />
        {coords[0] && <Marker coordinate={coords[0]} title="Začetek" pinColor="green" />}
      </MapView>
      <View style={{ padding: 16, backgroundColor: C.bg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 }}>
          <View style={{ alignItems: 'center' }}><Text style={{ fontSize: 30, fontWeight: '800', color: C.primary }}>{fmtKm(km)}</Text><Muted>razdalja</Muted></View>
          <View style={{ alignItems: 'center' }}><Text style={{ fontSize: 30, fontWeight: '800', color: C.text }}>{fmtDur(elapsedMin)}</Text><Muted>čas{demo ? ' (demo)' : ''}</Muted></View>
        </View>
        <Btn kind="danger" big title="■  Končaj vožnjo" onPress={finish} />
      </View>
    </View>
  );
}
