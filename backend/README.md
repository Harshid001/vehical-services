# Vehicle & Ride Service Backend (Node.js & Express)

Simple, standard Node.js + Express backend with Mongoose models, JWT authentication, Socket.IO real-time tracking, and automatic in-memory fallback when MongoDB is unavailable.

## Folder Structure

```text
backend/
├── config/
│   ├── env.js                  # Environment configuration
│   └── db.js                   # MongoDB connection & in-memory fallback store
├── controllers/
│   ├── authController.js       # Register, login, profile
│   ├── vehicleController.js    # Vehicle CRUD
│   ├── serviceController.js    # Service catalog
│   ├── bookingController.js    # Garage bookings
│   ├── rideController.js       # Ride requests & tracking
│   └── notificationController.js # User notifications
├── middleware/
│   ├── auth.js                 # JWT requireAuth / optionalAuth
│   └── errorHandler.js         # 404 & centralized error handler
├── models/
│   ├── User.js
│   ├── Vehicle.js
│   ├── Service.js
│   ├── Booking.js
│   ├── Ride.js
│   └── Notification.js
├── routes/
│   ├── index.js                # /api/health and feature route mounting
│   ├── authRoutes.js
│   ├── vehicleRoutes.js
│   ├── serviceRoutes.js
│   ├── bookingRoutes.js
│   ├── rideRoutes.js
│   └── notificationRoutes.js
├── utils/
│   └── helpers.js              # Response, validation, and document helpers
├── app.js                      # Express app setup & middleware
├── socket.js                   # Socket.IO rooms & live location updates
├── server.js                   # HTTP server entry point
└── package.json
```

## Getting Started

```bash
npm install
npm run dev    # development with node --watch
npm start      # production
```

## API Endpoints

- `GET /api/health` - Health check and DB mode
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST /api/vehicles`, `GET/PUT/DELETE /api/vehicles/:id`
- `GET/POST /api/services`, `GET /api/services/:id`
- `GET/POST /api/bookings`, `GET /api/bookings/:id`, `PATCH /api/bookings/:id/status`, `PATCH /api/bookings/:id/cancel`
- `POST /api/rides/request`, `GET /api/rides`, `GET /api/rides/:id`, `PATCH /api/rides/:id/status`, `PATCH /api/rides/:id/location`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `POST /api/notifications/test`
