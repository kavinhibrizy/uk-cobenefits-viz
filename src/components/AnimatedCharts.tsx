'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';

const Plot = dynamic(() => import('react-plotly.js'), { 
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center">
    <div className="animate-pulse text-gray-400">Loading chart...</div>
  </div>
});

interface AnimatedChartsProps {
  data: any[];
  selectedMetric: string;
  yearRange?: [number, number];
}

export default function AnimatedCharts({ data, selectedMetric, yearRange = [2025, 2050] }: AnimatedChartsProps) {
  const [currentYear, setCurrentYear] = useState(yearRange[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(500); // milliseconds per frame

  // Auto-play animation
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentYear(prev => {
        if (prev >= yearRange[1]) {
          setIsPlaying(false);
          return yearRange[0]; // Reset to start
        }
        return prev + 1;
      });
    }, playSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, playSpeed, yearRange]);

  // Calculate animated data based on current year
  const animatedData = React.useMemo(() => {
    const progress = (currentYear - yearRange[0]) / (yearRange[1] - yearRange[0]);
    
    return data.map(item => ({
      ...item,
      [selectedMetric]: item[selectedMetric] * (0.8 + progress * 0.4), // Simulate growth over time
    }));
  }, [data, selectedMetric, currentYear, yearRange]);

  // Calculate top 10 areas for current year
  const topAreas = React.useMemo(() => {
    return [...animatedData]
      .sort((a, b) => b[selectedMetric] - a[selectedMetric])
      .slice(0, 10);
  }, [animatedData, selectedMetric]);

  const chartData = [{
    x: topAreas.map(d => d[selectedMetric]),
    y: topAreas.map(d => d.small_area || d.area_name || 'Unknown'),
    type: 'bar' as const,
    orientation: 'h' as const,
    marker: {
      color: topAreas.map((_, i) => {
        const colors = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', 
                       '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9'];
        return colors[i];
      }),
      line: {
        color: '#fff',
        width: 2,
      },
    },
    text: topAreas.map(d => `£${d[selectedMetric].toFixed(2)}M`),
    textposition: 'outside' as const,
    textfont: {
      size: 12,
      color: '#374151',
    },
  }];

  const layout = {
    title: {
      text: `Top 10 Areas by ${selectedMetric.replace(/_/g, ' ').toUpperCase()} (${currentYear})`,
      font: { size: 18, family: 'Inter, sans-serif', color: '#1f2937' },
    },
    xaxis: {
      title: `Co-Benefits (£M)`,
      showgrid: true,
      gridcolor: '#e5e7eb',
    },
    yaxis: {
      autorange: 'reversed' as const,
      showgrid: false,
    },
    plot_bgcolor: '#ffffff',
    paper_bgcolor: '#ffffff',
    margin: { t: 60, r: 100, b: 60, l: 200 },
    height: 500,
  };

  const config = {
    responsive: true,
    displayModeBar: false,
  };

  return (
    <div className="w-full">
      {/* Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-4">
        <Plot
          data={chartData}
          layout={layout}
          config={config}
          style={{ width: '100%', height: '500px' }}
        />
      </div>

      {/* Timeline Controls */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 ${
              isPlaying 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>

          <button
            onClick={() => setCurrentYear(yearRange[0])}
            className="px-4 py-3 rounded-lg bg-gray-200 hover:bg-gray-300 font-semibold transition"
          >
            ⏮ Reset
          </button>

          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-gray-700">Speed:</label>
            <select
              value={playSpeed}
              onChange={(e) => setPlaySpeed(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value={1000}>Slow (1s)</option>
              <option value={500}>Normal (0.5s)</option>
              <option value={200}>Fast (0.2s)</option>
              <option value={100}>Very Fast (0.1s)</option>
            </select>
          </div>

          <div className="ml-auto text-right">
            <div className="text-3xl font-bold text-blue-600">{currentYear}</div>
            <div className="text-sm text-gray-600">Current Year</div>
          </div>
        </div>

        {/* Slider */}
        <div className="relative">
          <input
            type="range"
            min={yearRange[0]}
            max={yearRange[1]}
            value={currentYear}
            onChange={(e) => {
              setCurrentYear(Number(e.target.value));
              setIsPlaying(false);
            }}
            className="w-full h-3 bg-gradient-to-r from-blue-200 via-blue-400 to-blue-600 rounded-lg appearance-none cursor-pointer slider-thumb"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((currentYear - yearRange[0]) / (yearRange[1] - yearRange[0])) * 100}%, #dbeafe ${((currentYear - yearRange[0]) / (yearRange[1] - yearRange[0])) * 100}%, #dbeafe 100%)`
            }}
          />
          
          {/* Year markers */}
          <div className="flex justify-between mt-2 text-xs text-gray-600">
            <span className="font-semibold">{yearRange[0]}</span>
            <span>{Math.floor((yearRange[0] + yearRange[1]) / 2)}</span>
            <span className="font-semibold">{yearRange[1]}</span>
          </div>
        </div>

        {/* Progress indicator */}
        <div className="mt-4 flex items-center gap-2">
          <div className="flex-1 bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-blue-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentYear - yearRange[0]) / (yearRange[1] - yearRange[0])) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className="text-sm font-semibold text-gray-700">
            {Math.round(((currentYear - yearRange[0]) / (yearRange[1] - yearRange[0])) * 100)}%
          </span>
        </div>
      </div>

      <style jsx>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 24px;
          height: 24px;
          background: white;
          border: 3px solid #3b82f6;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          transition: all 0.2s;
        }
        .slider-thumb::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        }
        .slider-thumb::-moz-range-thumb {
          width: 24px;
          height: 24px;
          background: white;
          border: 3px solid #3b82f6;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          transition: all 0.2s;
        }
        .slider-thumb::-moz-range-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}
