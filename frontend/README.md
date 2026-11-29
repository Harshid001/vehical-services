# Frontend guide

Expo React Native client for Android, iOS, and web. The app uses Expo Router for navigation and organizes its feature code into screen composition, presentation, state, and API layers.

## Follow a feature through the code

- `src/app/` defines Expo Router routes and thin screen wrappers (`_layout.tsx`, `login.tsx`, `signup.tsx`, `(tabs)/index.tsx`, `(tabs)/explore.tsx`).
- `src/features/` groups each feature with its own `views/`, `controllers/`, `services/`, `components/`, and `hooks/`:
  - `auth/` (login, sign-up, account modal, session redirect hook, auth service)
  - `dashboard/` (overview view, header/tab-bar components, dashboard helpers)
  - `vehicles/` (fleet management)
  - `service-catalog/` (service packages, search & category filters)
  - `bookings/` (garage appointment history & booking actions)
  - `rides/` (ride request & live tracking)
  - `notifications/` (alerts drawer & live updates)
- `src/context/AppDataContext.tsx` and `src/context/AuthContext.tsx` manage shared state via the feature services.
- `src/services/` provides the shared `apiClient` (`api.service.ts`), `config.ts`, and `socket.service.ts`; `src/models/` defines the TypeScript contracts.
- `src/components/`, `src/hooks/`, and `src/constants/` provide reusable UI primitives, theme hooks, and layout tokens.

Typical interaction: `app/` route -> feature controller hook -> feature view callback -> shared context action -> feature service -> shared `apiClient` -> backend.

## Start the app

```sh
npm install
npm start
```

Use the Expo terminal to launch web, Android, or iOS. Set the frontend API URL in the environment as described in `.env.example`; the backend must be reachable from the target device.

## Checks

```sh
npm run lint
npx tsc --noEmit
```
