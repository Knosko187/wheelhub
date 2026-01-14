# WheelHub Git Setup Script
Write-Host "WheelHub - Git Repository Setup" -ForegroundColor Cyan
Write-Host ""

# Check if .git exists
if (Test-Path .git) {
    Write-Host "Git repository already initialized." -ForegroundColor Yellow
} else {
    Write-Host "Initializing Git repository..." -ForegroundColor Green
    git init
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Git is not installed or not in PATH." -ForegroundColor Red
        Write-Host "Please install Git from https://git-scm.com/download/win" -ForegroundColor Yellow
        exit 1
    }
}

# Create .gitignore if it doesn't exist
if (-not (Test-Path .gitignore)) {
    Write-Host "Creating .gitignore..." -ForegroundColor Green
    @"
# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

# dependencies
/node_modules
/.pnp
.pnp.js
.yarn/install-state.gz

# testing
/coverage
/playwright-report
/test-results

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local
.env

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
"@ | Out-File -FilePath .gitignore -Encoding UTF8
}

# Add all files
Write-Host "Adding files to Git..." -ForegroundColor Green
git add .

# Check if there are changes to commit
$status = git status --porcelain
if ($status) {
    Write-Host "Creating initial commit..." -ForegroundColor Green
    git commit -m "Initial commit: WheelHub production-ready game website"
    Write-Host "✓ Commit created successfully!" -ForegroundColor Green
} else {
    Write-Host "No changes to commit." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Create a new repository on GitHub: https://github.com/new" -ForegroundColor White
Write-Host "2. Name it: wheelhub (or your preferred name)" -ForegroundColor White
Write-Host "3. DO NOT initialize with README, .gitignore, or license" -ForegroundColor White
Write-Host "4. Copy the repository URL (e.g., https://github.com/yourusername/wheelhub.git)" -ForegroundColor White
Write-Host "5. Run the following commands:" -ForegroundColor White
Write-Host ""
Write-Host "   git remote add origin https://github.com/yourusername/wheelhub.git" -ForegroundColor Yellow
Write-Host "   git branch -M main" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor Yellow
Write-Host ""
Write-Host "Or run: setup-git-push.ps1 after creating the repository" -ForegroundColor Cyan
