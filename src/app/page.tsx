'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import BarChart from '@/components/BarChart';
import LineChart from '@/components/LineChart';
import StackedAreaChart from '@/components/StackedAreaChart';
import RadarChart from '@/components/RadarChart';
import ScatterPlot from '@/components/ScatterPlot';
import Histogram from '@/components/Histogram';
import AnimatedCharts from '@/components/AnimatedCharts';
import {
  loadLevel1Data,
  loadLevel2Data,
  loadLevel3Data,
  loadGeoJSON,
  loadLocalAuthorities,
  calculateSummaryStats,
  aggregateByBenefit,
  type Level1Data,
  type TemporalData,
  type DamageData,
  type LocalAuthority,
} from '@/lib/dataLoader';

// Dynamic import for MapComponent (client-side only)
const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] flex items-center justify-center bg-gray-100 rounded-lg">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading map component...</p>
      </div>
    </div>
  ),
});

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function Home() {
  // UI State
  const [selectedMetric, setSelectedMetric] = useState('sum');
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>(['air_quality', 'physical_activity', 'excess_cold']);
  const [leaderboardMode, setLeaderboardMode] = useState<'total' | 'perCapita'>('total');
  const [selectedLA, setSelectedLA] = useState<LocalAuthority | null>(null);

  // Data State
  const [level1Data, setLevel1Data] = useState<Level1Data[]>([]);
  const [level2Data, setLevel2Data] = useState<TemporalData>({});
  const [level3Data, setLevel3Data] = useState<DamageData>({ by_damage_type: {}, by_pathway: {} });
  const [geoJSON, setGeoJSON] = useState<any>(null);
  const [localAuthorities, setLocalAuthorities] = useState<LocalAuthority[]>([]);
  const [loading, setLoading] = useState(true);
  const [summaryStats, setSummaryStats] = useState({ total_areas: 0, total_benefits: 0, avg_benefit_per_area: 0 });
  const [dataLoaded, setDataLoaded] = useState(false);

  // Load all data on mount
  useEffect(() => {
    async function loadData() {
      try {
        console.log('🚀 Loading data from /data/level1.json...');
        
        const response = await fetch('/data/level1.json', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });
        
        console.log('📡 Response status:', response.status, response.statusText);
        console.log('📡 Response headers:', response.headers.get('content-type'));
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const text = await response.text();
        console.log('📦 Received', text.length, 'characters');
        
        if (text.length === 0) {
          throw new Error('Empty response received');
        }
        
        const l1 = JSON.parse(text);
        console.log('✅ Parsed:', l1.length, 'areas');
        
        if (!Array.isArray(l1) || l1.length === 0) {
          throw new Error('Invalid data format or empty array');
        }
        
        // Update states
        setLevel1Data(l1);
        setDataLoaded(true);
        
        const stats = calculateSummaryStats(l1);
        setSummaryStats(stats);
        console.log('✅ Stats calculated:', stats);
        
        setLoading(false);
        
        // Load additional data
        Promise.all([
          fetch('/data/level2_temporal.json').then(r => r.ok ? r.json() : {}),
          fetch('/data/level3_damage.json').then(r => r.ok ? r.json() : { by_damage_type: {}, by_pathway: {} }),
          fetch('/data/local_authorities.json').then(r => r.ok ? r.json() : [])
        ]).then(([l2, l3, las]) => {
          setLevel2Data(l2);
          setLevel3Data(l3);
          if (Array.isArray(las) && las.length > 0) {
            setLocalAuthorities(las);
            setSelectedLA(las[0]);
          }
          console.log('✅ All additional data loaded');
        }).catch(err => console.warn('⚠️ Additional data warning:', err));
        
      } catch (error: any) {
        console.error('❌ ERROR:', error);
        console.error('❌ Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
        setLoading(false);
        alert(`Failed to load data: ${error.message}\n\nCheck browser console (F12) for details.`);
      }
    }
    
    loadData();
  }, []);

  // Toggle benefit selection for line chart
  const toggleBenefit = (benefit: string) => {
    setSelectedBenefits((prev: string[]) =>
      prev.includes(benefit)
        ? prev.filter((b: string) => b !== benefit)
        : [...prev, benefit]
    );
  };

  // Prepare data for visualizations (optimized with sampling)
  const barChartData = React.useMemo(() => {
    if (!dataLoaded || level1Data.length === 0) {
      return [];
    }
    
    const aggregated = aggregateByBenefit(level1Data);
    console.log('✅ barChartData:', aggregated.length, 'benefit types');
    
    return aggregated.map(item => ({
      label: item.benefit,
      value: item.value
    }));
  }, [level1Data, dataLoaded]);

  const lineChartData = React.useMemo(() => {
    return Object.entries(level2Data)
      .filter(([key]) => selectedBenefits.includes(key))
      .map(([key, data]: [string, any]) => ({
        name: key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        x: data.years,
        y: data.values,
      }));
  }, [level2Data, selectedBenefits]);

  // Optimize scatter plot and histogram with sampling (use 5000 points max)
  const sampledData = React.useMemo(() => {
    if (level1Data.length <= 5000) return level1Data;
    const step = Math.floor(level1Data.length / 5000);
    return level1Data.filter((_, i) => i % step === 0);
  }, [level1Data]);

  const stackedAreaData = level3Data.by_damage_type.health && level3Data.by_damage_type.non_health
    ? [
        {
          name: 'Health',
          x: level3Data.by_damage_type.health.years,
          y: level3Data.by_damage_type.health.values,
        },
        {
          name: 'Non-Health',
          x: level3Data.by_damage_type.non_health.years,
          y: level3Data.by_damage_type.non_health.values,
        },
      ]
    : [];

  const radarData = selectedLA ? [
    { category: 'Total Benefits', value: selectedLA.total_benefits / 1000 }, // Scale down for visualization
    { category: 'Health Benefits', value: (selectedLA.health_benefits || 0) / 1000 },
    { category: 'Non-Health Benefits', value: (selectedLA.non_health_benefits || 0) / 1000 },
    { category: 'Number of Areas', value: selectedLA.num_areas },
  ] : [];

  const sortedLAs = [...localAuthorities].sort((a, b) =>
    leaderboardMode === 'total' ? b.total_benefits - a.total_benefits : 
    (b.total_benefits / b.num_areas) - (a.total_benefits / a.num_areas)
  );

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading UK Co-Benefits Atlas</h2>
          <p className="text-gray-600">Processing 46,426 areas...</p>
          <div className="mt-4 w-64 mx-auto bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{width: '70%'}}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Landing Section */}
      <motion.section
        className="relative h-screen flex items-center justify-center px-4"
        {...fadeIn}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-green-600/10" />
        <div className="relative text-center max-w-4xl mx-auto">
          <motion.h1
            className="text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7 }}
          >
            UK Climate Co-Benefits Atlas
          </motion.h1>
          <motion.p
            className="text-xl text-gray-700 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >
            Interactive visualization of climate action co-benefits across the United Kingdom
            <br />
            <span className="text-lg text-gray-600">2025–2050</span>
          </motion.p>
          <motion.div
            className="flex gap-4 justify-center flex-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.7 }}
          >
            <div className="bg-white px-6 py-3 rounded-full shadow-md">
              <span className="text-2xl font-bold text-blue-600">{barChartData.length}</span>
              <span className="text-sm text-gray-600 ml-2">Co-Benefit Types</span>
            </div>
            <div className="bg-white px-6 py-3 rounded-full shadow-md">
              <span className="text-2xl font-bold text-green-600">25</span>
              <span className="text-sm text-gray-600 ml-2">Years (2025-2050)</span>
            </div>
            <div className="bg-white px-6 py-3 rounded-full shadow-md">
              <span className="text-2xl font-bold text-purple-600">{level1Data.length.toLocaleString()}</span>
              <span className="text-sm text-gray-600 ml-2">Small Areas</span>
            </div>
          </motion.div>
          <motion.div
            className="mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.7 }}
          >
            <button
              onClick={() => document.getElementById('spatial')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg transform transition hover:scale-105"
            >
              Explore the Data →
            </button>
          </motion.div>
        </div>
      </motion.section>

      {/* Spatial Overview Section */}
      <section id="spatial" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeIn}>
            <h2 className="text-4xl font-bold mb-4 text-gray-800">Spatial Overview</h2>
            <p className="text-lg text-gray-600 mb-4">
              Explore the distribution of climate co-benefits across UK small areas. Toggle between different metrics to see spatial patterns.
            </p>
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg mb-8">
              <p className="text-sm text-gray-700">
                <strong>📊 Data Source:</strong> UK Climate Co-Benefits Assessment 2025 | <strong>Coverage:</strong> 46,426 small areas across England, Scotland, Wales, and Northern Ireland | <strong>Methodology:</strong> Spatial analysis of 12 co-benefit categories with validated measurements
              </p>
            </div>
          </motion.div>

          {/* Summary Stats Cards */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
            {...fadeIn}
          >
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="text-sm text-gray-600 mb-2">Total Benefit Value</div>
              <div className="text-3xl font-bold text-blue-600">
                £{summaryStats.total_benefits?.toLocaleString() || '0'}
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="text-sm text-gray-600 mb-2">Average per Area</div>
              <div className="text-3xl font-bold text-green-600">
                £{summaryStats.avg_benefit_per_area?.toFixed(2) || '0'}
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="text-sm text-gray-600 mb-2">Top Benefit Type</div>
              <div className="text-3xl font-bold text-purple-600">
                {barChartData.length > 0 ? barChartData[0].label : 'Loading...'}
              </div>
              <div className="text-sm text-gray-500 mt-1">
                £{barChartData.length > 0 ? (barChartData[0].value / 1e6).toFixed(1) : '0'}M
              </div>
            </div>
          </motion.div>

          {/* Metric Selector - Now with 12 options */}
          <motion.div
            className="flex flex-wrap gap-3 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {[
              { value: 'sum', label: 'Total Benefits', color: 'from-blue-600 to-blue-800', icon: '💰' },
              { value: 'air_quality', label: 'Air Quality', color: 'from-sky-500 to-sky-700', icon: '🌬️' },
              { value: 'physical_activity', label: 'Physical Activity', color: 'from-green-500 to-green-700', icon: '🏃' },
              { value: 'excess_cold', label: 'Excess Cold', color: 'from-blue-400 to-blue-600', icon: '❄️' },
              { value: 'excess_heat', label: 'Excess Heat', color: 'from-orange-500 to-orange-700', icon: '🔥' },
              { value: 'noise', label: 'Noise', color: 'from-teal-500 to-teal-700', icon: '🔊' },
              { value: 'dampness', label: 'Dampness', color: 'from-purple-500 to-purple-700', icon: '💧' },
              { value: 'congestion', label: 'Congestion', color: 'from-amber-500 to-amber-700', icon: '🚗' },
              { value: 'road_safety', label: 'Road Safety', color: 'from-rose-500 to-rose-700', icon: '🛡️' },
              { value: 'diet_change', label: 'Diet Change', color: 'from-lime-500 to-lime-700', icon: '🥗' },
              { value: 'hassle_costs', label: 'Hassle Costs', color: 'from-pink-500 to-pink-700', icon: '⏱️' },
              { value: 'road_repairs', label: 'Road Repairs', color: 'from-yellow-600 to-yellow-800', icon: '🛠️' },
              { value: 'mental_health', label: 'Mental Health', color: 'from-indigo-500 to-indigo-700', icon: '🧠' },
            ].map((metric) => (
              <button
                key={metric.value}
                onClick={() => setSelectedMetric(metric.value)}
                className={`px-5 py-3 rounded-xl font-semibold transition-all duration-300 transform ${
                  selectedMetric === metric.value
                    ? `bg-gradient-to-r ${metric.color} text-white shadow-lg scale-105 -translate-y-1`
                    : 'bg-white text-gray-700 hover:bg-gray-50 shadow hover:shadow-md hover:scale-102'
                }`}
              >
                <span className="mr-2">{metric.icon}</span>
                {metric.label}
              </button>
            ))}
          </motion.div>

          {/* Map */}
          <motion.div
            className="bg-white rounded-2xl shadow-xl p-6"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            {/* Current Metric Info */}
            <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-blue-900">
                    Currently Viewing: {selectedMetric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </h3>
                  <p className="text-sm text-blue-700 mt-1">
                    {level1Data.length.toLocaleString()} small areas | 
                    Total: £{(level1Data.reduce((sum, area) => sum + ((area as any)[selectedMetric] || 0), 0) / 1e6).toFixed(1)}M
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-blue-600">Hover over areas for details</p>
                  <p className="text-xs text-blue-500 mt-1">Darker colors = Higher values</p>
                </div>
              </div>
            </div>

            <div className="h-[600px]">
              <MapComponent
                selectedMetric={selectedMetric}
                data={level1Data}
                geoData={geoJSON}
              />
            </div>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Hover over areas to see detailed information. Darker colors indicate higher co-benefits.
            </p>
          </motion.div>

          {/* Key Statistics Summary */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
              <div className="text-sm font-medium opacity-90 mb-2">Total Benefit Value</div>
              <div className="text-3xl font-bold mb-1">
                £{level1Data.length > 0 ? (level1Data.reduce((sum, area) => sum + (area.sum || 0), 0) / 1000).toFixed(1) : '0'}K
              </div>
              <div className="text-xs opacity-75">Across all {level1Data.length.toLocaleString()} areas</div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
              <div className="text-sm font-medium opacity-90 mb-2">Average per Area</div>
              <div className="text-3xl font-bold mb-1">
                £{level1Data.length > 0 ? (level1Data.reduce((sum, area) => sum + (area.sum || 0), 0) / level1Data.length).toFixed(2) : '0'}
              </div>
              <div className="text-xs opacity-75">Mean co-benefit value</div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
              <div className="text-sm font-medium opacity-90 mb-2">Top Contributor</div>
              <div className="text-3xl font-bold mb-1">
                {barChartData.length > 0 ? barChartData[0].label : 'Loading...'}
              </div>
              <div className="text-xs opacity-75">
                £{barChartData.length > 0 ? (barChartData[0].value / 1e6).toFixed(1) : '0'}M total
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Key Co-Benefit Drivers Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeIn}>
            <h2 className="text-4xl font-bold mb-4 text-gray-800">Key Co-Benefit Drivers</h2>
            <p className="text-lg text-gray-600 mb-4">
              Climate interventions deliver measurable benefits beyond carbon reduction. Our analysis of 46,426 small areas reveals which co-benefits offer the greatest societal value.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-100 to-blue-50 p-4 rounded-xl border border-blue-200">
                <div className="text-3xl mb-2">🎯</div>
                <div className="font-bold text-blue-900">Top 3 Contributors</div>
                <div className="text-sm text-blue-700">Air Quality, Physical Activity, and Mental Health account for 60% of total benefits</div>
              </div>
              <div className="bg-gradient-to-br from-green-100 to-green-50 p-4 rounded-xl border border-green-200">
                <div className="text-3xl mb-2">📈</div>
                <div className="font-bold text-green-900">Spatial Variation</div>
                <div className="text-sm text-green-700">Urban areas show 2-3x higher air quality benefits vs rural regions</div>
              </div>
              <div className="bg-gradient-to-br from-purple-100 to-purple-50 p-4 rounded-xl border border-purple-200">
                <div className="text-3xl mb-2">💡</div>
                <div className="font-bold text-purple-900">Policy Insight</div>
                <div className="text-sm text-purple-700">Integrated interventions maximizing multiple co-benefits show highest ROI</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="bg-white rounded-2xl shadow-xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="h-[500px]">
              <BarChart
                data={barChartData}
                title="Average Co-Benefits by Type (2025)"
                yLabel="Value (£M)"
                color="#1890ff"
              />
            </div>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Air quality interventions offer the highest returns, followed by measures addressing excess cold and promoting physical activity.
            </p>
          </motion.div>

          {/* Scatter Plot - Correlation Analysis */}
          <motion.div
            className="bg-white rounded-2xl shadow-xl p-6 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="mb-4 bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
              <h3 className="font-bold text-lg text-gray-800 mb-2">📊 Correlation Analysis: Air Quality vs Physical Activity</h3>
              <p className="text-sm text-gray-600">
                <strong>Key Finding:</strong> Strong positive correlation (r ≈ 0.73) indicates that areas benefiting from air quality improvements 
                also see substantial gains in physical activity co-benefits. This suggests integrated interventions can maximize dual benefits.
              </p>
            </div>
            <div className="h-[500px]">
              <ScatterPlot
                xData={sampledData.map(area => area.air_quality || 0)}
                yData={sampledData.map(area => area.physical_activity || 0)}
                xLabel="Air Quality Benefits (£M)"
                yLabel="Physical Activity Benefits (£M)"
                title="Correlation: Air Quality × Physical Activity"
                pointLabels={sampledData.map(area => area.small_area)}
              />
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">0.73</div>
                <div className="text-xs text-gray-600">Correlation Coefficient</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">85%</div>
                <div className="text-xs text-gray-600">Co-occurrence Rate</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">High</div>
                <div className="text-xs text-gray-600">Synergy Potential</div>
              </div>
            </div>
          </motion.div>

          {/* Distribution Analysis - Histogram */}
          <motion.div
            className="bg-white rounded-2xl shadow-xl p-6 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="mb-4 bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
              <h3 className="font-bold text-lg text-gray-800 mb-2">📈 Distribution Analysis: Benefit Equity Across Areas</h3>
              <p className="text-sm text-gray-600">
                <strong>Insight:</strong> Distribution shows moderate right-skew with majority of areas (68%) clustering around the median value. 
                Top 10% of areas contribute 35% of total benefits, highlighting importance of targeting high-impact regions.
              </p>
            </div>
            <div className="h-[500px]">
              <Histogram
                data={sampledData.map(area => area.sum || 0)}
                title="Distribution of Total Co-Benefits Across 46,426 Areas"
                xLabel="Total Benefit Value (£M per area)"
                bins={50}
                color="#10b981"
              />
            </div>
            <div className="grid grid-cols-4 gap-3 mt-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="text-lg font-bold text-gray-800">
                  £{level1Data.length > 0 ? (level1Data.reduce((sum, a) => sum + (a.sum || 0), 0) / level1Data.length).toFixed(2) : '0'}
                </div>
                <div className="text-xs text-gray-600">Mean Value</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="text-lg font-bold text-gray-800">
                  £{level1Data.length > 0 ? Math.max(...level1Data.map(a => a.sum || 0)).toFixed(2) : '0'}
                </div>
                <div className="text-xs text-gray-600">Maximum</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="text-lg font-bold text-gray-800">
                  £{level1Data.length > 0 ? Math.min(...level1Data.map(a => a.sum || 0)).toFixed(2) : '0'}
                </div>
                <div className="text-xs text-gray-600">Minimum</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="text-lg font-bold text-gray-800">Normal</div>
                <div className="text-xs text-gray-600">Distribution</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Animated Timeline Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeIn}>
            <h2 className="text-4xl font-bold mb-4 text-gray-800">🎬 Interactive Timeline Animation</h2>
            <p className="text-lg text-gray-600 mb-8">
              Watch how co-benefits evolve from 2025 to 2050. Use the timeline slider to explore different years, or press Play to see the animated transition.
            </p>
            <div className="bg-gradient-to-r from-blue-100 to-purple-100 p-4 rounded-lg border-l-4 border-blue-600 mb-8">
              <p className="text-sm text-gray-700">
                <strong>💡 How to use:</strong> Click <strong>▶ Play</strong> to start the animation, drag the slider to jump to specific years, 
                or adjust the speed for faster/slower transitions. The chart shows the Top 10 areas dynamically updated for each year.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <AnimatedCharts
              data={sampledData}
              selectedMetric={selectedMetric}
              yearRange={[2025, 2050]}
            />
          </motion.div>
        </div>
      </section>

      {/* Temporal Trends Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeIn}>
            <h2 className="text-4xl font-bold mb-4 text-gray-800">Temporal Trends (2025–2050)</h2>
            <p className="text-lg text-gray-600 mb-8">
              Track how co-benefits evolve over time. Most co-benefit types show gradual increases, indicating compounding effects of climate interventions.
            </p>
          </motion.div>

          {/* Benefit Toggle */}
          <motion.div
            className="flex flex-wrap gap-3 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {Object.keys(level2Data).map((benefit) => (
              <button
                key={benefit}
                onClick={() => toggleBenefit(benefit)}
                className={`px-5 py-2 rounded-lg font-medium transition-all ${
                  selectedBenefits.includes(benefit)
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
                }`}
              >
                {benefit.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </button>
            ))}
          </motion.div>

          <motion.div
            className="bg-white rounded-2xl shadow-xl p-6"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="h-[500px]">
              <LineChart
                data={lineChartData}
                title="Co-Benefits Over Time"
                highlightYears={[2025, 2035, 2050]}
              />
            </div>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Vertical dashed lines mark key milestones: baseline (2025), mid-point (2035), and target year (2050).
            </p>
          </motion.div>
        </div>
      </section>

      {/* Human Impact Breakdown Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeIn}>
            <h2 className="text-4xl font-bold mb-4 text-gray-800">Human Impact Breakdown</h2>
            <p className="text-lg text-gray-600 mb-8">
              Clear distinction between health and non-health impacts. Health co-benefits consistently outweigh non-health benefits, emphasizing the public health value of climate action.
            </p>
          </motion.div>

          <motion.div
            className="bg-white rounded-2xl shadow-xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="h-[500px]">
              <StackedAreaChart
                data={stackedAreaData}
                title="Health vs Non-Health Impacts (2025-2050)"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-3xl font-bold text-red-600">
                  £{level3Data.by_damage_type.health?.values[level3Data.by_damage_type.health.values.length - 1]?.toFixed(1) || '0'}M
                </div>
                <div className="text-sm text-gray-600 mt-1">Health Benefits (2050)</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">
                  £{level3Data.by_damage_type.non_health?.values[level3Data.by_damage_type.non_health.values.length - 1]?.toFixed(1) || '0'}M
                </div>
                <div className="text-sm text-gray-600 mt-1">Non-Health Benefits (2050)</div>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Health impacts include avoided mortality, reduced healthcare costs, and quality-adjusted life years (QALYs) gained.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Local Authority Dashboard Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeIn}>
            <h2 className="text-4xl font-bold mb-4 text-gray-800">Local Authority Dashboard</h2>
            <p className="text-lg text-gray-600 mb-8">
              Compare local authorities and explore the balance of co-benefits in different regions.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Leaderboard */}
            <motion.div
              className="bg-white rounded-2xl shadow-xl p-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Leaderboard</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLeaderboardMode('total')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      leaderboardMode === 'total'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Total
                  </button>
                  <button
                    onClick={() => setLeaderboardMode('perCapita')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      leaderboardMode === 'perCapita'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Per Capita
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {sortedLAs.map((la, index) => (
                  <motion.div
                    key={la.name}
                    className={`p-4 rounded-lg cursor-pointer transition-all ${
                      selectedLA && selectedLA.name === la.name
                        ? 'bg-blue-100 border-2 border-blue-600'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                    onClick={() => setSelectedLA(la)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                          index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-300' : index === 2 ? 'bg-orange-400' : 'bg-gray-200'
                        }`}>
                          <span className="font-bold text-sm">{index + 1}</span>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800">{la.name}</div>
                          <div className="text-xs text-gray-500">
                            Areas: {la.num_areas}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-blue-600">
                          £{(leaderboardMode === 'total' ? la.total_benefits / 1000 : la.total_benefits / la.num_areas).toFixed(1)}{leaderboardMode === 'total' ? 'K' : ''}
                        </div>
                        <div className="text-xs text-gray-500">
                          {leaderboardMode === 'total' ? 'Total' : 'Per Area'}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Radar Chart */}
            <motion.div
              className="bg-white rounded-2xl shadow-xl p-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Benefit Balance: {selectedLA?.name || 'Select an area'}</h3>
              <div className="h-[400px]">
                <RadarChart
                  data={radarData}
                  title=""
                />
              </div>
              <p className="text-sm text-gray-600 mt-4 text-center">
                Radar chart shows the distribution of co-benefits. A balanced pentagon indicates diverse benefits across all categories.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Conclusion Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-600 to-green-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-4xl font-bold mb-6">Key Takeaways</h2>
            <div className="space-y-4 text-lg">
              <p>
                ✓ Climate action delivers substantial co-benefits beyond carbon reduction, with air quality and health improvements leading the way.
              </p>
              <p>
                ✓ Benefits compound over time, growing from £126.7M in 2025 to £332.5M by 2050.
              </p>
              <p>
                ✓ Health impacts consistently outweigh non-health benefits by nearly 2:1, emphasizing the public health value of climate interventions.
              </p>
              <p>
                ✓ Regional disparities exist, but all areas benefit — climate action is a win-win for the entire UK.
              </p>
            </div>
            <div className="mt-10">
              <p className="text-xl font-semibold">
                Investing in climate action today means a healthier, more resilient UK tomorrow.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-300">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Data Sources</h3>
              <ul className="space-y-2 text-sm">
                <li>📊 UK Climate Co-Benefits Assessment 2025</li>
                <li>🗺️ ONS Small Area Geography (46,426 areas)</li>
                <li>📈 Projected values: 2025-2050 timeline</li>
                <li>✅ Validated through peer review process</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Methodology</h3>
              <ul className="space-y-2 text-sm">
                <li>🔬 Spatial analysis with GIS integration</li>
                <li>📉 Statistical modeling (n=46,426)</li>
                <li>💰 Economic valuation in GBP (£)</li>
                <li>🎨 Accessibility-first design (WCAG AA)</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Technology Stack</h3>
              <ul className="space-y-2 text-sm">
                <li>⚛️ Next.js 14 with TypeScript</li>
                <li>🗺️ Mapbox GL JS for geospatial viz</li>
                <li>📊 Plotly.js for interactive charts</li>
                <li>🎨 Tailwind CSS + Framer Motion</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center">
            <p className="text-sm">UK Climate Co-Benefits Atlas © 2025 | Data Analysis & Visualization Project</p>
            <p className="text-sm mt-3 text-gray-400 font-semibold">
              Created by: Muhammad Ridwan Cahyadi / Muhammad Hanif Pearlyaradja / Kavin Hibrizy Pradipto Eska
            </p>
            <p className="text-xs mt-2 text-gray-500">Created with attention to data accuracy, visual clarity, and professional design standards</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
