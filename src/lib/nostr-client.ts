import type { NostrEvent, NostrFilter, PublishResult, NostrPublisher } from './types';

/**
 * Nostr client subscription handlers
 */
export interface SubscriptionHandlers {
  onEvent: (event: NostrEvent) => void;
  onEose?: () => void;
  onError?: (error: Error) => void;
}

/**
 * Simple Nostr WebSocket client
 */
export class NostrClient {
  private ws: WebSocket | null = null;
  private subscriptions = new Map<string, SubscriptionHandlers>();
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private messageQueue: string[] = [];
  private isConnecting = false;

  constructor(private relayUrl: string) {}

  /**
   * Connect to the relay
   */
  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    if (this.isConnecting) {
      return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            clearInterval(checkInterval);
            resolve();
          }
        }, 50);
      });
    }

    this.isConnecting = true;

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.relayUrl);

        this.ws.onopen = () => {
          console.log(`[Nostr] Connected to ${this.relayUrl}`);
          this.isConnecting = false;
          
          // Send queued messages
          while (this.messageQueue.length > 0) {
            const msg = this.messageQueue.shift();
            if (msg && this.ws?.readyState === WebSocket.OPEN) {
              this.ws.send(msg);
            }
          }
          
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error('[Nostr] WebSocket error:', error);
          this.isConnecting = false;
          reject(new Error('WebSocket connection failed'));
        };

        this.ws.onclose = () => {
          console.log('[Nostr] Disconnected');
          this.isConnecting = false;
          this.scheduleReconnect();
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  /**
   * Handle incoming messages
   */
  private handleMessage(data: string): void {
    try {
      const message = JSON.parse(data);
      const [type, subId, event] = message;

      if (type === 'EVENT') {
        const handlers = this.subscriptions.get(subId);
        if (handlers) {
          handlers.onEvent(event as NostrEvent);
        }
      } else if (type === 'EOSE') {
        const handlers = this.subscriptions.get(subId);
        if (handlers?.onEose) {
          handlers.onEose();
        }
      } else if (type === 'NOTICE') {
        console.warn('[Nostr] Notice:', event);
      }
    } catch (error) {
      console.error('[Nostr] Failed to parse message:', error);
    }
  }

  /**
   * Subscribe to events
   */
  subscribe(
    filters: NostrFilter[],
    handlers: SubscriptionHandlers
  ): () => void {
    const subId = this.generateSubId();
    this.subscriptions.set(subId, handlers);

    const message = JSON.stringify(['REQ', subId, ...filters]);
    
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(message);
    } else {
      this.messageQueue.push(message);
      this.connect().catch((error) => {
        console.error('[Nostr] Failed to connect:', error);
        if (handlers.onError) {
          handlers.onError(error as Error);
        }
      });
    }

    // Return unsubscribe function
    return () => {
      this.subscriptions.delete(subId);
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(['CLOSE', subId]));
      }
    };
  }

  /**
   * Query once and close
   */
  async queryOnce(filters: NostrFilter[]): Promise<NostrEvent[]> {
    const events: NostrEvent[] = [];

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        unsubscribe();
        resolve(events);
      }, 10000); // 10s timeout

      const unsubscribe = this.subscribe(filters, {
        onEvent: (event) => {
          events.push(event);
        },
        onEose: () => {
          clearTimeout(timeout);
          unsubscribe();
          resolve(events);
        },
        onError: (error) => {
          clearTimeout(timeout);
          unsubscribe();
          reject(error);
        },
      });
    });
  }

  /**
   * Publish an event
   */
  async publish(event: NostrEvent): Promise<PublishResult> {
    if (this.ws?.readyState !== WebSocket.OPEN) {
      return {
        ok: false,
        error: new Error('WebSocket is not connected'),
      };
    }

    try {
      const message = JSON.stringify(['EVENT', event]);
      this.ws.send(message);
      
      return {
        ok: true,
        eventId: event.id,
      };
    } catch (error) {
      return {
        ok: false,
        error: error as Error,
      };
    }
  }

  /**
   * Generate subscription ID
   */
  private generateSubId(): string {
    return `sub_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Schedule reconnection
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    this.reconnectTimeout = setTimeout(() => {
      console.log('[Nostr] Attempting to reconnect...');
      this.connect().catch((error) => {
        console.error('[Nostr] Reconnection failed:', error);
      });
    }, 3000);
  }

  /**
   * Close connection
   */
  close(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }
    
    this.subscriptions.clear();
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

/**
 * Multi-relay client pool
 */
export class NostrPool implements NostrPublisher {
  private clients = new Map<string, NostrClient>();

  constructor(private relayUrls: string[]) {
    for (const url of relayUrls) {
      this.clients.set(url, new NostrClient(url));
    }
  }

  /**
   * Connect to all relays
   */
  async connect(): Promise<void> {
    const promises = Array.from(this.clients.values()).map((client) =>
      client.connect().catch((error) => {
        console.error('[Nostr Pool] Failed to connect to relay:', error);
      })
    );
    await Promise.allSettled(promises);
  }

  /**
   * Subscribe to all relays
   */
  subscribe(
    filters: NostrFilter[],
    handlers: SubscriptionHandlers
  ): () => void {
    const unsubscribers = Array.from(this.clients.values()).map((client) =>
      client.subscribe(filters, handlers)
    );

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }

  /**
   * Query all relays once
   */
  async queryOnce(filters: NostrFilter[]): Promise<NostrEvent[]> {
    const promises = Array.from(this.clients.values()).map((client) =>
      client.queryOnce(filters).catch((error) => {
        console.error('[Nostr Pool] Query failed:', error);
        return [] as NostrEvent[];
      })
    );

    const results = await Promise.allSettled(promises);
    const events: NostrEvent[] = [];
    const seen = new Set<string>();

    for (const result of results) {
      if (result.status === 'fulfilled') {
        for (const event of result.value) {
          if (!seen.has(event.id)) {
            seen.add(event.id);
            events.push(event);
          }
        }
      }
    }

    return events;
  }

  /**
   * Publish an event to all relays
   */
  async publish(event: NostrEvent): Promise<PublishResult> {
    const promises = Array.from(this.clients.values()).map((client) =>
      client.publish(event)
    );

    const results = await Promise.allSettled(promises);
    
    // Check if at least one relay succeeded
    let successCount = 0;
    let lastError: Error | undefined;

    for (const result of results) {
      if (result.status === 'fulfilled') {
        if (result.value.ok) {
          successCount++;
        } else if (result.value.error) {
          lastError = result.value.error;
        }
      } else {
        lastError = result.reason as Error;
      }
    }

    if (successCount > 0) {
      return {
        ok: true,
        eventId: event.id,
      };
    }

    return {
      ok: false,
      error: lastError || new Error('Failed to publish to any relay'),
    };
  }

  /**
   * Close all connections
   */
  close(): void {
    for (const client of this.clients.values()) {
      client.close();
    }
    this.clients.clear();
  }
}