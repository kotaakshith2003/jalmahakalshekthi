// ============================================================================
// ADD THESE TO firebaseService.js
// ============================================================================

// ============================================================================
// ADVANCED TANK SERVICE
// ============================================================================
const AdvancedTankService = {
  /**
   * GET /api/tanks/:tankId/alerts
   * Get alerts specific to a tank
   */
  async getTankAlerts(tankId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.TANK_ALERTS(tankId));
      return result. data || [];
    } catch (error) {
      console.error('❌ Error fetching tank alerts:', error. message);
      return [];
    }
  },

  /**
   * GET /api/tanks/:tankId/analytics
   * Get analytics for a specific tank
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
      return result.success;
    } catch (error) {
      console.error('❌ Error checking tank level:', error.message);
      return false;
    }
  }
};

// ============================================================================
// ADVANCED VALVE SERVICE
// ============================================================================
const AdvancedValveService = {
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
      }
      return result. success;
    } catch (error) {
      console.error('❌ Error toggling valve:', error.message);
      return false;
    }
  },

  /**
   * GET /api/valves/:valveId/alerts
   * Get alerts specific to a valve
   */
  async getValveAlerts(valveId) {
    try {
      const result = await apiFetch(API_ENDPOINTS. VALVE_ALERTS(valveId));
      return result.data || [];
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
        body: JSON.stringify({ reason, timestamp: new Date(). toISOString() })
      });

      if (result.success) {
        toast('✅ Valve marked for maintenance');
      }
      return result.success;
    } catch (error) {
      console.error('❌ Error marking valve for maintenance:', error.message);
      return false;
    }
  }
};

// ============================================================================
// ADVANCED ALERT SERVICE
// ============================================================================
const AdvancedAlertService = {
  /**
   * POST /api/alerts
   * Create a new alert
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
      return result. success;
    } catch (error) {
      console.error('❌ Error creating alert:', error.message);
      return false;
    }
  },

  /**
   * DELETE /api/alerts/:alertId
   * Delete an alert
   */
  async deleteAlert(alertId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.DELETE_ALERT(alertId), {
        method: 'DELETE'
      });

      if (result.success) {
        toast('✅ Alert deleted');
      }
      return result.success;
    } catch (error) {
      console.error('❌ Error deleting alert:', error.message);
      return false;
    }
  },

  /**
   * GET /api/alerts/:alertId
   * Get single alert details
   */
  async getAlertById(alertId) {
    try {
      const result = await apiFetch(API_ENDPOINTS. ALERT(alertId));
      return result.data || null;
    } catch (error) {
      console.error('❌ Error fetching alert:', error.message);
      return null;
    }
  }
};

// ============================================================================
// ADVANCED STATISTICS SERVICE
// ============================================================================
const AdvancedStatsService = {
  /**
   * GET /api/stats/daily
   * Get daily statistics
   */
  async getDailyStats(date) {
    try {
      const url = date ? 
        `${API_ENDPOINTS. STATS_DAILY}?date=${new Date(date).toISOString()}` :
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
      if (endDate) url += `&end=${new Date(endDate). toISOString()}`;
      
      const result = await apiFetch(url);
      return result.data || [];
    } catch (error) {
      console.error('❌ Error fetching hourly stats:', error.message);
      return [];
    }
  },

  /**
   * GET /api/measurements/summary
   * Get all measurements summary
   */
  async getMeasurementsSummary() {
    try {
      const result = await apiFetch(API_ENDPOINTS.MEASUREMENTS_SUMMARY);
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching measurements summary:', error.message);
      return {};
    }
  }
};

// ============================================================================
// NETWORK & TOPOLOGY SERVICE
// ============================================================================
const NetworkTopologyService = {
  /**
   * GET /api/network/:tankId/topology
   * Get network topology for a tank
   */
  async getNetworkTopology(tankId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.NETWORK_TOPOLOGY(tankId));
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching network topology:', error.message);
      return {};
    }
  },

  /**
   * GET /api/distribution/history
   * Get distribution calculation history
   */
  async getDistributionHistory() {
    try {
      const result = await apiFetch(API_ENDPOINTS.DISTRIBUTION_HISTORY);
      return result.data || [];
    } catch (error) {
      console.error('❌ Error fetching distribution history:', error.message);
      return [];
    }
  }
};

// ============================================================================
// DEVICE / IoT SERVICE
// ============================================================================
const DeviceService = {
  /**
   * GET /api/devices
   * Get all IoT devices
   */
  async getAllDevices() {
    try {
      const result = await apiFetch(API_ENDPOINTS. DEVICES);
      return result.data || [];
    } catch (error) {
      console.error('❌ Error fetching devices:', error.message);
      return [];
    }
  },

  /**
   * GET /api/devices/:deviceId
   * Get device status
   */
  async getDeviceById(deviceId) {
    try {
      const result = await apiFetch(API_ENDPOINTS. DEVICE(deviceId));
      return result.data || null;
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
      return result.success;
    } catch (error) {
      console.error('❌ Error calibrating device:', error.message);
      return false;
    }
  }
};

