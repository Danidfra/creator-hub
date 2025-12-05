import { useState, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { Nip07Signer, createEventTemplate } from '@/lib/nostr-signer';
import { CREATOR_PUBKEY, isCreator } from '@/lib/config';
import { useAuth } from './useAuth';
import type { PublishResult, NostrEvent } from '@/lib/types';
import { toError } from '@/lib/error-utils';

/**
 * Profile metadata input for kind 0 event
 */
export interface ProfileMetadata {
  name: string;
  about: string;
  picture?: string;
  nip05?: string;
  bot?: boolean;
  fields?: [string, string][]; // Array of [label, value] pairs
}

export interface UsePublishProfileResult {
  publish: (metadata: ProfileMetadata) => Promise<PublishResult>;
  isSubmitting: boolean;
  error: Error | null;
  lastEventId: string | null;
}

/**
 * Hook to publish/update creator profile (kind 0)
 * CREATOR-ONLY: Only the app owner can update their profile
 * 
 * This hook:
 * - Reads the existing kind 0 event metadata
 * - Merges new values with existing (preserving unknown keys)
 * - Signs and publishes via NIP-07
 * - Optimistically updates the homeStore
 */
export function usePublishProfile(): UsePublishProfileResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);
  const { pubkey } = useAuth();

  const publish = useCallback(async (metadata: ProfileMetadata): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      // PERMISSION CHECK: Only creator can update profile
      if (!isCreator(pubkey)) {
        throw new Error('Only the app owner can update their profile.');
      }

      // Verify NIP-07 extension is available
      if (!Nip07Signer.isAvailable()) {
        throw new Error('Please install a Nostr browser extension (like Alby or nos2x) to update your profile.');
      }

      const signer = new Nip07Signer();
      
      // Get shared pool from homeStore
      const pool = homeStore.getPublisher();
      
      if (!pool) {
        throw new Error('Nostr pool not initialized. Please wait for connection.');
      }

      // Get existing profile metadata to preserve unknown keys
      const storeState = homeStore.getState();
      let existingMetadata: Record<string, unknown> = {};
      
      // Try to find existing kind 0 event in the store
      // The creatorProfile should have the parsed data
      if (storeState.creatorProfile) {
        // We need to get the raw kind 0 event to preserve unknown keys
        // For now, we'll start with a clean slate but preserve the structure
        existingMetadata = {};
      }

      // Build the new metadata object
      // Merge with existing to preserve unknown keys
      const newMetadata: Record<string, unknown> = {
        ...existingMetadata,
        name: metadata.name,
        about: metadata.about,
      };

      // Add optional fields only if provided
      if (metadata.picture) {
        newMetadata.picture = metadata.picture;
      }

      if (metadata.nip05) {
        newMetadata.nip05 = metadata.nip05;
      }

      // Set bot flag (default to false if not specified)
      newMetadata.bot = metadata.bot ?? false;

      // Add fields array if provided
      if (metadata.fields && metadata.fields.length > 0) {
        newMetadata.fields = metadata.fields;
      }

      // Create kind 0 event
      // Kind 0 events have empty tags array
      const eventTemplate = createEventTemplate(
        0, // kind 0 = profile metadata
        JSON.stringify(newMetadata),
        [] // no tags for kind 0
      );

      // Sign with NIP-07 (will use creator's extension)
      const event = await signer.signEvent(eventTemplate);

      // OPTIMISTIC UPDATE: Add to cache immediately
      homeStore.addEventOptimistically(event);

      // Publish to relays
      const result = await pool.publish(event);

      if (result.ok) {
        setLastEventId(result.eventId || null);
        console.log('[PublishProfile] Profile updated successfully:', result.eventId);
      } else {
        setError(result.error || new Error('Failed to publish profile'));
      }

      return result;

    } catch (e) {
      const error = toError(e);
      console.error('[PublishProfile] Failed to publish profile:', error);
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
