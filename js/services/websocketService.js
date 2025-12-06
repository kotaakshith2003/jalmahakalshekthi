// ============================================================================
//                          websocketService.js
//              WebSocket Real-Time Live Data Integration
//    Connects to: server.js WebSocket Server (Express ws)
// ============================================================================

import { updateConnectionStatus, toast } from '../utils.js';

class WebSocketService {
  constructor() {
    this.ws = null;
    this.url = `ws://${window.location.hostname}:3000`;
    this.clientId = null;
    this. subscriptions = new Set();
    this.listeners = {};
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
  }

  /**
   * Connect to WebSocket server
   */
  async connect() {
    return new Promise((resolve, reject) => {
      try {
        console.log(`🔗 Connecting to WebSocket: ${this.url}`);
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('✅ WebSocket Connected');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          updateConnectionStatus(true);
          resolve(true);
        };

        this.ws.onmessage = (event) => {
          this._handleMessage(JSON.parse(event.data));
        };

        this.ws. onerror = (error) => {
          console.error('❌ WebSocket Error:', error);
          this.isConnected = false;
          updateConnectionStatus(false);
          reject(error);
        };

        this.ws.onclose = () => {
          console.warn('⚠️ WebSocket Disconnected');
          this.isConnected = false;
          updateConnectionStatus(false);
          this._attemptReconnect();
        };

        setTimeout(() => {
          if (! this.isConnected) reject(new Error('Connection timeout'));
        }, 10000);

      } catch (error) {
        console.error('❌ WebSocket creation failed:', error);
        reject(error);
      }
    });
  }

  /**
   * Handle incoming messages
   */
  _handleMessage(data) {
    const { type, action, channel, data: payload } = data;
    console.log(`📨 WS: ${type}`, payload);

    switch (type) {
      case 'connection':
        this. clientId = data.clientId;
        console.log(`🆔 Client ID: ${this.clientId}`);
        break;
      case 'subscription':
        console.log(`📡 Subscribed to: ${channel}`);
        break;
      case 'tanks_update':
        this._emit('tanks_update', payload);
        break;
      case 'valves_update':
        this._emit('valves_update', payload);
        break;
      case 'pipelines_update':
        this._emit('pipelines_update', payload);
        break;
      case 'alerts_update':
        this._emit('alerts_update', payload);
        break;
      case 'pong':
        console.log('💓 Pong OK');
        break;
      case 'error':
        console.error('❌ Server Error:', data. message);
        toast(`❌ ${data.message}`);
        break;
    }
  }

  /**
   * Subscribe to channel
   */
  subscribe(channel, payload = {}) {
    if (!this.isConnected) {
      setTimeout(() => this.subscribe(channel, payload), 1000);
      return;
    }

    const message = {
      type: 'subscription',
      action: `subscribe_${channel}`,
      payload
    };

    console.log(`🔔 Subscribing to: ${channel}`);
    this. ws.send(JSON.stringify(message));
    this.subscriptions.add(channel);
  }

  /**
   * Unsubscribe from channel
   */
  unsubscribe(channel) {
    if (!this.isConnected) return;
    const message = { type: 'subscription', action: 'unsubscribe', payload: { channel } };
    console.log(`🔕 Unsubscribing from: ${channel}`);
    this.ws.send(JSON.stringify(message));
    this.subscriptions.delete(channel);
  }

  /**
   * Subscribe to tank updates
   */
  subscribeTanks(callback) {
    this.on('tanks_update', (data) => {
      console.log('💧 Tank Update:', data);
      callback(data);
    });
    this.subscribe('tanks');
  }

  /**
   * Subscribe to valve updates
   */
  subscribeValves(callback, tankId = null) {
    this.on('valves_update', (data) => {
      console.log('🚰 Valve Update:', data);
      callback(data);
    });
    this.subscribe('valves', { tankId });
  }

  /**
   * Subscribe to alerts
   */
  subscribeAlerts(callback) {
    this.on('alerts_update', (data) => {
      console. log('🚨 Alert Update:', data);
      if (data.message) toast(`⚠️ ${data. message}`);
      callback(data);
    });
    this. subscribe('alerts');
  }

  /**
   * Subscribe to pipelines
   */
  subscribePipelines(callback) {
    this.on('pipelines_update', (data) => {
      console.log('🔧 Pipeline Update:', data);
      callback(data);
    });
    this.subscribe('pipelines');
  }

  /**
   * Subscribe to all channels
   */
  subscribeToAll(callbacks = {}) {
    if (callbacks.onTankUpdate) this.subscribeTanks(callbacks. onTankUpdate);
    if (callbacks.onValveUpdate) this.subscribeValves(callbacks.onValveUpdate);
    if (callbacks.onAlertUpdate) this. subscribeAlerts(callbacks.onAlertUpdate);
    if (callbacks.onPipelineUpdate) this.subscribePipelines(callbacks.onPipelineUpdate);
  }

  /**
   * Unsubscribe from all
   */
  unsubscribeFromAll() {
    this. subscriptions.forEach(channel => this.unsubscribe(channel));
  }

  /**
   * Add listener
   */
  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  /**
   * Remove listener
   */
  off(event, callback) {
    if (! this.listeners[event]) return;
    this.listeners[event] = this. listeners[event].filter(cb => cb !== callback);
  }

  /**
   * Emit event
   */
  _emit(event, data) {
    if (! this.listeners[event]) return;
    this.listeners[event]. forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`❌ Error in ${event}:`, error);
      }
    });
  }

  /**
   * Ping server
   */
  ping() {
    if (! this.isConnected) return;
    this.ws.send(JSON.stringify({ type: 'ping' }));
  }

  /**
   * Start heartbeat
   */
  startHeartbeat(interval = 30000) {
    setInterval(() => {
      if (this.isConnected) this.ping();
    }, interval);
  }

  /**
   * Reconnect logic
   */
  _attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('❌ Max reconnection attempts reached');
      toast('❌ Connection lost. Please refresh.');
      return;
    }

    this.reconnectAttempts++;
    console.log(`🔄 Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      this.connect().catch(error => console.error('Reconnection failed:', error));
    }, this.reconnectDelay * this.reconnectAttempts);
  }

  /**
   * Disconnect
   */
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.isConnected = false;
      console.log('🔌 WebSocket Disconnected');
    }
  }

  /**
   * Get status
   */
  getStatus() {
    return {
      connected: this.isConnected,
      clientId: this.clientId,
      subscriptions: Array.from(this.subscriptions),
      readyState: this.ws ?  this.ws.readyState : null
    };
  }
}

export const WebSocketServiceInstance = new WebSocketService();
export { WebSocketService };