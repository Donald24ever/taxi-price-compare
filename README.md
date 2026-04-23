# Taxi Price Compare

Compare estimated fares for **Uber**, **Bolt**, and **Zoom Taxi** side-by-side on
your phone, then tap **Book** to deep-link straight into the provider's own app
(or website) with the pickup and destination already filled in.

Built with [Expo](https://expo.dev) + React Native + TypeScript.

## Features

- Auto-detect pickup from your current GPS location (with permission).
- Type-ahead address search for pickup and destination (OpenStreetMap Nominatim).
- Real driving distance and duration from the public OSRM routing API, with a
  haversine fallback if the network request fails.
- Per-city pricing tables in **GBP (£)** for London, Manchester, Birmingham,
  Edinburgh, Glasgow, Leeds, and Bristol (easily extended — see
  `src/data/pricing.ts`).
- Side-by-side fare range for each provider, with the cheapest option
  highlighted.
- One-tap deep link: opens Uber / Bolt in their native apps when installed,
  falls back to each provider's web booking page.
- Clear in-app disclaimer that fares are estimates (since none of the three
  providers offer public pricing APIs).

## Why estimates, not live prices?

- **Uber** deprecated its public price-estimate endpoint in 2021.
- **Bolt** has never exposed a public pricing API for third parties.
- **Zoom Taxi** does not publish a developer API.

So this app reproduces each provider's published fare formula
(`base + per-km + per-min + booking fee`, clamped to each minimum fare) for
the pickup city. Tap **Book** to confirm the live, authoritative price inside
the provider's own app before you commit to a ride.

## Run it

```bash
npm install
npx expo start
```

Then press:
- `a` to open on an Android emulator / device,
- `i` to open on an iOS simulator (macOS only),
- `w` to open in a browser, or
- scan the QR code with the Expo Go app on your phone.

## Project layout

```
App.tsx                     # app entry
src/screens/HomeScreen.tsx  # main UI
src/components/             # PlaceSearch, ProviderCard
src/lib/
  location.ts               # expo-location wrapper
  geocoding.ts              # Nominatim search + reverse geocode
  routing.ts                # OSRM distance/duration (+ haversine fallback)
  pricing.ts                # fare estimation
  providers.ts              # Uber / Bolt / Zoom deep-link builders
  types.ts
src/data/pricing.ts         # per-city fare tables
```

## Extending to more cities

Add a new `CityPricing` entry to `src/data/pricing.ts` with the base fare,
per-km rate, per-minute rate, booking fee, and minimum fare for each of the
three providers in that city. The app picks the right table automatically
from the reverse-geocoded pickup city.

## Notes on provider deep links

- **Uber** — universal link `https://m.uber.com/ul/?action=setPickup&...`
  opens the Uber app if installed, or the Uber web booking page otherwise.
- **Bolt** — universal link `https://bolt.eu/ride/?...` with `pickup_*` and
  `destination_*` query parameters.
- **Zoom Taxi** — no public deep-link scheme, so we fall back to the Zoom Taxi
  website. Update `ZOOM_TAXI_WEBSITE` in `src/lib/providers.ts` if your
  region uses a different Zoom Taxi domain.
