import type {
  NostrEvent,
  ArtistProfile,
  WorkSummary,
  UpdateNote,
  CreativeLabHighlight,
  MoodboardPreview,
  MoodboardImage,
  GearItem,
  PollOption,
  FanHubPreview,
} from './types';
import { CREATOR_PUBKEY } from './config';

/**
 * Helper to get tag value
 */
function getTagValue(event: NostrEvent, tagName: string): string | undefined {
  const tag = event.tags.find((t) => t[0] === tagName);
  return tag?.[1];
}

/**
 * Helper to get all tag values
 */
function getTagValues(event: NostrEvent, tagName: string): string[] {
  return event.tags
    .filter((t) => t[0] === tagName)
    .map((t) => t[1])
    .filter((v): v is string => Boolean(v));
}

/**
 * Check if event references the app creator
 * For creator-owned content, this is optional (we filter by authors already)
 * For fan/community content, this is REQUIRED to scope events to this app
 */
function hasCreatorTag(event: NostrEvent): boolean {
  const pTags = getTagValues(event, 'p');
  return pTags.includes(CREATOR_PUBKEY);
}

/**
 * Parse kind 0 profile metadata
 */
export function parseProfile(event: NostrEvent): ArtistProfile | null {
  if (event.kind !== 0) return null;

  try {
    const metadata = JSON.parse(event.content);
    
    return {
      pubkey: event.pubkey,
      name: metadata.name || '',
      displayName: metadata.display_name || metadata.displayName,
      about: metadata.about,
      picture: metadata.picture,
      banner: metadata.banner,
      website: metadata.website,
      nip05: metadata.nip05,
      lud16: metadata.lud16,
      fields: metadata.fields, // Parse fields array if present
    };
  } catch (error) {
    console.error('[Parser] Failed to parse profile:', error);
    return null;
  }
}

/**
 * Parse kind 31001 work/release
 */
export function parseWork(event: NostrEvent): WorkSummary | null {
  if (event.kind !== 31001) return null;

  try {
    const identifier = getTagValue(event, 'd') || event.id;
    const title = getTagValue(event, 'title') || 'Untitled';
    const summary = getTagValue(event, 'summary');
    const image = getTagValue(event, 'image');
    const publishedAt = getTagValue(event, 'published_at');
    const tags = getTagValues(event, 't');
    
    // Determine if featured
    const featured = tags.includes('featured') || tags.includes('highlight');
    
    // Determine category
    let category: WorkSummary['category'] = 'project';
    if (tags.includes('music') || tags.includes('album') || tags.includes('single')) {
      category = 'music';
    } else if (tags.includes('video') || tags.includes('film')) {
      category = 'video';
    } else if (tags.includes('art') || tags.includes('visual')) {
      category = 'art';
    }

    // Try to parse content as JSON for additional metadata
    let description = '';
    let subtitle = summary;
    
    try {
      const contentData = JSON.parse(event.content);
      description = contentData.description || contentData.content || '';
      if (contentData.subtitle) subtitle = contentData.subtitle;
    } catch {
      description = event.content;
    }

    return {
      id: identifier,
      eventId: event.id,
      title,
      subtitle,
      description: description || summary,
      coverImage: image,
      releaseDate: publishedAt,
      createdAt: event.created_at,
      featured,
      tags,
      category,
    };
  } catch (error) {
    console.error('[Parser] Failed to parse work:', error);
    return null;
  }
}

/**
 * Parse kind 1 update/news post
 */
export function parseUpdate(event: NostrEvent): UpdateNote | null {
  if (event.kind !== 1) return null;

  try {
    const tags = getTagValues(event, 't');
    
    // Only parse if it has update/news tags
    if (!tags.includes('update') && !tags.includes('news')) {
      return null;
    }

    // Determine badge
    let badge: string | undefined;
    if (tags.includes('release')) badge = 'New Release';
    else if (tags.includes('video')) badge = 'Video';
    else if (tags.includes('announcement')) badge = 'Announcement';

    return {
      id: event.id,
      eventId: event.id,
      createdAt: event.created_at,
      content: event.content,
      badge,
    };
  } catch (error) {
    console.error('[Parser] Failed to parse update:', error);
    return null;
  }
}

