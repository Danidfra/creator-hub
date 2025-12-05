import { useState, useCallback } from 'react';
import { homeStore } from '@/lib/home-store';
import { Nip07Signer, createEventTemplate } from '@/lib/nostr-signer';
import { CREATOR_PUBKEY, isCreator } from '@/lib/config';
import { useAuth } from './useAuth';
import type { PublishResult, NostrEvent } from '@/lib/types';
import { toError } from '@/lib/error-utils';
import { filterEmptyFields } from '@/lib/utils';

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

      // Get existing kind 0 event to preserve all metadata
      const existingEvent = homeStore.getCreatorProfileEvent();
      let existingMetadata: Record<string, unknown> = {};
      
      if (existingEvent) {
        try {
          // Parse existing metadata JSON
          existingMetadata = JSON.parse(existingEvent.content);
          console.log('[PublishProfile] Loaded existing metadata:', existingMetadata);
        } catch (parseError) {
          console.warn('[PublishProfile] Failed to parse existing metadata, starting fresh:', parseError);
          existingMetadata = {};
        }
      }

      // Build the new metadata object
      // CRITICAL: Start with existing metadata to preserve ALL fields
      const newMetadata: Record<string, unknown> = {
        ...existingMetadata, // Preserve everything (including unknown keys)
      };

      // Update ONLY the fields that were explicitly provided
      // Required fields
      newMetadata.name = metadata.name;
      newMetadata.about = metadata.about;

      // Optional fields - only update if provided
      if (metadata.picture !== undefined) {
        if (metadata.picture) {
          newMetadata.picture = metadata.picture;
        } else {
          // If explicitly cleared, remove it
          delete newMetadata.picture;
        }
      }

      if (metadata.nip05 !== undefined) {
        if (metadata.nip05) {
          // CRITICAL: Keep nip05 as top-level field, NOT in fields array
          newMetadata.nip05 = metadata.nip05;
        } else {
          // If explicitly cleared, remove it
          delete newMetadata.nip05;
        }
      }

      // Bot flag - preserve existing if not specified
      if (metadata.bot !== undefined) {
        newMetadata.bot = metadata.bot;
      }

      // Fields array - only update if explicitly provided
      if (metadata.fields !== undefined) {
        // Filter out any empty entries (where both label and value are empty)
        const filteredFields = filterEmptyFields(metadata.fields);
        
        if (filteredFields && filteredFields.length > 0) {
          newMetadata.fields = filteredFields;
        } else {
          // If no valid fields remain after filtering, remove the property
          delete newMetadata.fields;
        }
      } else {
        // Fields not provided - preserve existing fields from previous metadata
        // This ensures we don't accidentally remove fields when user doesn't modify them
        if (existingMetadata.fields) {
          newMetadata.fields = existingMetadata.fields;
        }
      }

      console.log('[PublishProfile] Merged metadata:', newMetadata);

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
