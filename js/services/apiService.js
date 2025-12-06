// ============================================================================
//                          apiService.js
//              Complete API Service Layer - Replaces Firebase
//              All CRUD operations and advanced features
// ============================================================================

import { API_ENDPOINTS, API_TIMEOUT, API_RETRY_CONFIG } from '../apiConfig.js';
import { toast } from '../utils.js';
import { Tank, Valve, Pipeline, House, Alert, Device } from '../models.js';

/**
 * Generic API fetch with retry logic and error handling
 */
async function apiFetch(url, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    signal: controller.signal,
    ...options
  };

  let lastError;
  for (let attempt = 0; attempt <= API_RETRY_CONFIG.maxRetries; attempt++) {
    try {
      const response = await fetch(url, defaultOptions);
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      lastError = error;
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }

      if (attempt < API_RETRY_CONFIG.maxRetries) {
        const shouldRetry = !options.method || 
          API_RETRY_CONFIG.retryableStatuses.includes(error.status);
        
        if (shouldRetry) {
          await new Promise(resolve => 
            setTimeout(resolve, API_RETRY_CONFIG.retryDelay * (attempt + 1))
          );
          continue;
        }
      }
      
      throw error;
    }
  }

  throw lastError;
}

// ============================================================================
// TANK SERVICE - CRUD Operations
// ============================================================================

const TankService = {
  /**
   * GET /api/tanks
   * Get all tanks
   */
  async getAllTanks() {
    try {
      const result = await apiFetch(API_ENDPOINTS.TANKS);
      const tanks = Array.isArray(result.data) ? result.data : [];
      return tanks.map(t => new Tank(t));
    } catch (error) {
      console.error('❌ Error fetching tanks:', error.message);
      toast(`❌ Failed to load tanks: ${error.message}`);
      return [];
    }
  },

  /**
   * GET /api/tanks/:tankId
   * Get tank by ID
   */
  async getTankById(tankId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.TANK(tankId));
      return new Tank(result.data || result);
    } catch (error) {
      console.error('❌ Error fetching tank:', error.message);
      toast(`❌ Failed to load tank: ${error.message}`);
      return null;
    }
  },

  /**
   * POST /api/tanks
   * Create new tank
   */
  async createTank(tankData) {
    try {
      const tank = tankData instanceof Tank ? tankData : new Tank(tankData);
      const result = await apiFetch(API_ENDPOINTS.TANKS, {
        method: 'POST',
        body: JSON.stringify(tank.toServer())
      });

      if (result.success || result.data) {
        toast('✅ Tank created successfully');
        return new Tank(result.data || result);
      }
      throw new Error('Failed to create tank');
    } catch (error) {
      console.error('❌ Error creating tank:', error.message);
      toast(`❌ Failed to create tank: ${error.message}`);
      throw error;
    }
  },

  /**
   * PUT /api/tanks/:tankId
   * Update tank
   */
  async updateTank(tankId, tankData) {
    try {
      const tank = tankData instanceof Tank ? tankData : new Tank(tankData);
      const result = await apiFetch(API_ENDPOINTS.TANK(tankId), {
        method: 'PUT',
        body: JSON.stringify(tank.toServer())
      });

      if (result.success || result.data) {
        toast('✅ Tank updated successfully');
        return new Tank(result.data || result);
      }
      throw new Error('Failed to update tank');
    } catch (error) {
      console.error('❌ Error updating tank:', error.message);
      toast(`❌ Failed to update tank: ${error.message}`);
      throw error;
    }
  },

  /**
   * DELETE /api/tanks/:tankId
   * Delete tank
   */
  async deleteTank(tankId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.TANK(tankId), {
        method: 'DELETE'
      });

      if (result.success !== false) {
        toast('✅ Tank deleted successfully');
        return true;
      }
      throw new Error('Failed to delete tank');
    } catch (error) {
      console.error('❌ Error deleting tank:', error.message);
      toast(`❌ Failed to delete tank: ${error.message}`);
      return false;
    }
  },

  /**
   * GET /api/tanks/:tankId/alerts
   * Get tank alerts
   */
  async getTankAlerts(tankId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.TANK_ALERTS(tankId));
      return Array.isArray(result.data) ? result.data : [];
    } catch (error) {
      console.error('❌ Error fetching tank alerts:', error.message);
      return [];
    }
  },

  /**
   * GET /api/tanks/:tankId/analytics
   * Get tank analytics (ETA, flow, etc.)
   */
  async getTankAnalytics(tankId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.TANK_ANALYTICS(tankId));
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching tank analytics:', error.message);
      return {};
    }
  },

  /**
   * POST /api/tanks/:tankId/check-level
   * Manually trigger tank level check
   */
  async checkTankLevel(tankId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.TANK_CHECK_LEVEL(tankId), {
        method: 'POST',
        body: JSON.stringify({ timestamp: new Date().toISOString() })
      });

      if (result.success) {
        toast('✅ Tank level checked');
      }
      return result.success || false;
    } catch (error) {
      console.error('❌ Error checking tank level:', error.message);
      return false;
    }
  }
};

