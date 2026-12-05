# Hindu Calendar (हिन्दू पंचांग) — 2027

A fully offline digital version of a printed Hindu calendar, built with Expo (SDK 58), Expo Router and TypeScript.
The bundled photos of each month's front and back pages are the source of truth. The app does no Panchang calculation, has no backend, and makes no network calls.

## Run

```bash
npm install
npx expo start        # then press a (Android), i (iOS) or scan the QR code with Expo Go
```

Checks: `npm run typecheck`, `npx expo lint`, `npx expo-doctor`.

## Structure

```
app/
  _layout.tsx         Root stack + gesture handler root
  index.tsx           Home: logo, year, 3-column month grid
  month/[id].tsx      Month detail: Front/Back tabs, zoom viewer, prev/next
components/
  MonthCard.tsx       Grid card (thumbnail + name)
  CalendarTabs.tsx    Front / Back segmented tabs
  CalendarViewer.tsx  Horizontal pager for the two sides (locks while zoomed)
  ZoomableImage.tsx   Pinch, double-tap zoom and pan (Gesture Handler v3 + Reanimated)
  AppLogo.tsx, Ornament.tsx, Chevron.tsx
constants/
  months.ts           ← the only place image paths are listed
  theme.ts            Colours, spacing, typography
assets/calendar/2027/
  <month>-front.jpg, <month>-back.jpg   (~2800px tall, for zooming)
  thumbs/<month>.jpg                    (360px wide, for the grid)
```

## Replacing or updating images

1. Overwrite the files in `assets/calendar/2027/`, keeping the same names. Images are shown with `contentFit="contain"`, so any aspect ratio works.
2. Regenerate the thumbnail for each month you changed, for example with ImageMagick:
   `magick january-front.jpg -thumbnail 360x -quality 80 thumbs/january.jpg`
3. For a new year, add a new folder and update `CALENDAR_YEAR` and the `require()` paths in `constants/months.ts`.

Keep full-size images at about 2800px tall or less. Larger images make the app bigger and use more memory when zoomed, with little visible gain.
