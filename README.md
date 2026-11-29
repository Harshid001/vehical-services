# Vehicle Service and Ride Platform

This repository contains an Expo React Native client and an Express API for vehicle maintenance, garage bookings, ride requests, and notifications. The frontend runs on Android, iOS, and web.

## How the application is organized

```text
frontend/src/
  app/          Expo Router routes and screen composition
  components/   Reusable cross-app UI primitives
  features/     Feature-sliced modules (auth, dashboard, vehicles, service-catalog, bookings, rides, notifications)
    <feature>/  views/, controllers/, services/, components/, hooks/
  context/      Authentication and shared application data providers
  models/       TypeScript contracts for API and UI data
  constants/    Theme and layout tokens
  hooks/        Shared theme and color-scheme hooks
  services/     Shared HTTP client (apiClient), config, and Socket.IO client

backend/
  server.js             Process startup, DB connection, and Socket.IO init
  app.js                Express middleware, route mounting, and error handling
  socket.js             Socket.IO rooms and live ride location updates
  config/               Environment variables and database/memory fallback setup
  models/               Mongoose schemas (User, Vehicle, Service, Booking, Ride, Notification)
  controllers/          Plain async request handlers by feature
  routes/               HTTP endpoints grouped by feature
  middleware/           JWT authentication and centralized error handling
  utils/                Response, validation, and document formatting helpers
```

## Request and state flow

1. Expo Router loads a route in `frontend/src/app`. The root layout restores the saved session and redirects between the authentication routes and the signed-in app.
2. A route calls feature controller hooks and passes their values and callbacks into feature views (`src/features/<feature>/views/`). Views focus on rendering and user interaction.
3. `AppDataContext` owns vehicle, service, booking, ride, and notification state. It loads account data after authentication and updates shared state after feature service calls or Socket.IO events. `AuthContext` owns the user session and token via `authService`.
4. Feature services (`src/features/*/services/`) delegate HTTP requests to the shared `apiClient`, which attaches the bearer token and calls `/api/...`. The backend route selects a controller; controllers apply feature workflows through models/services and shape the JSON response through views.
5. Socket.IO carries live ride location/status and notification events alongside the REST API.

The controllers are intentionally thin adapters over context state; most frontend state transitions live in `AppDataContext`. Read the component-level comments in the source for details at the main composition boundaries.

## Run locally

Install dependencies in each package with `npm install` from `frontend/` and `backend/` (or use `npm run install:all` at the repository root).

Start the API with `npm run backend:dev` at the root, then start Expo with `npm run frontend`. The Expo terminal can launch web, Android, or iOS targets. Configure the API URL in the frontend environment; configure MongoDB and optional RabbitMQ in the backend environment. The backend can fall back to in-memory data/event handling when those services are unavailable, so that fallback data is not durable.

## Useful checks

- Frontend lint: `npm --prefix frontend run lint`
- Frontend type check: `npx tsc --noEmit` from `frontend/`
- Backend start: `npm --prefix backend run dev`

See [frontend/README.md](frontend/README.md) and [backend/README.md](backend/README.md) for package-specific setup and API details.