// ============================================================================
// VALVE SERVICE - CRUD Operations
// ============================================================================

const ValveService = {
  /**
   * GET /api/valves
   * Get all valves
   */
  async getAllValves() {
    try {
      const result = await apiFetch(API_ENDPOINTS.VALVES);
      const valves = Array.isArray(result.data) ? result.data : [];
      return valves.map(v => new Valve(v));
    } catch (error) {
      console.error('❌ Error fetching valves:', error.message);
      toast(`❌ Failed to load valves: ${error.message}`);
      return [];
    }
  },

  /**
   * GET /api/valves/:valveId
   * Get valve by ID
   */
  async getValveById(valveId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.VALVE(valveId));
      return new Valve(result.data || result);
    } catch (error) {
      console.error('❌ Error fetching valve:', error.message);
      return null;
    }
  },

  /**
   * POST /api/valves
   * Create new valve
   */
  async createValve(valveData) {
    try {
      const valve = valveData instanceof Valve ? valveData : new Valve(valveData);
      const result = await apiFetch(API_ENDPOINTS.VALVES, {
        method: 'POST',
        body: JSON.stringify(valve.toServer())
      });

      if (result.success || result.data) {
        toast('✅ Valve created successfully');
        return new Valve(result.data || result);
      }
      throw new Error('Failed to create valve');
    } catch (error) {
      console.error('❌ Error creating valve:', error.message);
      toast(`❌ Failed to create valve: ${error.message}`);
      throw error;
    }
  },

  /**
   * PUT /api/valves/:valveId
   * Update valve
   */
  async updateValve(valveId, valveData) {
    try {
      const valve = valveData instanceof Valve ? valveData : new Valve(valveData);
      const result = await apiFetch(API_ENDPOINTS.VALVE(valveId), {
        method: 'PUT',
        body: JSON.stringify(valve.toServer())
      });

      if (result.success || result.data) {
        toast('✅ Valve updated successfully');
        return new Valve(result.data || result);
      }
      throw new Error('Failed to update valve');
    } catch (error) {
      console.error('❌ Error updating valve:', error.message);
      toast(`❌ Failed to update valve: ${error.message}`);
      throw error;
    }
  },

  /**
   * DELETE /api/valves/:valveId
   * Delete valve
   */
  async deleteValve(valveId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.VALVE(valveId), {
        method: 'DELETE'
      });

      if (result.success !== false) {
        toast('✅ Valve deleted successfully');
        return true;
      }
      throw new Error('Failed to delete valve');
    } catch (error) {
      console.error('❌ Error deleting valve:', error.message);
      toast(`❌ Failed to delete valve: ${error.message}`);
      return false;
    }
  },

  /**
   * POST /api/valves/:valveId/toggle
   * Toggle valve state (OPEN/CLOSED)
   */
  async toggleValve(valveId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.VALVE_TOGGLE(valveId), {
        method: 'POST'
      });

      if (result.success) {
        toast('✅ Valve toggled');
        return new Valve(result.data || result);
      }
      return null;
    } catch (error) {
      console.error('❌ Error toggling valve:', error.message);
      toast(`❌ Failed to toggle valve: ${error.message}`);
      return null;
    }
  },

  /**
   * GET /api/valves/:valveId/alerts
   * Get valve alerts
   */
  async getValveAlerts(valveId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.VALVE_ALERTS(valveId));
      return Array.isArray(result.data) ? result.data : [];
    } catch (error) {
      console.error('❌ Error fetching valve alerts:', error.message);
      return [];
    }
  },

  /**
   * POST /api/valves/:valveId/maintenance
   * Mark valve for maintenance
   */
  async markValveForMaintenance(valveId, reason) {
    try {
      const result = await apiFetch(API_ENDPOINTS.VALVE_MAINTENANCE(valveId), {
        method: 'POST',
        body: JSON.stringify({ reason, timestamp: new Date().toISOString() })
      });

      if (result.success) {
        toast('✅ Valve marked for maintenance');
      }
      return result.success || false;
    } catch (error) {
      console.error('❌ Error marking valve for maintenance:', error.message);
      return false;
    }
  }
};

