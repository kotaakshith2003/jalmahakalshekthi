// ============================================================================
//                          constants.js
//              Application Constants and Configuration
// ============================================================================

// UI Drawing Constants
export const POINT_R = 10;
export const LINE_W = 4;
export const CONNECT_THRESH = 18;
export const CLICK_DETECT_RADIUS = 15;
export const DRAW_THROTTLE = 16;

// Data Collection
export const DATA_COLLECTION_INTERVAL = 5 * 60 * 1000; // 5 minutes

// API Constants
export const API_TIMEOUT = 10000;
export const API_RETRY_COUNT = 3;
export const API_RETRY_DELAY = 1000;

// Polling Intervals
export const TANK_POLL_INTERVAL = 5000;
export const VALVE_POLL_INTERVAL = 5000;
export const ALERT_POLL_INTERVAL = 10000;
export const STATS_POLL_INTERVAL = 30000;

// Tank Shapes
export const TANK_SHAPES = {
  CYLINDER: 'vertical_cylindrical',
  RECTANGULAR: 'rectangular',
  HORIZONTAL_CYLINDER: 'horizontal_cylindrical'
};

// Valve Status
export const VALVE_STATUS = {
  OPEN: 'OPEN',
  CLOSED: 'CLOSED',
  MAINTENANCE: 'MAINTENANCE'
};

// Alert Severity
export const ALERT_SEVERITY = {
  INFO: 'INFO',
  WARNING: 'WARNING',
  CRITICAL: 'CRITICAL'
};

// Tank Status Thresholds
export const TANK_THRESHOLDS = {
  EMPTY: 5,
  LOW: 25,
  OPTIMAL: 75,
  FULL: 95
};

// Pressure Thresholds (bar)
export const PRESSURE_THRESHOLDS = {
  LOW: 1.0,
  NORMAL: 3.0,
  HIGH: 6.0
};

// Map Configuration
export const MAP_CONFIG = {
  DEFAULT_CENTER: [17.3850, 78.4867],
  DEFAULT_ZOOM: 10,
  MIN_ZOOM: 2,
  MAX_ZOOM: 18
};

// Color Codes
export const COLORS = {
  TANK: '#1976d2',
  VALVE: '#388e3c',
  PIPELINE: '#f57c00',
  HOUSE: '#7b1fa2',
  SUCCESS: '#2e7d32',
  WARNING: '#f57c00',
  ERROR: '#c62828',
  INFO: '#1976d2'
};