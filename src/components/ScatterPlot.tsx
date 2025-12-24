'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { 
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center">
    <div className="animate-pulse text-gray-400">Rendering chart...</div>
  </div>
});

interface ScatterPlotProps {
  xData: number[];
  yData: number[];
  xLabel: string;
  yLabel: string;
  title: string;
  pointLabels?: string[];
}

export default function ScatterPlot({ xData, yData, xLabel, yLabel, title, pointLabels }: ScatterPlotProps) {
  // Handle empty data
  if (!xData || !yData || xData.length === 0 || yData.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading scatter plot...</p>
        </div>
      </div>
    );
  }

  const plotData = useMemo(() => {
    // Limit to 5000 points for performance
    const maxPoints = 5000;
    const step = Math.ceil(xData.length / maxPoints);
    
    const sampledX = xData.filter((_, i) => i % step === 0);
    const sampledY = yData.filter((_, i) => i % step === 0);
    const sampledLabels = pointLabels ? pointLabels.filter((_, i) => i % step === 0) : [];

    return [{
      x: sampledX,
      y: sampledY,
      mode: 'markers' as const,
      type: 'scatter' as const,
      marker: {
        size: 4,
        color: sampledX,
        colorscale: 'Viridis',
        opacity: 0.6,
        line: {
          color: '#fff',
          width: 0.5,
        },
      },
      text: sampledLabels,
      hovertemplate: '<b>%{text}</b><br>' +
        xLabel + ': £%{x:.2f}M<br>' +
        yLabel + ': £%{y:.2f}M<extra></extra>',
    }];
  }, [xData, yData, xLabel, yLabel, pointLabels]);

  const layout = useMemo(() => ({
    title: {
      text: title,
      font: { size: 18, family: 'Inter, sans-serif', color: '#1f2937' },
    },
    xaxis: {
      title: xLabel,
      showgrid: true,
      gridcolor: '#e5e7eb',
      zeroline: false,
    },
    yaxis: {
      title: yLabel,
      showgrid: true,
      gridcolor: '#e5e7eb',
      zeroline: false,
    },
    plot_bgcolor: '#ffffff',
    paper_bgcolor: '#ffffff',
    hovermode: 'closest' as const,
    showlegend: false,
    margin: { t: 60, r: 20, b: 60, l: 80 },
  }), [title, xLabel, yLabel]);

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d', 'autoScale2d'],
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
