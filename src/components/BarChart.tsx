'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

interface BarChartProps {
  data: Array<{ label: string; value: number }>;
  title: string;
  xLabel?: string;
  yLabel?: string;
  color?: string;
}

export default function BarChart({ data, title, xLabel = '', yLabel = 'Value', color = '#1890ff' }: BarChartProps) {
  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chart data...</p>
        </div>
      </div>
    );
  }

  const plotData = useMemo(() => {
    const sortedData = [...data].sort((a, b) => b.value - a.value);
    
    // Create gradient colors from vibrant to soft
    const colors = sortedData.map((_, i) => {
      const hue = 220 - (i * 20); // Blue to purple gradient
      const saturation = 80 - (i * 3);
      const lightness = 50 + (i * 2);
      return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    });
    
    return [{
      x: sortedData.map(d => d.label),
      y: sortedData.map(d => d.value),
      type: 'bar' as const,
      marker: {
        color: colors,
        line: {
          color: '#1e3a8a',
          width: 2,
        },
        opacity: 0.9,
      },
      hovertemplate: '<b>%{x}</b><br>£%{y:.2f}M<br><extra></extra>',
      textposition: 'outside',
      text: sortedData.map(d => `£${(d.value / 1e6).toFixed(1)}M`),
      textfont: {
        size: 10,
        color: '#1e293b'
      }
    }];
  }, [data]);

  const layout = useMemo(() => ({
    title: {
      text: title,
      font: { size: 20, family: 'Inter, Arial, sans-serif', color: '#0f172a', weight: 700 },
      x: 0.05,
    },
    xaxis: {
      title: xLabel,
      tickangle: -45,
      automargin: true,
      tickfont: { size: 11, color: '#475569' },
      gridcolor: '#e2e8f0',
    },
    yaxis: {
      title: yLabel,
      tickfont: { size: 11, color: '#475569' },
      gridcolor: '#e2e8f0',
      zeroline: false,
    },
    plot_bgcolor: '#ffffff',
    paper_bgcolor: 'rgba(0,0,0,0)',
    margin: { t: 80, b: 120, l: 70, r: 30 },
    hovermode: 'closest' as const,
    showlegend: false,
  }), [title, xLabel, yLabel]);

  const config = useMemo(() => ({
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d', 'zoom2d'],
  }), []);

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
