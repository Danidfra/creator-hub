import { useState, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { Nip07Signer, createEventTemplate } from '@/lib/nostr-signer';
import { CREATOR_PUBKEY, getCreatorTag, isCreator } from '@/lib/config';
import { useAuth } from './useAuth';
import type {
  NewUpdateInput,
  NewQuestionInput,
  NewFanMessageInput,
  PublishResult
} from '@/lib/types';
import { toError } from '@/lib/error-utils';

export interface UsePublishUpdateResult {
  publish: (input: NewUpdateInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

export interface UsePublishQuestionResult {
  publish: (input: NewQuestionInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

export interface UsePublishFanMessageResult {
  publish: (input: NewFanMessageInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

/**
 * Hook to publish update/news events (kind 1)
 * CREATOR-ONLY: Only the app owner can publish updates
 */
export function usePublishUpdate(): UsePublishUpdateResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);
  const { pubkey } = useAuth();

  const publish = useCallback(async (input: NewUpdateInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      // PERMISSION CHECK: Only creator can publish updates
      if (!isCreator(pubkey)) {
        throw new Error('Only the app owner can publish updates.');
      }

      // Use NIP-07 signer for real signatures via browser extension
      const signer = new Nip07Signer();
      
      // Get shared pool from homeStore (reuses existing WebSocket connections)
      const pool = homeStore.getPublisher();
      
      if (!pool) {
        throw new Error('Nostr pool not initialized. Please wait for connection.');
      }

      // Create event tags
      const tags = [['t', 'update']];

      if (input.badge) {
        tags.push(['badge', input.badge]);
      }

      // REQUIRED: Add creator reference tag
      tags.push(getCreatorTag());

      // Create and sign event
      const eventTemplate = createEventTemplate(1, input.content, tags);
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

/**
 * Hook to publish Q&A questions (kind 1)
 * Fan/community content - uses logged-in user's pubkey via NIP-07
 */
export function usePublishQuestion(): UsePublishQuestionResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewQuestionInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Use NIP-07 signer for real user signatures
      if (!Nip07Signer.isAvailable()) {
        throw new Error('Please install a Nostr browser extension (like Alby or nos2x) to ask questions.');
      }

      const signer = new Nip07Signer();
      
      // Get shared pool from homeStore
      const pool = homeStore.getPublisher();
      
      if (!pool) {
        throw new Error('Nostr pool not initialized. Please wait for connection.');
      }

      // Create event tags
      const tags = [
        ['t', 'qa'],
        ['t', 'question'],
      ];

      // REQUIRED: Add creator reference tag to link this question to the app
      tags.push(getCreatorTag());

      // Create and sign event with logged-in user's key
      const eventTemplate = createEventTemplate(1, input.question, tags);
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

/**
 * Hook to publish fan messages (kind 1)
 * Fan/community content - uses logged-in user's pubkey via NIP-07
 */
export function usePublishFanMessage(): UsePublishFanMessageResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewFanMessageInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Use NIP-07 signer for real user signatures
      if (!Nip07Signer.isAvailable()) {
        throw new Error('Please install a Nostr browser extension (like Alby or nos2x) to post messages.');
      }

      const signer = new Nip07Signer();
      
      // Get shared pool from homeStore
      const pool = homeStore.getPublisher();
      
      if (!pool) {
        throw new Error('Nostr pool not initialized. Please wait for connection.');
      }

      // Create event tags
      const tags = [
        ['t', 'fan-wall'],
        ['t', 'message'],
      ];

      // REQUIRED: Add creator reference tag to link this message to the app
      tags.push(getCreatorTag());

      // Create and sign event with logged-in user's key
      const eventTemplate = createEventTemplate(1, input.content, tags);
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