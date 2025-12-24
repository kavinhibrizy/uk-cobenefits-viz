// Sample Level 1 data structure - Replace with actual data from notebooks
export const level1SampleData = [
  { small_area: "SA001", area_name: "Central London", sum: 125.5, air_quality: 45.2, physical_activity: 32.1, excess_cold: 28.4, noise: 12.3, dampness: 7.5, population: 25000 },
  { small_area: "SA002", area_name: "Manchester City", sum: 98.3, air_quality: 38.1, physical_activity: 28.5, excess_cold: 18.7, noise: 8.2, dampness: 4.8, population: 18500 },
  { small_area: "SA003", area_name: "Birmingham", sum: 87.2, air_quality: 32.4, physical_activity: 25.8, excess_cold: 17.2, noise: 7.5, dampness: 4.3, population: 20000 },
  // Add more areas...
];

// Sample Level 2 temporal data
export const level2SampleData = {
  air_quality: {
    years: [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038, 2039, 2040, 2041, 2042, 2043, 2044, 2045, 2046, 2047, 2048, 2049, 2050],
    values: [42.5, 44.2, 46.1, 48.3, 50.7, 53.2, 55.9, 58.7, 61.6, 64.7, 67.9, 71.3, 74.8, 78.5, 82.4, 86.4, 90.6, 95.0, 99.5, 104.2, 109.1, 114.2, 119.5, 125.0, 130.7, 136.6],
  },
  physical_activity: {
    years: [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038, 2039, 2040, 2041, 2042, 2043, 2044, 2045, 2046, 2047, 2048, 2049, 2050],
    values: [28.3, 29.5, 30.8, 32.2, 33.7, 35.3, 37.0, 38.8, 40.7, 42.7, 44.8, 47.0, 49.4, 51.9, 54.5, 57.2, 60.1, 63.1, 66.3, 69.6, 73.1, 76.8, 80.6, 84.6, 88.8, 93.2],
  },
  excess_cold: {
    years: [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038, 2039, 2040, 2041, 2042, 2043, 2044, 2045, 2046, 2047, 2048, 2049, 2050],
    values: [35.2, 36.8, 38.5, 40.3, 42.2, 44.2, 46.3, 48.5, 50.8, 53.2, 55.7, 58.4, 61.2, 64.1, 67.2, 70.4, 73.8, 77.3, 81.0, 84.9, 89.0, 93.2, 97.7, 102.3, 107.2, 112.3],
  },
  noise: {
    years: [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038, 2039, 2040, 2041, 2042, 2043, 2044, 2045, 2046, 2047, 2048, 2049, 2050],
    values: [12.5, 13.1, 13.7, 14.3, 15.0, 15.7, 16.5, 17.3, 18.1, 19.0, 19.9, 20.9, 21.9, 23.0, 24.1, 25.3, 26.6, 27.9, 29.3, 30.7, 32.2, 33.8, 35.5, 37.3, 39.1, 41.1],
  },
  dampness: {
    years: [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038, 2039, 2040, 2041, 2042, 2043, 2044, 2045, 2046, 2047, 2048, 2049, 2050],
    values: [8.2, 8.6, 9.0, 9.4, 9.9, 10.4, 10.9, 11.4, 12.0, 12.6, 13.2, 13.9, 14.6, 15.3, 16.1, 16.9, 17.7, 18.6, 19.5, 20.5, 21.5, 22.6, 23.7, 24.9, 26.1, 27.4],
  },
};

// Sample Level 3 damage pathway data
export const level3SampleData = {
  health: {
    years: [2025, 2026, 2027, 2028, 2029, 2030, 2035, 2040, 2045, 2050],
    values: [85.3, 89.2, 93.4, 97.8, 102.5, 107.4, 130.2, 155.8, 184.5, 216.7],
  },
  nonHealth: {
    years: [2025, 2026, 2027, 2028, 2029, 2030, 2035, 2040, 2045, 2050],
    values: [41.4, 43.5, 45.7, 48.1, 50.6, 53.2, 65.8, 80.2, 96.7, 115.8],
  },
};

// Sample GeoJSON structure - Replace with actual shapefile data
export const sampleGeoJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      id: 1,
      properties: {
        small_area: "SA001",
        area_name: "Central London",
        population: 25000,
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-0.15, 51.51],
          [-0.14, 51.51],
          [-0.14, 51.50],
          [-0.15, 51.50],
          [-0.15, 51.51],
        ]],
      },
    },
    // Add more features from shapefile...
  ],
};

// Local authorities for leaderboard
export const localAuthoritiesData = [
  { name: "Westminster", total: 542.3, perCapita: 2.45, population: 221500, air_quality: 185.2, physical_activity: 142.8, excess_cold: 128.5, noise: 52.3, dampness: 33.5 },
  { name: "Manchester", total: 487.6, perCapita: 0.89, population: 547627, air_quality: 168.5, physical_activity: 132.4, excess_cold: 115.2, noise: 45.8, dampness: 25.7 },
  { name: "Birmingham", total: 523.8, perCapita: 0.46, population: 1141816, air_quality: 178.2, physical_activity: 145.6, excess_cold: 122.8, noise: 48.5, dampness: 28.7 },
  { name: "Leeds", total: 412.5, perCapita: 0.52, population: 793139, air_quality: 142.8, physical_activity: 115.2, excess_cold: 98.7, noise: 35.4, dampness: 20.4 },
  { name: "Liverpool", total: 385.7, perCapita: 0.78, population: 494814, air_quality: 132.5, physical_activity: 108.3, excess_cold: 92.4, noise: 34.2, dampness: 18.3 },
];
