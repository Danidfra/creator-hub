import { useState, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { Nip07Signer, createEventTemplate } from '@/lib/nostr-signer';
import { CREATOR_PUBKEY, getCreatorTag, isCreator } from '@/lib/config';
import { useAuth } from './useAuth';
import type {
  NewGearItemInput,
  PublishResult
} from '@/lib/types';
import { toError } from '@/lib/error-utils';

export interface UsePublishGearItemResult {
  publish: (input: NewGearItemInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

/**
 * Hook to publish gear events (kind 31003)
 * CREATOR-ONLY: Only the app owner can publish gear items
 */
export function usePublishGearItem(): UsePublishGearItemResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);
  const { pubkey } = useAuth();

  const publish = useCallback(async (input: NewGearItemInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      // PERMISSION CHECK: Only creator can publish gear items
      if (!isCreator(pubkey)) {
        throw new Error('Only the app owner can publish gear items.');
      }

      // Use NIP-07 signer for real signatures via browser extension
      const signer = new Nip07Signer();
      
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

      // REQUIRED: Add creator reference tag
      tags.push(getCreatorTag());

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
  }, [pubkey]);

  return {
    publish,
    isSubmitting,
    error,
    lastEventId,
  };
}