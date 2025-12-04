import { useState, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { SimpleSigner, createEventTemplate } from '@/lib/nostr-signer';
import type {
  NewPollInput,
  VoteOnPollInput,
  PublishResult
} from '@/lib/types';
import { toError } from '@/lib/error-utils';

const PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f';

export interface UsePublishPollResult {
  publish: (input: NewPollInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

export interface UseVoteOnPollResult {
  vote: (input: VoteOnPollInput) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

/**
 * Hook to publish poll questions (kind 34189)
 */
export function usePublishPoll(): UsePublishPollResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewPollInput): Promise<PublishResult> => {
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
        ['d', `poll_${Date.now()}`], // Unique identifier
        ['poll-question', input.question],
      ];

      // Add poll options
      input.options.forEach((option, index) => {
        const key = String.fromCharCode(65 + index); // A, B, C, D...
        tags.push(['option', key, option]); // Changed from 'poll-option' to 'option'
      });

      if (input.endDate) {
        tags.push(['enddate', input.endDate.toString()]); // Changed from 'poll-end-time' to 'enddate'
      }

      // Create and sign event
      const eventTemplate = createEventTemplate(34189, input.question, tags);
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
 * Hook to vote on polls (kind 8879)
 */
export function useVoteOnPoll(): UseVoteOnPollResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const vote = useCallback(async (input: VoteOnPollInput): Promise<PublishResult> => {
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
        ['e', input.pollId], // Reference to poll event
        ['t', 'poll-vote'],
        ['option', input.optionKey], // Changed from 'poll-response' to 'option'
      ];

      // Create and sign event
      const eventTemplate = createEventTemplate(8879, input.optionKey, tags);
      const event = await signer.signEvent(eventTemplate);

      // OPTIMISTIC UPDATE: Add to cache immediately
      homeStore.addEventOptimistically(event);

      // Publish to relays
      const result = await pool.publish(event);

      if (result.ok) {
        setLastEventId(result.eventId || null);
      } else {
        setError(result.error || new Error('Failed to vote'));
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
    vote,
    isSubmitting,
    error,
    lastEventId,
  };
}