import { useState, useCallback } from 'react';
import { NostrPool } from '@/lib/nostr-client';
import { SimpleSigner, createEventTemplate } from '@/lib/nostr-signer';
import type {
  NewUpdateInput,
  NewQuestionInput,
  NewFanMessageInput,
  PublishResult
} from '@/lib/types';
import { toError } from '@/lib/error-utils';

const RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
];

const PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f';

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
 */
export function usePublishUpdate(): UsePublishUpdateResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewUpdateInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const signer = new SimpleSigner({ pubkey: PUBKEY });
      const pool = new NostrPool(RELAYS);

      // Connect to relays
      await pool.connect();

      // Create event tags
      const tags = [['t', 'update']];

      if (input.badge) {
        tags.push(['badge', input.badge]);
      }

      // Create event
      const eventTemplate = createEventTemplate(1, input.content, tags);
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
 * Hook to publish Q&A questions (kind 1)
 */
export function usePublishQuestion(): UsePublishQuestionResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewQuestionInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const signer = new SimpleSigner({ pubkey: PUBKEY });
      const pool = new NostrPool(RELAYS);

      // Connect to relays
      await pool.connect();

      // Create event tags
      const tags = [
        ['t', 'qa'],
        ['t', 'question'],
      ];

      // Create event
      const eventTemplate = createEventTemplate(1, input.question, tags);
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
 * Hook to publish fan messages (kind 1)
 */
export function usePublishFanMessage(): UsePublishFanMessageResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewFanMessageInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const signer = new SimpleSigner({ pubkey: PUBKEY });
      const pool = new NostrPool(RELAYS);

      // Connect to relays
      await pool.connect();

      // Create event tags
      const tags = [
        ['t', 'fan-wall'],
        ['t', 'message'],
      ];

      // Create event
      const eventTemplate = createEventTemplate(1, input.content, tags);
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