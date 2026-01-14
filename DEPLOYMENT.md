# Deployment-Anleitung

Diese Anleitung führt dich durch die vollständige Bereitstellung von WheelHub.

## 1. GitHub Repository erstellen

```bash
# Initialisiere Git (falls noch nicht geschehen)
git init
git add .
git commit -m "Initial commit: WheelHub production-ready"

# Erstelle ein neues Repository auf GitHub
# Dann verbinde und pushe:
git remote add origin https://github.com/yourusername/wheelhub.git
git branch -M main
git push -u origin main
```

## 2. Supabase Projekt provisionieren

1. Gehe zu [supabase.com](https://supabase.com) und erstelle ein neues Projekt
2. Wähle **EU Region** (Frankfurt empfohlen)
3. Notiere die folgenden Werte:
   - Project URL
   - Anon/Public Key
   - Service Role Key (Secret!)

4. Öffne den SQL Editor in Supabase und führe nacheinander aus:
   - `supabase/schema.sql` - Erstellt alle Tabellen
   - `supabase/rls.sql` - Setzt Row Level Security Policies
   - `supabase/seed.sql` - Seeded Rarities und Demo-Charaktere

5. **Email Templates konfigurieren:**
   - Gehe zu Authentication > Email Templates
   - Passe die Templates an (optional, Standard funktioniert)

## 3. Cloudflare Turnstile Setup

1. Gehe zu [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigiere zu Turnstile
3. Erstelle eine neue Site:
   - Site Name: WheelHub
   - Domain: deine-domain.com (oder localhost für Tests)
   - Widget Mode: Managed
4. Notiere:
   - Site Key
   - Secret Key

## 4. Email Provider Setup (Resend empfohlen)

### Option A: Resend

1. Gehe zu [resend.com](https://resend.com) und erstelle einen Account
2. Erstelle einen API Key
3. Verifiziere deine Domain (optional, für Production)
4. Notiere den API Key

### Option B: SendGrid

1. Gehe zu [sendgrid.com](https://sendgrid.com)
2. Erstelle einen API Key
3. Verifiziere deine Domain
4. Notiere den API Key

## 5. Vercel Deployment

1. Gehe zu [vercel.com](https://vercel.com)
2. Importiere dein GitHub Repository
3. Konfiguriere das Projekt:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run build` (oder `pnpm build`)
   - Output Directory: `.next`

4. **Setze Environment Variables in Vercel:**
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   NEXT_PUBLIC_APP_URL=https://your-vercel-app.vercel.app
   RESEND_API_KEY=your_resend_key
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_turnstile_site_key
   TURNSTILE_SECRET_KEY=your_turnstile_secret_key
   ```

5. Deploy! Vercel wird automatisch bei jedem Push zu `main` deployen.

## 6. Supabase Environment Variables

Setze auch in Supabase (Settings > API) die Redirect URLs:
- `https://your-vercel-app.vercel.app/auth/callback`
- `http://localhost:3000/auth/callback` (für lokale Entwicklung)

## 7. Demo-Daten seeden (optional)

Falls du Demo-Daten für Tests benötigst:

```sql
-- In Supabase SQL Editor
-- Erstelle einen Demo-User (manuell über Auth UI)
-- Dann führe aus:

-- Füge Demo-Charaktere zum User hinzu (ersetze USER_ID)
INSERT INTO user_characters (user_id, character_id)
SELECT 'USER_ID_HIER', id FROM characters LIMIT 5;
```

## 8. Verifikation

Nach dem Deployment:

1. ✅ Teste Signup mit Email-Verifizierung
2. ✅ Teste Daily Chest Claim
3. ✅ Teste Wheel Game
4. ✅ Teste Headflip
5. ✅ Überprüfe Fairness-Verifikation auf `/fairness`
6. ✅ Teste Legal Pages

## 9. Monitoring (optional)

- **Sentry:** Für Error Tracking
  - Erstelle ein Sentry-Projekt
  - Setze `SENTRY_DSN` in Vercel

- **Upstash Redis:** Für Rate Limiting
  - Erstelle ein Upstash Redis
  - Setze `RATE_LIMIT_REDIS_URL` und `RATE_LIMIT_REDIS_TOKEN`

## Troubleshooting

### Email-Verifizierung funktioniert nicht
- Überprüfe Resend/SendGrid API Key
- Überprüfe Redirect URLs in Supabase
- Checke Email-Logs in Resend/SendGrid Dashboard

### Turnstile zeigt Fehler
- Überprüfe Site Key und Secret Key
- Stelle sicher, dass die Domain in Turnstile registriert ist

### RLS Policies blockieren Queries
- Überprüfe `supabase/rls.sql` wurde ausgeführt
- Teste mit Service Role Key (nur für Debugging!)

### Build-Fehler in Vercel
- Überprüfe alle Environment Variables sind gesetzt
- Checke Build-Logs in Vercel Dashboard

## Support

Bei Problemen, öffne ein Issue im GitHub Repository.
