// ============================================================================
//                          models.js
//          Data Models - Complete Aligned with PostgreSQL Database
//              From: water_database_postgres.js
// ============================================================================

/**
 * TANK MODEL
 * Database: tanks table (lines 48-84 in water_database_postgres.js)
 * Properties from: tank_id, name, latitude, longitude, state, district, mandal, village,
 *                  heritage, shape, dimensions, current_volume_liters, current_level_pct,
 *                  max_capacity_liters, created_at, updated_at
 */
export class Tank {
  constructor(data) {
    Object.assign(this, {
      // Primary identifiers
      id: data.id || data.tankId,
      name: data. name || 'Tank',

      // Location
      lat: parseFloat(data.lat || data.latitude || 0),
      lng: parseFloat(data.lng || data.longitude || 0),
      state: data.state || 'Telangana',
      district: data. district || '',
      mandal: data.mandal || '',
      habitation: data.habitation || data.village || '',

      // Tank classification
      type: data.type || 'OHSR', // OHSR, GSR, ESR, etc.
      heritage: data.heritage || false,

      // Shape and dimensions
      shape: data. shape || 'vertical_cylindrical', // vertical_cylindrical, rectangular, horizontal_cylindrical
      diameter: parseFloat(data.diameter) || (data.dimensions?. radius ?  data.dimensions.radius * 2 : 10),
      height: parseFloat(data.height) || (data.dimensions?.height || 10),
      length: parseFloat(data.length) || (data.dimensions?.length || 10),
      breadth: parseFloat(data.breadth) || (data.dimensions?. width || 10),

      // Sensor configuration
      sensorHeight: parseFloat(data.sensorHeight) || (data.dimensions?.height || 10),

      // Capacity and current state
      capacity: parseFloat(data.capacity || data.maxCapacityLiters || 20000),
      waterLevel: parseFloat(data.waterLevel || data.currentLevelPct || 0),
      currentVolume: parseFloat(data. currentVolume || data.currentVolumeLiters || 0),

      // Status and measurements
      status: data.status || 'active',
      pressure: data.pressure || null,
      flowRate: data.flowRate || null,
      pH: data.pH || null,
      temperature: data.temperature || null,

      // Device integration
      deviceId: data.deviceId || null,

      // Connected infrastructure
      connectedMainValves: Array.isArray(data.connectedMainValves) ? data.connectedMainValves : [],

      // Timestamps
      lastUpdate: data.lastUpdate || data.updatedAt || Date.now(),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null
    });
  }

  /**
   * Calculate volume from water level in meters
   * Used by: water_calculations.js calculateVolumeFromWaterLevel()
   */
  calculateVolumeFromWaterLevel(waterLevelM) {
    if (this.shape === 'vertical_cylindrical' || this.shape === 'cylinder') {
      const radius = this.diameter / 2;
      return Math.PI * Math.pow(radius, 2) * waterLevelM * 1000; // m³ to liters
    } else if (this.shape === 'rectangular' || this.shape === 'cuboid') {
      return this.length * this.breadth * waterLevelM * 1000;
    } else if (this.shape === 'horizontal_cylindrical') {
      const radius = this.diameter / 2;
      return Math.PI * Math.pow(radius, 2) * this.length * waterLevelM / 1000;
    }
    // Fallback
    const maxCapacity = this.capacity || 20000;
    const maxHeight = this.height || 10;
    return (waterLevelM / maxHeight) * maxCapacity;
  }

  /**
   * Calculate current volume based on water level
   * Returns volume in LITERS
   * Used by: server. js calculations module
   */
  calculateCurrentVolume() {
    let volumeM3 = 0;
    
    if (this.shape === 'vertical_cylindrical' || this.shape === 'cylinder') {
      const radius = this.diameter / 2;
      volumeM3 = Math.PI * Math.pow(radius, 2) * this.waterLevel;
    } else if (this. shape === 'rectangular' || this.shape === 'cuboid') {
      volumeM3 = this.length * this.breadth * this.waterLevel;
    } else if (this.shape === 'horizontal_cylindrical') {
      const radius = this. diameter / 2;
      volumeM3 = Math.PI * Math.pow(radius, 2) * this.length;
    } else {
      const maxHeight = this.height || 10;
      const maxCapacity = this.capacity || 20000;
      return (this.waterLevel / maxHeight) * maxCapacity;
    }
    
    return volumeM3 * 1000; // Convert m³ to liters
  }

