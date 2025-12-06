// ============================================================================
//                          historyService.js
//              Historical Data and Measurements
// ============================================================================

import { API_ENDPOINTS } from '../apiConfig.js';
import { toast } from '../utils.js';

const HistoryService = {
  /**
   * Save tank measurement
   * POST /api/history/tanks/:tankId
   */
  async saveTankMeasurement(tankId, distanceCm, volumeLiters, levelPct) {
    try {
      const result = await fetch(API_ENDPOINTS.TANK_HISTORY(tankId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ distanceCm, volumeLiters, levelPct })
      });
      if (!result.ok) throw new Error('Failed');
      return true;
    } catch (error) {
      console.error('❌ Error saving measurement:', error);
      return false;
    }
  },

  /**
   * Get tank history
   * GET /api/history/tanks/:tankId
   */
  async getTankHistory(tankId, startDate = null, endDate = null, limit = 100) {
    try {
      let url = API_ENDPOINTS.TANK_HISTORY(tankId) + `?limit=${limit}`;
      if (startDate) url += `&startTime=${new Date(startDate).toISOString()}`;
      if (endDate) url += `&endTime=${new Date(endDate).toISOString()}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed');
      const data = await response.json();
      return Array.isArray(data. data) ? data.data : [];
    } catch (error) {
      console.error('❌ Error fetching tank history:', error);
      return [];
    }
  },

  /**
   * Get valve history
   * GET /api/history/valves/:valveId
   */
  async getValveHistory(valveId, startDate = null, endDate = null, limit = 100) {
    try {
      let url = API_ENDPOINTS.VALVE_HISTORY(valveId) + `?limit=${limit}`;
      if (startDate) url += `&startTime=${new Date(startDate).toISOString()}`;
      if (endDate) url += `&endTime=${new Date(endDate).toISOString()}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed');
      const data = await response.json();
      return Array.isArray(data.data) ? data.data : [];
    } catch (error) {
      console.error('❌ Error fetching valve history:', error);
      return [];
    }
  },

  /**
   * Get house history
   * GET /api/history/houses/:houseId
   */
  async getHouseHistory(houseId, startDate = null, endDate = null, limit = 100) {
    try {
      let url = API_ENDPOINTS. HOUSE_HISTORY(houseId) + `?limit=${limit}`;
      if (startDate) url += `&startTime=${new Date(startDate).toISOString()}`;
      if (endDate) url += `&endTime=${new Date(endDate).toISOString()}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed');
      const data = await response.json();
      return Array.isArray(data.data) ? data.data : [];
    } catch (error) {
      console.error('❌ Error fetching house history:', error);
      return [];
    }
  },

  /**
   * Sync device readings to history (batched)
   */
  async syncDeviceReadingsToHistory(tankId, deviceType, readings, tank = null) {
    if (!readings || readings.length === 0) {
      console.log('⚠️ No readings to sync');
      return { synced: 0, skipped: 0 };
    }

    try {
      console.log(`🔄 Syncing ${readings.length} readings`);

      const CHUNK_SIZE = 20;
      const DELAY_BETWEEN_BATCHES = 3000;
      let syncedCount = 0;
      let skippedCount = 0;

      for (let i = 0; i < readings.length; i += CHUNK_SIZE) {
        const chunk = readings.slice(i, i + CHUNK_SIZE);
        const promises = chunk.map(reading => {
          if (! reading. timestamp) {
            skippedCount++;
            return Promise.resolve();
          }

          const historyEntry = {
            distanceCm: reading.distance || reading.distance_cm || 0,
            volumeLiters: reading.volume_liters || reading.currentVolume || 0,
            levelPct: reading.level_pct || reading.fillPercentage || 0
          };

          if (tank && reading.distance !== undefined) {
            const sensorHeight = tank.sensorHeight || tank.height || 10;
            const waterLevel = Math.max(0, Math.min(sensorHeight, sensorHeight - reading.distance));

            let currentVolume = 0;
            let maxCapacity = 0;

            if (tank.shape === 'vertical_cylindrical' && tank.diameter) {
              const radius = tank.diameter / 2;
              currentVolume = Math.PI * Math.pow(radius, 2) * waterLevel * 1000;
              maxCapacity = Math.PI * Math.pow(radius, 2) * tank.height * 1000;
            } else if (tank.shape === 'rectangular' && tank.length && tank.breadth) {
              currentVolume = tank.length * tank.breadth * waterLevel * 1000;
              maxCapacity = tank.length * tank.breadth * tank.height * 1000;
            } else {
              maxCapacity = tank.capacity || 20000;
              const maxHeight = tank.height || 10;
              currentVolume = (waterLevel / maxHeight) * maxCapacity;
            }

            historyEntry.volumeLiters = Math.round(currentVolume);
            historyEntry.levelPct = parseFloat(((currentVolume / maxCapacity) * 100).toFixed(2));
          }

          return this.saveTankMeasurement(tankId, historyEntry.distanceCm, historyEntry. volumeLiters, historyEntry.levelPct). then(success => {
            if (success) syncedCount++;
            else skippedCount++;
          });
        });

        await Promise. all(promises);

        if (i + CHUNK_SIZE < readings.length) {
          console.log(`⏳ Batch complete.  Waiting ${DELAY_BETWEEN_BATCHES}ms...`);
          await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_BATCHES));
        }
      }

      console.log(`✅ Sync complete: ${syncedCount} synced, ${skippedCount} skipped`);
      return { synced: syncedCount, skipped: skippedCount };
    } catch (error) {
      console.error('❌ Error syncing readings:', error);
      return { synced: 0, skipped: 0, error: error.message };
    }
  },

  /**
   * Export to CSV
   */
  exportToCSV(history, deviceName, deviceType) {
    if (history.length === 0) {
      toast('⚠️ No history data to export');
      return;
    }

    const safeNumber = (value, decimals = 0) => {
      if (value === undefined || value === null || isNaN(value) || ! isFinite(value)) return '';
      return Number(value). toFixed(decimals);
    };

    let headers, rowMapper;

    if (deviceType === 'tanks') {
      headers = ['Date', 'Time', 'Distance (cm)', 'Water Level (m)', 'Volume (L)', 'Fill %'];
      rowMapper = (h) => {
        const dateObj = new Date(h.timestamp || Date.now());
        return [
          dateObj.toLocaleDateString('en-IN'),
          dateObj.toLocaleTimeString('en-IN'),
          safeNumber(h.distance_cm, 1),
          safeNumber(h.waterLevel, 2),
          safeNumber(h.volume_liters, 0),
          safeNumber(h.level_pct, 1)
        ];
      };
    } else {
      headers = ['Date', 'Time', 'Flow (LPM)', 'Pressure (bar)'];
      rowMapper = (h) => [
        new Date(h.timestamp). toLocaleDateString('en-IN'),
        new Date(h.timestamp). toLocaleTimeString('en-IN'),
        safeNumber(h.flow_lpm, 2),
        safeNumber(h.pressure_bar, 2)
      ];
    }

    const csvContent = [
      headers.join(','),
      ...history.map(rowMapper). map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deviceName}-history-${Date.now()}.csv`;
    a.click();
    URL. revokeObjectURL(url);
    toast('✔ History exported to CSV');
  }
};

export { HistoryService };