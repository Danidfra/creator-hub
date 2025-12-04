import { useSyncExternalStore, useEffect, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { CREATOR_PUBKEY, DEFAULT_RELAYS } from '@/lib/config';
import type { WorkSummary, ArtistProfile, mapArtistProfileToCreatorProfile } from '@/lib/types';

export interface UseWorksDataResult {
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  profile: ArtistProfile | null;
  works: WorkSummary[];
  featuredWorks: WorkSummary[];
  latestWorks: WorkSummary[];
  refresh: () => void;
}

/**
 * Hook to get works data from the home store
 */
export function useWorksData(): UseWorksDataResult {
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

  // Derive works data from state
  const { worksById, profile, isLoading, isError, error } = state;

  const works = Object.values(worksById)
    .sort((a, b) => b.createdAt - a.createdAt);

  const featuredWorks = works
    .filter((work) => work.featured)
    .slice(0, 3);

  const latestWorks = works
    .filter((work) => !work.featured)
    .slice(0, 6);

  return {
    isLoading,
    isError,
    error,
    profile,
    works,
    featuredWorks,
    latestWorks,
    refresh,
  };
}