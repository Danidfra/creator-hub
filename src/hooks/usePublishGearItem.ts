import { useState, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { SimpleSigner, createEventTemplate } from '@/lib/nostr-signer';
import type {
  NewGearItemInput,
  PublishResult
} from '@/lib/types';
import { toError } from '@/lib/error-utils';

const PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f';

export interface UsePublishGearItemResult {
  publish: (input: NewGearItemInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

/**
 * Hook to publish gear events (kind 31003)
 */
export function usePublishGearItem(): UsePublishGearItemResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewGearItemInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const signer = new SimpleSigner({ pubkey: PUBKEY });
      
      // Get shared pool from homeStore
      const pool = homeStore.getPublisher();
      
      if (!pool) {
        throw new Error('Nostr pool not initialized. Please wait for connection.');
      }

      // Create event tags
      const tags = [
        ['d', `gear_${Date.now()}`], // Unique identifier
        ['name', input.name],
        ['category', input.category],
      ];

      if (input.description) {
        tags.push(['summary', input.description]); // Changed to 'summary' for consistency
      }

      if (input.image) {
        tags.push(['image', input.image]);
      }

      // Create and sign event
      const eventTemplate = createEventTemplate(31003, input.description || '', tags);
      const event = await signer.signEvent(eventTemplate);

      // OPTIMISTIC UPDATE: Add to cache immediately
      homeStore.addEventOptimistically(event);

      // Publish to relays
      const result = await pool.publish(event);

      if (result.ok) {
        setLastEventId(result.eventId || null);
      } else {
        setError(result.error || new Error('Failed to publish'));
      }

      // DO NOT close pool - it's shared!
      return result;

    } catch (e) {
      const error = toError(e);
      setError(error);
      return {
        ok: false,
        error,
      };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return {
    publish,
    isSubmitting,
    error,
    lastEventId,
  };
}