import { useSyncExternalStore, useEffect, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { CREATOR_PUBKEY, DEFAULT_RELAYS } from '@/lib/config';
import type { UpdateNote } from '@/lib/types';

export interface UseUpdatesDataResult {
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  updates: UpdateNote[];
  refresh: () => void;
}

/**
 * Hook to get updates data from the home store
 */
export function useUpdatesData(): UseUpdatesDataResult {
  // Initialize store on mount
  useEffect(() => {
    homeStore.init({
      artistPubkey: CREATOR_PUBKEY,
      relays: DEFAULT_RELAYS,
    });

    homeStore.acquire();

    return () => {
      homeStore.release();
    };
  }, []);

  // Subscribe to store changes
  const state = useSyncExternalStore(
    (callback) => homeStore.subscribe(callback),
    () => homeStore.getState()
  );

  // Refresh function
  const refresh = useCallback(() => {
    homeStore.refresh();
  }, []);

  // Derive updates data from state
  const { updatesById, isLoading, isError, error } = state;

  const updates = Object.values(updatesById)
    .sort((a, b) => b.createdAt - a.createdAt);

  return {
    isLoading,
    isError,
    error,
    updates,
    refresh,
  };
}