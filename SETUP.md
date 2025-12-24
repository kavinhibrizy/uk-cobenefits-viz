# 🚀 SETUP INSTRUCTIONS - UK Climate Co-Benefits Visualization

## ✅ What's Been Created

A complete Next.js 14 interactive data visualization website with:

- ✅ **Working Map Component** (Mapbox GL JS with proper client-side rendering)
- ✅ **Interactive Charts** (Plotly.js: bar, line, stacked area, radar)
- ✅ **Smooth Animations** (Framer Motion)
- ✅ **Responsive Design** (Tailwind CSS)
- ✅ **6 Main Sections** (Landing, Spatial, Drivers, Temporal, Impact, Dashboard)

## 📋 Step-by-Step Setup

### Step 1: Extract Real Data from Notebooks

```bash
# In PowerShell, navigate to the data lab lomba folder
cd "c:\Users\KAVIN\Downloads\data lab lomba"

# Run the extraction script
python extract_data.py
```

This will:
- Read Level 1, 2, 3 Excel files
- Convert shapefile to GeoJSON
- Export JSON files to `uk-cobenefits-viz/public/data/`

### Step 2: Get Mapbox Token (FREE)

1. Go to https://account.mapbox.com/
2. Sign up (it's free!)
3. Go to Access Tokens page
4. Copy your "Default public token" or create a new one

### Step 3: Configure Environment

```bash
cd uk-cobenefits-viz

# Copy the example env file
copy .env.local.example .env.local

# Edit .env.local and paste your Mapbox token
notepad .env.local
```

Replace `your_mapbox_token_here` with your actual token.

### Step 4: Install Dependencies

```bash
npm install
```

This will install:
- Next.js 14
- React 18
- Mapbox GL JS
- Plotly.js
- Framer Motion
- Tailwind CSS
- TypeScript

### Step 5: Run Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## 🗺️ Map Component - Why It Works Now

### Problem: Previous implementations failed because:
❌ Server-side rendering of browser-only code
❌ Direct window access in SSR
❌ Missing error handling for token issues
❌ No loading states

### Solution: Our implementation fixes all these:

✅ **Client Component Declaration**
```typescript
'use client';  // Top of MapComponent.tsx
```

✅ **Dynamic Import with No SSR**
```typescript
const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,  // Critical!
  loading: () => <LoadingSpinner />
});
```

✅ **Safe Token Management**
```typescript
const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
if (!token || token === 'your_mapbox_token_here') {
  // User-friendly error message
  setError('Configure your Mapbox token');
  return;
}
```

✅ **Proper Cleanup**
```typescript
useEffect(() => {
  // Init map
  return () => {
    if (map.current) {
      map.current.remove();
      map.current = null;
    }
  };
}, []);
```

✅ **Loading & Error States**
- Shows spinner while map loads
- Shows helpful error if token missing
- Handles map load errors gracefully

## 📊 Data Integration

### Current Status
Uses **sample data** in `src/app/sampleData.ts`

### After Running extract_data.py

Update `src/app/page.tsx`:

```typescript
// Replace sample data imports
import { useState, useEffect } from 'react';

export default function Home() {
  const [level1Data, setLevel1Data] = useState([]);
  const [geoData, setGeoData] = useState(null);
  
  useEffect(() => {
    // Load real data
    Promise.all([
      fetch('/data/level1.json').then(r => r.json()),
      fetch('/data/uk_areas.geojson').then(r => r.json()),
    ]).then(([l1, geo]) => {
      setLevel1Data(l1);
      setGeoData(geo);
    });
  }, []);
  
  // ... rest of component
}
```

## 🎨 Customization

### Colors
Edit `tailwind.config.ts` for theme colors.

### Chart Styles
Edit individual component files:
- `src/components/BarChart.tsx`
- `src/components/LineChart.tsx`
- `src/components/StackedAreaChart.tsx`
- `src/components/RadarChart.tsx`

### Animation Speed
Edit `src/app/page.tsx`:
```typescript
const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },  // Change this
};
```

## 🚢 Deployment to Vercel

### Option 1: Via GitHub

```bash
# Initialize git
git init
git add .
git commit -m "Initial commit - UK Co-Benefits Atlas"

# Create repo on GitHub, then:
git remote add origin https://github.com/yourusername/uk-cobenefits.git
git push -u origin main

# Go to vercel.com
# - Import your GitHub repo
# - Add NEXT_PUBLIC_MAPBOX_TOKEN in environment variables
# - Deploy!
```

### Option 2: Direct Deploy

```bash
npm install -g vercel
vercel

# Follow prompts
# Add NEXT_PUBLIC_MAPBOX_TOKEN when asked
```

## 🐛 Troubleshooting

### Map shows "token not configured"
1. Check `.env.local` exists
2. Verify token has no quotes
3. Restart dev server: Ctrl+C, then `npm run dev`

### "Window is not defined" error
- Make sure `'use client'` is at top of component
- Check dynamic import has `ssr: false`

### Charts not showing
- Check browser console for errors
- Verify data format matches TypeScript interfaces
- Try with sample data first

### Data extraction fails
- Check Excel file paths in `extract_data.py`
- Ensure Python packages installed: `pip install pandas openpyxl geopandas`
- Check file permissions

## 📁 Project Files

```
uk-cobenefits-viz/
├── src/
│   ├── app/
│   │   ├── layout.tsx          ← Root layout
│   │   ├── page.tsx             ← Main app (ALL sections)
│   │   ├── globals.css          ← Styles
│   │   └── sampleData.ts        ← Sample data
│   └── components/
│       ├── MapComponent.tsx     ← 🗺️ MAP (FIXED!)
│       ├── BarChart.tsx         ← Bar charts
│       ├── LineChart.tsx        ← Time series
│       ├── StackedAreaChart.tsx ← Health vs non-health
│       └── RadarChart.tsx       ← LA comparison
├── public/
│   └── data/                    ← Real data goes here
├── .env.local                   ← YOUR MAPBOX TOKEN
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## ✨ Features Implemented

### 1. Landing Section
- Animated title and stats
- Smooth scroll to content
- Gradient background

### 2. Spatial Overview
- **Interactive map with Mapbox GL JS**
- Toggle between 6 metrics
- Hover tooltips with area details
- Colorblind-safe color scales

### 3. Key Drivers
- Sorted bar chart
- Animated on load
- Hover effects

### 4. Temporal Trends
- Multi-series line chart
- Toggle benefit types
- Highlight key years (2025, 2035, 2050)

### 5. Human Impact
- Stacked area chart
- Health vs non-health breakdown
- Summary statistics cards

### 6. LA Dashboard
- Leaderboard (total vs per capita)
- Radar chart for benefit balance
- Click to select authority

### 7. Conclusion
- Key takeaways
- Call to action

### 8. Footer
- Credits and tech stack

## 🎯 Testing Checklist

- [ ] Map renders without errors
- [ ] All charts display correctly
- [ ] Animations are smooth
- [ ] Toggle buttons work
- [ ] Hover effects function
- [ ] Mobile responsive
- [ ] No console errors
- [ ] Data loads properly

## 📞 Need Help?

Common issues are documented in README.md

## 🎉 You're Done!

Your interactive climate co-benefits visualization is ready!

Run `npm run dev` and visit http://localhost:3000