/**
 * Parse kind 30023 long-form content (lyrics, scripts)
 */
export function parseCreativeLab(event: NostrEvent): CreativeLabHighlight | null {
  if (event.kind !== 30023) return null;

  try {
    const identifier = getTagValue(event, 'd') || event.id;
    const title = getTagValue(event, 'title') || 'Untitled';
    const tags = getTagValues(event, 't');
    
    // Determine type
    let type: CreativeLabHighlight['type'] = 'text';
    if (tags.includes('lyrics') || tags.includes('lyric')) {
      type = 'lyrics';
    } else if (tags.includes('script')) {
      type = 'script';
    }

    // Create excerpt (first 200 chars)
    const excerpt = event.content.length > 200 
      ? event.content.substring(0, 200) + '...'
      : event.content;

    return {
      id: identifier,
      eventId: event.id,
      title,
      type,
      excerpt,
      tags,
      createdAt: event.created_at,
    };
  } catch (error) {
    console.error('[Parser] Failed to parse creative lab item:', error);
    return null;
  }
}

/**
 * Parse kind 31002 moodboard
 */
export function parseMoodboard(event: NostrEvent): MoodboardPreview | null {
  if (event.kind !== 31002) return null;

  try {
    const identifier = getTagValue(event, 'd') || event.id;
    const title = getTagValue(event, 'title') || 'Moodboard';
    const summary = getTagValue(event, 'summary');
    
    // Parse images from tags or content
    const images: MoodboardImage[] = [];
    
    // Get images from 'image' tags
    const imageTags = event.tags.filter((t) => t[0] === 'image');
    for (const tag of imageTags) {
      if (tag[1]) {
        images.push({
          url: tag[1],
          label: tag[2],
        });
      }
    }

    // Fallback: try to parse content as JSON array of images
    if (images.length === 0) {
      try {
        const contentData = JSON.parse(event.content);
        if (Array.isArray(contentData)) {
          for (const item of contentData) {
            if (typeof item === 'string') {
              images.push({ url: item });
            } else if (item.url) {
              images.push({
                url: item.url,
                label: item.label || item.title,
              });
            }
          }
        } else if (contentData.images && Array.isArray(contentData.images)) {
          for (const img of contentData.images) {
            if (typeof img === 'string') {
              images.push({ url: img });
            } else if (img.url) {
              images.push({
                url: img.url,
                label: img.label || img.title,
              });
            }
          }
        }
      } catch {
        // Not JSON, ignore
      }
    }

    return {
      id: identifier,
      eventId: event.id,
      title,
      description: summary,
      images,
      createdAt: event.created_at,
    };
  } catch (error) {
    console.error('[Parser] Failed to parse moodboard:', error);
    return null;
  }
}

/**
 * Parse kind 31003 gear/tools
 */
export function parseGear(event: NostrEvent): GearItem | null {
  if (event.kind !== 31003) return null;

  try {
    const identifier = getTagValue(event, 'd') || event.id;
    const name = getTagValue(event, 'name') || getTagValue(event, 'title') || 'Unknown Gear';
    const category = getTagValue(event, 'category') || 'Equipment';
    const image = getTagValue(event, 'image');
    
    // Parse description from content or summary tag
    let description = event.content;
    const summary = getTagValue(event, 'summary');
    if (summary) description = summary;

    return {
      id: identifier,
      eventId: event.id,
      name,
      category,
      description,
      image,
      createdAt: event.created_at,
    };
  } catch (error) {
    console.error('[Parser] Failed to parse gear:', error);
    return null;
  }
}

/**
 * Parse kind 34189 poll question
 */
