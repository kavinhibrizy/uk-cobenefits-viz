'use client';

/// <reference types="node" />
import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

interface MapComponentProps {
  selectedMetric: string;
  data: any[];
  geoData: any;
}

// Color scales for different metrics - darker = higher values
const COLOR_SCALES = {
  sum: ['#fee5d9', '#fcbba1', '#fc9272', '#fb6a4a', '#de2d26', '#a50f15'],
  air_quality: ['#deebf7', '#c6dbef', '#9ecae1', '#6baed6', '#3182bd', '#08519c'],
  physical_activity: ['#e5f5e0', '#c7e9c0', '#a1d99b', '#74c476', '#31a354', '#006d2c'],
  excess_cold: ['#fee5d9', '#fcbba1', '#fc9272', '#fb6a4a', '#de2d26', '#a50f15'],
  noise: ['#e5f5f9', '#ccece6', '#99d8c9', '#66c2a4', '#2ca25f', '#006d2c'],
  dampness: ['#f1eef6', '#d4b9da', '#c994c7', '#df65b0', '#dd1c77', '#980043'],
  congestion: ['#fee6ce', '#fdae6b', '#fd8d3c', '#f16913', '#d94801', '#8c2d04'],
  diet_change: ['#edf8e9', '#bae4b3', '#74c476', '#31a354', '#006d2c', '#00441b'],
  excess_heat: ['#fee5d9', '#fcae91', '#fb6a4a', '#de2d26', '#a50f15', '#67000d'],
  hassle_costs: ['#eff3ff', '#c6dbef', '#9ecae1', '#6baed6', '#3182bd', '#08519c'],
  road_repairs: ['#feedde', '#fdbe85', '#fd8d3c', '#e6550d', '#a63603', '#7f2704'],
  road_safety: ['#f7fcb9', '#d9f0a3', '#addd8e', '#78c679', '#31a354', '#006837'],
  mental_health: ['#f2f0f7', '#cbc9e2', '#9e9ac8', '#756bb1', '#54278f', '#3f007d'],
};

const METRIC_LABELS: Record<string, string> = {
  sum: 'Total Co-Benefits',
  air_quality: 'Air Quality',
  physical_activity: 'Physical Activity',
  excess_cold: 'Excess Cold',
  noise: 'Noise Reduction',
  dampness: 'Dampness',
  congestion: 'Congestion',
  diet_change: 'Diet Change',
  excess_heat: 'Excess Heat',
  hassle_costs: 'Hassle Costs',
  road_repairs: 'Road Repairs',
  road_safety: 'Road Safety',
  mental_health: 'Mental Health',
};

