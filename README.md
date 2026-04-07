# LoyaltyPunch — Customer Reward System

A mobile-first React.js app for tracking customer purchases and rewarding loyalty with QR codes.

---

## Folder Structure

```
loyalty-punch/
├── public/
│   ├── index.html          — HTML shell (loads Google Fonts)
│   └── manifest.json       — PWA manifest
├── src/
│   ├── index.js            — React entry point (ReactDOM.createRoot)
│   ├── index.css           — Global CSS variables, resets, animations
│   ├── App.js              — Root component + tab routing
│   ├── App.css             — App shell layout
│   │
│   ├── context/
│   │   └── AppContext.js   — Global state: useReducer + Context API
│   │
│   ├── utils/
│   │   ├── constants.js    — REWARD_THRESHOLD, storage keys, tab config
│   │   └── helpers.js      — genId, timeAgo, playBeep, storage utils
│   │
│   └── components/
│       ├── TopBar           — Logo + dark/light mode toggle
│       ├── BottomNav        — 4-tab navigation with reward badge
│       ├── Card             — Reusable card surface + SectionHeader
│       ├── Button           — 6 variants: primary/secondary/gold/success/danger/ghost
│       ├── Badge            — Colored label pills
│       ├── Avatar           — Circular initials avatar
│       ├── PunchCard        — Dot progress + slim ProgressBar
│       ├── Confetti         — Celebration animation on reward
│       ├── QRCodeDisplay    — Canvas-based QR code generator
│       ├── QRScanner        — Live camera QR scanner (html5-qrcode)
│       ├── BottomSheet      — Slide-up modal overlay
│       ├── CustomerSheet    — Customer detail: QR, progress, actions, history
│       ├── AddCustomerSheet — Add customer form
│       ├── HomeTab          — Dashboard: stats, alerts, recent activity
│       ├── ScannerTab       — Scan page: camera + manual entry + result feedback
│       ├── CustomersTab     — Customer list: search, filter, sort
│       └── HistoryTab       — Activity log: grouped by day, filterable
└── package.json
```

---

## Quick Start

### 1. Install dependencies
```bash
cd loyalty-punch
npm install
```

### 2. Start development server
```bash
npm start
```
Opens at `http://localhost:3000` — use Chrome for best camera support.

### 3. Build for production
```bash
npm run build
```
Outputs to `build/` — deploy to any static host (Netlify, Vercel, GitHub Pages).

---

## Features

| Feature | Details |
|---|---|
| QR Code per customer | Auto-generated with the `qrcode` library |
| Camera scanner | `html5-qrcode` — uses back camera on mobile |
| Purchase tracking | Each scan adds 1 to the customer's counter |
| Reward threshold | Configurable — default is 10 purchases |
| Punch card UI | Visual dots showing purchase progress |
| Admin panel | Add, view, reset, delete customers |
| Search + filter | Find customers by name or phone |
| Sort customers | By recent activity, purchases, or name A–Z |
| Scan history | Full log, grouped by day, filterable by type |
| Dark/light mode | Toggle button in TopBar, saved to localStorage |
| Confetti animation | Fires on reward unlock |
| Beep sound | Web Audio API — no audio file needed |
| Reward badge | Shows on BottomNav Customers tab when rewards pending |
| localStorage | All data persists across sessions |
| Responsive | Mobile-first, max-width 480px centered |

---

## Customizing

### Change reward threshold
In `src/utils/constants.js`:
```js
export const REWARD_THRESHOLD = 10; // ← change to 8 or any number
```

### Change theme colors
In `src/index.css`, edit the `:root` CSS variables:
```css
:root {
  --accent: #e94560;   /* primary brand red */
  --gold:   #f5a623;   /* reward gold */
  --success:#06d6a0;   /* green */
}
```

---

## Running on Mobile

Camera access requires **HTTPS or localhost**. Options:

**Option A — Local network (same Wi-Fi)**
```bash
npm start
# Find your local IP: usually 192.168.x.x
# Open http://192.168.x.x:3000 on your phone
```
> Note: Camera may not work on HTTP on some phones. Use Option B for guaranteed camera.

**Option B — Deploy to Netlify (free, HTTPS)**
```bash
npm run build
# Drag the build/ folder to netlify.com/drop
# Get a free HTTPS URL instantly
```

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | UI framework (functional components + hooks) |
| Context API + useReducer | Global state management (no Redux needed) |
| CSS Modules (per-component) | Scoped styles, CSS variables for theming |
| html5-qrcode | Camera-based QR code scanning |
| qrcode | Generating QR code canvas images |
| localStorage | Client-side data persistence |
| Web Audio API | Beep sounds (no audio files) |

---

## State Management

All state lives in `src/context/AppContext.js`.

```
AppContext
├── state.customers   — array of customer objects
├── state.history     — array of event objects (max 300)
├── state.darkMode    — boolean
└── state.confetti    — boolean (triggers animation)

actions
├── addCustomer(name, phone)
├── recordScan(customerId)     — adds purchase, triggers confetti if reward
├── giveReward(customerId)     — resets counter after reward
├── resetCustomer(customerId)  — admin reset
├── deleteCustomer(customerId)
├── toggleTheme()
└── dismissConfetti()
```

Use `const { state, actions } = useApp()` in any component.

---

## Upgrading to Firebase

Replace `loadFromStorage`/`saveToStorage` in `AppContext.js` with Firestore:

```js
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

// Replace useEffect persistence with:
useEffect(() => {
  setDoc(doc(db, 'data', 'customers'), { list: state.customers });
}, [state.customers]);
```

This enables real-time sync across multiple devices or shop counters.
