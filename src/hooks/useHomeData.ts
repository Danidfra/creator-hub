import { useSyncExternalStore, useEffect, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { mapArtistProfileToCreatorProfile } from '@/lib/profile-utils';
import { CREATOR_PUBKEY, DEFAULT_RELAYS } from '@/lib/config';
import type { UseHomeDataResult, FanHubPreview, ArtistProfile, CreatorProfile } from '@/lib/types';

/**
 * Hook to get all home page data from Nostr
 */
export function useHomeData(): UseHomeDataResult {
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

  // Derive UI-ready data from state
  const {
    creatorProfile,
    worksById,
    updatesById,
    creativeLabById,
    moodboardsById,
    gearById,
    pollsById,
    questionsById,
    fanMessagesById,
    isLoading,
    isError,
    error,
  } = state;

  // Featured works (works with featured tag, sorted by date)
  const featuredWorks = Object.values(worksById)
    .filter((work) => work.featured)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  // Latest works (most recent, not featured)
  const latestWorks = Object.values(worksById)
    .filter((work) => !work.featured)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  // Latest updates (most recent)
  const latestUpdates = Object.values(updatesById)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  // Creative lab highlights (pick 3 most recent)
  const creativeLabHighlights = Object.values(creativeLabById)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  // Moodboard preview (get up to 3 moodboards)
  const moodboardPreview = Object.values(moodboardsById)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  // Gear highlights (get up to 3 items)
  const gearHighlights = Object.values(gearById)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  // FanHub preview
  const fanhubPreview: FanHubPreview = {
    latestQuestion: Object.values(questionsById)
      .sort((a, b) => b.createdAt - a.createdAt)[0],
    latestFanMessage: Object.values(fanMessagesById)
      .sort((a, b) => b.createdAt - a.createdAt)[0],
    activePoll: Object.values(pollsById)
      .sort((a, b) => b.createdAt - a.createdAt)[0],
  };

  // Map creator profile (ALWAYS from CREATOR_PUBKEY) to UI-friendly format
  const mappedCreatorProfile: CreatorProfile | null = creatorProfile
    ? mapArtistProfileToCreatorProfile(creatorProfile)
    : null;

  return {
    isLoading,
    isError,
    error,
    profile: mappedCreatorProfile, // This is ALWAYS the app creator, never the logged-in user
    featuredWorks,
    latestWorks,
    latestUpdates,
    creativeLabHighlights,
    moodboardPreview,
    gearHighlights,
    fanhubPreview,
    refresh,
  };
}
