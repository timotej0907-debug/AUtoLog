# AvtoLog (MVP)

Mobilna aplikacija za spremljanje voženj: Expo (React Native) + Supabase.

## Zagon
1. **Supabase**: ustvari projekt → SQL Editor → prilepi in zaženi `supabase/schema.sql`.
   Za lažji razvoj izklopi *Authentication → Providers → Email → Confirm email*.
2. `cp .env.example .env` in vpiši `EXPO_PUBLIC_SUPABASE_URL` ter `EXPO_PUBLIC_SUPABASE_ANON_KEY` (Settings → API). `.env` je v `.gitignore`.
3. ```
   npm install
   npx expo install --fix     # uskladi verzije paketov z Expo SDK
   npx expo start
   ```
4. Odpri v aplikaciji **Expo Go** (QR koda) na telefonu.

## Uporaba
- Registracija → Nastavitve → dodaj vozilo (+ mesečni cilj) → Domov → **Začni vožnjo**.
- **Demo vožnja** na Domov simulira pot brez prave vožnje (za predstavitev/test).
- Ročni vnos, zgodovina z iskanjem/filtri, zemljevid poti, statistika, točenja goriva (€/km).

## Struktura
- `lib/util.js` – haversine, **filter GPS šuma (F7)**, oblikovanje
- `screens/` – Auth, Dashboard, ActiveTrip, History, TripDetail, ManualTrip, Stats, Settings
- `supabase/schema.sql` – tabele, omejitve (F3, F6), RLS (F15), `delete_my_account()`

## Opombe
- Beleženje deluje, dokler je aplikacija odprta (beleženje v ozadju je izven MVP).
- Zemljevid v Expo Go deluje brez ključa; za samostojno Android različico je potreben Google Maps API ključ.
- Natančnost (≤5 %) preveri s testno vožnjo in primerjavo z števcem/zemljevidom.