export default function MapComponent({ selectedMetric, data, geoData }: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [valueRange, setValueRange] = useState<{ min: number; max: number } | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current) return;
    if (map.current) return; // Initialize map only once

    // Get Mapbox token from environment variable
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    
    if (!token || token === 'your_mapbox_token_here') {
      setError('⚠️ Mapbox token not configured. Please add NEXT_PUBLIC_MAPBOX_TOKEN to .env.local');
      return;
    }

    mapboxgl.accessToken = token;

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center: [-3.5, 54.5], // Center on UK
        zoom: 5.5,
        projection: 'mercator' as any,
      });

      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

      map.current.on('load', () => {
        setMapLoaded(true);
      });

      map.current.on('error', (e: any) => {
        console.error('Mapbox error:', e);
        setError('Map failed to load. Check console for details.');
      });

    } catch (err) {
      console.error('Failed to initialize map:', err);
      setError('Failed to initialize map. Please check your Mapbox token.');
    }

    // Cleanup
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Update map data when metric changes
  useEffect(() => {
    if (!map.current || !mapLoaded || !geoData || data.length === 0) return;

    const currentMap = map.current;

    // Remove existing layers and sources
    if (currentMap.getLayer('cobenefits-layer')) {
      currentMap.removeLayer('cobenefits-layer');
    }
    if (currentMap.getLayer('cobenefits-outline')) {
      currentMap.removeLayer('cobenefits-outline');
    }
    if (currentMap.getSource('cobenefits')) {
      currentMap.removeSource('cobenefits');
    }

    // Create a map of area codes to values
    const dataMap: Record<string, number> = {};
    data.forEach((item) => {
      const areaCode = item.small_area || item.area_code;
      dataMap[areaCode] = item[selectedMetric] || 0;
    });

    // Add data to GeoJSON features
    const enrichedGeoData = {
      ...geoData,
      features: geoData.features.map((feature: any) => ({
        ...feature,
        properties: {
          ...feature.properties,
          value: dataMap[feature.properties.small_area] || 0,
        },
      })),
    };

    // Calculate min and max for color scaling
    const values = Object.values(dataMap).filter(v => v > 0);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    setValueRange({ min: minValue, max: maxValue });

    // Add source
    currentMap.addSource('cobenefits', {
      type: 'geojson',
      data: enrichedGeoData as any,
    });

    // Create color expression
    const colors = COLOR_SCALES[selectedMetric as keyof typeof COLOR_SCALES] || COLOR_SCALES.sum;
    const step = (maxValue - minValue) / colors.length;
    
    const colorExpression: any = ['interpolate', ['linear'], ['get', 'value']];
    colors.forEach((color, index) => {
      const threshold = minValue + step * index;
      colorExpression.push(threshold, color);
    });

    // Add fill layer
    currentMap.addLayer({
      id: 'cobenefits-layer',
      type: 'fill',
      source: 'cobenefits',
      paint: {
        'fill-color': colorExpression,
        'fill-opacity': 0.75,
      },
    });

    // Add outline layer
    currentMap.addLayer({
      id: 'cobenefits-outline',
      type: 'line',
      source: 'cobenefits',
      paint: {
        'line-color': '#ffffff',
        'line-width': 0.5,
      },
    });

    // Add hover effect
    let hoveredStateId: string | number | null = null;

    currentMap.on('mousemove', 'cobenefits-layer', (e: any) => {
      if (e.features && e.features.length > 0) {
        if (hoveredStateId !== null) {
          currentMap.setFeatureState(
            { source: 'cobenefits', id: hoveredStateId },
            { hover: false }
          );
        }
        
        hoveredStateId = e.features[0].id || null;
        
        if (hoveredStateId !== null) {
          currentMap.setFeatureState(
            { source: 'cobenefits', id: hoveredStateId },
            { hover: true }
          );
        }

        // Show popup
        const feature = e.features[0];
        const props = feature.properties;
        
        new mapboxgl.Popup({
          closeButton: false,
          closeOnClick: false,
        })
          .setLngLat(e.lngLat)
          .setHTML(`
            <div class="font-sans">
              <h3 class="font-bold text-base mb-2">${props.area_name || 'Unknown Area'}</h3>
              <p class="text-sm"><strong>${selectedMetric.replace(/_/g, ' ').toUpperCase()}:</strong> £${(props.value || 0).toFixed(2)}M</p>
              ${props.population ? `<p class="text-sm text-gray-600">Pop: ${props.population.toLocaleString()}</p>` : ''}
            </div>
          `)
          .addTo(currentMap);
      }
    });

    currentMap.on('mouseleave', 'cobenefits-layer', () => {
      if (hoveredStateId !== null) {
        currentMap.setFeatureState(
          { source: 'cobenefits', id: hoveredStateId },
          { hover: false }
        );
      }
      hoveredStateId = null;
      
      // Remove popup
      const popups = document.getElementsByClassName('mapboxgl-popup');
      if (popups.length) {
        popups[0].remove();
      }
    });

    // Change cursor on hover
    currentMap.on('mouseenter', 'cobenefits-layer', () => {
      currentMap.getCanvas().style.cursor = 'pointer';
    });

    currentMap.on('mouseleave', 'cobenefits-layer', () => {
      currentMap.getCanvas().style.cursor = '';
    });

  }, [mapLoaded, selectedMetric, data, geoData]);

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🗺️</div>
          <p className="text-red-600 font-semibold mb-2">{error}</p>
          <p className="text-sm text-gray-600">
            Get a free token at{' '}
            <a
              href="https://account.mapbox.com/access-tokens/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              Mapbox
            </a>
          </p>
        </div>
      </div>
    );
  }

  const colors = COLOR_SCALES[selectedMetric as keyof typeof COLOR_SCALES] || COLOR_SCALES.sum;

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full rounded-lg" />
      
      {/* Legend */}
      {mapLoaded && valueRange && (
        <div className="absolute bottom-6 left-6 bg-white rounded-lg shadow-lg p-4 z-10">
          <div className="text-sm font-semibold mb-3 text-gray-800">
            {METRIC_LABELS[selectedMetric] || selectedMetric}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex flex-col items-end text-xs text-gray-600">
              <span className="mb-1">{valueRange.max.toFixed(1)}M</span>
              <span className="mt-auto">{valueRange.min.toFixed(1)}M</span>
            </div>
            <div 
              className="w-8 h-32 rounded"
              style={{
                background: `linear-gradient(to top, ${colors[0]}, ${colors[1]}, ${colors[2]}, ${colors[3]}, ${colors[4]}, ${colors[5]})`
              }}
            />
          </div>
          <div className="text-xs text-gray-500 mt-2 text-center">
            ↑ Darker = Higher
          </div>
        </div>
      )}
      
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-75 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
}
