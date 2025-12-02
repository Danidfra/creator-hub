import { useSyncExternalStore, useEffect, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import type { UseHomeDataResult, FanHubPreview } from '@/lib/types';

/**
 * Configuration - in a real app, this would come from settings or environment
 */
const ARTIST_PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f'; // Your test pubkey
const RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
];

/**
 * Hook to get all home page data from Nostr
 */
export function useHomeData(): UseHomeDataResult {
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

  // Derive UI-ready data from state
  const {
    profile,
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

  // Map profile to artist profile
  const artistProfile = profile
    ? {
        pubkey: profile.pubkey,
        name: profile.name || 'Unknown Artist',
        tagline: profile.about?.split('\n')[0] || 'Artist and Creator',
        bio: profile.about || '',
        avatar: profile.picture || '',
        roles: [], // Could derive from profile metadata
        socialLinks: [], // Could derive from profile metadata
        timeline: [], // Would need separate events
      }
    : null;

  return {
    isLoading,
    isError,
    error,
    profile: artistProfile,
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
