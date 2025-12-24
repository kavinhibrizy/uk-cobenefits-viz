'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

interface LineChartProps {
  data: Array<{
    name: string;
    x: number[];
    y: number[];
  }>;
  title: string;
  xLabel?: string;
  yLabel?: string;
  highlightYears?: number[];
}

// Colorblind-safe palette
const COLORS = ['#0173b2', '#de8f05', '#029e73', '#cc78bc', '#ca9161', '#949494', '#ece133', '#56b4e9'];

export default function LineChart({ 
  data, 
  title, 
  xLabel = 'Year', 
  yLabel = 'Value (£M)',
  highlightYears = []
}: LineChartProps) {
  const plotData = useMemo(() => {
    return data.map((series, index) => ({
      x: series.x,
      y: series.y,
      type: 'scatter' as const,
      mode: 'lines+markers' as const,
      name: series.name,
      line: {
        color: COLORS[index % COLORS.length],
        width: 2.5,
      },
      marker: {
        size: 6,
        line: {
          color: '#ffffff',
          width: 1,
        },
      },
      hovertemplate: `<b>${series.name}</b><br>Year: %{x}<br>Value: £%{y:.2f}M<extra></extra>`,
    }));
  }, [data]);

  const shapes = useMemo(() => {
    if (highlightYears.length === 0) return [];
    
    return highlightYears.map(year => ({
      type: 'line' as const,
      x0: year,
      x1: year,
      y0: 0,
      y1: 1,
      yref: 'paper' as const,
      line: {
        color: 'rgba(0, 0, 0, 0.2)',
        width: 1,
        dash: 'dot' as const,
      },
    }));
  }, [highlightYears]);

  const annotations = useMemo(() => {
    if (highlightYears.length === 0) return [];
    
    return highlightYears.map(year => ({
      x: year,
      y: 1,
      yref: 'paper' as const,
      text: String(year),
      showarrow: false,
      font: { size: 10, color: '#666' },
      yshift: 10,
    }));
  }, [highlightYears]);

  const layout = useMemo(() => ({
    title: {
      text: title,
      font: { size: 18, family: 'Arial, sans-serif', color: '#171717' },
    },
    xaxis: {
      title: xLabel,
      dtick: 5,
    },
    yaxis: {
      title: yLabel,
    },
    plot_bgcolor: '#fafafa',
    paper_bgcolor: '#ffffff',
    margin: { t: 60, b: 60, l: 70, r: 20 },
    hovermode: 'closest' as const,
    legend: {
      x: 1.05,
      y: 1,
      xanchor: 'left' as const,
      yanchor: 'top' as const,
    },
    shapes,
    annotations,
  }), [title, xLabel, yLabel, shapes, annotations]);

  const config = useMemo(() => ({
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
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
