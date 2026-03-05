# GUTECH Smart Parking (Expo MVP)

React Native (Expo + TypeScript) MVP for a virtual smart parking experience at GUTECH.

## Included in this MVP

- Single campus dataset (`gutech_main`) with `Zone 1` and `Zone 2`
- Local mock parking data (`src/data/gutech.parking.json`)
- GPS-based nearest available spot recommendation
- Priority fallback when GPS permission is denied
- Alternative zone suggestion when a selected zone is full
- Virtual map + real map reference (`react-native-maps`)
- Arabic/English UI localization
- External navigation handoff to Apple Maps/Google Maps
- Unit tests for parking recommendation logic

## Project structure

- `src/app` application entry flow
- `src/data` mock dataset
- `src/features/parking` repository, location, recommendation logic, components
- `src/features/map` virtual map and map legend
- `src/shared/i18n` localization setup (AR/EN)
- `src/screens` language, home, and map screens
- `tests` logic tests

## Run locally

```bash
npm install
npm run start
```

## Run tests

```bash
npm run test
```

## Calibrating the virtual map

1. Update zone polygons and entry points in `src/data/gutech.parking.json`.
2. For each spot, set accurate `location.latitude/longitude`.
3. Adjust `virtualBounds` (zone blocks) and `virtualPosition` (spot dots) to align the virtual map view.
4. Validate: selected spot in virtual map opens external navigation to correct real-world coordinates.
