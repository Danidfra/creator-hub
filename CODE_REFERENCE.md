# Code Reference: Key Implementation Details

## 1. Updated `src/lib/types.ts`

### HomeStoreState Interface
```typescript
/**
 * Internal store state
 */
export interface HomeStoreState {
  creatorProfile?: ArtistProfile; // ALWAYS the app creator's profile (CREATOR_PUBKEY only)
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
```

---

## 2. Updated `src/lib/home-store.ts`

### Initial State
```typescript
private getInitialState(): HomeStoreState {
  return {
    creatorProfile: undefined,
    worksById: {},
    updatesById: {},
    creativeLabById: {},
    moodboardsById: {},
    gearById: {},
    pollsById: {},
    pollEventsById: {},
    pollVotesById: {},
    questionsById: {},
    fanMessagesById: {},
    isLoading: true,
    isError: false,
    error: undefined,
    lastUpdated: 0,
  };
}
```

### Subscription Filter
```typescript
const filters: NostrFilter[] = [
  // ========== CREATOR-OWNED CONTENT ==========
  // Creator Profile (MUST be from CREATOR_PUBKEY only)
  { kinds: [0], authors: [CREATOR_PUBKEY], limit: 1 },

  // Works
  { kinds: [31001], authors: [artistPubkey], limit: 24 },

  // Moodboards
  { kinds: [31002], authors: [artistPubkey], limit: 4 },

  // Gear
  { kinds: [31003], authors: [artistPubkey], limit: 4 },

  // Updates/news (creator-authored)
  { kinds: [1], authors: [artistPubkey], '#t': ['update', 'news'], limit: 10 },

  // Creative Lab (long-form)
  { kinds: [30023], authors: [artistPubkey], limit: 12 },

  // Poll questions (creator-authored)
  { kinds: [34189], authors: [artistPubkey], limit: 3 },

  // ========== FAN/COMMUNITY CONTENT ==========
  // Q&A questions (from ANY user, scoped to this app via creator tag)
  { kinds: [1], '#t': ['qa', 'question'], '#p': [artistPubkey], limit: 50 },

  // Fan wall messages (from ANY user, scoped to this app via creator tag)
  { kinds: [1], '#t': ['fan-wall', 'message'], '#p': [artistPubkey], limit: 50 },

  // Poll votes (from ANY user, scoped to this app via creator tag)
  { kinds: [8879], '#t': ['poll-vote'], '#p': [artistPubkey], limit: 200 },
];
```

### Event Handler (Kind 0)
```typescript
switch (event.kind) {
  case 0: {
    // CRITICAL: Only accept profiles from CREATOR_PUBKEY
    if (event.pubkey !== CREATOR_PUBKEY) {
      console.warn('[HomeStore] Ignoring profile from non-creator pubkey:', event.pubkey);
      break;
    }
    
    const profile = parseProfile(event);
    if (profile) {
      // Only update if newer or doesn't exist
      if (!this.state.creatorProfile || event.created_at > (this.state.creatorProfile as any).created_at) {
        this.state.creatorProfile = profile;
        (this.state.creatorProfile as any).created_at = event.created_at;
        didUpdate = true;
        console.log('[HomeStore] Creator profile updated:', profile.name);
      }
    }
    break;
  }
  // ... other cases
}
```

---

## 3. Updated `src/hooks/useHomeData.ts`

### State Destructuring
```typescript
// Subscribe to store changes
const state = useSyncExternalStore(
  (callback) => homeStore.subscribe(callback),
  () => homeStore.getState()
);

// Derive UI-ready data from state
const {
  creatorProfile,
  worksById,
  updatesById,
  creativeLabById,
  moodboardsById,
  gearById,
  pollsById,
  questionsById,
  fanMessagesById,
  isLoading,
  isError,
  error,
} = state;
```

### Profile Mapping
```typescript
// Map creator profile (ALWAYS from CREATOR_PUBKEY) to UI-friendly format
const mappedCreatorProfile: CreatorProfile | null = creatorProfile
  ? mapArtistProfileToCreatorProfile(creatorProfile)
  : null;

return {
  isLoading,
  isError,
  error,
  profile: mappedCreatorProfile, // This is ALWAYS the app creator, never the logged-in user
  featuredWorks,
  latestWorks,
  latestUpdates,
  creativeLabHighlights,
  moodboardPreview,
  gearHighlights,
  fanhubPreview,
  refresh,
};
```

---

## 4. Updated `src/pages/Home.tsx`

### Hook Usage
```typescript
export function Home() {
  const {
    isLoading,
    isError,
    error,
    profile, // This is ALWAYS the app creator's profile (CREATOR_PUBKEY), never the logged-in user
    featuredWorks,
    latestWorks,
    latestUpdates,
    creativeLabHighlights,
    moodboardPreview,
    gearHighlights,
    fanhubPreview,
    refresh,
  } = useHomeData();

  // Use creator profile from Nostr or fallback to mock data
  // IMPORTANT: This is ALWAYS the app creator, never the logged-in user
  const creatorProfile = profile || mockProfile;

  // ... rest of component
}
```

