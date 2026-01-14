# WheelHub Git Push Script
# Run this AFTER creating the GitHub repository

param(
    [Parameter(Mandatory=$true)]
    [string]$RepositoryUrl
)

Write-Host "WheelHub - Pushing to GitHub" -ForegroundColor Cyan
Write-Host ""

# Check if Git is available
try {
    $gitVersion = git --version
    Write-Host "Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Git is not installed or not in PATH." -ForegroundColor Red
    Write-Host "Please install Git from https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Check if repository is initialized
if (-not (Test-Path .git)) {
    Write-Host "Initializing Git repository..." -ForegroundColor Green
    git init
    git add .
    git commit -m "Initial commit: WheelHub production-ready game website"
}

# Check if remote already exists
$remoteExists = git remote get-url origin 2>$null
if ($remoteExists) {
    Write-Host "Remote 'origin' already exists: $remoteExists" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to update it? (y/n)"
    if ($overwrite -eq "y" -or $overwrite -eq "Y") {
        git remote set-url origin $RepositoryUrl
        Write-Host "✓ Remote updated" -ForegroundColor Green
    }
} else {
    Write-Host "Adding remote 'origin'..." -ForegroundColor Green
    git remote add origin $RepositoryUrl
    Write-Host "✓ Remote added" -ForegroundColor Green
}

# Set main branch
Write-Host "Setting main branch..." -ForegroundColor Green
git branch -M main

# Push to GitHub
Write-Host "Pushing to GitHub..." -ForegroundColor Green
Write-Host "You may be prompted for GitHub credentials." -ForegroundColor Yellow
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Successfully pushed to GitHub!" -ForegroundColor Green
    Write-Host "Repository URL: $RepositoryUrl" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "ERROR: Push failed. Common issues:" -ForegroundColor Red
    Write-Host "- Authentication required (use GitHub CLI: gh auth login)" -ForegroundColor Yellow
    Write-Host "- Or use Personal Access Token" -ForegroundColor Yellow
    Write-Host "- Or use SSH key" -ForegroundColor Yellow
}
