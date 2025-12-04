import { useState, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { SimpleSigner, createEventTemplate } from '@/lib/nostr-signer';
import type {
  NewWorkInput,
  PublishResult
} from '@/lib/types';
import { toError } from '@/lib/error-utils';

const PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f';

export interface UsePublishWorkResult {
  publish: (input: NewWorkInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

/**
 * Hook to publish work events (kind 31001)
 */
export function usePublishWork(): UsePublishWorkResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewWorkInput): Promise<PublishResult> => {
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
        ['d', `work_${Date.now()}`], // Unique identifier
        ['title', input.title],
        ['category', input.category],
      ];

      if (input.subtitle) {
        tags.push(['subtitle', input.subtitle]);
      }

      if (input.description) {
        tags.push(['description', input.description]);
      }

      if (input.coverImage) {
        tags.push(['image', input.coverImage]);
      }

      if (input.releaseDate) {
        tags.push(['published_at', input.releaseDate]);
      }

      if (input.featured) {
        tags.push(['featured', 'true']);
        tags.push(['t', 'featured']); // Also add as tag for filtering
      }

      // Add tags
      if (input.tags) {
        input.tags.forEach(tag => {
          tags.push(['t', tag]);
        });
      }

      // Create and sign event
      const eventTemplate = createEventTemplate(31001, '', tags);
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