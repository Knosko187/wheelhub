# Quick Start - GitHub Repository erstellen

## Option 1: Mit Git installiert

### Schritt 1: Git Repository initialisieren

```powershell
# Führe das Setup-Script aus:
.\setup-git.ps1
```

### Schritt 2: GitHub Repository erstellen

1. Gehe zu: https://github.com/new
2. Repository Name: `wheelhub` (oder dein gewünschter Name)
3. Beschreibung: `Provably fair gaming website with Wheel and Headflip games`
4. Wähle: **Private** oder **Public**
5. **WICHTIG:** Lass alle Checkboxen UNGEHACKT (kein README, kein .gitignore, keine License)
6. Klicke "Create repository"

### Schritt 3: Repository pushen

**Option A: Mit dem Script (empfohlen)**
```powershell
.\setup-git-push.ps1 -RepositoryUrl "https://github.com/DEIN-USERNAME/wheelhub.git"
```

**Option B: Manuell**
```powershell
git remote add origin https://github.com/DEIN-USERNAME/wheelhub.git
git branch -M main
git push -u origin main
```

## Option 2: Ohne Git installiert

### Schritt 1: Git installieren

1. Lade Git herunter: https://git-scm.com/download/win
2. Installiere mit Standard-Einstellungen
3. Starte PowerShell neu

### Schritt 2: Dann Option 1 befolgen

## Option 3: GitHub CLI (gh)

Falls du GitHub CLI installiert hast:

```powershell
# Authentifizieren
gh auth login

# Repository erstellen und pushen
gh repo create wheelhub --public --source=. --remote=origin --push
```

## Authentifizierung

Beim ersten Push wirst du nach GitHub-Credentials gefragt:

- **Username:** Dein GitHub Username
- **Password:** Verwende ein **Personal Access Token** (nicht dein Passwort!)
  - Erstelle hier: https://github.com/settings/tokens
  - Scopes: `repo` (vollständiger Zugriff auf Repositories)

## Nach dem Push

✅ Repository ist auf GitHub verfügbar!

Nächste Schritte:
1. Setze Environment Variables in Vercel
2. Provisioniere Supabase Projekt
3. Siehe `SETUP_INSTRUCTIONS.md` für Details
