import { useState, useCallback } from 'react';
import { NostrPool } from '@/lib/nostr-client';
import { SimpleSigner, createEventTemplate } from '@/lib/nostr-signer';
import type {
  NewPollInput,
  VoteOnPollInput,
  PublishResult
} from '@/lib/types';
import { toError } from '@/lib/error-utils';

const RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
];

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
      const pool = new NostrPool(RELAYS);

      // Connect to relays
      await pool.connect();

      // Create event tags
      const tags = [
        ['d', `poll_${Date.now()}`], // Unique identifier
        ['poll-question', input.question],
      ];

      // Add poll options
      input.options.forEach((option, index) => {
        const key = String.fromCharCode(65 + index); // A, B, C, D...
        tags.push(['poll-option', key, option]);
      });

      if (input.endDate) {
        tags.push(['poll-end-time', input.endDate.toString()]);
      }

      // Create event
      const eventTemplate = createEventTemplate(34189, '', tags);
      const event = await signer.signEvent(eventTemplate);

      // Publish
      const result = await pool.publish(event);

      if (result.ok) {
        setLastEventId(result.eventId || null);
      } else {
        setError(result.error || new Error('Failed to publish'));
      }

      pool.close();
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
      const pool = new NostrPool(RELAYS);

      // Connect to relays
      await pool.connect();

      // Create event tags
      const tags = [
        ['e', input.pollId], // Reference to poll event
        ['t', 'poll-vote'],
        ['poll-response', input.optionKey],
      ];

      // Create event
      const eventTemplate = createEventTemplate(8879, input.optionKey, tags);
      const event = await signer.signEvent(eventTemplate);

      // Publish
      const result = await pool.publish(event);

      if (result.ok) {
        setLastEventId(result.eventId || null);
      } else {
        setError(result.error || new Error('Failed to vote'));
      }

      pool.close();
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