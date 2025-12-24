#!/usr/bin/env pwsh
# Quick Start Script for UK Co-Benefits Atlas

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "UK CO-BENEFITS ATLAS - QUICK START" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env.local exists
if (-not (Test-Path ".env.local")) {
    Write-Host "[WARNING] Mapbox token not configured!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To enable the map visualization:" -ForegroundColor White
    Write-Host "1. Get a free token: https://account.mapbox.com/access-tokens/" -ForegroundColor White
    Write-Host "2. Create .env.local file with:" -ForegroundColor White
    Write-Host "   NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here" -ForegroundColor White
    Write-Host ""
    $response = Read-Host "Do you want to add your Mapbox token now? (y/n)"
    
    if ($response -eq "y") {
        $token = Read-Host "Paste your Mapbox token (starts with pk.)"
        if ($token -match "^pk\.") {
            "NEXT_PUBLIC_MAPBOX_TOKEN=$token" | Out-File -FilePath ".env.local" -Encoding UTF8
            Write-Host "[SUCCESS] Token saved to .env.local" -ForegroundColor Green
        } else {
            Write-Host "[ERROR] Invalid token format. Should start with 'pk.'" -ForegroundColor Red
            Write-Host "Continuing without map support..." -ForegroundColor Yellow
        }
    } else {
        Write-Host "[INFO] Map will show error message until token is added" -ForegroundColor Yellow
    }
    Write-Host ""
}

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "[INFO] Installing dependencies..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] npm install failed!" -ForegroundColor Red
        exit 1
    }
    Write-Host "[SUCCESS] Dependencies installed" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host "[INFO] Dependencies already installed" -ForegroundColor Green
    Write-Host ""
}

# Check data files
Write-Host "[INFO] Checking data files..." -ForegroundColor Cyan
$dataFiles = @(
    "public/data/level1.json",
    "public/data/level2_temporal.json",
    "public/data/level3_damage.json",
    "public/data/uk_areas.geojson",
    "public/data/local_authorities.json"
)

$allFilesExist = $true
foreach ($file in $dataFiles) {
    if (Test-Path $file) {
        $size = (Get-Item $file).Length / 1MB
        Write-Host "  [OK] $file ($($size.ToString('F2')) MB)" -ForegroundColor Green
    } else {
        Write-Host "  [MISSING] $file" -ForegroundColor Red
        $allFilesExist = $false
    }
}

if (-not $allFilesExist) {
    Write-Host ""
    Write-Host "[ERROR] Some data files are missing!" -ForegroundColor Red
    Write-Host "Run the data extraction script first:" -ForegroundColor Yellow
    Write-Host "  cd .." -ForegroundColor White
    Write-Host "  python extract_data.py" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "READY TO LAUNCH!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Starting development server..." -ForegroundColor Cyan
Write-Host "The app will open at: http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start dev server
npm run dev
