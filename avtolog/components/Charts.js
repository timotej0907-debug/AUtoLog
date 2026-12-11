import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { C } from './ui';

export function BarChart({ data }) { // [{label, value}]
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 160, justifyContent: 'space-around' }}>
      {data.map((d) => (
        <View key={d.label} style={{ alignItems: 'center', flex: 1 }}>
          <Text style={{ fontSize: 11, color: C.muted }}>{Math.round(d.value)}</Text>
          <View style={{ width: 24, height: Math.max(2, (d.value / max) * 110), backgroundColor: C.primary, borderRadius: 4, marginVertical: 4 }} />
          <Text style={{ fontSize: 12, color: C.text }}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}

const COLORS = ['#1e6bff', '#2a9d57', '#f4a261', '#9b5de5'];
export function PieChart({ data }) { // [{label, value}]
  const total = data.reduce((a, d) => a + d.value, 0);
  if (!total) return <Text style={{ color: C.muted }}>Ni podatkov.</Text>;
  const r = 60, cx = 70, cy = 70;
  let angle = -Math.PI / 2;
  const nonZero = data.filter((d) => d.value > 0);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Svg width={140} height={140}>
        {nonZero.length === 1 ? (
          <Circle cx={cx} cy={cy} r={r} fill={COLORS[data.indexOf(nonZero[0]) % 4]} />
        ) : (
          nonZero.map((d) => {
            const a2 = angle + (d.value / total) * 2 * Math.PI;
            const p = (a) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
            const path = `M${cx} ${cy} L${p(angle)} A${r} ${r} 0 ${a2 - angle > Math.PI ? 1 : 0} 1 ${p(a2)} Z`;
            angle = a2;
            return <Path key={d.label} d={path} fill={COLORS[data.indexOf(d) % 4]} />;
          })
        )}
      </Svg>
      <View style={{ marginLeft: 16 }}>
        {data.map((d, i) => (
          <View key={d.label} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS[i % 4], marginRight: 8 }} />
            <Text style={{ color: C.text }}>{d.label}: {Math.round((d.value / total) * 100)} %</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
