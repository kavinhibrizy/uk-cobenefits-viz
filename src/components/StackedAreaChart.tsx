'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

interface StackedAreaChartProps {
  data: Array<{
    name: string;
    x: number[];
    y: number[];
  }>;
  title: string;
  xLabel?: string;
  yLabel?: string;
}

// Health vs non-health colors
const COLORS = {
  health: '#e74c3c',
  'non-health': '#3498db',
};

export default function StackedAreaChart({ 
  data, 
  title, 
  xLabel = 'Year', 
  yLabel = 'Value (£M)'
}: StackedAreaChartProps) {
  const plotData = useMemo(() => {
    return data.map((series) => ({
      x: series.x,
      y: series.y,
      type: 'scatter' as const,
      mode: 'lines' as const,
      name: series.name,
      fill: 'tonexty' as const,
      fillcolor: series.name.toLowerCase().includes('health') && !series.name.toLowerCase().includes('non')
        ? 'rgba(231, 76, 60, 0.5)'
        : 'rgba(52, 152, 219, 0.5)',
      line: {
        color: series.name.toLowerCase().includes('health') && !series.name.toLowerCase().includes('non')
          ? COLORS.health
          : COLORS['non-health'],
        width: 2,
      },
      hovertemplate: `<b>${series.name}</b><br>Year: %{x}<br>Value: £%{y:.2f}M<extra></extra>`,
    }));
  }, [data]);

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
    hovermode: 'x unified' as const,
    legend: {
      x: 1.05,
      y: 1,
      xanchor: 'left' as const,
      yanchor: 'top' as const,
    },
  }), [title, xLabel, yLabel]);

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
