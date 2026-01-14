# WheelHub - Setup-Anweisungen

## Schnellstart

Dieses Dokument führt dich durch die vollständige Einrichtung von WheelHub.

## Voraussetzungen

- Node.js 20+ installiert
- Git installiert
- GitHub Account
- Supabase Account
- Vercel Account (kostenlos)
- Cloudflare Account (für Turnstile)
- Resend oder SendGrid Account (für E-Mails)

## Schritt-für-Schritt Setup

### 1. Lokale Entwicklung

```bash
# Repository klonen (nach GitHub Push)
git clone https://github.com/yourusername/wheelhub.git
cd wheelhub

# Dependencies installieren
npm install
# oder
pnpm install

# .env Datei erstellen
cp .env.example .env
# Bearbeite .env und fülle alle Werte aus
```

### 2. Supabase Setup

1. **Projekt erstellen:**
   - Gehe zu [supabase.com](https://supabase.com)
   - Klicke "New Project"
   - Name: `wheelhub`
   - Database Password: (sicher speichern!)
   - Region: **EU (Frankfurt)** wählen
   - Warte auf Projekt-Erstellung (~2 Minuten)

2. **SQL Schema anwenden:**
   - Gehe zu SQL Editor
   - Führe nacheinander aus:
     ```
     supabase/schema.sql
     supabase/rls.sql
     supabase/seed.sql
     ```

3. **API Keys notieren:**
   - Settings > API
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role (secret!) → `SUPABASE_SERVICE_ROLE_KEY`

4. **Auth Redirect URLs:**
   - Authentication > URL Configuration
   - Site URL: `http://localhost:3000` (für Dev)
   - Redirect URLs hinzufügen:
     - `http://localhost:3000/auth/callback`
     - `https://your-vercel-app.vercel.app/auth/callback`

### 3. Cloudflare Turnstile

1. **Site erstellen:**
   - Gehe zu [Cloudflare Dashboard](https://dash.cloudflare.com)
   - Turnstile > Add Site
   - Site Name: `WheelHub`
   - Domain: `localhost` (für Tests) oder deine Domain
   - Widget Mode: Managed
   - Klicke "Create"

2. **Keys notieren:**
   - Site Key → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
   - Secret Key → `TURNSTILE_SECRET_KEY`

### 4. Email Provider (Resend)

1. **Account erstellen:**
   - Gehe zu [resend.com](https://resend.com)
   - Sign Up (kostenlos)
   - Verifiziere E-Mail

2. **API Key erstellen:**
   - API Keys > Create API Key
   - Name: `WheelHub Production`
   - Permissions: `Sending access`
   - Kopiere Key → `RESEND_API_KEY`

3. **Domain verifizieren (optional für Production):**
   - Domains > Add Domain
   - Folge den DNS-Anweisungen

### 5. Lokale Tests

```bash
# Starte Dev Server
npm run dev

# In anderem Terminal: Tests
npm run test          # Unit Tests
npm run test:e2e      # E2E Tests
```

Öffne [http://localhost:3000](http://localhost:3000)

### 6. GitHub Repository

```bash
# Initialisiere Git (falls noch nicht)
git init
git add .
git commit -m "Initial commit: WheelHub"

# Erstelle Repository auf GitHub
# Dann:
git remote add origin https://github.com/yourusername/wheelhub.git
git branch -M main
git push -u origin main
```

### 7. Vercel Deployment

1. **Projekt importieren:**
   - Gehe zu [vercel.com](https://vercel.com)
   - "Add New" > "Project"
   - Importiere GitHub Repository
   - Framework: Next.js (auto-detected)

2. **Environment Variables setzen:**
   - Settings > Environment Variables
   - Füge alle aus `.env.example` hinzu:
     ```
     NEXT_PUBLIC_SUPABASE_URL
     NEXT_PUBLIC_SUPABASE_ANON_KEY
     SUPABASE_SERVICE_ROLE_KEY
     NEXT_PUBLIC_APP_URL
     RESEND_API_KEY
     NEXT_PUBLIC_TURNSTILE_SITE_KEY
     TURNSTILE_SECRET_KEY
     ```

3. **Deploy:**
   - Klicke "Deploy"
   - Warte auf Build (~2-3 Minuten)
   - Notiere die URL: `https://wheelhub-xxx.vercel.app`

4. **Production URL aktualisieren:**
   - In Vercel: Environment Variables
   - Update `NEXT_PUBLIC_APP_URL` mit deiner Vercel URL
   - In Supabase: Auth > Redirect URLs
   - Füge Vercel Callback URL hinzu

### 8. Verifikation

Nach dem Deployment teste:

- [ ] Signup mit E-Mail-Verifizierung
- [ ] Login
- [ ] Daily Chest Claim
- [ ] Wheel Game (Teilnahme + Spin)
- [ ] Headflip (Match erstellen + beitreten)
- [ ] Inventar anzeigen
- [ ] Profil bearbeiten
- [ ] Fairness-Seite lesen
- [ ] Legal Pages (Impressum, Datenschutz, Terms)

## Wichtige URLs nach Deployment

- **Live App:** `https://your-app.vercel.app`
- **GitHub Repo:** `https://github.com/yourusername/wheelhub`
- **Supabase Dashboard:** `https://app.supabase.com/project/your-project-id`
- **Vercel Dashboard:** `https://vercel.com/your-username/wheelhub`

## SQL Schema Pfade

- Schema: `supabase/schema.sql`
- RLS Policies: `supabase/rls.sql`
- Seed Data: `supabase/seed.sql`

## Troubleshooting

### "Email not verified" Fehler
- Überprüfe, ob E-Mail-Verifizierung in Supabase aktiviert ist
- Teste mit einem verifizierten Account

### Turnstile Fehler
- Überprüfe Site Key und Secret Key
- Stelle sicher, dass Domain in Turnstile registriert ist

### RLS Policy Fehler
- Überprüfe, ob `supabase/rls.sql` ausgeführt wurde
- Teste Queries mit Service Role Key (nur für Debugging!)

### Build-Fehler in Vercel
- Überprüfe alle Environment Variables sind gesetzt
- Checke Build-Logs für spezifische Fehler

## Nächste Schritte

1. ✅ Alle Environment Variables gesetzt
2. ✅ SQL Schema angewendet
3. ✅ Vercel Deployment erfolgreich
4. ✅ Alle Features getestet
5. ✅ Legal Pages angepasst (Impressum mit echten Daten!)

## Support

Bei Problemen:
1. Checke die Logs in Vercel/Supabase
2. Öffne ein Issue im GitHub Repository
3. Siehe `README.md` für weitere Details
