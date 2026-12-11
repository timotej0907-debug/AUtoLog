import React from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet } from 'react-native';

export const C = { bg: '#f4f6fa', card: '#fff', primary: '#1e6bff', text: '#14213d', muted: '#6b7690', danger: '#d62839', ok: '#2a9d57', border: '#dde3ee' };

export function Screen({ children, style }) {
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={[{ padding: 16, paddingBottom: 40 }, style]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}
export const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;
export const H = ({ children }) => <Text style={s.h}>{children}</Text>;
export const Muted = ({ children, style }) => <Text style={[{ color: C.muted }, style]}>{children}</Text>;

export function Btn({ title, onPress, kind = 'primary', big, disabled, style }) {
  const bg = kind === 'primary' ? C.primary : kind === 'danger' ? C.danger : kind === 'ok' ? C.ok : '#e8edf7';
  const color = kind === 'ghost' ? C.primary : '#fff';
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.8}
      style={[s.btn, { backgroundColor: bg, paddingVertical: big ? 28 : 14, opacity: disabled ? 0.5 : 1 }, style]}>
      <Text style={{ color, fontSize: big ? 24 : 16, fontWeight: '700' }}>{title}</Text>
    </TouchableOpacity>
  );
}
export function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.chip, active && { backgroundColor: C.primary, borderColor: C.primary }]}>
      <Text style={{ color: active ? '#fff' : C.text }}>{label}</Text>
    </TouchableOpacity>
  );
}
export const Chips = ({ children }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>{children}</View>;
export function Field({ label, ...props }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={{ color: C.muted, marginBottom: 4 }}>{label}</Text> : null}
      <TextInput placeholderTextColor="#9aa4b8" style={s.input} {...props} />
    </View>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: C.border },
  h: { fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 8 },
  btn: { borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginBottom: 10 },
  chip: { borderWidth: 1, borderColor: C.border, backgroundColor: '#fff', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, marginRight: 8, marginBottom: 8 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 12, fontSize: 16, color: C.text },
});
