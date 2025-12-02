/**
 * Core Nostr event types
 */
export interface NostrEvent {
  id: string;
  pubkey: string;
  created_at: number;
  kind: number;
  tags: string[][];
  content: string;
  sig: string;
}

export interface NostrFilter {
  kinds?: number[];
  authors?: string[];
  '#t'?: string[];
  '#d'?: string[];
  limit?: number;
  since?: number;
  until?: number;
}

/**
 * Publishing utilities
 */
export interface PublishResult {
  ok: boolean;
  eventId?: string;
  error?: Error;
}

export interface NostrPublisher {
  publish(event: NostrEvent): Promise<PublishResult>;
}

/**
 * Raw Nostr profile (kind 0)
 */
export interface ArtistProfile {
  pubkey: string;
  name: string;
  displayName?: string;
  about?: string;
  picture?: string;
  banner?: string;
  website?: string;
  nip05?: string;
  lud16?: string;
}

/**
 * UI-friendly Creator Profile
 */
export interface CreatorProfile {
  pubkey: string;
  name: string;
  tagline: string;
  bio: string;
  avatar: string;
  roles: string[];
  socialLinks: {
    type: "website" | "twitter" | "instagram" | "youtube" | "tiktok" | "nostr" | "custom";
    label: string;
    url: string;
  }[];
  timeline: {
    id: string;
    year: string;
    title: string;
    description?: string;
  }[];
}

export interface WorkSummary {
  id: string;
  eventId: string;
  title: string;
  subtitle?: string;
  description?: string;
  coverImage?: string;
  releaseDate?: string;
  createdAt: number;
  featured: boolean;
  tags: string[];
  category: 'music' | 'art' | 'video' | 'project';
}

export interface UpdateNote {
  id: string;
  eventId: string;
  createdAt: number;
  content: string;
  badge?: string;
}

export interface CreativeLabHighlight {
  id: string;
  eventId: string;
  title: string;
  type: 'lyrics' | 'script' | 'text';
  excerpt: string;
  tags: string[];
  createdAt: number;
}

export interface MoodboardImage {
  url: string;
  label?: string;
}

export interface MoodboardPreview {
  id: string;
  eventId: string;
  title: string;
  description?: string;
  images: MoodboardImage[];
  createdAt: number;
}

export interface GearItem {
  id: string;
  eventId: string;
  name: string;
  category: string;
  description?: string;
  image?: string;
  createdAt: number;
}

export interface PollOption {
  key: string;
  label: string;
  votes: number;
}

export interface FanHubPreview {
  latestQuestion?: {
    id: string;
    eventId: string;
    question: string;
    answer?: string;
    askedBy?: string;
    createdAt: number;
  };
  latestFanMessage?: {
    id: string;
    eventId: string;
    content: string;
    from?: string;
    createdAt: number;
  };
  activePoll?: {
    id: string;
    eventId: string;
    question: string;
    options: PollOption[];
    totalVotes: number;
    endDate?: number;
    createdAt: number;
  };
}

/**
 * Home data aggregate
 */
export interface HomeData {
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  profile: CreatorProfile | null;
  featuredWorks: WorkSummary[];
  latestWorks: WorkSummary[];
  latestUpdates: UpdateNote[];
  creativeLabHighlights: CreativeLabHighlight[];
  moodboardPreview: MoodboardPreview[];
  gearHighlights: GearItem[];
  fanhubPreview: FanHubPreview;
}

export interface UseHomeDataResult extends HomeData {
  refresh: () => void;
}

/**
 * Publishing input types
 */
export interface NewWorkInput {
  title: string;
  subtitle?: string;
  description?: string;
  coverImage?: string;
  releaseDate?: string;
  category: "music" | "art" | "video" | "project";
  tags?: string[];
  featured?: boolean;
}

export interface NewCreativeItemInput {
  title: string;
  type: "lyrics" | "script" | "text";
  content: string;
  tags?: string[];
}

export interface NewMoodboardInput {
  title: string;
  description?: string;
  images: { url: string; label?: string }[];
}

export interface NewGearItemInput {
  name: string;
  category: string;
  description?: string;
  image?: string;
}

export interface NewUpdateInput {
  content: string;
  badge?: string;
}

export interface NewQuestionInput {
  question: string;
}

export interface NewFanMessageInput {
  content: string;
}

export interface NewPollInput {
  question: string;
  options: string[];
  endDate?: number;
}

export interface VoteOnPollInput {
  pollId: string;
  optionKey: string;
}

/**
 * Error handling utility
 */
export function toError(e: unknown): Error {
  if (e instanceof Error) return e;
  if (typeof e === "string") return new Error(e);
  return new Error("Unknown error");
}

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

/**
 * Internal store state
 */
export interface HomeStoreState {
  profile?: ArtistProfile;
  worksById: Record<string, WorkSummary>;
  updatesById: Record<string, UpdateNote>;
  creativeLabById: Record<string, CreativeLabHighlight>;
  moodboardsById: Record<string, MoodboardPreview>;
  gearById: Record<string, GearItem>;
  pollsById: Record<string, FanHubPreview['activePoll']>;
  pollEventsById: Record<string, NostrEvent>; // poll ID -> poll event
  pollVotesById: Record<string, NostrEvent[]>; // poll ID -> vote events
  questionsById: Record<string, FanHubPreview['latestQuestion']>;
  fanMessagesById: Record<string, FanHubPreview['latestFanMessage']>;
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  lastUpdated: number;
}
