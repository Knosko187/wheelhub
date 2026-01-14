# GitHub Repository Setup - Schritt für Schritt

## ⚡ Schnellste Methode (wenn Git installiert ist)

### 1. PowerShell Script ausführen

```powershell
.\setup-git.ps1
```

### 2. GitHub Repository erstellen

Gehe zu: **https://github.com/new**

- **Repository name:** `wheelhub`
- **Description:** `Provably fair gaming website with Wheel and Headflip games`
- **Visibility:** Public oder Private
- **WICHTIG:** Keine Checkboxen ankreuzen (kein README, kein .gitignore)

### 3. Pushen

```powershell
.\setup-git-push.ps1 -RepositoryUrl "https://github.com/DEIN-USERNAME/wheelhub.git"
```

---

## 📦 Git installieren (falls nicht vorhanden)

### Windows

1. Download: https://git-scm.com/download/win
2. Installiere mit Standard-Einstellungen
3. **PowerShell neu starten**
4. Dann: `.\setup-git.ps1` ausführen

---

## 🔐 Authentifizierung

Beim ersten Push benötigst du:

### Option A: Personal Access Token (empfohlen)

1. Gehe zu: https://github.com/settings/tokens
2. Klicke "Generate new token (classic)"
3. Name: `WheelHub Push`
4. Scopes: ✅ `repo` (vollständiger Zugriff)
5. Kopiere den Token
6. Beim Push:
   - Username: Dein GitHub Username
   - Password: **Den Token einfügen** (nicht dein Passwort!)

### Option B: GitHub CLI

```powershell
# Installiere GitHub CLI: https://cli.github.com/
gh auth login
gh repo create wheelhub --public --source=. --push
```

### Option C: SSH Key

1. Erstelle SSH Key: https://docs.github.com/en/authentication/connecting-to-github-with-ssh
2. Verwende SSH URL: `git@github.com:USERNAME/wheelhub.git`

---

## 🚀 Manuelle Methode (ohne Scripts)

```powershell
# 1. Git initialisieren
git init

# 2. Alle Dateien hinzufügen
git add .

# 3. Commit erstellen
git commit -m "Initial commit: WheelHub production-ready"

# 4. Branch auf main setzen
git branch -M main

# 5. Remote hinzufügen (ersetze USERNAME)
git remote add origin https://github.com/USERNAME/wheelhub.git

# 6. Pushen
git push -u origin main
```

---

## ✅ Nach erfolgreichem Push

Dein Repository ist jetzt auf GitHub verfügbar!

**Repository URL:** `https://github.com/USERNAME/wheelhub`

**Nächste Schritte:**
1. ✅ GitHub Repository erstellt
2. ⏭️ Vercel Deployment (siehe `SETUP_INSTRUCTIONS.md`)
3. ⏭️ Supabase Setup (siehe `SETUP_INSTRUCTIONS.md`)

---

## 🆘 Probleme?

### "Git is not recognized"
→ Git ist nicht installiert oder nicht im PATH. Installiere Git und starte PowerShell neu.

### "Authentication failed"
→ Verwende Personal Access Token statt Passwort.

### "Repository not found"
→ Stelle sicher, dass das Repository auf GitHub existiert und du Zugriff hast.

### "Permission denied"
→ Überprüfe deine GitHub-Berechtigungen und den Token.

---

## 📝 Repository Details

Nach dem Push hast du:
- ✅ Vollständiger Source Code
- ✅ Alle Konfigurationsdateien
- ✅ SQL Schemas
- ✅ Tests
- ✅ Dokumentation
- ✅ CI/CD Workflows

**Bereit für Vercel Deployment!**
