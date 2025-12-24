# UK Climate Co-Benefits Atlas

Interactive data visualization website showcasing climate action co-benefits across the UK from 2025-2050.

## 🎯 Features

- **Interactive Choropleth Map**: Explore spatial distribution of co-benefits using Mapbox GL JS
- **Temporal Trends**: Track how benefits evolve over 26 years
- **Damage Pathway Analysis**: Compare health vs non-health impacts
- **Local Authority Dashboard**: Leaderboard and radar charts for regional comparison
- **Smooth Animations**: Built with Framer Motion for professional transitions

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- A Mapbox access token (free tier works fine)

### Installation

```bash
# Navigate to project directory
cd uk-cobenefits-viz

# Install dependencies
npm install
```

### Configuration

1. Get your **free** Mapbox access token:
   - Visit https://account.mapbox.com/access-tokens/
   - Create a new token or copy your default public token

2. Create `.env.local` file in the project root:

```env
NEXT_PUBLIC_MAPBOX_TOKEN=your_actual_mapbox_token_here
```

⚠️ **IMPORTANT**: Replace `your_actual_mapbox_token_here` with your real token!

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
uk-cobenefits-viz/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with Mapbox CSS
│   │   ├── page.tsx             # Main application
│   │   ├── globals.css          # Global styles
│   │   └── sampleData.ts        # Sample data (replace with real data)
│   ├── components/
│   │   ├── MapComponent.tsx     # Mapbox GL JS map
│   │   ├── BarChart.tsx         # Bar chart component
│   │   ├── LineChart.tsx        # Temporal line chart
│   │   ├── StackedAreaChart.tsx # Health vs non-health area chart
│   │   └── RadarChart.tsx       # Benefit balance radar
├── public/
│   └── data/                    # Place processed datasets here
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## 🗺️ Map Component - Technical Details

The map component addresses common issues:

### ✅ Proper Client-Side Rendering

```typescript
'use client';  // Mark as client component
```

### ✅ Safe Window Access

```typescript
import mapboxgl from 'mapbox-gl';
// No direct window access - Next.js handles it
```

### ✅ Dynamic Import with Loading State

```typescript
const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,  // Disable server-side rendering
  loading: () => <LoadingSpinner />
});
```

### ✅ Token Management

```typescript
const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

if (!token || token === 'your_mapbox_token_here') {
  // Show helpful error message
  setError('⚠️ Configure your Mapbox token');
  return;
}
```

### ✅ Proper Cleanup

```typescript
useEffect(() => {
  // Initialize map
  return () => {
    if (map.current) {
      map.current.remove();  // Clean up on unmount
      map.current = null;
    }
  };
}, []);
```

## 📊 Data Integration

### Current Status

The app uses **sample data** defined in `src/app/sampleData.ts`.

### To Use Real Data from Notebooks

1. **Export data from Jupyter notebooks** to CSV/JSON:

```python
# In your notebook
import json

# Level 1 spatial data
level1_data = df.to_dict('records')
with open('../uk-cobenefits-viz/public/data/level1.json', 'w') as f:
    json.dump(level1_data, f)

# Level 2 temporal data
level2_data = df2.to_dict('records')
with open('../uk-cobenefits-viz/public/data/level2.json', 'w') as f:
    json.dump(level2_data, f)

# Level 3 damage pathways
level3_data = df3.to_dict('records')
with open('../uk-cobenefits-viz/public/data/level3.json', 'w') as f:
    json.dump(level3_data, f)

# GeoJSON from shapefile
import geopandas as gpd
gdf = gpd.read_file('../shapefile/small_areas_british_grid.shp')
gdf.to_file('../uk-cobenefits-viz/public/data/uk_areas.geojson', driver='GeoJSON')
```

2. **Load real data in the app**:

```typescript
// In page.tsx
const [level1Data, setLevel1Data] = useState([]);

useEffect(() => {
  fetch('/data/level1.json')
    .then(res => res.json())
    .then(data => setLevel1Data(data));
}, []);
```

3. **Update sampleData.ts** or create a data loading utility.

## 🎨 Customization

### Colors (Colorblind-Safe)

Defined in `tailwind.config.ts` and component files:

- Primary Blues: `#0173b2`, `#56b4e9`
- Greens: `#029e73`
- Reds: `#e74c3c`
- Oranges: `#de8f05`

### Chart Styles

Modify in individual component files:
- `BarChart.tsx` - Bar colors and hover effects
- `LineChart.tsx` - Line colors and markers
- `StackedAreaChart.tsx` - Fill colors and opacity

### Animations

Adjust in `page.tsx`:

```typescript
const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },  // Adjust duration
};
```

## 🚢 Deployment (Vercel)

1. **Push to GitHub**:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-repo-url
git push -u origin main
```

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variable: `NEXT_PUBLIC_MAPBOX_TOKEN`
   - Deploy!

3. **Environment Variables**:
   - Don't forget to add your Mapbox token in Vercel dashboard
   - Settings → Environment Variables → Add

## 🐛 Troubleshooting

### Map Not Showing

1. ✅ Check `.env.local` file exists
2. ✅ Verify token is correct (no quotes needed)
3. ✅ Restart dev server after adding env vars
4. ✅ Check browser console for errors

### "Window is not defined" Error

- Components that use `window` must be client components (`'use client'`)
- Use dynamic imports with `ssr: false` for Mapbox

### Data Not Loading

1. Check file paths in `public/data/`
2. Verify JSON structure matches TypeScript interfaces
3. Check browser Network tab for 404 errors

## 📚 Technologies Used

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Maps**: Mapbox GL JS
- **Charts**: Plotly.js
- **Animation**: Framer Motion
- **Data Processing**: PapaParse (if needed for CSV)

## 🤝 Contributing

1. Replace sample data with real datasets
2. Add more visualizations as needed
3. Improve accessibility features
4. Add data export functionality

## 📄 License

MIT

## 👥 Credits

Built for the UK Climate Co-Benefits Atlas project.
Data source: UK Climate Co-Benefits Dataset (2025-2050 projections)

---

**Need help?** Check the component files for detailed inline documentation.