  /**
   * Calculate maximum tank capacity in liters
   * Used by: calculations module
   */
  calculateMaxCapacity() {
    if (this.shape === 'vertical_cylindrical' || this.shape === 'cylinder') {
      const radius = this.diameter / 2;
      return Math.PI * Math.pow(radius, 2) * this.height * 1000;
    } else if (this. shape === 'rectangular' || this.shape === 'cuboid') {
      return this.length * this.breadth * this.height * 1000;
    } else if (this.shape === 'horizontal_cylindrical') {
      const radius = this.diameter / 2;
      return Math. PI * Math.pow(radius, 2) * this.length * 1000;
    }
    return this.capacity;
  }

  /**
   * Calculate fill percentage
   */
  calculateFillPercentage() {
    const maxCapacity = this.calculateMaxCapacity();
    if (maxCapacity <= 0) return 0;
    return (this.currentVolume / maxCapacity) * 100;
  }

  /**
   * Calculate water level from ultrasonic sensor distance
   * Sensor at TOP, measures distance DOWN to water surface
   * Water level = sensorHeight - distance
   */
  calculateWaterLevelFromDistance(distanceMeters) {
    if (distanceMeters === null || distanceMeters === undefined) return this.waterLevel;
    
    const sensorHeight = this.sensorHeight || this.height;
    const calculatedLevel = Math.max(0, Math.min(sensorHeight, sensorHeight - distanceMeters));
    
    console.log(`💧 Water Level Calculation:
      Sensor Height: ${sensorHeight}m (from tank bottom)
      Measured Distance: ${distanceMeters}m (sensor to water)
      Calculated Water Level: ${calculatedLevel}m (from tank bottom)`);
    
    return calculatedLevel;
  }

  /**
   * Set water level and update timestamp
   */
  setWaterLevel(level) {
    this.waterLevel = parseFloat(level);
    this. lastUpdate = Date.now();
    this.currentVolume = this.calculateCurrentVolume();
  }

  /**
   * Update tank data
   */
  update(data) {
    Object.assign(this, data);
  }

  /**
   * Convert to format for sending to server (PUT/POST)
   * Maps to: water_database_postgres.js TankDB. create()
   */
  toServer() {
    return {
      tankId: this.id,
      name: this.name,
      latitude: this.lat,
      longitude: this.lng,
      type: this.type,
      state: this.state,
      district: this.district,
      mandal: this.mandal,
      village: this.habitation,
      shape: this.shape,
      heritage: this.heritage,
      dimensions: {
        radius: this.diameter / 2,
        height: this.height,
        length: this.length,
        width: this.breadth
      },
      maxCapacityLiters: this.capacity,
      deviceId: this.deviceId,
      sensorHeight: this.sensorHeight
    };
  }

  /**
   * Convert to Firebase format (for compatibility/backup)
   */
  toFirebase() {
    const data = {
      id: this.id,
      name: this.name,
      lat: this.lat,
      lng: this.lng,
      type: this.type,
      capacity: this.capacity,
      waterLevel: this.waterLevel,
      shape: this.shape,
      height: this.height,
      state: this.state,
      district: this.district,
      mandal: this.mandal,
      habitation: this.habitation,
      connectedMainValves: this.connectedMainValves,
      deviceId: this.deviceId,
      sensorHeight: this.sensorHeight,
      status: this.status,
      pressure: this.pressure,
      flowRate: this.flowRate,
      pH: this.pH,
      temperature: this.temperature,
      lastUpdate: this.lastUpdate
    };
    
    // Only include shape-specific dimensions
    if (this.shape === 'vertical_cylindrical' || this.shape === 'cylinder') {
      if (this.diameter !== undefined) data.diameter = this.diameter;
    } else if (this.shape === 'rectangular' || this.shape === 'cuboid') {
      if (this.length !== undefined) data.length = this.length;
      if (this.breadth !== undefined) data.breadth = this.breadth;
    }
    
    return data;
  }

  /**
   * Get tank information summary
   */
  info() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      shape: this.shape,
      capacity: `${this.capacity} L`,
      currentVolume: `${this.calculateCurrentVolume(). toFixed(0)} L`,
      fillPercentage: `${this. calculateFillPercentage().toFixed(1)}%`,
      waterLevel: `${this.waterLevel} m`,
      pressure: `${this.pressure} PSI`,
      flowRate: `${this.flowRate} L/min`,
      pH: this.pH,
      temperature: `${this.temperature}°C`,
      status: this.status,
      location: {
        state: this.state,
        district: this.district,
        mandal: this.mandal,
        habitation: this.habitation,
        coordinates: `${this.lat. toFixed(6)}, ${this.lng.toFixed(6)}`
      },
      timestamps: {
        lastUpdate: new Date(this.lastUpdate).toLocaleString(),
        created: this.createdAt ?  new Date(this.createdAt).toLocaleString() : null,
        updated: this.updatedAt ? new Date(this.updatedAt).toLocaleString() : null
      }
    };
  }

  /**
   * Check if tank is in critical state
   */
  isCritical() {
    const fillPct = this.calculateFillPercentage();
    return fillPct > 95 || fillPct < 5;
  }

  /**
   * Get tank status color
   */
  getStatusColor() {
    const fillPct = this.calculateFillPercentage();
    if (fillPct >= 80) return '#2e7d32'; // Green
    if (fillPct >= 50) return '#f57c00'; // Orange
    if (fillPct >= 20) return '#e53935'; // Red
    return '#c62828'; // Dark red
  }
}