// ============================================================================
// ADVANCED SEARCH SERVICE
// ============================================================================
const AdvancedSearchService = {
  /**
   * GET /api/search/advanced
   * Advanced search with filters
   */
  async advancedSearch(filters) {
    try {
      const query = new URLSearchParams();
      
      if (filters.query) query.append('query', filters.query);
      if (filters.type) query.append('type', filters.type); // tank, valve, house
      if (filters.status) query.append('status', filters. status);
      if (filters. location) query.append('location', filters.location);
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
// DATA BACKUP & RESTORE SERVICE
// ============================================================================
const AdvancedDataService = {
  /**
   * POST /api/data/backup
   * Create system backup
   */
  async createBackup() {
    try {
      const result = await apiFetch(API_ENDPOINTS.DATA_BACKUP, {
        method: 'POST',
        body: JSON.stringify({ timestamp: new Date().toISOString() })
      });

      if (result.success) {
        toast('✅ Backup created');
      }
      return result.success;
    } catch (error) {
      console.error('❌ Error creating backup:', error.message);
      return false;
    }
  },

  /**
   * POST /api/data/restore
   * Restore from backup
   */
  async restoreFromBackup(backupId) {
    try {
      const result = await apiFetch(API_ENDPOINTS.DATA_RESTORE, {
        method: 'POST',
        body: JSON.stringify({ backupId, timestamp: new Date().toISOString() })
      });

      if (result.success) {
        toast('✅ Backup restored');
      }
      return result.success;
    } catch (error) {
      console. error('❌ Error restoring backup:', error.message);
      return false;
    }
  }
};

// ============================================================================
// SYSTEM DIAGNOSTICS SERVICE
// ============================================================================
const DiagnosticsService = {
  /**
   * GET /api/diagnostics
   * Get system diagnostics
   */
  async getSystemDiagnostics() {
    try {
      const result = await apiFetch(API_ENDPOINTS.SYSTEM_DIAGNOSTICS);
      return result.data || {};
    } catch (error) {
      console.error('❌ Error fetching diagnostics:', error.message);
      return {};
    }
  }
};

// ============================================================================
// UPDATE MAIN FirebaseService WITH ALL NEW METHODS
// ============================================================================
const FirebaseService = {
  // ...  (keep all existing methods) ... 

  // Advanced Tank Methods
  async getTankAlerts(tankId) {
    return AdvancedTankService.getTankAlerts(tankId);
  },

  async getTankAnalytics(tankId) {
    return AdvancedTankService.getTankAnalytics(tankId);
  },

  async checkTankLevel(tankId) {
    return AdvancedTankService. checkTankLevel(tankId);
  },

  // Advanced Valve Methods
  async toggleValve(valveId) {
    return AdvancedValveService.toggleValve(valveId);
  },

  async getValveAlerts(valveId) {
    return AdvancedValveService.getValveAlerts(valveId);
  },

  async markValveForMaintenance(valveId, reason) {
    return AdvancedValveService.markValveForMaintenance(valveId, reason);
  },

  // Advanced Alert Methods
  async createAlert(alertData) {
    return AdvancedAlertService.createAlert(alertData);
  },

  async deleteAlert(alertId) {
    return AdvancedAlertService.deleteAlert(alertId);
  },

  async getAlertById(alertId) {
    return AdvancedAlertService. getAlertById(alertId);
  },

  // Advanced Stats Methods
  async getDailyStats(date) {
    return AdvancedStatsService.getDailyStats(date);
  },

  async getHourlyStats(startDate, endDate) {
    return AdvancedStatsService.getHourlyStats(startDate, endDate);
  },

  async getMeasurementsSummary() {
    return AdvancedStatsService.getMeasurementsSummary();
  },

  // Network & Topology Methods
  async getNetworkTopology(tankId) {
    return NetworkTopologyService.getNetworkTopology(tankId);
  },

  async getDistributionHistory() {
    return NetworkTopologyService.getDistributionHistory();
  },

  // Device Methods
  async getAllDevices() {
    return DeviceService.getAllDevices();
  },

  async getDeviceById(deviceId) {
    return DeviceService.getDeviceById(deviceId);
  },

  async calibrateDevice(deviceId) {
    return DeviceService.calibrateDevice(deviceId);
  },

  // Advanced Search Methods
  async advancedSearch(filters) {
    return AdvancedSearchService. advancedSearch(filters);
  },

  // Backup & Restore Methods
  async createBackup() {
    return AdvancedDataService.createBackup();
  },

  async restoreFromBackup(backupId) {
    return AdvancedDataService.restoreFromBackup(backupId);
  },

  // Diagnostics Methods
  async getSystemDiagnostics() {
    return DiagnosticsService. getSystemDiagnostics();
  }
};

// ============================================================================
// ADD TO EXPORTS
// ============================================================================
export {
  FirebaseService,
  TankService,
  ValveService,
  HouseService,
  PipelineService,
  HistoryService,
  AlertService,
  SearchService,
  StatsService,
  NetworkService,
  DataService,
  PollingService,
  WebSocketServiceInstance,
  // NEW EXPORTS
  AdvancedTankService,
  AdvancedValveService,
  AdvancedAlertService,
  AdvancedStatsService,
  NetworkTopologyService,
  DeviceService,
  AdvancedSearchService,
  AdvancedDataService,
  DiagnosticsService
};