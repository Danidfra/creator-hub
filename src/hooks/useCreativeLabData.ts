import { useSyncExternalStore, useEffect, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { CREATOR_PUBKEY, DEFAULT_RELAYS } from '@/lib/config';
import type { CreativeLabHighlight, MoodboardPreview, GearItem } from '@/lib/types';

export interface UseCreativeLabDataResult {
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  creativeItems: CreativeLabHighlight[];
  moodboards: MoodboardPreview[];
  gear: GearItem[];
  refresh: () => void;
}

/**
 * Hook to get creative lab data from the home store
 */
export function useCreativeLabData(): UseCreativeLabDataResult {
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

  // Derive creative lab data from state
  const { creativeLabById, moodboardsById, gearById, isLoading, isError, error } = state;

  const creativeItems = Object.values(creativeLabById)
    .sort((a, b) => b.createdAt - a.createdAt);

  const moodboards = Object.values(moodboardsById)
    .sort((a, b) => b.createdAt - a.createdAt);

  const gear = Object.values(gearById)
    .sort((a, b) => b.createdAt - a.createdAt);

  return {
    isLoading,
    isError,
    error,
    creativeItems,
    moodboards,
    gear,
    refresh,
  };
}