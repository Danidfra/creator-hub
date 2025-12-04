# Nostr Data Layer Documentation

This document explains the Nostr data layer implementation for the Filemon Hub home page.

## Architecture Overview

The data layer follows a **single subscription, shared store** pattern for maximum efficiency:

```
┌─────────────────┐
│  Home Component │
└────────┬────────┘
         │ useHomeData()
         ▼
┌─────────────────┐
│  useHomeData()  │ (React Hook)
│     Hook        │
└────────┬────────┘
         │ subscribe
         ▼
┌─────────────────┐
│   HomeStore     │ (Singleton)
│  (Data Cache)   │
└────────┬────────┘
         │ subscribe
         ▼
┌─────────────────┐
│   NostrPool     │ (Multi-relay client)
│  (WebSockets)   │
└────────┬────────┘
         │
         ▼
   Nostr Relays
```

### Key Design Principles

1. **Single Subscription**: One WebSocket subscription with multiple filters, not multiple subscriptions
2. **Normalized Storage**: Events stored by ID in dictionaries for efficient lookups
3. **Derived Data**: UI-ready arrays derived from normalized store on-demand
4. **Reference Counting**: Store automatically cleans up when no components are using it
5. **Real-time Updates**: Live subscription stays open for new events
6. **Caching**: Navigating away and back doesn't re-fetch data
7. **Type Safety**: Zero `any` types, full TypeScript coverage

## File Structure

```
src/
├── lib/
│   ├── types.ts           # All TypeScript type definitions
│   ├── nostr-client.ts    # WebSocket client and pool
│   ├── parsers.ts         # Event parsing functions
│   └── home-store.ts      # Data store singleton
├── hooks/
│   └── useHomeData.ts     # React hook for home data
└── pages/
    └── Home.tsx           # Home page component
```

## Type Definitions

### Core Nostr Types

```typescript
interface NostrEvent {
  id: string;
  pubkey: string;
  created_at: number;
  kind: number;
  tags: string[][];
  content: string;
  sig: string;
}

interface NostrFilter {
  kinds?: number[];
  authors?: string[];
  '#t'?: string[];
  '#d'?: string[];
  limit?: number;
  since?: number;
  until?: number;
}
```

### Data Models

All parsed data models are defined in `src/lib/types.ts`:

- **ArtistProfile**: Creator profile metadata (kind 0)
- **WorkSummary**: Music, videos, art, projects (kind 31001)
- **UpdateNote**: News and announcements (kind 1 with `t=update`)
- **CreativeLabHighlight**: Lyrics, scripts, texts (kind 30023)
- **MoodboardPreview**: Visual inspiration boards (kind 31002)
- **GearItem**: Equipment and tools (kind 31003)
- **FanHubPreview**: Q&A, messages, polls (kind 1 + 34189 + 8879)

### Home Data Result

```typescript
interface HomeData {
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

interface UseHomeDataResult extends HomeData {
  refresh: () => void;
}
```

## Nostr Client

### NostrClient Class

Located in `src/lib/nostr-client.ts`, provides:

- **WebSocket management**: Auto-connect, auto-reconnect
- **Subscription handling**: Multiple subscriptions per connection
- **Message parsing**: Handles EVENT, EOSE, NOTICE messages
- **Error handling**: Graceful degradation on failures

```typescript
const client = new NostrClient('wss://relay.damus.io');
await client.connect();

const unsubscribe = client.subscribe(
  [{ kinds: [1], limit: 10 }],
  {
    onEvent: (event) => console.log(event),
    onEose: () => console.log('End of stored events'),
    onError: (error) => console.error(error),
  }
);

// Later...
unsubscribe();
```

### NostrPool Class

Manages multiple relay connections:

```typescript
const pool = new NostrPool([
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
]);

await pool.connect();

// Subscribe to all relays
const unsubscribe = pool.subscribe(filters, handlers);

// Query all relays once (deduplicates events)
const events = await pool.queryOnce(filters);
```

## Event Parsing

All parsing functions are in `src/lib/parsers.ts`:

### Parser Principles

1. **Tolerant**: Never throw, return `null` on invalid events
2. **Type-safe**: Proper TypeScript return types
3. **Defensive**: Check for missing fields, handle edge cases
4. **Pure**: No side effects, same input = same output

### Example: Parse Work Event

