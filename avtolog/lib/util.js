export const PURPOSES = ['služba', 'šola', 'prosti čas', 'drugo'];
export const FUELS = ['bencin', 'dizel', 'plin', 'hibrid'];

// --- GPS ---
export function haversine(a, b) { // metri
  const R = 6371000, rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude), dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// F7: filtriranje GPS šuma. Vrne razdaljo v metrih (0 = točko zavrni).
export function acceptPoint(prev, p) {
  if (p.accuracy && p.accuracy > 30) return { ok: false, d: 0 };   // preslaba natančnost
  if (!prev) return { ok: true, d: 0 };
  const d = haversine(prev, p);
  const minMove = Math.max(10, (p.accuracy || 0) / 2);              // avto stoji → šum
  if (d < minMove) return { ok: false, d: 0 };
  const dt = (p.timestamp - prev.timestamp) / 1000;
  if (dt > 0 && d / dt > 70) return { ok: false, d: 0 };            // nemogoč skok (>250 km/h)
  return { ok: true, d };
}

// --- oblikovanje ---
export const fmtKm = (n) => `${Number(n || 0).toFixed(1).replace('.', ',')} km`;
export const fmtEur = (n) => `${Number(n || 0).toFixed(2).replace('.', ',')} €`;
export const fmtDur = (min) => {
  if (min == null) return '–';
  const m = Math.round(min);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
};
export const fmtDate = (iso) => {
  const d = new Date(iso);
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`;
};
export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const monthStart = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1);
export const monthKey = (d) => ymd(monthStart(new Date(d))).slice(0, 7);
export const validDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s));
export const num = (s) => Number(String(s).replace(',', '.'));
export const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'];
