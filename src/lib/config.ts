/**
 * Application Configuration
 * 
 * This file contains the canonical configuration for the Filemon Hub app.
 * All modules should import from here to ensure consistency.
 */

/**
 * The creator/app owner's public key (hex format)
 * This is the canonical identifier for the app owner.
 * 
 * All events related to this app MUST include a ["p", CREATOR_PUBKEY] tag
 * to establish the relationship between the event and this specific app/creator.
 */
export const CREATOR_PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f';

/**
 * Default relay list for the app
 */
export const DEFAULT_RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
];

/**
 * Check if a pubkey matches the creator/app owner
 */
export function isCreator(pubkey: string | null | undefined): boolean {
  return pubkey === CREATOR_PUBKEY;
}

/**
 * Get the creator reference tag
 * This tag MUST be included in all events related to this app
 */
export function getCreatorTag(): [string, string] {
  return ['p', CREATOR_PUBKEY];
}
