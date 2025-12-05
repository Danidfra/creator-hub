import type { ArtistProfile, CreatorProfile } from './types';

/**
 * Map known social platform keys to display labels and types
 */
const SOCIAL_PLATFORM_MAP: Record<string, { type: CreatorProfile['socialLinks'][0]['type'], label: string }> = {
  'youtube': { type: 'youtube', label: 'YouTube' },
  'instagram': { type: 'instagram', label: 'Instagram' },
  'twitter': { type: 'twitter', label: 'Twitter' },
  'x': { type: 'twitter', label: 'X' },
  'tiktok': { type: 'tiktok', label: 'TikTok' },
  'spotify': { type: 'custom', label: 'Spotify' },
  'soundcloud': { type: 'custom', label: 'SoundCloud' },
  'bandcamp': { type: 'custom', label: 'Bandcamp' },
  'github': { type: 'custom', label: 'GitHub' },
  'linkedin': { type: 'custom', label: 'LinkedIn' },
  'facebook': { type: 'custom', label: 'Facebook' },
  'twitch': { type: 'custom', label: 'Twitch' },
  'discord': { type: 'custom', label: 'Discord' },
  'telegram': { type: 'custom', label: 'Telegram' },
  'website': { type: 'website', label: 'Website' },
  'homepage': { type: 'website', label: 'Website' },
  'blog': { type: 'website', label: 'Blog' },
  'nostr': { type: 'nostr', label: 'Nostr' },
  'npub': { type: 'nostr', label: 'Nostr' },
};

/**
 * Parse fields array from kind 0 metadata
 * Fields format: [["label", "value"], ["label", "value"], ...]
 * Filters out any empty or invalid entries
 */
function parseSocialLinksFromFields(fields?: string[][]): CreatorProfile['socialLinks'] {
  if (!fields || !Array.isArray(fields)) return [];

  const links: CreatorProfile['socialLinks'] = [];

  for (const field of fields) {
    if (!Array.isArray(field) || field.length < 2) continue;

    const [rawLabel, rawValue] = field;
    
    // Skip empty entries (both label and value are empty)
    if (!rawLabel || !rawValue) continue;
    
    const label = rawLabel.trim().toLowerCase();
    const value = rawValue.trim();
    
    // Skip if both are empty after trimming
    if (!label || !value) continue;

    // Check if it's a known platform
    const platform = SOCIAL_PLATFORM_MAP[label];
    
    if (platform) {
      // It's a known platform
      links.push({
        type: platform.type,
        label: platform.label,
        url: value.startsWith('http') ? value : `https://${value}`,
      });
    } else if (value.startsWith('http')) {
      // It's a URL but not a known platform - treat as custom link
      links.push({
        type: 'custom',
        label: rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1), // Capitalize first letter
        url: value,
      });
    } else {
      // It's not a URL - could be username, ID, etc.
      // Try to construct a reasonable URL if possible
      links.push({
        type: 'custom',
        label: rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1),
        url: value.startsWith('http') ? value : `https://${value}`,
      });
    }
  }

  return links;
}

/**
 * Profile mapping utility
 */
export function mapArtistProfileToCreatorProfile(profile: ArtistProfile): CreatorProfile {
  const aboutLines = profile.about?.split('\n') || [];
  const tagline = aboutLines[0] || '';
  const bio = aboutLines.slice(1).join('\n').trim() || profile.about || '';

  // Extract social links from fields array (NIP-05 extension)
  const socialLinks: CreatorProfile['socialLinks'] = parseSocialLinksFromFields(profile.fields);
  
  // Add website if present and not already in fields
  if (profile.website && !socialLinks.some(link => link.url === profile.website)) {
    socialLinks.push({
      type: 'website',
      label: 'Website',
      url: profile.website,
    });
  }

  // Add nip05 if present
  if (profile.nip05) {
    socialLinks.push({
      type: 'nostr',
      label: 'NIP-05',
      url: `nostr:${profile.nip05}`,
    });
  }

  // Extract roles from about text or use defaults
  const roles: string[] = [];
  const aboutLower = profile.about?.toLowerCase() || '';
  
  if (aboutLower.includes('music') || aboutLower.includes('musician')) {
    roles.push('Musician');
  }
  if (aboutLower.includes('producer') || aboutLower.includes('production')) {
    roles.push('Producer');
  }
  if (aboutLower.includes('video') || aboutLower.includes('filmmaker')) {
    roles.push('Video Creator');
  }
  if (aboutLower.includes('art') || aboutLower.includes('artist') || aboutLower.includes('designer')) {
    roles.push('Visual Artist');
  }
  if (aboutLower.includes('comedian') || aboutLower.includes('comedy')) {
    roles.push('Comedian');
  }
  if (aboutLower.includes('writer') || aboutLower.includes('author')) {
    roles.push('Writer');
  }
  if (aboutLower.includes('developer') || aboutLower.includes('engineer')) {
    roles.push('Developer');
  }

  // If no roles detected, default to "Creator"
  if (roles.length === 0) {
    roles.push('Creator');
  }

  return {
    pubkey: profile.pubkey,
    name: profile.displayName || profile.name || 'Unnamed Creator',
    tagline: tagline || 'Creative professional',
    bio: bio || '',
    avatar: profile.picture || '',
    roles,
    socialLinks,
    timeline: [], // Will be populated from dedicated events later
  };
}