// ============================================================================
// PIPELINE SERVICE - CRUD Operations
// ============================================================================

const PipelineService = {
  /**
   * GET /api/pipelines
   * Get all pipelines
   */
  async getAllPipelines() {
    try {
      const result = await apiFetch(API_ENDPOINTS.PIPELINES);
      const pipelines = Array.isArray(result.data) ? result.data : [];
      return pipelines.map(p => new Pipeline(p));
    } catch (error) {
      console.error('❌ Error fetching pipelines:', error.message);
      return [];
    }
  },

  /**
   * GET /api/pipelines/:pipelineId
   * Get pipeline by ID
   */
  async getPipelineById(pipelineId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.PIPELINE(pipelineId));
      return new Pipeline(result.data || result);
    } catch (error) {
      console.error('❌ Error fetching pipeline:', error.message);
      return null;
    }
  },

  /**
   * POST /api/pipelines
   * Create new pipeline
   */
  async createPipeline(pipelineData) {
    try {
      const pipeline = pipelineData instanceof Pipeline ? pipelineData : new Pipeline(pipelineData);
      const result = await apiFetch(API_ENDPOINTS.PIPELINES, {
        method: 'POST',
        body: JSON.stringify(pipeline.toServer())
      });

      if (result.success || result.data) {
        toast('✅ Pipeline created successfully');
        return new Pipeline(result.data || result);
      }
      throw new Error('Failed to create pipeline');
    } catch (error) {
      console.error('❌ Error creating pipeline:', error.message);
      toast(`❌ Failed to create pipeline: ${error.message}`);
      throw error;
    }
  },

  /**
   * PUT /api/pipelines/:pipelineId
   * Update pipeline
   */
  async updatePipeline(pipelineId, pipelineData) {
    try {
      const pipeline = pipelineData instanceof Pipeline ? pipelineData : new Pipeline(pipelineData);
      const result = await apiFetch(API_ENDPOINTS.PIPELINE(pipelineId), {
        method: 'PUT',
        body: JSON.stringify(pipeline.toServer())
      });

      if (result.success || result.data) {
        toast('✅ Pipeline updated successfully');
        return new Pipeline(result.data || result);
      }
      throw new Error('Failed to update pipeline');
    } catch (error) {
      console.error('❌ Error updating pipeline:', error.message);
      toast(`❌ Failed to update pipeline: ${error.message}`);
      throw error;
    }
  },

  /**
   * DELETE /api/pipelines/:pipelineId
   * Delete pipeline
   */
  async deletePipeline(pipelineId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.PIPELINE(pipelineId), {
        method: 'DELETE'
      });

      if (result.success !== false) {
        toast('✅ Pipeline deleted successfully');
        return true;
      }
      throw new Error('Failed to delete pipeline');
    } catch (error) {
      console.error('❌ Error deleting pipeline:', error.message);
      toast(`❌ Failed to delete pipeline: ${error.message}`);
      return false;
    }
  }
};

