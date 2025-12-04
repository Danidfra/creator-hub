import { useState, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { SimpleSigner, createEventTemplate } from '@/lib/nostr-signer';
import type {
  NewCreativeItemInput,
  PublishResult
} from '@/lib/types';
import { toError } from '@/lib/error-utils';

const PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f';

export interface UsePublishCreativeItemResult {
  publish: (input: NewCreativeItemInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

/**
 * Hook to publish creative lab items (kind 30023 - long-form)
 */
export function usePublishCreativeItem(): UsePublishCreativeItemResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewCreativeItemInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const signer = new SimpleSigner({ pubkey: PUBKEY });
      
      // Get shared pool from homeStore
      const pool = homeStore.getPublisher();
      
      if (!pool) {
        throw new Error('Nostr pool not initialized. Please wait for connection.');
      }

      // Create long-form content
      const content = `# ${input.title}

${input.content}`;

      // Create event tags
      const tags = [
        ['d', `creative_${Date.now()}`], // Unique identifier
        ['title', input.title],
      ];

      // Add type as tag
      if (input.type) {
        tags.push(['t', input.type]);
      }

      // Add additional tags
      if (input.tags) {
        input.tags.forEach(tag => {
          tags.push(['t', tag]);
        });
      }

      // Create and sign event (kind 30023 is long-form content)
      const eventTemplate = createEventTemplate(30023, content, tags);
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