### Hero Section (Full Screen)
```tsx
{/* Hero Section - FULL SCREEN - ALWAYS shows app creator (CREATOR_PUBKEY), never logged-in user */}
<section className="relative overflow-hidden min-h-screen flex items-center">
  {/* Animated Background */}
  <div className="absolute inset-0 -z-10">
    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-background" />
    <div className="absolute top-0 right-0 w-96 h-96 bg-primary/30 rounded-full blur-[120px] animate-pulse" />
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/20 rounded-full blur-[120px] animate-pulse delay-1000" />
    {/* Noise texture overlay */}
    <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIvPjwvc3ZnPg==')]" />
  </div>

  <div className="container mx-auto px-4 py-20 md:py-32 w-full">
    <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
      {/* Avatar with glow - ALWAYS app creator */}
      <div className="relative group">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-primary blur-2xl opacity-50 group-hover:opacity-75 transition-opacity animate-pulse" />
        {isLoading && !creatorProfile.avatar ? (
          <Skeleton className="relative w-32 h-32 md:w-40 md:h-40 rounded-full" />
        ) : (
          <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-primary/30 shadow-2xl shadow-primary/20">
            <img
              src={creatorProfile.avatar}
              alt={creatorProfile.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Name and tagline - ALWAYS app creator */}
      <div className="space-y-4">
        {isLoading && !creatorProfile.name ? (
          <Skeleton className="h-16 w-64 mx-auto" />
        ) : (
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
              {creatorProfile.name}
            </span>
          </h1>
        )}
        {isLoading && !creatorProfile.tagline ? (
          <Skeleton className="h-8 w-96 mx-auto" />
        ) : (
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
            {creatorProfile.tagline}
          </p>
        )}
      </div>

      {/* Role badges - ALWAYS app creator */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {isLoading && creatorProfile.roles.length === 0 ? (
          <>
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-32" />
          </>
        ) : (
          creatorProfile.roles.map((role) => (
            <Badge
              key={role}
              variant="secondary"
              className="px-4 py-1.5 text-sm font-medium"
            >
              {role}
            </Badge>
          ))
        )}
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
        <Button size="lg" className="group" asChild>
          <Link to="/works">
            Explore Works
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
        <Button size="lg" variant="outline" className="group" asChild>
          <Link to="/creative-lab">
            <Sparkles className="mr-2 h-4 w-4 transition-transform group-hover:rotate-12" />
            Creative Lab
          </Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link to="/about">Get in Touch</Link>
        </Button>
      </div>

      {/* Social Links - ALWAYS app creator */}
      {creatorProfile.socialLinks.length > 0 && (
        <div className="pt-6">
          <SocialLinks links={creatorProfile.socialLinks} />
        </div>
      )}
    </div>
  </div>
</section>
```

---

## 5. Profile Mapping (`src/lib/profile-utils.ts`)

### mapArtistProfileToCreatorProfile Function
```typescript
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
```

---

## 6. Configuration (`src/lib/config.ts`)

### CREATOR_PUBKEY
```typescript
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
```

---

## 7. Error Handling

### Error State UI
```tsx
// Error state
if (isError) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-destructive">
        <CardContent className="p-6 space-y-4 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <div className="space-y-2">
            <h2 className="text-xl font-bold">Failed to Load Data</h2>
            <p className="text-sm text-muted-foreground">
              {error?.message || 'Could not connect to Nostr relays'}
            </p>
          </div>
          <Button onClick={refresh} className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## 8. Type Definitions

### ArtistProfile (Raw Nostr)
```typescript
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
```

### CreatorProfile (UI-friendly)
```typescript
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
```

### UseHomeDataResult
```typescript
export interface UseHomeDataResult extends HomeData {
  refresh: () => void;
}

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
```

---

## 9. Validation Logic

### Event Validation Flow
```typescript
private handleEvent(event: NostrEvent): void {
  try {
    // Deduplication: Skip if we've already processed this event
    if (this.seenEventIds.has(event.id)) {
      return;
    }
    this.seenEventIds.add(event.id);

    let didUpdate = false;

    switch (event.kind) {
      case 0: {
        // CRITICAL: Only accept profiles from CREATOR_PUBKEY
        if (event.pubkey !== CREATOR_PUBKEY) {
          console.warn('[HomeStore] Ignoring profile from non-creator pubkey:', event.pubkey);
          break;
        }
        
        const profile = parseProfile(event);
        if (profile) {
          // Only update if newer or doesn't exist
          if (!this.state.creatorProfile || event.created_at > (this.state.creatorProfile as any).created_at) {
            this.state.creatorProfile = profile;
            (this.state.creatorProfile as any).created_at = event.created_at;
            didUpdate = true;
            console.log('[HomeStore] Creator profile updated:', profile.name);
          }
        }
        break;
      }
      // ... other cases
    }

    if (didUpdate) {
      this.state.lastUpdated = Date.now();
      this.scheduleBatchedNotification();
    }
  } catch (error) {
    console.error('[HomeStore] Error handling event:', error);
  }
}
```

---

## Summary

All code changes ensure:
1. ✅ Creator profile is ALWAYS from CREATOR_PUBKEY
2. ✅ Logged-in user never affects Home Hero section
3. ✅ Full-screen Hero with vertical centering
4. ✅ Type-safe with clear naming conventions
5. ✅ Proper validation and error handling
6. ✅ Self-documenting code with comments
