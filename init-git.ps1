# WheelHub - Git Initialisierung
Write-Host "WheelHub - Git Repository Setup" -ForegroundColor Cyan
Write-Host ""

# Pruefe Git
$gitCmd = Get-Command git -ErrorAction SilentlyContinue
if (-not $gitCmd) {
    Write-Host "FEHLER: Git ist nicht installiert!" -ForegroundColor Red
    Write-Host "Bitte installiere Git von: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "Dann starte PowerShell neu und fuehre dieses Script erneut aus." -ForegroundColor Yellow
    exit 1
}

Write-Host "Git gefunden" -ForegroundColor Green
Write-Host ""

# Initialisiere Repository
if (Test-Path .git) {
    Write-Host "Repository bereits initialisiert." -ForegroundColor Yellow
} else {
    Write-Host "Initialisiere Git Repository..." -ForegroundColor Green
    git init
}

# Fuege Dateien hinzu
Write-Host "Fuege Dateien hinzu..." -ForegroundColor Green
git add .

# Commit
$hasChanges = git status --porcelain
if ($hasChanges) {
    Write-Host "Erstelle Commit..." -ForegroundColor Green
    git commit -m "Initial commit: WheelHub production-ready"
    Write-Host "Commit erstellt!" -ForegroundColor Green
} else {
    Write-Host "Keine Aenderungen zu committen." -ForegroundColor Yellow
}

# Setze main branch
git branch -M main 2>$null
Write-Host "Branch: main" -ForegroundColor Green

Write-Host ""
Write-Host "Naechste Schritte:" -ForegroundColor Cyan
Write-Host "1. Gehe zu: https://github.com/new" -ForegroundColor White
Write-Host "2. Erstelle Repository 'wheelhub' (OHNE README!)" -ForegroundColor White
Write-Host "3. Dann fuehre aus:" -ForegroundColor White
Write-Host '   git remote add origin https://github.com/DEIN-USERNAME/wheelhub.git' -ForegroundColor Yellow
Write-Host '   git push -u origin main' -ForegroundColor Yellow
