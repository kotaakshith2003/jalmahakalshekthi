// ============================================================================
//                          apiConfig.js
//          Water Management System - API Configuration
//         WITH ALL 30+ ENDPOINTS - COMPLETE & VERIFIED
// ============================================================================

// 🔧 UPDATE THIS TO YOUR SERVER URL
export const API_BASE_URL = 'http://localhost:3000/api';

// ============================================================================
// ALL API ENDPOINTS
// ============================================================================

export const API_ENDPOINTS = {
  // ============================================================================
  // HEALTH CHECK (1 endpoint)
  // ============================================================================
  HEALTH: `${API_BASE_URL}/health`,

  // ============================================================================
  // TANKS - CRUD (5 endpoints + 2 advanced)
  // ============================================================================
  TANKS: `${API_BASE_URL}/tanks`,
  TANK: (tankId) => `${API_BASE_URL}/tanks/${tankId}`,
  
  // Advanced tank endpoints
  TANK_ALERTS: (tankId) => `${API_BASE_URL}/tanks/${tankId}/alerts`,
  TANK_ANALYTICS: (tankId) => `${API_BASE_URL}/tanks/${tankId}/analytics`,

  // ============================================================================
  // VALVES - CRUD (5 endpoints + 2 advanced)
  // ============================================================================
  VALVES: `${API_BASE_URL}/valves`,
  VALVE: (valveId) => `${API_BASE_URL}/valves/${valveId}`,
  
  // Advanced valve endpoints
  VALVE_TOGGLE: (valveId) => `${API_BASE_URL}/valves/${valveId}/toggle`,
  VALVE_ALERTS: (valveId) => `${API_BASE_URL}/valves/${valveId}/alerts`,

  // ============================================================================
  // HOUSES - CRUD (4 endpoints)
  // ============================================================================
  HOUSES: `${API_BASE_URL}/houses`,
  HOUSE: (houseId) => `${API_BASE_URL}/houses/${houseId}`,
  
  // Advanced house endpoints
  HOUSE_ALERTS: (houseId) => `${API_BASE_URL}/houses/${houseId}/alerts`,

  // ============================================================================
  // PIPELINES - CRUD (5 endpoints)
  // ============================================================================
  PIPELINES: `${API_BASE_URL}/pipelines`,
  PIPELINE: (pipelineId) => `${API_BASE_URL}/pipelines/${pipelineId}`,

  // ============================================================================
  // HISTORY & MEASUREMENTS (4 endpoints + 2 advanced)
  // ============================================================================
  TANK_HISTORY: (tankId) => `${API_BASE_URL}/history/tanks/${tankId}`,
  VALVE_HISTORY: (valveId) => `${API_BASE_URL}/history/valves/${valveId}`,
  HOUSE_HISTORY: (houseId) => `${API_BASE_URL}/history/houses/${houseId}`,
  
  // Advanced history endpoints
  MEASUREMENTS_SUMMARY: `${API_BASE_URL}/measurements/summary`,
  DISTRIBUTION_HISTORY: `${API_BASE_URL}/distribution/history`,

  // ============================================================================
  // STATISTICS & ANALYTICS (2 endpoints + advanced)
  // ============================================================================
  STATS_HOUSEHOLDS: `${API_BASE_URL}/stats/households`,
  STATS_SUMMARY: `${API_BASE_URL}/stats/summary`,
  STATS_DAILY: `${API_BASE_URL}/stats/daily`,
  STATS_HOURLY: `${API_BASE_URL}/stats/hourly`,

  // ============================================================================
  // ALERTS (2 endpoints + advanced)
  // ============================================================================
  ALERTS: `${API_BASE_URL}/alerts`,
  ALERT: (alertId) => `${API_BASE_URL}/alerts/${alertId}`,
  ACK_ALERT: (alertId) => `${API_BASE_URL}/alerts/${alertId}/acknowledge`,
  CREATE_ALERT: `${API_BASE_URL}/alerts`,
  DELETE_ALERT: (alertId) => `${API_BASE_URL}/alerts/${alertId}`,

  // ============================================================================
  // SEARCH (1 endpoint + advanced)
  // ============================================================================
  SEARCH: `${API_BASE_URL}/search`,
  SEARCH_ADVANCED: `${API_BASE_URL}/search/advanced`,

  // ============================================================================
  // NETWORK DISTRIBUTION & TOPOLOGY (2 endpoints)
  // ============================================================================
  NETWORK_DISTRIBUTION: `${API_BASE_URL}/network/distribution`,
  NETWORK_TOPOLOGY: (tankId) => `${API_BASE_URL}/network/${tankId}/topology`,

  // ============================================================================
  // DEVICES / IoT INTEGRATION (3 endpoints)
  // ============================================================================
  DEVICES: `${API_BASE_URL}/devices`,
  DEVICE: (deviceId) => `${API_BASE_URL}/devices/${deviceId}`,
  DEVICE_CALIBRATE: (deviceId) => `${API_BASE_URL}/devices/${deviceId}/calibrate`,

  // ============================================================================
  // MAINTENANCE & OPERATIONS (3 endpoints)
  // ============================================================================
  TANK_CHECK_LEVEL: (tankId) => `${API_BASE_URL}/tanks/${tankId}/check-level`,
  VALVE_MAINTENANCE: (valveId) => `${API_BASE_URL}/valves/${valveId}/maintenance`,
  SYSTEM_DIAGNOSTICS: `${API_BASE_URL}/diagnostics`,

  // ============================================================================
  // DATA IMPORT/EXPORT (2 endpoints + advanced)
  // ============================================================================
  DATA_EXPORT: `${API_BASE_URL}/data/export`,
  DATA_IMPORT: `${API_BASE_URL}/data/import`,
  DATA_BACKUP: `${API_BASE_URL}/data/backup`,
  DATA_RESTORE: `${API_BASE_URL}/data/restore`,

  // ============================================================================
  // REAL-TIME & WEBHOOKS (2 endpoints)
  // ============================================================================
  WEBSOCKET: `ws://${window.location.hostname}:3000`,
  WEBHOOKS: `${API_BASE_URL}/webhooks`
};

// Request timeout
export const API_TIMEOUT = 10000; // 10 seconds

// Retry configuration
export const API_RETRY_CONFIG = {
  maxRetries: 3,
  retryDelay: 1000, // ms
  retryableStatuses: [408, 429, 500, 502, 503, 504]
};