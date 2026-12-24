# Friends Connect, Events & Celebrity Platform

Multi-platform social connect, location-based events ticketing, premium celebrity audio/video calling, and unified customer care platform.

## Structure

```text
friends-app/
├── backend/            # NestJS + TypeScript REST API, WebSocket (Socket.IO), Prisma Schema
├── web/                # Next.js + Tailwind CSS (User, Organization, Celebrity, Support, Super Admin)
├── android/            # Android Native (Kotlin + Jetpack Compose)
├── ios/                # iOS Native (Swift + SwiftUI + CallKit scaffold)
├── docs/               # Architecture & API notes
└── docker-compose.yml  # PostgreSQL (+ PostGIS) & Redis
```

## Quick Start (Local Development)

### 1. Optional Infrastructure (PostgreSQL + PostGIS & Redis)
```bash
docker compose up -d
```
> Note: The `backend` runs immediately with an in-memory seeded store for rapid local testing, and includes the full `prisma/schema.prisma` for PostgreSQL + PostGIS production persistence.

### 2. Backend API (`http://localhost:4000`)
```bash
cd backend
npm install
npm run start:dev
```
- Swagger / OpenAPI Docs: `http://localhost:4000/api/docs`
- Dev OTP code for any phone number: `123456`

### 3. Web Application (`http://localhost:3000`)
```bash
cd web
npm install
npm run dev
```
Routes:
- `/` — Platform overview
- `/login` — Mobile OTP login (plus quick demo role login)
- `/user` — Random Friends Audio Connect, Location Events & Ticketing, Celebrities (Premium), Support
- `/organization` — Post & manage events, ticket tiers & bookings
- `/celebrity` — Profile, photo/video gallery, call availability & incoming calls
- `/support` — Customer Care Console (Text Chat + Audio Call queue)
- `/admin` — Super Admin Dashboard (Block/Restrict users, verify accounts, platform metrics)

### 4. Native Mobile Apps
- **Android Native (`android/`):** Open in Android Studio (Kotlin + Jetpack Compose). Point `ApiClient.BASE_URL` to your machine's LAN IP (`http://10.0.2.2:4000` for emulator).
- **iOS Native (`ios/`):** Open in Xcode (Swift + SwiftUI + CallKit scaffold). Point `APIService.baseURL` to `http://localhost:4000` for Simulator.
