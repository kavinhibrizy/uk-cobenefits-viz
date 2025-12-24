'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

interface RadarChartProps {
  data: Array<{ category: string; value: number }>;
  title: string;
  maxValue?: number;
}

export default function RadarChart({ data, title, maxValue }: RadarChartProps) {
  const plotData = useMemo(() => {
    const categories = data.map(d => d.category);
    const values = data.map(d => d.value);
    
    // Close the radar by repeating first value
    const closedCategories = [...categories, categories[0]];
    const closedValues = [...values, values[0]];
    
    return [{
      type: 'scatterpolar' as const,
      r: closedValues,
      theta: closedCategories,
      fill: 'toself' as const,
      fillcolor: 'rgba(24, 144, 255, 0.3)',
      line: {
        color: '#1890ff',
        width: 2,
      },
      marker: {
        color: '#1890ff',
        size: 6,
      },
      hovertemplate: '<b>%{theta}</b><br>Value: £%{r:.2f}M<extra></extra>',
    }];
  }, [data]);

  const layout = useMemo(() => ({
    title: {
      text: title,
      font: { size: 16, family: 'Arial, sans-serif', color: '#171717' },
    },
    polar: {
      radialaxis: {
        visible: true,
        range: [0, maxValue || Math.max(...data.map(d => d.value)) * 1.1],
      },
    },
    showlegend: false,
    paper_bgcolor: '#ffffff',
    margin: { t: 60, b: 40, l: 40, r: 40 },
  }), [title, data, maxValue]);

  const config = useMemo(() => ({
    responsive: true,
    displayModeBar: false,
    displaylogo: false,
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