/**
 * VALVE MODEL
 * Database: valves table (lines 106-146)
 * Properties from: valve_id, tank_id, name, parent, pipe_type, pipe_diameter_mm,
 *                  pipe_length_m, allocation_pct, status, last_flow_lpm, last_pressure_bar,
 *                  created_at, updated_at
 */
export class Valve {
  constructor(data) {
    Object.assign(this, {
      // Identifiers
      id: data.id || data.valveId,
      tankId: data.tankId || data.tank_id,

      // Basic info
      name: data.name || 'Valve',

      // Location
      lat: parseFloat(data.lat || data.latitude || 0),
      lng: parseFloat(data.lng || data. longitude || 0),
      mandal: data.mandal || '',
      habitation: data.habitation || '',

      // Pipe specifications
      type: data.type || data.pipeType || 'STRAIGHT',
      parent: data.parent || data.parentValveId || null,
      category: data.category || (data.parent === 'tank' || ! data.parent ? 'main' : 'sub'),
      pipeDiameter: parseInt(data.pipeDiameter || data.pipe_diameter_mm || 100),
      pipeLength: parseFloat(data.pipeLength || data.pipe_length_m || 0),

      // Allocation and status
      households: parseInt(data.households || data.allocationPct || 0),
      status: data.status || 'OPEN',
      valveState: data.valveState || (data.status === 'OPEN' ? 'open' : 'closed'),

      // Real-time telemetry
      flowRate: parseFloat(data.flowRate || data.lastFlowLpm || 0),
      battery: data.battery || data.batteryLevel || null,
      pressure: parseFloat(data.pressure || data. lastPressureBar || 0),

      // Status flags
      active: data.active || false,

      // Timestamps
      lastUpdate: data.lastUpdate || data.updatedAt || Date.now(),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null
    });
  }

  /**
   * Toggle valve state
   */
  toggle() {
    this.active = !this.active;
    this.valveState = this.active ? 'closed' : 'open';
    this.status = this.active ? 'CLOSED' : 'OPEN';
  }

  /**
   * Update valve data
   */
  update(data) {
    Object. assign(this, data);
  }

  /**
   * Convert to server format
   */
  toServer() {
    return {
      valveId: this.id,
      tankId: this.tankId,
      name: this.name,
      parent: this.parent,
      pipeType: this.type,
      pipeDiameter: this. pipeDiameter,
      pipeLength: this.pipeLength,
      allocationPct: this.households,
      status: this.status
    };
  }

  /**
   * Convert to Firebase format
   */
  toFirebase() {
    return {
      id: this.id,
      name: this.name,
      lat: this.lat,
      lng: this.lng,
      type: this.type,
      category: this.category,
      parentValveId: this.parent,
      households: this.households,
      flowRate: this.flowRate,
      flowDirection: this.flowDirection,
      valveState: this.valveState,
      active: this.active,
      status: this.status,
      mandal: this.mandal,
      habitation: this.habitation,
      battery: this.battery,
      pressure: this.pressure,
      lastUpdate: this.lastUpdate
    };
  }

  /**
   * Get valve information summary
   */
  info() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      category: this.category,
      households: this.households,
      status: this.status,
      flowRate: `${this.flowRate. toFixed(2)} LPM`,
      pressure: `${this.pressure.toFixed(2)} bar`,
      battery: this.battery ?  `${this.battery}%` : 'N/A',
      location: {
        mandal: this.mandal,
        habitation: this.habitation,
        coordinates: `${this.lat.toFixed(6)}, ${this.lng.toFixed(6)}`
      },
      timestamps: {
        lastUpdate: new Date(this.lastUpdate).toLocaleString(),
        created: this.createdAt ?  new Date(this.createdAt).toLocaleString() : null,
        updated: this.updatedAt ? new Date(this. updatedAt).toLocaleString() : null
      }
    };
  }

  /**
   * Get valve status color
   */
  getStatusColor() {
    if (this.status === 'OPEN') return '#2e7d32'; // Green
    if (this.status === 'CLOSED') return '#c62828'; // Red
    return '#f57c00'; // Orange (maintenance)
  }
}