// ============================================================================
// ALERT SERVICE
// ============================================================================

const AlertService = {
  /**
   * GET /api/alerts
   * Get all alerts
   */
  async getAllAlerts() {
    try {
      const result = await apiFetch(API_ENDPOINTS.ALERTS);
      const alerts = Array.isArray(result.data) ? result.data : [];
      return alerts.map(a => new Alert(a));
    } catch (error) {
      console.error('❌ Error fetching alerts:', error.message);
      return [];
    }
  },

  /**
   * GET /api/alerts/:alertId
   * Get alert by ID
   */
  async getAlertById(alertId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.ALERT(alertId));
      return new Alert(result.data || result);
    } catch (error) {
      console.error('❌ Error fetching alert:', error.message);
      return null;
    }
  },

  /**
   * POST /api/alerts
   * Create new alert
   */
  async createAlert(alertData) {
    try {
      const result = await apiFetch(API_ENDPOINTS.CREATE_ALERT, {
        method: 'POST',
        body: JSON.stringify({
          tankId: alertData.tankId,
          valveId: alertData.valveId,
          alertType: alertData.alertType,
          severity: alertData.severity,
          message: alertData.message
        })
      });

      if (result.success) {
        toast('✅ Alert created');
      }
      return result.success || false;
    } catch (error) {
      console.error('❌ Error creating alert:', error.message);
      return false;
    }
  },

  /**
   * DELETE /api/alerts/:alertId
   * Delete alert
   */
  async deleteAlert(alertId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.DELETE_ALERT(alertId), {
        method: 'DELETE'
      });

      if (result.success) {
        toast('✅ Alert deleted');
      }
      return result.success || false;
    } catch (error) {
      console.error('❌ Error deleting alert:', error.message);
      return false;
    }
  },

  /**
   * POST /api/alerts/:alertId/acknowledge
   * Acknowledge alert
   */
  async acknowledgeAlert(alertId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.ACK_ALERT(alertId), {
        method: 'POST'
      });
      return result.success || false;
    } catch (error) {
      console.error('❌ Error acknowledging alert:', error.message);
      return false;
    }
  }
};

// ============================================================================
// STATISTICS SERVICE
// ============================================================================

const StatsService = {
  /**
   * GET /api/stats/summary
   * Get summary statistics
   */
  async getSummary() {
    try {
      const result = await apiFetch(API_ENDPOINTS.STATS_SUMMARY);
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching stats summary:', error.message);
      return {};
    }
  },

  /**
   * GET /api/stats/households
   * Get household statistics
   */
  async getHouseholds() {
    try {
      const result = await apiFetch(API_ENDPOINTS.STATS_HOUSEHOLDS);
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching household stats:', error.message);
      return {};
    }
  },

  /**
   * GET /api/stats/daily
   * Get daily statistics
   */
  async getDailyStats(date) {
    try {
      const url = date ? 
        `${API_ENDPOINTS.STATS_DAILY}?date=${new Date(date).toISOString()}` :
        API_ENDPOINTS.STATS_DAILY;
      
      const result = await apiFetch(url);
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching daily stats:', error.message);
      return {};
    }
  },

  /**
   * GET /api/stats/hourly
   * Get hourly statistics
   */
  async getHourlyStats(startDate, endDate) {
    try {
      let url = API_ENDPOINTS.STATS_HOURLY;
      if (startDate) url += `?start=${new Date(startDate).toISOString()}`;
      if (endDate) url += `&end=${new Date(endDate).toISOString()}`;
      
      const result = await apiFetch(url);
      return result.data || [];
    } catch (error) {
      console.error('❌ Error fetching hourly stats:', error.message);
      return [];
    }
  }
};

