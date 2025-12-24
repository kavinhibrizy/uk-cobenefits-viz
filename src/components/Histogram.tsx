'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { 
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center">
    <div className="animate-pulse text-gray-400">Rendering chart...</div>
  </div>
});

interface HistogramProps {
  data: number[];
  title: string;
  xLabel: string;
  yLabel?: string;
  bins?: number;
  color?: string;
}

export default function Histogram({ 
  data, 
  title, 
  xLabel, 
  yLabel = 'Frequency',
  bins = 30,
  color = '#3b82f6'
}: HistogramProps) {
  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading histogram...</p>
        </div>
      </div>
    );
  }

  const plotData = useMemo(() => {
    // Sample data if too large (max 10000 points for histogram)
    let sampledData = data;
    if (data.length > 10000) {
      const step = Math.ceil(data.length / 10000);
      sampledData = data.filter((_, i) => i % step === 0);
    }

    return [
      {
        x: sampledData,
        type: 'histogram' as const,
        nbinsx: bins,
        marker: {
          color: color,
          line: {
            color: '#ffffff',
            width: 1,
          },
        },
        hovertemplate: 'Range: %{x}<br>Count: %{y}<extra></extra>',
      }
    ];
  }, [data, bins, color]);

  const layout = useMemo(
    () => ({
      title: {
        text: title,
        font: { size: 18, family: 'Inter, sans-serif', color: '#1f2937' },
      },
      xaxis: {
        title: xLabel,
        showgrid: true,
        gridcolor: '#e5e7eb',
      },
      yaxis: {
        title: yLabel,
        showgrid: true,
        gridcolor: '#e5e7eb',
      },
      plot_bgcolor: '#ffffff',
      paper_bgcolor: '#ffffff',
      bargap: 0.05,
      margin: { t: 60, r: 20, b: 60, l: 60 },
    }),
    [title, xLabel, yLabel]
  );

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d'],
  };

  return (
    <div className="w-full h-full">
      <Plot
        data={plotData}
        layout={layout}
        config={config}
        style={{ width: '100%', height: '100%' }}
        useResizeHandler={true}
      />
    </div>
  );
}
