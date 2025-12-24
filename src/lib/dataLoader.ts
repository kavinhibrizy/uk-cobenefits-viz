/**
 * Data loading utilities for UK Co-Benefits Atlas
 * Loads JSON/GeoJSON data from public/data directory
 */

export interface Level1Data {
  small_area: string;
  sum: number;
  air_quality: number;
  congestion?: number;
  dampness?: number;
  diet_change?: number;
  excess_cold?: number;
  excess_heat?: number;
  hassle_costs?: number;
  noise?: number;
  physical_activity?: number;
  road_repairs?: number;
  road_safety?: number;
}

export interface TemporalData {
  [benefit: string]: {
    years: number[];
    values: number[];
  };
}

export interface DamageData {
  by_damage_type: {
    health?: { years: number[]; values: number[] };
    non_health?: { years: number[]; values: number[] };
  };
  by_pathway: {
    [pathway: string]: { years: number[]; values: number[] };
  };
}

export interface LocalAuthority {
  name: string;
  total_benefits: number;
  num_areas: number;
  health_benefits?: number;
  non_health_benefits?: number;
}

export interface SummaryStats {
  total_areas: number;
  total_benefits: number;
  avg_benefit_per_area: number;
}

/**
 * Load Level 1 spatial data
 */
export async function loadLevel1Data(): Promise<Level1Data[]> {
  try {
    console.log('📥 [1/5] Fetching level1.json...');
    const response = await fetch('/data/level1.json', {
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' }
    });
    
    console.log('Response status:', response.status, response.statusText);
    
    if (!response.ok) {
      console.error('❌ Failed to load Level 1:', response.status);
      throw new Error('Failed to load Level 1 data');
    }
    
    const text = await response.text();
    console.log('Response size:', (text.length / 1024 / 1024).toFixed(2), 'MB');
    
    const data = JSON.parse(text);
    console.log('✅ Level 1 parsed:', data.length, 'areas');
    if (data.length > 0) {
      console.log('Sample area:', data[0]);
    }
    
    return data;
  } catch (error) {
    console.error('❌ Error loading Level 1 data:', error);
    return [];
  }
}

/**
 * Load Level 2 temporal data
 */
export async function loadLevel2Data(): Promise<TemporalData> {
  try {
    console.log('📥 Fetching level2_temporal.json...');
    const response = await fetch('/data/level2_temporal.json');
    if (!response.ok) {
      console.error('❌ Failed to load Level 2:', response.status);
      throw new Error('Failed to load Level 2 data');
    }
    const data = await response.json();
    console.log('✅ Level 2 loaded:', Object.keys(data).length, 'types');
    return data;
  } catch (error) {
    console.error('Error loading Level 2 data:', error);
    return {};
  }
}

/**
 * Load Level 3 damage pathway data
 */
export async function loadLevel3Data(): Promise<DamageData> {
  try {
    const response = await fetch('/data/level3_damage.json');
    if (!response.ok) throw new Error('Failed to load Level 3 data');
    return await response.json();
  } catch (error) {
    console.error('Error loading Level 3 data:', error);
    return { by_damage_type: {}, by_pathway: {} };
  }
}

/**
 * Load GeoJSON for map (simplified version for better performance)
 */
export async function loadGeoJSON(): Promise<any> {
  try {
    console.log('📥 Fetching uk_areas_simple.geojson (simplified for deployment - 24MB)...');
    
    // Add timeout for large file
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
    
    const response = await fetch('/data/uk_areas_simple.geojson', { 
      signal: controller.signal 
    });
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      console.error('❌ Failed to load GeoJSON:', response.status);
      throw new Error('Failed to load GeoJSON');
    }
    
    const data = await response.json();
    console.log('✅ GeoJSON loaded:', data.features?.length || 0, 'features');
    return data;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('⚠️ GeoJSON loading timeout - file too large');
    } else {
      console.error('Error loading GeoJSON:', error);
    }
    // Return minimal valid GeoJSON on error
    return {
      type: 'FeatureCollection',
      features: []
    };
  }
}

/**
 * Load local authorities data
 */
export async function loadLocalAuthorities(): Promise<LocalAuthority[]> {
  try {
    const response = await fetch('/data/local_authorities.json');
    if (!response.ok) throw new Error('Failed to load local authorities');
    return await response.json();
  } catch (error) {
    console.error('Error loading local authorities:', error);
    return [];
  }
}

/**
 * Load summary statistics
 */
export async function loadSummaryStats(): Promise<SummaryStats> {
  try {
    const response = await fetch('/data/summary_stats.json');
    if (!response.ok) throw new Error('Failed to load summary stats');
    const data = await response.json();
    
    // If data doesn't have required fields, return defaults
    if (!data.total_areas) {
      return { total_areas: 0, total_benefits: 0, avg_benefit_per_area: 0 };
    }
    return data;
  } catch (error) {
    console.error('Error loading summary stats:', error);
    return { total_areas: 0, total_benefits: 0, avg_benefit_per_area: 0 };
  }
}

/**
 * Get top areas by benefit
 */
export function getTopAreas(data: Level1Data[], limit: number = 10): Level1Data[] {
  return [...data]
    .sort((a, b) => (b.sum || 0) - (a.sum || 0))
    .slice(0, limit);
}

/**
 * Calculate summary statistics from Level 1 data
 */
export function calculateSummaryStats(data: Level1Data[]): SummaryStats {
  if (!data || data.length === 0) {
    return { total_areas: 0, total_benefits: 0, avg_benefit_per_area: 0 };
  }
  
  const total_benefits = data.reduce((sum, area) => sum + (area.sum || 0), 0);
  
  return {
    total_areas: data.length,
    total_benefits: total_benefits,
    avg_benefit_per_area: total_benefits / data.length
  };
}

/**
 * Aggregate data by benefit type for bar chart
 */
export function aggregateByBenefit(data: Level1Data[]): { benefit: string; value: number }[] {
  if (!data || data.length === 0) return [];
  
  // Use only the fields that exist in Level 1 data
  const benefits = [
    'air_quality', 'physical_activity', 'excess_cold', 'noise', 'dampness'
  ];

  // Also check for additional fields in the first data point
  const firstItem = data[0];
  const additionalFields = ['congestion', 'diet_change', 'excess_heat', 'hassle_costs', 'road_repairs', 'road_safety'];
  additionalFields.forEach(field => {
    if ((firstItem as any)[field] !== undefined && !benefits.includes(field)) {
      benefits.push(field);
    }
  });

  return benefits
    .map(benefit => ({
      benefit: benefit.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      value: data.reduce((sum, area) => sum + ((area as any)[benefit] || 0), 0)
    }))
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value);
}
