# WheelHub - GitHub Repository Creator
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  WheelHub - GitHub Repository Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Prüfe ob Git verfügbar ist
$gitAvailable = $false
try {
    $null = Get-Command git -ErrorAction Stop
    $gitAvailable = $true
    $gitVersion = git --version
    Write-Host "✓ Git gefunden: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Git ist nicht installiert" -ForegroundColor Red
    Write-Host ""
    Write-Host "Bitte installiere Git:" -ForegroundColor Yellow
    Write-Host "1. Download: https://git-scm.com/download/win" -ForegroundColor White
    Write-Host "2. Installiere mit Standard-Einstellungen" -ForegroundColor White
    Write-Host "3. Starte PowerShell neu" -ForegroundColor White
    Write-Host "4. Führe dieses Script erneut aus" -ForegroundColor White
    Write-Host ""
    Write-Host "Oder folge den manuellen Anweisungen in GITHUB_SETUP.md" -ForegroundColor Cyan
    exit 1
}

Write-Host ""

# Prüfe ob Repository bereits initialisiert ist
if (Test-Path .git) {
    Write-Host "✓ Git Repository bereits initialisiert" -ForegroundColor Green
} else {
    Write-Host "Initialisiere Git Repository..." -ForegroundColor Yellow
    git init
    Write-Host "✓ Repository initialisiert" -ForegroundColor Green
}

# Prüfe .gitignore
if (-not (Test-Path .gitignore)) {
    Write-Host "Erstelle .gitignore..." -ForegroundColor Yellow
}

# Füge alle Dateien hinzu
Write-Host "Füge Dateien hinzu..." -ForegroundColor Yellow
git add .

# Prüfe Status
$status = git status --porcelain
if ($status) {
    Write-Host "Erstelle Initial Commit..." -ForegroundColor Yellow
    git commit -m "Initial commit: WheelHub production-ready game website"
    Write-Host "✓ Commit erstellt" -ForegroundColor Green
} else {
    Write-Host "✓ Keine Änderungen zu committen" -ForegroundColor Green
}

# Setze main branch
Write-Host "Setze main branch..." -ForegroundColor Yellow
git branch -M main
Write-Host "✓ Branch auf 'main' gesetzt" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Nächste Schritte:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Erstelle ein neues Repository auf GitHub:" -ForegroundColor White
Write-Host "   https://github.com/new" -ForegroundColor Yellow
Write-Host ""
Write-Host "   - Name: wheelhub" -ForegroundColor White
Write-Host "   - Beschreibung: Provably fair gaming website" -ForegroundColor White
Write-Host "   - WICHTIG: Keine Checkboxen ankreuzen!" -ForegroundColor Red
Write-Host ""
Write-Host "2. Nach dem Erstellen, kopiere die Repository URL" -ForegroundColor White
Write-Host "   (z.B.: https://github.com/DEIN-USERNAME/wheelhub.git)" -ForegroundColor Yellow
Write-Host ""
Write-Host "3. Führe dann aus:" -ForegroundColor White
Write-Host "   .\setup-git-push.ps1 -RepositoryUrl 'DEINE-URL'" -ForegroundColor Yellow
Write-Host ""
Write-Host "ODER manuell:" -ForegroundColor White
Write-Host "   git remote add origin https://github.com/DEIN-USERNAME/wheelhub.git" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
