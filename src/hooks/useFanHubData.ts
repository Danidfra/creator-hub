import { useSyncExternalStore, useEffect, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import type { FanHubPreview } from '@/lib/types';

/**
 * Configuration - in a real app, this would come from settings or environment
 */
const ARTIST_PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f'; // Your test pubkey
const RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
];

export interface UseFanHubDataResult {
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  questions: FanHubPreview["latestQuestion"][];
  fanMessages: FanHubPreview["latestFanMessage"][];
  polls: FanHubPreview["activePoll"][];
  refresh: () => void;
}

/**
 * Hook to get fan hub data from the home store
 */
export function useFanHubData(): UseFanHubDataResult {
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

  // Derive fan hub data from state
  const { questionsById, fanMessagesById, pollsById, isLoading, isError, error } = state;

  const questions = Object.values(questionsById)
    .sort((a, b) => b.createdAt - a.createdAt);

  const fanMessages = Object.values(fanMessagesById)
    .sort((a, b) => b.createdAt - a.createdAt);

  const polls = Object.values(pollsById)
    .sort((a, b) => b.createdAt - a.createdAt);

  return {
    isLoading,
    isError,
    error,
    questions,
    fanMessages,
    polls,
    refresh,
  };
}