# Quick Deploy Script untuk Vercel
# Jalankan: .\quick-deploy.ps1

Write-Host "🚀 UK Climate Co-Benefits Atlas - Quick Deploy" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

# Check if git installed
Write-Host "✓ Checking Git..." -ForegroundColor Yellow
if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Git not installed! Download from: https://git-scm.com/downloads" -ForegroundColor Red
    exit
}
Write-Host "✓ Git installed" -ForegroundColor Green

# Check if node installed
Write-Host "✓ Checking Node.js..." -ForegroundColor Yellow
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js not installed! Download from: https://nodejs.org/" -ForegroundColor Red
    exit
}
Write-Host "✓ Node.js installed: $(node --version)" -ForegroundColor Green

# Check if dependencies installed
Write-Host "✓ Checking dependencies..." -ForegroundColor Yellow
if (!(Test-Path "node_modules")) {
    Write-Host "⚠ Installing dependencies..." -ForegroundColor Yellow
    npm install
}
Write-Host "✓ Dependencies ready" -ForegroundColor Green

# Test build
Write-Host ""
Write-Host "🔨 Testing build..." -ForegroundColor Yellow
$buildResult = npm run build 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed! Fix errors first." -ForegroundColor Red
    Write-Host $buildResult -ForegroundColor Red
    exit
}
Write-Host "✓ Build successful!" -ForegroundColor Green

# Check .env.local
Write-Host ""
Write-Host "🔑 Checking environment variables..." -ForegroundColor Yellow
if (!(Test-Path ".env.local")) {
    Write-Host "⚠ .env.local not found! Creating from example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env.local"
    Write-Host "⚠ IMPORTANT: Edit .env.local and add your Mapbox token!" -ForegroundColor Red
    Write-Host "   Get token from: https://account.mapbox.com/access-tokens/" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Press Enter after updating .env.local"
}

# Initialize git if needed
Write-Host ""
Write-Host "📦 Preparing Git repository..." -ForegroundColor Yellow
if (!(Test-Path ".git")) {
    git init
    Write-Host "✓ Git initialized" -ForegroundColor Green
} else {
    Write-Host "✓ Git already initialized" -ForegroundColor Green
}

# Add all files
Write-Host "📝 Adding files to Git..." -ForegroundColor Yellow
git add .

# Commit
Write-Host "💾 Creating commit..." -ForegroundColor Yellow
git commit -m "Ready for Vercel deployment - UK Climate Co-Benefits Atlas"

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "✅ Pre-deployment checks complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host ""
Write-Host "OPTION 1 - GitHub + Vercel (Recommended):" -ForegroundColor Yellow
Write-Host "1. Create new repo: https://github.com/new" -ForegroundColor White
Write-Host "2. Run these commands:" -ForegroundColor White
Write-Host '   git remote add origin https://github.com/YOUR_USERNAME/uk-cobenefits-viz.git' -ForegroundColor Gray
Write-Host '   git branch -M main' -ForegroundColor Gray
Write-Host '   git push -u origin main' -ForegroundColor Gray
Write-Host "3. Go to: https://vercel.com/new" -ForegroundColor White
Write-Host "4. Import your GitHub repository" -ForegroundColor White
Write-Host "5. Add Environment Variable:" -ForegroundColor White
Write-Host "   NEXT_PUBLIC_MAPBOX_TOKEN = (your token)" -ForegroundColor Gray
Write-Host "6. Click Deploy!" -ForegroundColor White
Write-Host ""
Write-Host "OPTION 2 - Vercel CLI:" -ForegroundColor Yellow
Write-Host "1. npm install -g vercel" -ForegroundColor White
Write-Host "2. vercel login" -ForegroundColor White
Write-Host "3. vercel" -ForegroundColor White
Write-Host "4. vercel --prod" -ForegroundColor White
Write-Host ""
Write-Host "📖 Full guide: Read DEPLOY.md" -ForegroundColor Cyan
Write-Host ""
