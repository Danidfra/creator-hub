import type { ArtistProfile, CreatorProfile } from './types';

/**
 * Profile mapping utility
 */
export function mapArtistProfileToCreatorProfile(profile: ArtistProfile): CreatorProfile {
  const aboutLines = profile.about?.split('\n') || [];
  const tagline = aboutLines[0] || '';
  const bio = aboutLines.slice(1).join('\n').trim() || profile.about || '';

  // Extract social links from website field and potential custom tags
  const socialLinks: CreatorProfile['socialLinks'] = [];
  
  if (profile.website) {
    socialLinks.push({
      type: 'website',
      label: 'Website',
      url: profile.website,
    });
  }

  // Extract roles from about text or use defaults
  const roles: string[] = [];
  const aboutLower = profile.about?.toLowerCase() || '';
  
  if (aboutLower.includes('music') || aboutLower.includes('musician') || aboutLower.includes('artist')) {
    roles.push('musician');
  }
  if (aboutLower.includes('producer') || aboutLower.includes('production')) {
    roles.push('producer');
  }
  if (aboutLower.includes('video') || aboutLower.includes('filmmaker')) {
    roles.push('video creator');
  }
  if (aboutLower.includes('art') || aboutLower.includes('artist') || aboutLower.includes('designer')) {
    roles.push('visual artist');
  }
  if (aboutLower.includes('comedian') || aboutLower.includes('comedy')) {
    roles.push('comedian');
  }

  return {
    pubkey: profile.pubkey,
    name: profile.displayName || profile.name,
    tagline,
    bio,
    avatar: profile.picture || '',
    roles,
    socialLinks,
    timeline: [], // Will be populated from dedicated events later
  };
}