// ============================================================================
// SEARCH SERVICE
// ============================================================================

const SearchService = {
  /**
   * GET /api/search
   * Basic search
   */
  async search(query) {
    try {
      const result = await apiFetch(`${API_ENDPOINTS.SEARCH}?query=${encodeURIComponent(query)}`);
      return result.data || [];
    } catch (error) {
      console.error('❌ Error searching:', error.message);
      return [];
    }
  },

  /**
   * GET /api/search/advanced
   * Advanced search with filters
   */
  async advancedSearch(filters) {
    try {
      const query = new URLSearchParams();
      
      if (filters.query) query.append('query', filters.query);
      if (filters.type) query.append('type', filters.type);
      if (filters.status) query.append('status', filters.status);
      if (filters.location) query.append('location', filters.location);
      if (filters.dateFrom) query.append('dateFrom', filters.dateFrom);
      if (filters.dateTo) query.append('dateTo', filters.dateTo);

      const result = await apiFetch(`${API_ENDPOINTS.SEARCH_ADVANCED}?${query}`);
      return result.data || [];
    } catch (error) {
      console.error('❌ Error in advanced search:', error.message);
      return [];
    }
  }
};

// ============================================================================
// NETWORK SERVICE
// ============================================================================

const NetworkService = {
  /**
   * GET /api/network/distribution
   * Get network distribution calculations
   */
  async getDistribution() {
    try {
      const result = await apiFetch(API_ENDPOINTS.NETWORK_DISTRIBUTION);
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching network distribution:', error.message);
      return {};
    }
  },

  /**
   * GET /api/network/:tankId/topology
   * Get network topology for a tank
   */
  async getTopology(tankId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.NETWORK_TOPOLOGY(tankId));
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching network topology:', error.message);
      return {};
    }
  }
};

// ============================================================================
// DEVICE SERVICE
// ============================================================================

const DeviceService = {
  /**
   * GET /api/devices
   * Get all IoT devices
   */
  async getAllDevices() {
    try {
      const result = await apiFetch(API_ENDPOINTS.DEVICES);
      const devices = Array.isArray(result.data) ? result.data : [];
      return devices.map(d => new Device(d));
    } catch (error) {
      console.error('❌ Error fetching devices:', error.message);
      return [];
    }
  },

  /**
   * GET /api/devices/:deviceId
   * Get device by ID
   */
  async getDeviceById(deviceId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.DEVICE(deviceId));
      return new Device(result.data || result);
    } catch (error) {
      console.error('❌ Error fetching device:', error.message);
      return null;
    }
  },

  /**
   * POST /api/devices/:deviceId/calibrate
   * Calibrate device
   */
  async calibrateDevice(deviceId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.DEVICE_CALIBRATE(deviceId), {
        method: 'POST',
        body: JSON.stringify({ timestamp: new Date().toISOString() })
      });

      if (result.success) {
        toast('✅ Device calibrated');
      }
      return result.success || false;
    } catch (error) {
      console.error('❌ Error calibrating device:', error.message);
      return false;
    }
  }
};

// ============================================================================
// MAIN API SERVICE - Unified Interface
// ============================================================================

const ApiService = {
  // Health check
  async healthCheck() {
    try {
      const result = await apiFetch(API_ENDPOINTS.HEALTH);
      return result;
    } catch (error) {
      console.error('❌ Health check failed:', error.message);
      return { status: 'error', message: error.message };
    }
  },

  // Tanks
  ...TankService,

  // Valves
  ...ValveService,

  // Pipelines
  ...PipelineService,

  // Alerts
  ...AlertService,

  // Statistics
  ...StatsService,

  // Search
  ...SearchService,

  // Network
  ...NetworkService,

  // Devices
  ...DeviceService
};

// ============================================================================
// EXPORTS
// ============================================================================

export {
  ApiService,
  TankService,
  ValveService,
  PipelineService,
  AlertService,
  StatsService,
  SearchService,
  NetworkService,
  DeviceService,
  apiFetch
};

