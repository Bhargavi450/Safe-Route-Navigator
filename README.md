<div align="center">

<img src="https://img.shields.io/badge/SafeRoute-Navigator-1d4ed8?style=for-the-badge&logo=shield&logoColor=white" alt="SafeRoute Navigator" />

# 🛡️ SafeRoute Navigator

### *AI-powered women's safety navigation platform*

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth-orange?style=flat-square&logo=firebase)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5-green?style=flat-square&logo=express)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?style=flat-square&logo=mysql)](https://www.mysql.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

**SafeRoute Navigator** is a real-time, GPS-driven safety navigation app built specifically for women. It provides smart route selection that avoids community-reported danger zones, one-tap SOS emergency alerts to trusted contacts, and turn-by-turn navigation — all wrapped in a modern, premium UI.

[Features](#-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Project Structure](#-project-structure) • [API Reference](#-api-reference) • [Screenshots](#-screenshots) • [Contributing](#-contributing)

</div>

---

## ✨ Features

### 🗺️ Smart Navigation
- **Real GPS routing** via OSRM (OpenStreetMap Routing Machine) — no Google Maps API key needed
- **Two route modes:**
  - 🟢 **Safest Route** — picks the path that avoids the most/worst danger zones
  - 🔴 **Shortest Route** — picks the minimum-distance path
- **Turn-by-turn navigation** with real maneuver instructions from OSRM steps
- **Live GPS tracking** — your position updates in real-time on the map
- Instant routing to **Nearest Police Station** or **Nearest Hospital** via Overpass API

### 🔒 Safety Scoring System
Every route gets a dynamic **safety score (0–100)** calculated by:
1. Sampling ~80 evenly-spaced points along the route
2. Checking each point against all reported danger zones using the **Haversine formula**
3. Deducting severity-based penalties:
   | Severity | Points Deducted |
   |----------|----------------|
   | 🔴 High  | −30 |
   | 🟡 Medium | −15 |
   | 🟢 Low   | −6 |
4. `Safety Score = 100 − total_penalties` (clamped 0–100)

### 🚨 SOS Emergency System
- **3-second countdown** before SOS triggers (prevents accidental activation)
- **Device-aware actions:**
  - 📱 **Mobile** — triggers native phone dialer (`tel:`) and SMS (`sms:`) apps
  - 💻 **Desktop** — copies SOS message to clipboard + WhatsApp Web deep link
- Sends your **live GPS coordinates** in the SOS message
- Loops through all saved trusted contacts

### 👥 Trusted Contacts
- Add up to **5 emergency contacts** (name, phone, email)
- One-tap **Call** or **SMS** directly from the contacts page
- Full CRUD — add, edit, delete contacts

### 📍 Community Danger Reporting
- Report unsafe areas with category chips (poor lighting, harassment, isolated area, etc.)
- Set **severity level** (Low / Medium / High)
- Reports instantly appear as **colored circles** on the map
- **My Reports** section shows all your past submissions with timestamp, location, and delete option
- Reports persist in `localStorage` (no account needed for storage)

### 🎨 Premium UI/UX
- **Glassmorphism overlays** on the map — `backdrop-filter: blur(20px)` like Apple Maps
- **Inter variable font** for clean, modern typography
- **Framer Motion** animations throughout
- Full **dark / light mode** support
- Responsive — works on mobile, tablet, and desktop

---

## 🧰 Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| [Next.js 16](https://nextjs.org/) (App Router) | React framework with SSR |
| [TypeScript 5.7](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS v4](https://tailwindcss.com/) | Utility-first styling |
| [Leaflet.js](https://leafletjs.com/) | Interactive maps (free, no API key) |
| [OSRM](http://project-osrm.org/) | Free, open-source routing engine |
| [Overpass API](https://overpass-api.de/) | Find nearest hospitals / police stations |
| [Nominatim](https://nominatim.openstreetmap.org/) | Free geocoding (text → coordinates) |
| [Firebase Auth](https://firebase.google.com/products/auth) | Google Sign-In authentication |
| [Framer Motion](https://www.framer.com/motion/) | UI animations |
| [Radix UI](https://www.radix-ui.com/) | Accessible component primitives |
| [Sonner](https://sonner.emilkowal.ski/) | Toast notifications |
| [Lucide React](https://lucide.dev/) | Icon library |

### Backend (`/saferoute-backend`)
| Technology | Purpose |
|-----------|---------|
| [Node.js + Express 5](https://expressjs.com/) | REST API server |
| [MySQL 2](https://www.npmjs.com/package/mysql2) | Relational database |
| [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup) | Server-side auth verification |
| [Helmet](https://helmetjs.github.io/) | HTTP security headers |
| [CORS](https://www.npmjs.com/package/cors) | Cross-origin resource sharing |
| [Multer](https://www.npmjs.com/package/multer) | File upload handling |
| [Twilio](https://www.twilio.com/) | SMS alert delivery |
| [express-rate-limit](https://www.npmjs.com/package/express-rate-limit) | API rate limiting |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18.x
- pnpm (`npm install -g pnpm`) or npm
- MySQL 8.x (for the backend)
- A Firebase project ([create one free](https://console.firebase.google.com/))

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/safe-route-navigator.git
cd safe-route-navigator
```

### 2. Frontend setup

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.local.example .env.local
```

Edit `.env.local` and fill in your Firebase config:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

Start the development server:

```bash
pnpm dev
# App runs at http://localhost:3000
```

---

### 3. Backend setup

```bash
cd saferoute-backend
npm install

# Copy environment variables
cp .env.example .env
```

Edit `saferoute-backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=saferoute

FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY_ID=your_key_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@project.iam.gserviceaccount.com

TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
```

Initialize the database:

```bash
# Run the schema
mysql -u root -p < schema.sql
```

Start the backend:

```bash
node server.js
# API runs at http://localhost:5000
```

---

## 📁 Project Structure

```
safe-route-navigator/
│
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Public auth routes
│   │   └── page.tsx              # Login / Google Sign-In
│   ├── (protected)/              # Authenticated routes
│   │   ├── dashboard/            # Main map + navigation
│   │   ├── contacts/             # Trusted contacts CRUD
│   │   ├── report/               # Report unsafe area
│   │   ├── about/                # User profile
│   │   ├── emergency/            # Emergency info page
│   │   └── routes/               # Saved routes
│   ├── globals.css               # Design tokens + utilities
│   └── layout.tsx                # Root layout
│
├── components/
│   ├── features/
│   │   ├── MapView.tsx           # Leaflet map + OSRM routing + safety scoring
│   │   ├── SosButton.tsx         # SOS modal with countdown
│   │   └── LocationCard.tsx      # Location info card
│   ├── layout/
│   │   └── Navbar.tsx            # Top navigation bar
│   └── ui/                       # Radix UI / shadcn components
│
├── context/
│   ├── AuthContext.tsx            # Firebase auth state
│   └── LocationContext.tsx        # GPS + danger zones state
│
├── hooks/
│   ├── useGeolocation.ts          # Real-time GPS hook
│   ├── useContacts.ts             # Contact CRUD hook
│   └── useSOS.ts                  # SOS logic + messaging
│
├── lib/
│   └── firebase.ts                # Firebase client initialization
│
├── saferoute-backend/             # Node.js + Express backend
│   ├── config/                    # DB + Firebase config
│   ├── controllers/               # Route handler logic
│   ├── middleware/                 # Auth + rate limiting
│   ├── models/                    # MySQL query models
│   ├── routes/                    # API route definitions
│   ├── schema.sql                  # Database schema
│   └── server.js                  # Express app entry point
│
└── utils/                         # Shared utility functions
```

---

## 🔌 API Reference

Base URL: `http://localhost:5000/api`

All protected endpoints require a Firebase ID token in the header:
```
Authorization: Bearer <firebase_id_token>
```

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/verify` | Verify Firebase token |

### Contacts
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/contacts` | Get all trusted contacts |
| `POST` | `/contacts` | Add a new contact |
| `PUT` | `/contacts/:id` | Update a contact |
| `DELETE` | `/contacts/:id` | Remove a contact |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/reports` | Get all danger zone reports |
| `POST` | `/reports` | Submit a new report |
| `DELETE` | `/reports/:id` | Delete own report |

### SOS
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/sos/trigger` | Trigger SOS alert (sends SMS via Twilio) |

---

## 🗺️ How Safety Scoring Works

```
Route alternatives (up to 3) from OSRM
         │
         ▼
  For each route:
    Sample 80 points evenly along the path
         │
         ▼
    For each sample point:
      Check all danger zones using Haversine distance
         │
         ▼
    If point is inside a zone's radius:
      Apply penalty → High: -30  Medium: -15  Low: -6
         │
         ▼
    Safety Score = max(0, min(100, 100 - total_penalty))
         │
         ▼
  "Safest" mode  → pick route with MAX safety score
  "Shortest" mode → pick route with MIN distance (km)
```

Danger zones are populated from:
1. **Community reports** submitted via the Report page
2. Pre-seeded zones based on known high-risk area types

---

## 📱 SOS Flow

```
User holds SOS button
        │
        ▼
  3-second countdown (can cancel)
        │
        ▼
  Detect device type
   ┌────┴────┐
Mobile     Desktop
   │           │
tel: link   Copy SOS message to clipboard
sms: link   + WhatsApp Web deep link
   │
   ▼
Message includes:
  "🆘 EMERGENCY! I need help.
   📍 Location: [Google Maps link]
   ⏰ Time: [timestamp]"
```

---

## 🔒 Security

- Firebase Authentication — all routes protected server-side
- Helmet.js security headers on all API responses
- Rate limiting on sensitive endpoints (SOS, reports)
- CORS configured for frontend origin only
- User identity never exposed in community reports
- All tokens validated server-side via Firebase Admin SDK

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to your branch: `git push origin feature/your-feature-name`
5. Open a **Pull Request**

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [OpenStreetMap](https://www.openstreetmap.org/) — map tiles (© OpenStreetMap contributors)
- [OSRM](http://project-osrm.org/) — free, open-source routing engine
- [Overpass API](https://overpass-api.de/) — querying OSM data for nearby facilities
- [Nominatim](https://nominatim.openstreetmap.org/) — free geocoding service
- [Leaflet.js](https://leafletjs.com/) — open-source interactive maps
- [shadcn/ui](https://ui.shadcn.com/) — beautiful Radix UI component library

---

<div align="center">

Built with ❤️ for women's safety · &copy; 2026 SafeRoute Navigator

</div>