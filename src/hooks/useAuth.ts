import { useState, useEffect, useCallback, useRef } from 'react';
import { NostrPool } from '@/lib/nostr-client';
import { DEFAULT_RELAYS } from '@/lib/config';
import type { ArtistProfile } from '@/lib/types';
import { parseProfile } from '@/lib/parsers';

/**
 * Nostr Authentication Hook
 * 
 * This hook manages user authentication via NIP-07 browser extensions.
 * It handles:
 * - Login/logout with Nostr extension (window.nostr.getPublicKey)
 * - Session persistence via localStorage
 * - User profile fetching from Nostr relays
 * 
 * IMPORTANT: This is for the LOGGED-IN USER only, NOT the creator/app owner.
 * The creator's data is always fetched using CREATOR_PUBKEY from config.
 * 
 * Session Persistence:
 * - On login, the pubkey is saved to localStorage
 * - On page reload, the session is restored from localStorage WITHOUT calling getPublicKey()
 * - getPublicKey() is ONLY called when the user explicitly clicks "Login"
 * 
 * This prevents multiple permission prompts and keeps users logged in across reloads.
 */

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

const AUTH_STORAGE_KEY = 'filemonhub_auth_session';

/**
 * Hook for Nostr authentication using NIP-07 browser extension
 * 
 * This hook provides a centralized authentication state for the entire app.
 * All components should use this hook instead of calling window.nostr directly.
 */
export function useAuth(): UseAuthResult {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    pubkey: null,
    profile: null,
    isLoading: true,
    error: null,
  });

  const poolRef = useRef<NostrPool | null>(null);
  const profileUnsubRef = useRef<(() => void) | null>(null);
  const isInitializedRef = useRef(false);

  const hasNostrExtension = typeof window !== 'undefined' && !!window.nostr;

  /**
   * Fetch user profile from Nostr relays
   */
  const fetchUserProfile = useCallback((pubkey: string) => {
    // Clean up previous subscription
    if (profileUnsubRef.current) {
      profileUnsubRef.current();
      profileUnsubRef.current = null;
    }

    // Create a dedicated pool for user profile (separate from creator data)
    if (!poolRef.current) {
      poolRef.current = new NostrPool(DEFAULT_RELAYS);
    }

    // Subscribe to user's profile (kind 0)
    // FIXED: Pass handlers as an object with onEvent, onEose, onError
    const unsub = poolRef.current.subscribe(
      [{ kinds: [0], authors: [pubkey], limit: 1 }],
      {
        onEvent: (event) => {
          const profile = parseProfile(event);
          setState((prev) => ({
            ...prev,
            profile,
            isLoading: false,
          }));
        },
        onEose: () => {
          console.log('[Auth] User profile loaded');
        },
        onError: (error) => {
          console.error('[Auth] Failed to fetch user profile:', error);
          setState((prev) => ({
            ...prev,
            isLoading: false,
          }));
        },
      }
    );

    profileUnsubRef.current = unsub;
  }, []);

  /**
   * Login with NIP-07 extension
   * 
   * This is the ONLY place where window.nostr.getPublicKey() should be called.
   * It is triggered explicitly by the user clicking the "Login" button.
   */
  const login = useCallback(async () => {
    if (!window.nostr) {
      setState((prev) => ({
        ...prev,
        error: new Error('Nostr extension not found. Please install a Nostr browser extension like Alby or nos2x.'),
        isLoading: false,
      }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      // Request public key from extension (this is the ONLY permission prompt)
      const pubkey = await window.nostr.getPublicKey();

      // Save to localStorage for session persistence
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ 
        pubkey,
        timestamp: Date.now(),
      }));

      // Fetch user profile
      fetchUserProfile(pubkey);

      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        pubkey,
        isLoading: false,
      }));

      console.log('[Auth] Login successful:', pubkey.slice(0, 8) + '...');
    } catch (error) {
      console.error('[Auth] Login failed:', error);
      setState((prev) => ({
        ...prev,
        error: error as Error,
        isLoading: false,
      }));
    }
  }, [fetchUserProfile]);

  /**
   * Logout and clear session
   */
  const logout = useCallback(() => {
    console.log('[Auth] Logging out...');

    // Clear localStorage
    localStorage.removeItem(AUTH_STORAGE_KEY);

    // Clean up profile subscription
    if (profileUnsubRef.current) {
      profileUnsubRef.current();
      profileUnsubRef.current = null;
    }

    // Clean up pool
    if (poolRef.current) {
      poolRef.current.close();
      poolRef.current = null;
    }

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
   * Restore session from localStorage on mount
   * 
   * IMPORTANT: This does NOT call window.nostr.getPublicKey()
   * We trust the stored session and restore it silently.
   * This prevents permission prompts on every page load.
   */
  useEffect(() => {
    // Only run once on mount
    if (isInitializedRef.current) {
      return;
    }
    isInitializedRef.current = true;

    const restoreSession = () => {
      try {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        
        if (!stored) {
          // No session to restore
          setState((prev) => ({ ...prev, isLoading: false }));
          return;
        }

        const { pubkey, timestamp } = JSON.parse(stored);
        
        if (!pubkey) {
          // Invalid session data
          localStorage.removeItem(AUTH_STORAGE_KEY);
          setState((prev) => ({ ...prev, isLoading: false }));
          return;
        }

        // Optional: Check if session is too old (e.g., 30 days)
        const MAX_SESSION_AGE = 30 * 24 * 60 * 60 * 1000; // 30 days
        if (timestamp && Date.now() - timestamp > MAX_SESSION_AGE) {
          console.log('[Auth] Session expired, clearing...');
          localStorage.removeItem(AUTH_STORAGE_KEY);
          setState((prev) => ({ ...prev, isLoading: false }));
          return;
        }

        console.log('[Auth] Restoring session for:', pubkey.slice(0, 8) + '...');

        // Restore session WITHOUT calling getPublicKey()
        // We trust the stored pubkey
        setState((prev) => ({
          ...prev,
          isAuthenticated: true,
          pubkey,
          isLoading: false,
        }));

        // Fetch user profile
        fetchUserProfile(pubkey);
      } catch (error) {
        console.error('[Auth] Session restore failed:', error);
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    restoreSession();

    // Cleanup on unmount
    return () => {
      if (profileUnsubRef.current) {
        profileUnsubRef.current();
      }
      if (poolRef.current) {
        poolRef.current.close();
      }
    };
  }, [fetchUserProfile]);

  return {
    ...state,
    login,
    logout,
    hasNostrExtension,
  };
}