export function parsePoll(
  event: NostrEvent,
  voteEvents: NostrEvent[]
): FanHubPreview['activePoll'] | null {
  if (event.kind !== 34189) return null;

  try {
    const question = event.content;
    const endDateTag = getTagValue(event, 'enddate');
    const endDate = endDateTag ? parseInt(endDateTag, 10) : undefined;

    // Parse poll options from tags
    const optionTags = event.tags.filter((t) => t[0] === 'option');
    const options: PollOption[] = [];

    for (const tag of optionTags) {
      const key = tag[1];
      const label = tag[2] || tag[1];
      if (key) {
        options.push({ key, label, votes: 0 });
      }
    }

    // Count votes
    const voteCounts = new Map<string, number>();
    for (const vote of voteEvents) {
      // Check if vote references this poll
      const pollRef = vote.tags.find((t) => t[0] === 'e' && t[1] === event.id);
      if (!pollRef) continue;

      // Get the voted option
      const optionTag = vote.tags.find((t) => t[0] === 'option');
      if (optionTag?.[1]) {
        voteCounts.set(optionTag[1], (voteCounts.get(optionTag[1]) || 0) + 1);
      }
    }

    // Apply vote counts to options
    let totalVotes = 0;
    for (const option of options) {
      option.votes = voteCounts.get(option.key) || 0;
      totalVotes += option.votes;
    }

    return {
      id: event.id,
      eventId: event.id,
      question,
      options,
      totalVotes,
      endDate,
      createdAt: event.created_at,
    };
  } catch (error) {
    console.error('[Parser] Failed to parse poll:', error);
    return null;
  }
}

/**
 * Parse kind 1 Q&A question
 */
export function parseQuestion(event: NostrEvent): FanHubPreview['latestQuestion'] | null {
  if (event.kind !== 1) return null;

  try {
    const tags = getTagValues(event, 't');
    if (!tags.includes('qa') && !tags.includes('question')) {
      return null;
    }

    // REQUIRED: Event must reference the app creator
    if (!hasCreatorTag(event)) {
      return null;
    }

    // Try to parse as Q&A format
    let question = event.content;
    let answer: string | undefined;
    let askedBy: string | undefined;

    // Check if content is JSON with structured Q&A
    try {
      const data = JSON.parse(event.content);
      if (data.question) {
        question = data.question;
        answer = data.answer;
        askedBy = data.askedBy || data.from;
      }
    } catch {
      // Not JSON, use content as-is
    }

    // Check for author info
    const authorTag = getTagValue(event, 'author');
    if (authorTag && !askedBy) askedBy = authorTag;

    return {
      id: event.id,
      eventId: event.id,
      question,
      answer,
      askedBy,
      createdAt: event.created_at,
    };
  } catch (error) {
    console.error('[Parser] Failed to parse question:', error);
    return null;
  }
}

/**
 * Parse kind 1 fan message
 */
export function parseFanMessage(event: NostrEvent): FanHubPreview['latestFanMessage'] | null {
  if (event.kind !== 1) return null;

  try {
    const tags = getTagValues(event, 't');
    if (!tags.includes('fan-wall') && !tags.includes('message')) {
      return null;
    }

    // REQUIRED: Event must reference the app creator
    if (!hasCreatorTag(event)) {
      return null;
    }

    let content = event.content;
    let from: string | undefined;

    // Try to parse structured message
    try {
      const data = JSON.parse(event.content);
      if (data.message) {
        content = data.message;
        from = data.from || data.author;
      }
    } catch {
      // Not JSON
    }

    // Check for author tag
    const authorTag = getTagValue(event, 'author');
    if (authorTag && !from) from = authorTag;

    return {
      id: event.id,
      eventId: event.id,
      content,
      from,
      createdAt: event.created_at,
    };
  } catch (error) {
    console.error('[Parser] Failed to parse fan message:', error);
    return null;
  }
}
