# 🚀 GitHub Repository JETZT erstellen und publishen

## ⚡ Schnellste Methode (5 Minuten)

### Schritt 1: Git installieren (falls nicht vorhanden)

1. **Download:** https://git-scm.com/download/win
2. **Installiere** mit Standard-Einstellungen
3. **PowerShell NEU STARTEN** (wichtig!)

### Schritt 2: Repository initialisieren

Öffne PowerShell im Projektordner (`F:\Knosko`) und führe aus:

```powershell
.\init-git.ps1
```

ODER manuell:

```powershell
git init
git add .
git commit -m "Initial commit: WheelHub production-ready"
git branch -M main
```

### Schritt 3: GitHub Repository erstellen

1. Gehe zu: **https://github.com/new**
2. **Repository name:** `wheelhub`
3. **Description:** `Provably fair gaming website with Wheel and Headflip games`
4. **Visibility:** Public oder Private (deine Wahl)
5. **⚠️ WICHTIG:** Lass ALLE Checkboxen UNGEHACKT!
   - ❌ Kein README
   - ❌ Kein .gitignore
   - ❌ Keine License
6. Klicke **"Create repository"**

### Schritt 4: Repository pushen

**Option A: Mit Personal Access Token (empfohlen)**

1. Erstelle Token: https://github.com/settings/tokens
   - Klicke "Generate new token (classic)"
   - Name: `WheelHub Push`
   - Scopes: ✅ `repo`
   - Kopiere den Token

2. Führe aus (ersetze `DEIN-USERNAME` und `DEIN-TOKEN`):

```powershell
git remote add origin https://DEIN-USERNAME:DEIN-TOKEN@github.com/DEIN-USERNAME/wheelhub.git
git push -u origin main
```

**Option B: Mit GitHub CLI**

```powershell
# Installiere GitHub CLI: https://cli.github.com/
gh auth login
gh repo create wheelhub --public --source=. --push
```

**Option C: Manuell (wird nach Credentials fragen)**

```powershell
git remote add origin https://github.com/DEIN-USERNAME/wheelhub.git
git push -u origin main
```

Bei der Authentifizierung:
- **Username:** Dein GitHub Username
- **Password:** Dein Personal Access Token (NICHT dein Passwort!)

---

## ✅ Fertig!

Nach erfolgreichem Push ist dein Repository auf GitHub verfügbar:

**URL:** `https://github.com/DEIN-USERNAME/wheelhub`

---

## 📋 Was wurde gepusht?

- ✅ Vollständiger Source Code
- ✅ Next.js 14 App mit TypeScript
- ✅ Supabase Integration
- ✅ Alle Komponenten (Wheel, Headflip, Inventory, Profile)
- ✅ API Routes
- ✅ SQL Schemas und RLS Policies
- ✅ Tests (Playwright + Vitest)
- ✅ CI/CD Workflows
- ✅ Vollständige Dokumentation

---

## 🎯 Nächste Schritte

1. ✅ GitHub Repository erstellt
2. ⏭️ Vercel Deployment (siehe `SETUP_INSTRUCTIONS.md`)
3. ⏭️ Supabase Setup (siehe `SETUP_INSTRUCTIONS.md`)

---

## 🆘 Hilfe

**"Git is not recognized"**
→ Git installieren und PowerShell neu starten

**"Authentication failed"**
→ Verwende Personal Access Token statt Passwort

**"Repository not found"**
→ Stelle sicher, dass das Repository auf GitHub existiert

**Weitere Hilfe:** Siehe `GITHUB_SETUP.md` für detaillierte Anweisungen