```typescript
function parseWork(event: NostrEvent): WorkSummary | null {
  if (event.kind !== 31001) return null;

  try {
    const identifier = getTagValue(event, 'd') || event.id;
    const title = getTagValue(event, 'title') || 'Untitled';
    const image = getTagValue(event, 'image');
    const tags = getTagValues(event, 't');
    
    const featured = tags.includes('featured');
    
    let category: WorkSummary['category'] = 'project';
    if (tags.includes('music')) category = 'music';
    else if (tags.includes('video')) category = 'video';
    else if (tags.includes('art')) category = 'art';

    return {
      id: identifier,
      eventId: event.id,
      title,
      coverImage: image,
      createdAt: event.created_at,
      featured,
      tags,
      category,
      // ... more fields
    };
  } catch (error) {
    console.error('[Parser] Failed to parse work:', error);
    return null;
  }
}
```

## Home Store

The `HomeStore` singleton (`src/lib/home-store.ts`) is the central data cache.

### Store State

```typescript
interface HomeStoreState {
  profile?: ArtistProfile;
  worksById: Record<string, WorkSummary>;
  updatesById: Record<string, UpdateNote>;
  creativeLabById: Record<string, CreativeLabHighlight>;
  moodboardsById: Record<string, MoodboardPreview>;
  gearById: Record<string, GearItem>;
  pollsById: Record<string, Poll>;
  pollVotesById: Record<string, NostrEvent[]>;
  questionsById: Record<string, Question>;
  fanMessagesById: Record<string, FanMessage>;
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  lastUpdated: number;
}
```

### Store Lifecycle

1. **Initialization** (`init()`): Set up config, create subscription
2. **Subscription** (`setupSubscription()`): Connect to relays, send REQ
3. **Event Handling** (`handleEvent()`): Parse and store incoming events
4. **State Updates** (`setState()`): Notify all listeners
5. **Cleanup** (`cleanup()`): Close connections when unused

### Reference Counting

The store uses reference counting to know when to clean up:

- `acquire()`: Increment ref count (called by hook on mount)
- `release()`: Decrement ref count (called by hook on unmount)
- Cleanup happens 30 seconds after ref count reaches 0

This allows multiple components to share the same data without re-fetching.

### Subscription Filters

The store creates one subscription with multiple filters:

```typescript
const filters: NostrFilter[] = [
  // Profile
  { kinds: [0], authors: [artistPubkey], limit: 1 },
  
  // Works
  { kinds: [31001], authors: [artistPubkey], limit: 24 },
  
  // Updates/news
  { kinds: [1], authors: [artistPubkey], '#t': ['update', 'news'], limit: 10 },
  
  // Creative Lab
  { kinds: [30023], authors: [artistPubkey], limit: 12 },
  
  // Moodboards
  { kinds: [31002], authors: [artistPubkey], limit: 4 },
  
  // Gear
  { kinds: [31003], authors: [artistPubkey], limit: 4 },
  
  // Polls
  { kinds: [34189], authors: [artistPubkey], limit: 3 },
  
  // Poll votes
  { kinds: [8879], '#t': ['poll-vote'], limit: 100 },
  
  // Q&A
  { kinds: [1], '#t': ['qa', 'question'], limit: 10 },
  
  // Fan messages
  { kinds: [1], '#t': ['fan-wall', 'message'], limit: 10 },
];
```

## useHomeData Hook

The React hook (`src/hooks/useHomeData.ts`) bridges the store and components.

### Implementation

```typescript
export function useHomeData(): UseHomeDataResult {
  // Initialize store on mount
  useEffect(() => {
    homeStore.init({
      artistPubkey: ARTIST_PUBKEY,
      relays: RELAYS,
    });

    homeStore.acquire();
    return () => homeStore.release();
  }, []);

  // Subscribe to store changes
  const state = useSyncExternalStore(
    (callback) => homeStore.subscribe(callback),
    () => homeStore.getState()
  );

  // Derive UI-ready data
  const featuredWorks = Object.values(state.worksById)
    .filter((w) => w.featured)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  const latestWorks = Object.values(state.worksById)
    .filter((w) => !w.featured)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  // ... more derivations

  return {
    isLoading: state.isLoading,
    isError: state.isError,
    error: state.error,
    profile,
    featuredWorks,
    latestWorks,
    latestUpdates,
    creativeLabHighlights,
    moodboardPreview,
    gearHighlights,
    fanhubPreview,
    refresh: () => homeStore.refresh(),
  };
}
```

### Usage in Components

