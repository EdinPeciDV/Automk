# AUTO MK — Si të startosh

Tri aplikacione: `server/` (API + DB), `admin/` (paneli), `web/` (faqja e re publike).
`autoverse-site/` është faqja e vjetër, e pandryshuar deri në kalimin në `web/`.

## 1. API (Node.js + SQLite)

```bash
cd server
npm install
npm run dev            # databaza juaj: ./automk.db   → http://localhost:3000
```

Me të dhënat demo (55 vetura, oferta, të shitura…), në një databazë të veçantë:

```bash
cd server
npm run seed:demo      # krijon ./automk.demo.db (vetëm herën e parë)
npm run dev:demo       # API me databazën demo
```

Seed: `npm run seed -- --no-demo` (vetëm admin, markat, modelet) · `--force` · `--remove-demo`.

## 2. Faqja publike (React, `web/`)

```bash
cd web
npm install
npm run dev            # http://localhost:5174  (/api shkon te localhost:3000)
npm run build && npm run preview   # versioni prodhues: http://localhost:4173
npm run parity         # krahason filtrat e API-së me ato të faqes
```

## 3. Paneli admin

```bash
cd admin
npm install
npm run dev            # http://localhost:5173/admin/
npm run build          # pastaj API e shërben te http://localhost:3000/admin/
```

Kredencialet e adminit vijnë nga `server/.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). Ndryshoji para prodhimit.

## Video e hero-s

```powershell
winget install Gyan.FFmpeg      # pastaj hap terminal të ri
.\tools\encode-hero.ps1 -Variant desktop -Clips .\raw\d1.mp4,.\raw\d2.mp4
.\tools\encode-hero.ps1 -Variant mobile  -Clips .\raw\m1.mp4,.\raw\m2.mp4
```

Pastaj vendos `heroVideo.enabled: true` te `web/src/config.js`.

## API Endpoints

| Method | URL | Kush |
|--------|-----|------|
| POST | /api/auth/login | public |
| GET  | /api/auth/me | public |
| GET  | /api/brands | public |
| GET  | /api/cars | public (`?status=all\|sold`, filtra, `X-Total-Count`) |
| GET  | /api/cars/:id | public |
| POST/PUT/DELETE | /api/cars | admin |
| GET  | /api/stats | public |
| POST | /api/leads | public |
| GET  | /api/leads | admin |
| GET  | /api/models/detect?q= · /api/models/suggestions?q= | public |
