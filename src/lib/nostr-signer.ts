import type { NostrEvent } from './types';

/**
 * NIP-07 window.nostr interface
 */
interface NostrWindow extends Window {
  nostr?: {
    getPublicKey(): Promise<string>;
    signEvent(event: {
      kind: number;
      created_at: number;
      tags: string[][];
      content: string;
    }): Promise<{
      id: string;
      pubkey: string;
      created_at: number;
      kind: number;
      tags: string[][];
      content: string;
      sig: string;
    }>;
  };
}

declare const window: NostrWindow;

/**
 * Configuration for signing events
 */
interface SignerConfig {
  pubkey: string;
  privateKey?: string; // In production, this should be handled securely
}

/**
 * NIP-07 Signer - uses browser extension for real signatures
 */
export class Nip07Signer {
  /**
   * Sign a Nostr event using NIP-07 browser extension
   */
  async signEvent(event: Omit<NostrEvent, 'id' | 'sig' | 'pubkey'>): Promise<NostrEvent> {
    if (!window.nostr) {
      throw new Error('Nostr extension not found. Please install a Nostr browser extension like Alby or nos2x.');
    }

    try {
      // Sign with browser extension
      const signedEvent = await window.nostr.signEvent({
        kind: event.kind,
        created_at: event.created_at,
        tags: event.tags,
        content: event.content,
      });

      return signedEvent;
    } catch (error) {
      console.error('[Nip07Signer] Failed to sign event:', error);
      throw new Error('Failed to sign event. Please check your Nostr extension.');
    }
  }

  /**
   * Get the public key from extension
   */
  async getPubkey(): Promise<string> {
    if (!window.nostr) {
      throw new Error('Nostr extension not found');
    }

    return await window.nostr.getPublicKey();
  }

  /**
   * Check if NIP-07 extension is available
   */
  static isAvailable(): boolean {
    return typeof window !== 'undefined' && !!window.nostr;
  }
}

/**
 * Simple event signer for development/testing
 * DEPRECATED: Use Nip07Signer for production
 */
export class SimpleSigner {
  constructor(private config: SignerConfig) {}

  /**
   * Sign a Nostr event
   */
  async signEvent(event: Omit<NostrEvent, 'id' | 'sig'>): Promise<NostrEvent> {
    // For development, we'll create a mock signature
    // In production, this should use proper cryptographic signing
    
    const eventString = JSON.stringify([
      0,
      this.config.pubkey,
      event.created_at,
      event.kind,
      event.tags,
      event.content,
    ]);

    // Mock signature - replace with real crypto in production
    const id = await this.sha256(eventString);
    const sig = `mock_signature_${id}`;

    return {
      id,
      pubkey: this.config.pubkey,
      created_at: event.created_at,
      kind: event.kind,
      tags: event.tags,
      content: event.content,
      sig,
    };
  }

  /**
   * Simple SHA256 implementation (mock for development)
   */
  private async sha256(data: string): Promise<string> {
    // In a real implementation, use Web Crypto API
    const msgBuffer = new TextEncoder().encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Get the public key
   */
  getPubkey(): string {
    return this.config.pubkey;
  }
}

/**
 * Create a new event template
 */
export function createEventTemplate(
  kind: number,
  content: string,
  tags: string[][] = []
): Omit<NostrEvent, 'id' | 'sig' | 'pubkey'> {
  return {
    kind,
    content,
    tags,
    created_at: Math.floor(Date.now() / 1000),
  };
}

/**
 * Add standard tags to an event
 */
export function addStandardTags(
  event: Omit<NostrEvent, 'id' | 'sig' | 'pubkey'>,
  additionalTags: string[][] = []
): Omit<NostrEvent, 'id' | 'sig' | 'pubkey'> {
  return {
    ...event,
    tags: [...event.tags, ...additionalTags],
  };
}