```typescript
export function Home() {
  const {
    isLoading,
    isError,
    error,
    profile,
    featuredWorks,
    latestWorks,
    // ... more data
    refresh,
  } = useHomeData();

  if (isError) {
    return <ErrorView error={error} onRetry={refresh} />;
  }

  return (
    <div>
      {/* Use data directly */}
      {featuredWorks.map((work) => (
        <WorkCard key={work.id} work={work} />
      ))}
    </div>
  );
}
```

## Event Kinds & Tags

### Supported Event Kinds

| Kind | Description | Tags Used |
|------|-------------|-----------|
| 0 | Profile metadata | - |
| 1 | Updates, Q&A, messages | `t` (type), `author` |
| 30023 | Long-form content | `d`, `title`, `t` |
| 31001 | Works/releases | `d`, `title`, `summary`, `image`, `published_at`, `t` |
| 31002 | Moodboards | `d`, `title`, `summary`, `image` |
| 31003 | Gear/equipment | `d`, `name`, `category`, `image` |
| 34189 | Poll questions | `option`, `enddate`, `e` |
| 8879 | Poll votes | `e` (poll ref), `option` |

### Tag Conventions

- **`t` (type)**: Content type (`update`, `news`, `qa`, `fan-wall`, etc.)
- **`d` (identifier)**: Unique identifier for replaceable events
- **`e` (event reference)**: Reference to another event (polls, replies)
- **`title`**: Human-readable title
- **`image`**: Cover/preview image URL
- **`published_at`**: Publication timestamp

## Performance Optimizations

1. **Single Subscription**: All filters in one REQ, one open connection
2. **Normalized Storage**: O(1) lookups by ID
3. **Efficient Re-renders**: `useSyncExternalStore` only re-renders when data changes
4. **Derived Arrays**: Computed on-demand, not stored redundantly
5. **Deduplication**: NostrPool removes duplicate events across relays
6. **Limit Filters**: Reasonable limits (3-24 events) prevent over-fetching
7. **Reference Counting**: Automatic cleanup prevents memory leaks

## Error Handling

### Levels of Error Handling

1. **Parser Level**: Return `null` on invalid events, log errors
2. **Store Level**: Catch errors in event handling, set error state
3. **Hook Level**: Expose error state to components
4. **Component Level**: Show error UI, provide retry button

### Example Error Flow

```
Invalid Event → Parser returns null → Logged, ignored
WebSocket Error → Store sets isError=true → Hook exposes → UI shows error
```

## Testing & Debugging

### Check Store State

Open browser console:

```javascript
// Access the store directly (for debugging)
import { homeStore } from './lib/home-store';

// Get current state
console.log(homeStore.getState());

// Check what's loaded
const state = homeStore.getState();
console.log('Works:', Object.keys(state.worksById).length);
console.log('Updates:', Object.keys(state.updatesById).length);
```

### Monitor WebSocket Traffic

Enable detailed logging:

```typescript
// In nostr-client.ts, uncomment debug logs
console.log('[Nostr] Sending:', message);
console.log('[Nostr] Received:', data);
```

## Migration from Mock Data

The migration is complete! The Home page now:

✅ Uses `useHomeData()` instead of importing mock data  
✅ Shows loading skeletons while fetching  
✅ Handles errors with retry functionality  
✅ Falls back to mock profile until Nostr loads  
✅ Updates in real-time as new events arrive  

## Future Enhancements

Potential improvements:

- [ ] Persistent cache (IndexedDB) for offline support
- [ ] Optimistic updates for better UX
- [ ] Pagination for large datasets
- [ ] Smart refetching (only fetch new events since last update)
- [ ] Event validation and signature verification
- [ ] Support for NIP-42 (authentication) for private events
- [ ] Metrics and analytics (event counts, relay performance)

## Configuration

Update the artist pubkey and relays in `src/hooks/useHomeData.ts`:

```typescript
const ARTIST_PUBKEY = 'your-pubkey-here';
const RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
];
```

For production, these should come from environment variables or settings.

## Troubleshooting

### No data appearing?

1. Check browser console for WebSocket errors
2. Verify artist pubkey is correct
3. Check relay connectivity (try relays individually)
4. Ensure events exist for that pubkey on those relays

### Slow loading?

1. Reduce filter limits
2. Use faster/closer relays
3. Add timeout to subscription

### Memory leaks?

1. Check that components unmount properly
2. Verify `useHomeData()` cleanup runs
3. Monitor reference count in store

---

**Built with ❤️ for the Nostr ecosystem**
