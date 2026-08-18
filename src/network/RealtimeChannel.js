/**
 * Real-time Multi-User Live Broadcast Channel for Qixi Star Wishes
 * Connects online visitors globally via Public MQTT over WebSockets
 * Features BroadcastChannel synchronization and LocalStorage offline persistence
 */
import mqtt from 'mqtt';

const MQTT_BROKER_URL = 'wss://broker.emqx.io:8084/mqtt';
const TOPIC_GLOBAL_WISHES = 'qixi/wishes/v2/stream';
const LOCAL_STORAGE_KEY = 'qixi_live_wishes_cache_v2';
const CLIENT_ID = 'qixi_user_' + Math.random().toString(36).substring(2, 10);

export class RealtimeChannel {
  constructor(options = {}) {
    this.onWishCallback = options.onWish || null;
    this.onOnlineCountCallback = options.onOnlineCount || null;
    this.client = null;
    this.isConnected = false;
    this.broadcastChannel = null;
    this.processedMessageIds = new Set();

    this.initBroadcastChannel();
    this.initMqtt();
  }

  initBroadcastChannel() {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        this.broadcastChannel = new BroadcastChannel('qixi_local_wishes');
        this.broadcastChannel.onmessage = (event) => {
          if (event.data && event.data.type === 'NEW_WISH') {
            this.handleIncomingWish(event.data.payload, false);
          }
        };
      }
    } catch (e) {
      console.warn('[Realtime] BroadcastChannel unsupported:', e);
    }
  }

  initMqtt() {
    try {
      this.client = mqtt.connect(MQTT_BROKER_URL, {
        clientId: CLIENT_ID,
        clean: true,
        connectTimeout: 5000,
        reconnectPeriod: 6000,
        keepalive: 30
      });

      this.client.on('connect', () => {
        this.isConnected = true;
        console.log('[Realtime] Connected to Global Wishes Stream as', CLIENT_ID);
        this.client.subscribe(TOPIC_GLOBAL_WISHES, { qos: 0 }, (err) => {
          if (err) console.warn('[Realtime] Subscribe error:', err);
        });
      });

      this.client.on('message', (topic, payload) => {
        try {
          if (topic === TOPIC_GLOBAL_WISHES) {
            const data = JSON.parse(payload.toString());
            this.handleIncomingWish(data, true);
          }
        } catch (e) {
          console.warn('[Realtime] Failed to parse message:', e);
        }
      });

      this.client.on('error', (err) => {
        console.warn('[Realtime] MQTT Error:', err.message);
      });

      this.client.on('offline', () => {
        this.isConnected = false;
      });
    } catch (e) {
      console.warn('[Realtime] MQTT Connection setup failed:', e);
    }
  }

  handleIncomingWish(wishData, fromRemote = true) {
    if (!wishData || !wishData.id) return;
    if (this.processedMessageIds.has(wishData.id)) return;
    this.processedMessageIds.add(wishData.id);

    // Save to local cache
    this.saveWishToLocalCache(wishData);

    if (this.onWishCallback) {
      this.onWishCallback(wishData, fromRemote);
    }
  }

  publishWish(wish) {
    const payload = {
      id: 'wish_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      senderId: CLIENT_ID,
      type: wish.type || 'pure_wish',
      story: wish.story || '',
      name: wish.name || '匿名的星愿人',
      content: wish.content || '愿天下有情人终成眷属。',
      time: wish.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now()
    };

    // 1. Process locally first
    this.handleIncomingWish(payload, false);

    // 2. Broadcast across browser tabs
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({ type: 'NEW_WISH', payload });
    }

    // 3. Publish to global online visitors via MQTT
    if (this.client && this.isConnected) {
      try {
        this.client.publish(TOPIC_GLOBAL_WISHES, JSON.stringify(payload), { qos: 0 });
      } catch (e) {
        console.warn('[Realtime] Publish failed:', e);
      }
    }

    return payload;
  }

  saveWishToLocalCache(wish) {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      let list = stored ? JSON.parse(stored) : [];
      list = list.filter(w => w.id !== wish.id);
      list.unshift(wish);
      if (list.length > 50) list = list.slice(0, 50);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      // Ignore quota errors
    }
  }

  getInitialCachedWishes() {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {}

    // Initial warm-up romantic seed wishes for first-time visitors
    return [
      {
        id: 'seed_1',
        type: 'pure_wish',
        story: '',
        name: '✨ 纯爱战神 007',
        content: '所爱隔山海，山海皆可平。七夕快乐！',
        time: '刚刚'
      },
      {
        id: 'seed_2',
        type: 'story_note',
        story: '牛郎织女·鹊桥相会',
        name: '🌙 执伞待月人',
        content: '金风玉露一相逢，便胜却人间无数。',
        time: '5分钟前'
      }
    ];
  }
}
