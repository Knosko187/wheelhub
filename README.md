# WheelHub

Ein provably fair Gaming-Website mit Wheel- und Headflip-Spielen.

## 🚀 Quick Start

### GitHub Repository erstellen

**Schnellste Methode:** Siehe `GITHUB_PUBLISH_NOW.md`

```powershell
# 1. Git installieren (falls nicht vorhanden)
# Download: https://git-scm.com/download/win

# 2. Repository initialisieren
.\init-git.ps1

# 3. GitHub Repository erstellen auf: https://github.com/new
# 4. Pushen (siehe GITHUB_PUBLISH_NOW.md für Details)
```

## Features

- **Next.js 14** mit App Router und TypeScript
- **Supabase** für Authentication und Datenbank
- **Provably Fair RNG** mit Commit-Reveal Schema
- **Zwei Spiele:**
  - Wheel: Teilnehmer setzen Charaktere, Gewinnchance proportional zu Rarity-Gewichtung
  - Headflip: 1v1 Coinflip mit Gewichtung
- **Tägliche Truhe:** 1-2 Starter-Charaktere pro 24h
- **Inventar-Management** mit Rarity-Filterung
- **Profil-System** mit Avatar und Anzeigename
- **Dark UI** mit Accessibility-Features
- **Legal Pages** (DE): Impressum, Datenschutz, Terms, Fairness

## Tech Stack

- Next.js 14 (App Router)
- TypeScript (strict)
- Tailwind CSS + shadcn/ui
- Supabase (Auth + Database)
- Cloudflare Turnstile (Captcha)
- Resend/SendGrid (Email)
- Playwright (E2E Tests)
- Vitest (Unit Tests)

## Setup

### 1. Dependencies installieren

```bash
npm install
# oder
pnpm install
```

### 2. Environment Variables

Kopiere `.env.example` zu `.env` und fülle die Werte aus:

```bash
cp .env.example .env
```

### 3. Supabase Setup

1. Erstelle ein neues Supabase-Projekt (EU Region)
2. Führe das SQL-Schema aus:
   ```bash
   # In Supabase SQL Editor:
   # - supabase/schema.sql
   # - supabase/rls.sql
   # - supabase/seed.sql
   ```
3. Setze die Environment Variables in Vercel/Supabase

### 4. Cloudflare Turnstile

1. Erstelle ein Turnstile-Site in Cloudflare Dashboard
2. Kopiere Site Key und Secret Key in `.env`

### 5. Email Provider (Resend empfohlen)

1. Erstelle ein Resend-Account
2. Generiere API Key
3. Setze `RESEND_API_KEY` in `.env`

### 6. Lokal starten

```bash
npm run dev
```

Die App läuft auf [http://localhost:3000](http://localhost:3000)

## Tests

### Unit Tests

```bash
npm run test
```

### E2E Tests

```bash
npm run test:e2e
```

### E2E Tests mit UI

```bash
npm run test:e2e:ui
```

## Deployment

### Vercel

1. Verbinde dein GitHub Repository mit Vercel
2. Setze alle Environment Variables in Vercel
3. Deploy automatisch bei Push zu `main`

### Environment Variables in Vercel

Stelle sicher, dass alle Variablen aus `.env.example` in Vercel gesetzt sind.

## Fairness Verification

### Schritte zur Verifikation

1. **Hash-Commit abrufen:**
   - Vor dem Spiel: `hash_commit = SHA256(server_seed:nonce)`
   - Sichtbar in der Datenbank: `wheel_rounds.hash_commit`

2. **Ergebnis berechnen:**
   - `rolled_value = HMAC_SHA256(server_seed, "wheel:"+nonce) % total_weight`
   - Für Headflip: `flipped = HMAC_SHA256(server_seed, "headflip:"+nonce) % 2`

3. **Reveal überprüfen:**
   - Nach dem Spiel: `reveal_server_seed` wird offengelegt
   - Verifiziere: `SHA256(reveal_server_seed:nonce) === hash_commit`
   - Berechne Ergebnis neu mit `reveal_server_seed` und vergleiche

### Beispiel-Verifikation

```typescript
import { verifyFairness, commitServerSeed, rollWheel } from "@/lib/rng";

const serverSeed = "revealed_seed_from_database";
const nonce = 1234567890;
const hashCommit = "commit_from_database";
const expectedResult = 42; // winner index
const totalWeight = 100;

const isValid = verifyFairness(
  serverSeed,
  nonce,
  hashCommit,
  expectedResult,
  totalWeight
);

console.log("Fair:", isValid);
```

## Datenbank-Schema

Siehe `supabase/schema.sql` für das vollständige Schema.

### Wichtige Tabellen

- `rarities`: Rarity-Definitionen (Common=1, Rare=2, Epic=4, Legendary=8)
- `characters`: Charaktere mit Rarity-Zuordnung
- `user_characters`: Inventar der Benutzer
- `wheel_rounds`: Wheel-Runden mit Commit-Reveal Daten
- `wheel_entries`: Teilnehmer-Einträge
- `wheel_results`: Ergebnisse mit Reveal
- `headflip_matches`: Headflip-Matches
- `daily_chest_claims`: 24h-Tracking für Truhen

## RLS Policies

Alle Tabellen haben Row Level Security aktiviert. Siehe `supabase/rls.sql` für Details.

## Projektstruktur

```
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── auth/              # Auth Pages
│   └── [pages]/           # Weitere Seiten
├── components/            # React Komponenten
│   ├── ui/               # shadcn/ui Komponenten
│   └── [components]/     # App-spezifische Komponenten
├── lib/                   # Utilities
│   ├── supabase/         # Supabase Clients
│   └── rng.ts            # Provably Fair RNG
├── supabase/              # SQL Schemas
│   ├── schema.sql
│   ├── rls.sql
│   └── seed.sql
└── tests/                 # Tests
    ├── e2e/              # Playwright Tests
    └── unit/             # Vitest Tests
```

## Dokumentation

- **GITHUB_PUBLISH_NOW.md** - GitHub Repository jetzt erstellen
- **SETUP_INSTRUCTIONS.md** - Vollständige Setup-Anleitung
- **DEPLOYMENT.md** - Deployment-Details
- **GITHUB_SETUP.md** - GitHub-spezifische Anweisungen

## License

MIT

## Support

Bei Fragen oder Problemen, öffne ein Issue im GitHub Repository.
