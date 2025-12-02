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
 * Home page data models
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
  profile: ArtistProfile | null;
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
  pollVotesById: Record<string, NostrEvent[]>; // poll ID -> vote events
  questionsById: Record<string, FanHubPreview['latestQuestion']>;
  fanMessagesById: Record<string, FanHubPreview['latestFanMessage']>;
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  lastUpdated: number;
}
