import { useSyncExternalStore, useEffect, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import type { CreativeLabHighlight, MoodboardPreview, GearItem } from '@/lib/types';

/**
 * Configuration - in a real app, this would come from settings or environment
 */
const ARTIST_PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f'; // Your test pubkey
const RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
];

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
      artistPubkey: ARTIST_PUBKEY,
      relays: RELAYS,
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