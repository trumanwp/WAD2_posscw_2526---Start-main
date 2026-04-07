https://wad2-posscw-2526-start-main.onrender.com/

# Yoga Booking App



A Node.js + Express yoga booking system with server-rendered Mustache views, role-based auth, and NeDB file databases.

## Requirements

- **Node.js 18+** (see `package.json` engines)
- **npm**
- Windows, macOS, or Linux

## Quick Start

1. Install dependencies
2. (Optional but recommended) Seed demo data
3. Start the app

```bash
npm install
npm run seed
npm start
```

The app runs on:

- `http://localhost:3000` by default
- `PORT` can be overridden via environment variable

### Development mode (auto-reload)

```bash
npm run dev
```

## Available Scripts

From `package.json`:

- `npm start` — run server with Node (`index.js`)
- `npm run dev` — run with Nodemon
- `npm run seed` — reset and seed local `.db` files
- `npm test` — run test suite with Vitest

## Demo Accounts (after seeding)

`npm run seed` creates:

- **Student**
  - Email: `fiona@student.local`
  - Password: `fiona-demo-pass`
- **Organiser**
  - Email: `organiser@studio.local`
  - Password: `organiser-demo-pass`

## Running Tests

```bash
npm test
```

## Environment Variables

Common variables:

- `PORT` (default: `3000`)
- `HOST` (default: `0.0.0.0`)
- `NODE_ENV` (tests use `test`)

### PowerShell example (Windows)

```powershell
$env:PORT=3001
npm start
```

## Project Structure (high level)

- `index.js` / `app.js` — app bootstrap and server startup
- `routes/` — route definitions
- `controllers/` — request handlers
- `models/` — data models and DB setup
- `services/` — business logic
- `views/` — Mustache templates
- `public/` — static assets
- `tests/` — automated tests
- `seed/seed.js` — database seeding script

## Notes on Local Data

NeDB stores data in local files under `db/`.

- Seeding wipes existing records before creating demo data.
- If you want to keep your local data, **do not** run `npm run seed`.

## Troubleshooting

### Port already in use

If port `3000` is busy, run on another port:

```powershell
$env:PORT=3001
npm start
```

### Fresh reset

If local data gets inconsistent, reseed:

```bash
npm run seed
```

---