/**
 * PIPELINE MODEL
 * Database: pipelines table (lines 168-185)
 * Properties from: pipeline_id, name, type, diameter, capacity, start_point, end_point,
 *                  points, created_at, updated_at
 */
export class Pipeline {
  constructor(data) {
    Object.assign(this, {
      // Identifiers
      id: data.id || data.pipelineId || `pipe_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: data.name || `Pipeline ${Date.now()}`,

      // Specifications
      type: data.type || 'PVC',
      diameter: parseFloat(data.diameter) || 150,
      capacity: parseFloat(data.capacity) || 500,

      // Route
      startPoint: data.startPoint || data.start_point || '',
      endPoint: data.endPoint || data.end_point || '',
      points: Array.isArray(data.points) ? data.points : [],

      // Status
      currentFlow: data.currentFlow || 0,
      active: data.active !== undefined ? data.active : true,

      // Timestamps
      lastUpdate: data.lastUpdate || data.updatedAt || Date.now(),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null
    });
  }

  /**
   * Update pipeline data
   */
  update(data) {
    Object. assign(this, data);
  }

  /**
   * Convert to server format
   */
  toServer() {
    return {
      pipelineId: this.id,
      name: this.name,
      type: this.type,
      diameter: this.diameter,
      capacity: this.capacity,
      startPoint: this.startPoint,
      endPoint: this.endPoint,
      points: this.points
    };
  }

  /**
   * Convert to Firebase format
   */
  toFirebase() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      diameter: this.diameter,
      capacity: this.capacity,
      startPoint: this.startPoint,
      endPoint: this.endPoint,
      points: this.points,
      active: this.active
    };
  }

  /**
   * Get pipeline information
   */
  info() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      diameter: `${this.diameter} mm`,
      capacity: `${this.capacity} L/min`,
      route: {
        from: this.startPoint,
        to: this.endPoint
      },
      status: this.active ? 'Active' : 'Inactive',
      currentFlow: `${this.currentFlow. toFixed(2)} LPM`
    };
  }
}

/**
 * HOUSE MODEL
 * Database: houses table (lines 153-166)
 * Properties from: house_id, valve_id, address, household_count, allocation_pct,
 *                  created_at, updated_at
 */
export class House {
  constructor(data) {
    Object.assign(this, {
      // Identifiers
      id: data.id || data.houseId,
      valveId: data. valveId || data.valve_id,

      // Details
      address: data.address || '',
      householdCount: parseInt(data. householdCount || data.household_count || 1),
      allocationPct: parseFloat(data.allocationPct || data.allocation_pct || 0),

      // Timestamps
      lastUpdate: data.lastUpdate || data.updatedAt || Date.now(),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null
    });
  }

  /**
   * Convert to server format
   */
  toServer() {
    return {
      houseId: this. id,
      valveId: this.valveId,
      address: this.address,
      householdCount: this.householdCount,
      allocationPct: this.allocationPct
    };
  }

  /**
   * Convert to Firebase format
   */
  toFirebase() {
    return {
      id: this.id,
      valveId: this.valveId,
      address: this.address,
      householdCount: this.householdCount,
      allocationPct: this. allocationPct
    };
  }

  /**
   * Get house information
   */
  info() {
    return {
      id: this. id,
      address: this.address,
      householdCount: this.householdCount,
      allocationPct: `${this.allocationPct. toFixed(1)}%`,
      timestamps: {
        lastUpdate: new Date(this.lastUpdate).toLocaleString(),
        created: this.createdAt ? new Date(this.createdAt).toLocaleString() : null,
        updated: this.updatedAt ? new Date(this.updatedAt).toLocaleString() : null
      }
    };
  }
}

/**
 * MEASUREMENT MODEL
 * For tank measurements/history
 */
export class Measurement {
  constructor(data) {
    Object.assign(this, {
      id: data.id,
      tankId: data.tankId || data.tank_id,
      distanceCm: parseFloat(data.distanceCm || data.distance_cm || 0),
      volumeLiters: parseFloat(data. volumeLiters || data.volume_liters || 0),
      levelPct: parseFloat(data.levelPct || data.level_pct || 0),
      timestamp: data.timestamp || new Date().toISOString()
    });
  }

  info() {
    return {
      id: this.id,
      distance: `${this.distanceCm. toFixed(1)} cm`,
      volume: `${this.volumeLiters. toFixed(0)} L`,
      level: `${this.levelPct.toFixed(1)}%`,
      time: new Date(this.timestamp).toLocaleString()
    };
  }
}

/**
 * ALERT MODEL
 * For system alerts
 */
export class Alert {
  constructor(data) {
    Object.assign(this, {
      id: data.id,
      tankId: data.tankId || data.tank_id || null,
      valveId: data.valveId || data.valve_id || null,
      alertType: data.alertType || data.alert_type,
      severity: data.severity, // INFO, WARNING, CRITICAL
      message: data.message,
      acknowledged: data.acknowledged || false,
      acknowledgedAt: data.acknowledgedAt || data.acknowledged_at || null,
      createdAt: data.createdAt || data.created_at || new Date(). toISOString()
    });
  }

  /**
   * Acknowledge alert
   */
  acknowledge() {
    this.acknowledged = true;
    this.acknowledgedAt = new Date().toISOString();
  }

  /**
   * Get alert information
   */
  info() {
    return {
      id: this.id,
      type: this.alertType,
      severity: this.severity,
      message: this.message,
      acknowledged: this.acknowledged,
      timestamps: {
        created: new Date(this.createdAt).toLocaleString(),
        acknowledged: this.acknowledgedAt ? new Date(this.acknowledgedAt). toLocaleString() : null
      }
    };
  }

  /**
   * Get alert color based on severity
   */
  getSeverityColor() {
    switch (this.severity) {
      case 'CRITICAL':
        return '#c62828'; // Dark red
      case 'WARNING':
        return '#f57c00'; // Orange
      case 'INFO':
      default:
        return '#1976d2'; // Blue
    }
  }
}

/**
 * DEVICE MODEL
 * For IoT devices/sensors
 */
export class Device {
  constructor(data) {
    Object.assign(this, {
      id: data.id || data.deviceId,
      name: data.name || 'Device',
      type: data.type, // ultrasonic, flow, pressure, etc.
      tankId: data.tankId || data.tank_id || null,
      valveId: data.valveId || data.valve_id || null,
      status: data.status || 'ACTIVE', // ACTIVE, OFFLINE, ERROR
      batteryLevel: parseFloat(data.batteryLevel || data.battery_level || 100),
      signalStrength: data.signalStrength || data.signal_strength || 0,
      lastReading: data.lastReading || data.last_reading || null,
      lastUpdate: data.lastUpdate || data.updated_at || Date.now(),
      createdAt: data. createdAt || data.created_at || null
    });
  }

  /**
   * Get device information
   */
  info() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      status: this.status,
      battery: `${this.batteryLevel}%`,
      signal: `${this.signalStrength}%`,
      lastUpdate: new Date(this.lastUpdate).toLocaleString()
    };
  }

  /**
   * Get device status color
   */
  getStatusColor() {
    if (this.status === 'ACTIVE') return '#2e7d32'; // Green
    if (this.status === 'OFFLINE') return '#f57c00'; // Orange
    if (this.status === 'ERROR') return '#c62828'; // Red
    return '#808080'; // Gray
  }
}

/**
 * NETWORK DISTRIBUTION MODEL
 * For network calculation results
 */
export class NetworkDistribution {
  constructor(data) {
    Object.assign(this, {
      tankId: data.tankId,
      sourceFlowLpm: data.sourceFlowLpm,
      sourcePressureBar: data.sourcePressureBar,
      valves: data.valves || {},
      houses: data.houses || {},
      summary: data.summary || {},
      timestamp: data.timestamp || new Date(). toISOString()
    });
  }

  /**
   * Get distribution summary
   */
  getSummary() {
    return {
      tankId: this.tankId,
      sourceFlow: `${this.sourceFlowLpm. toFixed(2)} LPM`,
      sourcePressure: `${this.sourcePressureBar.toFixed(2)} bar`,
      valvesProcessed: Object.keys(this.valves). length,
      housesSupplied: Object.keys(this.houses).length,
      totalFlowDistributed: `${this.summary.totalFlowDistributed?. toFixed(2) || 0} LPM`,
      totalHouseholds: this.summary.totalHouseholds || 0
    };
  }
}

/**
 * USER MODEL
 * For user management (optional)
 */
export class User {
  constructor(data) {
    Object.assign(this, {
      id: data.id || data.userId,
      name: data.name || 'User',
      email: data.email,
      role: data.role || 'operator', // admin, manager, operator
      status: data. status || 'active',
      createdAt: data. createdAt || null
    });
  }

  /**
   * Check if user is admin
   */
  isAdmin() {
    return this.role === 'admin';
  }

  /**
   * Get user info
   */
  info() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      status: this.status
    };
  }
}