import { useState, useEffect, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import type { ArtistProfile } from '@/lib/types';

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
    getRelays?(): Promise<{ [url: string]: { read: boolean; write: boolean } }>;
    nip04?: {
      encrypt(pubkey: string, plaintext: string): Promise<string>;
      decrypt(pubkey: string, ciphertext: string): Promise<string>;
    };
  };
}

declare const window: NostrWindow;

/**
 * Auth state interface
 */
export interface AuthState {
  isAuthenticated: boolean;
  pubkey: string | null;
  profile: ArtistProfile | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Auth hook result
 */
export interface UseAuthResult extends AuthState {
  login: () => Promise<void>;
  logout: () => void;
  hasNostrExtension: boolean;
}

const AUTH_STORAGE_KEY = 'creator-hub-auth';

/**
 * Hook for Nostr authentication using NIP-07 browser extension
 */
export function useAuth(): UseAuthResult {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    pubkey: null,
    profile: null,
    isLoading: true,
    error: null,
  });

  const hasNostrExtension = typeof window !== 'undefined' && !!window.nostr;

  /**
   * Load profile from homeStore
   */
  const loadProfile = useCallback((pubkey: string) => {
    // Subscribe to homeStore to get profile updates
    const unsubscribe = homeStore.subscribe(() => {
      const storeState = homeStore.getState();
      if (storeState.profile && storeState.profile.pubkey === pubkey) {
        setState(prev => ({
          ...prev,
          profile: storeState.profile || null,
          isLoading: false,
        }));
      }
    });

    // Get current profile
    const storeState = homeStore.getState();
    if (storeState.profile && storeState.profile.pubkey === pubkey) {
      setState(prev => ({
        ...prev,
        profile: storeState.profile || null,
        isLoading: false,
      }));
    }

    return unsubscribe;
  }, []);

  /**
   * Login with NIP-07 extension
   */
  const login = useCallback(async () => {
    if (!window.nostr) {
      setState(prev => ({
        ...prev,
        error: new Error('Nostr extension not found. Please install a Nostr browser extension like Alby or nos2x.'),
        isLoading: false,
      }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Get public key from extension
      const pubkey = await window.nostr.getPublicKey();

      // Save to localStorage
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ pubkey }));

      // Initialize homeStore with user's pubkey
      homeStore.init({
        artistPubkey: pubkey,
        relays: [
          'wss://relay.damus.io',
          'wss://relay.nostr.band',
          'wss://nos.lol',
        ],
      });

      homeStore.acquire();

      // Load profile
      loadProfile(pubkey);

      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        pubkey,
        isLoading: false,
      }));
    } catch (error) {
      console.error('[Auth] Login failed:', error);
      setState(prev => ({
        ...prev,
        error: error as Error,
        isLoading: false,
      }));
    }
  }, [loadProfile]);

  /**
   * Logout
   */
  const logout = useCallback(() => {
    // Clear localStorage
    localStorage.removeItem(AUTH_STORAGE_KEY);

    // Release homeStore
    homeStore.release();

    // Reset state
    setState({
      isAuthenticated: false,
      pubkey: null,
      profile: null,
      isLoading: false,
      error: null,
    });
  }, []);

  /**
   * Check for existing session on mount
   */
  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!stored) {
          setState(prev => ({ ...prev, isLoading: false }));
          return;
        }

        const { pubkey } = JSON.parse(stored);
        if (!pubkey) {
          setState(prev => ({ ...prev, isLoading: false }));
          return;
        }

        // Verify extension is still available
        if (window.nostr) {
          try {
            const currentPubkey = await window.nostr.getPublicKey();
            if (currentPubkey !== pubkey) {
              // Different key, clear session
              logout();
              return;
            }
          } catch (error) {
            // Extension denied access, clear session
            logout();
            return;
          }
        }

        // Initialize homeStore
        homeStore.init({
          artistPubkey: pubkey,
          relays: [
            'wss://relay.damus.io',
            'wss://relay.nostr.band',
            'wss://nos.lol',
          ],
        });

        homeStore.acquire();

        // Load profile
        const unsubscribe = loadProfile(pubkey);

        setState(prev => ({
          ...prev,
          isAuthenticated: true,
          pubkey,
        }));

        return () => {
          unsubscribe();
        };
      } catch (error) {
        console.error('[Auth] Session check failed:', error);
        logout();
      }
    };

    checkExistingSession();
  }, [login, logout, loadProfile]);

  return {
    ...state,
    login,
    logout,
    hasNostrExtension,
  };
}
