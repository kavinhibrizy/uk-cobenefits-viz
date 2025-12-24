# 🚀 Tutorial Deploy ke Vercel

## Persiapan (Sebelum Deploy)

### 1. Pastikan semua file sudah siap
- ✅ package.json
- ✅ next.config.js
- ✅ vercel.json
- ✅ Data files di folder `public/data/`

### 2. Install Git (jika belum)
Download dari: https://git-scm.com/downloads

### 3. Buat akun Vercel
- Kunjungi: https://vercel.com/signup
- Sign up dengan GitHub (recommended) atau email

---

## 📋 Langkah Deploy

### OPSI A: Deploy via Vercel Dashboard (MUDAH - Recommended)

#### Step 1: Push ke GitHub
```bash
# Buka PowerShell di folder uk-cobenefits-viz
cd "c:\Users\KAVIN\Downloads\data lab lomba\uk-cobenefits-viz"

# Initialize git (jika belum)
git init

# Add semua files
git add .

# Commit
git commit -m "Initial commit - UK Climate Co-Benefits Atlas"

# Buat repository baru di GitHub:
# 1. Buka https://github.com/new
# 2. Nama: uk-cobenefits-viz
# 3. Public/Private (terserah)
# 4. JANGAN centang "Initialize with README"
# 5. Click "Create repository"

# Connect ke GitHub (ganti YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/uk-cobenefits-viz.git
git branch -M main
git push -u origin main
```

#### Step 2: Deploy di Vercel
1. Login ke https://vercel.com
2. Click **"Add New Project"** atau **"Import Project"**
3. **Import Git Repository** → Pilih repository `uk-cobenefits-viz`
4. **Configure Project:**
   - Framework Preset: **Next.js** (auto-detect)
   - Root Directory: `./` (default)
   - Build Command: `npm run build` (auto)
   - Output Directory: `.next` (auto)

5. **Environment Variables** (PENTING!):
   - Click "Environment Variables"
   - Add variable:
     - Name: `NEXT_PUBLIC_MAPBOX_TOKEN`
     - Value: `pk.eyJ1IjoieW91ci11c2VybmFtZSIsImEiOiJjbHh4eHh4In0.xxxxx` (dari mapbox.com)
   
   **Cara dapat Mapbox Token:**
   - Buka https://account.mapbox.com/access-tokens/
   - Sign up/login
   - Copy token atau create new token
   - Paste ke Vercel

6. Click **"Deploy"** 🚀

7. **Tunggu 3-5 menit** → Selesai!

---

### OPSI B: Deploy via Vercel CLI (Advanced)

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy (dari folder project)
cd "c:\Users\KAVIN\Downloads\data lab lomba\uk-cobenefits-viz"
vercel

# Ikuti prompts:
# - Set up and deploy? Y
# - Which scope? (pilih account kamu)
# - Link to existing project? N
# - Project name? uk-cobenefits-viz
# - Directory? ./
# - Override settings? N

# Add Mapbox token
vercel env add NEXT_PUBLIC_MAPBOX_TOKEN

# Deploy production
vercel --prod
```

---

## ⚙️ Troubleshooting

### Error: "Module not found"
**Fix:**
```bash
npm install
npm run build
```
Pastikan semua dependencies terinstall.

### Error: "Data files too large"
**Problem:** Vercel free plan limit 100MB per deployment.
**Fix:**
1. Compress data files dengan gzip:
   ```bash
   # Install 7-Zip atau gzip
   gzip public/data/level1.json
   ```
2. Atau pindah data ke external storage (AWS S3, Cloudflare R2)

### Error: Map tidak muncul
**Fix:** Cek environment variable `NEXT_PUBLIC_MAPBOX_TOKEN`:
1. Vercel Dashboard → Project Settings → Environment Variables
2. Pastikan tokennya benar
3. Redeploy: Deployments → Latest → "Redeploy"

### Build timeout
**Fix:** Vercel free plan: 10 min build time
- Optimize build: hapus unused dependencies
- Upgrade ke Vercel Pro (jika perlu)

---

## 🔗 Setelah Deploy Berhasil

Vercel akan kasih URL:
- **Preview:** `uk-cobenefits-viz-xxx.vercel.app`
- **Production:** `uk-cobenefits-viz.vercel.app`

### Custom Domain (Opsional)
1. Vercel Dashboard → Project → Settings → Domains
2. Add domain: `yourdomain.com`
3. Update DNS records (ikuti instruksi Vercel)

---

## 📦 File Size Warning

**PENTING:** Cek ukuran files:
```bash
# PowerShell
Get-ChildItem -Path "public/data" -Recurse | Measure-Object -Property Length -Sum

# Jika total > 100MB, ada 2 opsi:
```

### Opsi 1: Compress files
```bash
# Install 7-Zip
# Compress each JSON:
7z a -tgzip level1.json.gz level1.json
```

### Opsi 2: External hosting
Upload data ke:
- **AWS S3** (free tier 5GB)
- **Cloudflare R2** (free 10GB)
- **GitHub Releases** (free 2GB per file)

Update dataLoader.ts:
```typescript
// Ganti URL
const response = await fetch('https://your-bucket.s3.amazonaws.com/level1.json');
```

---

## 🎯 Quick Checklist

Sebelum deploy, pastikan:
- [ ] `npm run build` berhasil locally
- [ ] `.env.local` ada (tapi jangan di-commit!)
- [ ] `.gitignore` include `.env.local`, `node_modules/`, `.next/`
- [ ] Mapbox token sudah ready
- [ ] Total file size < 100MB (atau sudah di-compress/external host)
- [ ] README.md updated dengan URL demo

---

## 🆘 Butuh Bantuan?

1. **Vercel Docs:** https://vercel.com/docs
2. **Next.js Deploy:** https://nextjs.org/docs/deployment
3. **Vercel Discord:** https://vercel.com/discord

---

## 📝 Notes

- **Free tier Vercel:** 100GB bandwidth/month, 100 deploys/day
- **Build time:** ~3-5 menit untuk project ini
- **Auto-deploy:** Setiap push ke GitHub = auto redeploy
- **Preview URLs:** Setiap PR dapat preview URL tersendiri

Good luck! 🚀
