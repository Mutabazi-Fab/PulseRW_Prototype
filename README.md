# PulseRW – Prototype

Clickable prototype of an ambulance request and tracking system for Rwanda
(final-year project, SAMU used as a case study). **Everything runs on simulated
data.** It is not connected to SAMU, RBC or any real system, and it uses no
real logos or patient data.

## Run it

```bash
npm install      # only the first time
npm run dev      # then open http://localhost:5173
```

Other commands: `npm run build` (type-check + production build),
`npm run typecheck`, `npm run lint`.

The maps need an internet connection (OpenStreetMap tiles). Ambulances follow
real roads using the free OSRM demo server; if that is unreachable they drive
along a smooth curve instead, so the demo still works.

## Presenting

- Top menu: **Patient app** (phone), **Dispatch** (desktop), **Crew app**
  (tablet), **Contact app** (a family member's phone), **Crash device**
  (simulator).
- **▶ Run demo** plays the whole story in about 2 minutes, including the
  brother getting the alert and setting off.
- The speed menu (1×–20×) makes ambulances and family members move faster.
- **↺ Reset** puts all data back to the start.

Things you can show by hand:

| What | How |
| --- | --- |
| Sign up + medical profile | Patient app → Create account |
| First-time screens + consent | Reset, then open the Patient app (shown until someone logs in or skips) |
| SOS → triage → first aid | Log in with a demo account → hold SOS for 2 seconds |
| Medical ID + QR code | Patient app → Profile → Show QR code |
| Family member is alerted | Log in as Aline → SOS → "Me" → Contact app → Jean Bosco → "I'm on my way". Dispatch, crew and Aline's tracking screen all show him coming |
| CPR beat (100–120/min) | Answer "No" to "Is the person breathing?" |
| Low-speed jolt does not trigger | Crash device → preset "Low-speed jolt" → Simulate impact |
| No double booking | Open request A, then request B and assign its nearest ambulance, then go back to A and press Assign on the same ambulance |
| Location unknown | AMB-07 starts with lost GPS; Dispatch → Fleet → "Simulate GPS loss" on another (flagged after 2 minutes) |
| Status override | Dispatch → close the request panel → Fleet list → "Override" |

## Where to change things

```
src/
├── App.tsx                 the 5 views + top menu
├── styles/tokens.css       COLOURS (from PulseRW Color Palette.md, 2 themes)
├── index.css               Tailwind names for the colours, animations
├── shell/                  top bar, phone/tablet frames, demo caption
├── components/             small shared pieces (logo, badges, avatar, label)
├── map/                    Leaflet map, markers and their styles
├── store/                  shared state used by all views
│   ├── types.ts            what every object looks like
│   ├── actions.ts          everything that changes data (assign, status…)
│   ├── selectors.ts        nearest ambulance, ETA, distances, thresholds
│   ├── contactActions.ts   alerts to emergency contacts and their answers
│   └── simulation.ts       1-second clock: moves ambulances + contacts, auto statuses
├── data/                   seed data: ambulances, hospitals, patients, places,
│                           contacts' home spots, past requests (history)
├── lib/                    helpers: triage rules, crew summary, profile
│   │                       readiness, sounds, routing, formatting
│   └── i18n/               app WORDS per language: en.ts, rw.ts, fr.ts
└── features/
    ├── patient/            PATIENT APP
    │   ├── onboarding/     3 intro screens + consent
    │   ├── auth/           sign up / demo accounts
    │   ├── profile/        profile wizard, profile view, Medical ID + QR
    │   ├── home/           hold-to-send SOS, home cards, location confirm
    │   ├── emergency/      triage, tracking, contacts status, "while you wait"
    │   ├── history/        past requests
    │   └── components/     chips, form fields, simulated call
    ├── firstaid/           guide player, CPR beat, guides.ts (steps + drawings)
    │   ├── text/           guide WORDS per language: en.ts, fr.ts, rw.ts
    │   └── illustrations/  animated SVG drawings
    ├── dispatch/           DISPATCH DASHBOARD (queue, map, assign, fleet)
    ├── crew/               CREW APP (login, job, status buttons, profile)
    ├── contact/            CONTACT APP (alert, "I'm on my way", map)
    ├── crash/              CRASH DEVICE (rule in crashLogic.ts, alarm)
    └── demo/               the "Run demo" script
```

Common edits:

- **Colours** → `src/styles/tokens.css`. Same tokens and values as
  `PulseRW Color Palette.md`: the light "field" theme (patient app, crew
  tablet, crash device) and the dark "dispatch" theme (dispatch dashboard).
  Components use token classes such as `bg-panel`, `text-ink`, `text-muted`,
  `border-line`, `bg-accent-fill`, `bg-sos`; the full list is in `src/index.css`.
  Map markers always use the light colours (`mapColor` in `src/lib/status.ts`
  and `src/map/markers.css`), because the map itself is light.
- **Font** → `--font-sans` / `--font-mono` in `src/styles/tokens.css` and the
  font imports at the top of `src/main.tsx`. Inter for text, IBM Plex Mono
  (class `code`: mono + uppercase) for ambulance IDs, request numbers, ETAs and
  times. Fonts are bundled with the app so they also work offline.
- **Icons** → all icons come from [lucide-react](https://lucide.dev/icons);
  first aid guide icons are picked in `src/features/firstaid/GuideIcon.tsx`.
- **Translations** (EN / RW / FR) → `src/lib/i18n/` (`en.ts` holds every
  key; `rw.ts` and `fr.ts` must have the same keys). The Kinyarwanda and
  French texts are a first draft and should be checked by a native speaker.
- **First aid text** → `src/features/firstaid/text/` (`en.ts`, `fr.ts`,
  `rw.ts`; same steps in the same order). Which drawing each step shows is in
  `src/features/firstaid/guides.ts`. Have the text reviewed by a medical
  professional (and the RW/FR by native speakers) before any real use.
- **Triage rules and priority** → `src/lib/triage.ts`.
- **Crash rule (20 km/h, 4 g, stops)** → `src/features/crash/crashLogic.ts`.
- **Distances for auto "On scene" / "At hospital", GPS timeout, speed** →
  `src/store/selectors.ts`.
- **Ambulances, hospitals, demo patients** → `src/data/`.
- **Where each emergency contact starts on the map** → `src/data/contacts.ts`.
  Their moto speed and the "arrived" distance → `src/store/selectors.ts`.
- **Medical ID QR code** uses `qrcode.react`. In the prototype the QR holds a
  short text summary; a real app would hold a secure link, not the data.
