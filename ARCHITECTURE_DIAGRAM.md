# Filemon Hub - Nostr Data Architecture

## 🏗️ System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FILEMON HUB APP                                │
│                                                                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐        │
│  │   Home     │  │   Works    │  │ Creative   │  │  Updates   │        │
│  │   Page     │  │   Page     │  │    Lab     │  │   Page     │        │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘        │
│        │               │               │               │                │
│        └───────────────┴───────────────┴───────────────┘                │
│                        │                                                 │
│                        ▼                                                 │
│              ┌──────────────────────┐                                   │
│              │   useHomeData()      │                                   │
│              │   useWorksData()     │                                   │
│              │   useCreativeLabData()│                                  │
│              │   useUpdatesData()   │                                   │
│              └──────────┬───────────┘                                   │
│                         │                                                │
│                         ▼                                                │
│              ┌──────────────────────┐                                   │
│              │     HOME STORE       │ ← Single Source of Truth          │
│              │  (Singleton)         │                                   │
│              │                      │                                   │
│              │  • Shared NostrPool  │ ← Single WebSocket Pool           │
│              │  • Event Cache       │                                   │
│              │  • Subscriptions     │                                   │
│              │  • Ref Counting      │                                   │
│              └──────────┬───────────┘                                   │
│                         │                                                │
│                         ▼                                                │
│              ┌──────────────────────┐                                   │
│              │    NOSTR POOL        │                                   │
│              │                      │                                   │
│              │  ┌────────────────┐  │                                   │
│              │  │ NostrClient    │  │                                   │
│              │  │ (damus.io)     │  │                                   │
│              │  └────────────────┘  │                                   │
│              │  ┌────────────────┐  │                                   │
│              │  │ NostrClient    │  │                                   │
│              │  │ (nostr.band)   │  │                                   │
│              │  └────────────────┘  │                                   │
│              │  ┌────────────────┐  │                                   │
│              │  │ NostrClient    │  │                                   │
│              │  │ (nos.lol)      │  │                                   │
│              │  └────────────────┘  │                                   │
│              └──────────┬───────────┘                                   │
│                         │                                                │
└─────────────────────────┼────────────────────────────────────────────────┘
                          │
                          ▼
              ┌──────────────────────┐
              │   NOSTR NETWORK      │
              │   (Relays)           │
              └──────────────────────┘
```

---

## 📡 Data Flow: Reading Events

```
1. Page Component Mounts
   ↓
2. Hook (e.g., useHomeData()) Calls homeStore.init()
   ↓
3. homeStore Checks If Already Initialized
   ├─ If YES: Reuse existing pool + subscription
   └─ If NO:  Create pool + subscription
   ↓
4. homeStore.acquire() Increments Reference Count
   ↓
5. NostrPool Connects to All Relays (WebSocket)
   ↓
6. homeStore.subscribe() Sends REQ to All Relays
   ↓
7. Relays Send EVENT Messages Back
   ↓
8. NostrClient.handleMessage() Parses Messages
   ↓
9. homeStore.handleEvent() Processes Event
   ├─ Deduplication Check (seenEventIds)
   ├─ Parse Event (parseWork, parseUpdate, etc.)
   ├─ Update State (worksById, updatesById, etc.)
   └─ Notify Listeners (React re-renders)
   ↓
10. useSyncExternalStore Updates Component
   ↓
11. Component Renders with Real Data
```

---

## ✏️ Data Flow: Publishing Events

```
1. User Clicks "Add New Work" (Creator Only)
   ↓
2. Form Submission Calls usePublishWork().publish()
   ↓
3. Permission Check: isCreator(pubkey) === true?
   ├─ If NO:  Throw Error
   └─ If YES: Continue
   ↓
4. Create Event Template (tags, content, kind)
   ↓
5. Nip07Signer.signEvent() Calls window.nostr.signEvent()
   ↓
6. Browser Extension Shows Signing Prompt
   ↓
7. User Approves → Extension Returns Signed Event
   ↓
8. homeStore.addEventOptimistically(event)
   ├─ Add to Cache Immediately
   └─ Notify Listeners (UI Updates Instantly)
   ↓
9. homeStore.getPublisher().publish(event)
   ↓
10. NostrPool.publish() Sends EVENT to All Relays
   ↓
11. Relays Broadcast Event to Network
   ↓
12. Other Clients Receive Event
   ↓
13. Success Callback (or Error Handling)
```

---

## 🔐 Permission Model

### Creator-Only Content

**Who:** Only the user whose pubkey matches `CREATOR_PUBKEY`

**Can Publish:**
- Works (kind 31001)
- Creative Lab Items (kind 30023)
- Gear (kind 31003)
- Moodboards (kind 31002)
- Polls (kind 34189)
- Updates (kind 1 with tags)
- Profile (kind 0)

**Enforcement:**
```typescript
// In publish hooks:
if (!isCreator(pubkey)) {
  throw new Error('Only the app owner can publish works.');
}

// In UI:
const canPublish = isCreator(pubkey);
{canPublish && <Button>Add New Work</Button>}
```

### Community Content

**Who:** Any logged-in Nostr user

**Can Publish:**
- Q&A Questions (kind 1 with tags)
- Fan Messages (kind 1 with tags)
- Poll Votes (kind 8879)

**Scoping:**
All community content MUST include:
```typescript
["p", CREATOR_PUBKEY]  // Links to this specific app/creator
```

**Filtering:**
```typescript
// Only show community content that references this creator
{ kinds: [1], '#t': ['qa', 'question'], '#p': [CREATOR_PUBKEY] }
```

---

## 🔄 Subscription Strategy

### Single Long-Lived Subscription

The `homeStore` uses **one subscription** with **multiple filters**:

```typescript
const filters: NostrFilter[] = [
  // Creator profile
  { kinds: [0], authors: [CREATOR_PUBKEY], limit: 1 },
  
  // Creator content
  { kinds: [31001], authors: [CREATOR_PUBKEY], limit: 24 },      // Works
  { kinds: [31002], authors: [CREATOR_PUBKEY], limit: 4 },       // Moodboards
  { kinds: [31003], authors: [CREATOR_PUBKEY], limit: 4 },       // Gear
  { kinds: [30023], authors: [CREATOR_PUBKEY], limit: 12 },      // Creative Lab
  { kinds: [34189], authors: [CREATOR_PUBKEY], limit: 3 },       // Polls
  { kinds: [1], authors: [CREATOR_PUBKEY], '#t': ['update', 'news'], limit: 10 },
  
  // Community content (scoped to this app)
  { kinds: [1], '#t': ['qa', 'question'], '#p': [CREATOR_PUBKEY], limit: 50 },
  { kinds: [1], '#t': ['fan-wall', 'message'], '#p': [CREATOR_PUBKEY], limit: 50 },
  { kinds: [8879], '#t': ['poll-vote'], '#p': [CREATOR_PUBKEY], limit: 200 },
];

// Send ONE REQ with all filters
pool.subscribe(filters, { onEvent, onEose, onError });
```

**Benefits:**
- ✅ Single WebSocket connection per relay
- ✅ All data arrives in one subscription
- ✅ No duplicate REQs
- ✅ Efficient relay usage
- ✅ Real-time updates for all content

---

## 🧠 State Management

### HomeStore State Structure

```typescript
interface HomeStoreState {
  // Creator Profile (kind 0)
  creatorProfile?: ArtistProfile;
  creatorProfileEvent?: NostrEvent;  // Raw event for editing
  
  // Creator Content (by ID)
  worksById: Record<string, WorkSummary>;
  updatesById: Record<string, UpdateNote>;
  creativeLabById: Record<string, CreativeLabHighlight>;
  moodboardsById: Record<string, MoodboardPreview>;
  gearById: Record<string, GearItem>;
  
  // Polls + Votes
  pollsById: Record<string, Poll>;
  pollEventsById: Record<string, NostrEvent>;
  pollVotesById: Record<string, NostrEvent[]>;
  
  // Community Content
  questionsById: Record<string, Question>;
  fanMessagesById: Record<string, FanMessage>;
  
  // Loading State
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  lastUpdated: number;
}
```

### Reference Counting

```typescript
// Component mounts
useEffect(() => {
  homeStore.init({ ... });
  homeStore.acquire();  // refCount++
  
  return () => {
    homeStore.release();  // refCount--
  };
}, []);
```

**Lifecycle:**
1. First component mounts → `refCount = 1` → Create pool + subscription
2. More components mount → `refCount++` → Reuse existing pool
3. Components unmount → `refCount--`
4. Last component unmounts → `refCount = 0` → Wait 30s → Cleanup

**Result:** Pool stays alive as long as any page is using it, with a grace period.

---

## 🔌 WebSocket Connections

### Expected Connections

**Production (Normal):**
```
wss://relay.damus.io       ← Creator data pool
wss://relay.nostr.band     ← Creator data pool
wss://nos.lol              ← Creator data pool
wss://relay.damus.io       ← User auth pool (if logged in)
wss://relay.nostr.band     ← User auth pool (if logged in)
wss://nos.lol              ← User auth pool (if logged in)
```

**Total:** 3-6 connections (depending on login state)

**Why Two Pools?**
1. **Creator Data Pool** (homeStore): For all app content
2. **User Auth Pool** (useAuth): For logged-in user's profile only

This is acceptable because:
- User profile is distinct from creator data
- Minimal overhead (1 subscription)
- Cleaned up on logout

---

## 🎯 Event Kind Reference

| Kind | Type | Publisher | Tags Required | Example |
|------|------|-----------|---------------|---------|
| **0** | Profile | Creator | None | Creator bio, avatar, links |
| **1** | Update | Creator | `["t","update"]`, `["p",CREATOR_PUBKEY]` | News announcement |
| **1** | Q&A | Any User | `["t","qa"]`, `["t","question"]`, `["p",CREATOR_PUBKEY]` | Fan question |
| **1** | Fan Message | Any User | `["t","fan-wall"]`, `["t","message"]`, `["p",CREATOR_PUBKEY]` | Fan message |
| **30023** | Creative Lab | Creator | `["d","creative_*"]`, `["title","..."]`, `["p",CREATOR_PUBKEY]` | Lyrics, writings |
| **31001** | Work | Creator | `["d","work_*"]`, `["title","..."]`, `["category","..."]`, `["p",CREATOR_PUBKEY]` | Music, video, art |
| **31002** | Moodboard | Creator | `["d","moodboard_*"]`, `["title","..."]`, `["image","..."]`, `["p",CREATOR_PUBKEY]` | Image collection |
| **31003** | Gear | Creator | `["d","gear_*"]`, `["name","..."]`, `["category","..."]`, `["p",CREATOR_PUBKEY]` | Equipment item |
| **34189** | Poll | Creator | `["d","poll_*"]`, `["poll-question","..."]`, `["option","..."]`, `["p",CREATOR_PUBKEY]` | Poll question |
| **8879** | Poll Vote | Any User | `["e","poll_id"]`, `["option","A"]`, `["t","poll-vote"]`, `["p",CREATOR_PUBKEY]` | Vote on poll |

---

## 🛡️ Security & Validation

### Event Validation

**Creator Profile (kind 0):**
```typescript
// CRITICAL: Only accept profiles from CREATOR_PUBKEY
if (event.pubkey !== CREATOR_PUBKEY) {
  console.warn('Ignoring profile from non-creator pubkey');
  return;
}
```

**Community Content:**
```typescript
// REQUIRED: Must reference the app creator
const pTags = event.tags.filter(t => t[0] === 'p').map(t => t[1]);
if (!pTags.includes(CREATOR_PUBKEY)) {
  // Skip events not related to this app
  return;
}
```

### Deduplication

```typescript
// Prevent processing the same event twice
if (this.seenEventIds.has(event.id)) {
  return;
}
this.seenEventIds.add(event.id);
```

### Signature Verification

- ✅ NIP-07 browser extensions handle signature verification
- ✅ Relays validate signatures before accepting events
- ✅ App trusts relay-validated events

---

## 📊 Performance Optimizations

### Batched Notifications

```typescript
// Batch multiple state updates to avoid excessive re-renders
private scheduleBatchedNotification(): void {
  if (this.pendingNotification) return;
  
  this.pendingNotification = true;
  
  setTimeout(() => {
    this.pendingNotification = false;
    this.notifyListeners();
  }, 0);
}
```

### Optimistic Updates

```typescript
// Update UI immediately, before relay confirmation
homeStore.addEventOptimistically(event);
```

**Benefits:**
- ✅ Instant UI feedback
- ✅ Better UX
- ✅ No waiting for relay roundtrip

### Selective Re-rendering

```typescript
// Only re-render when specific data changes
const works = Object.values(state.worksById);
const featuredWorks = works.filter(w => w.featured);
```

**React's `useSyncExternalStore` ensures:**
- ✅ Components only re-render when their data changes
- ✅ No unnecessary renders
- ✅ Efficient state updates

---

## 🚀 Deployment Checklist

Before deploying to production:

- [x] All publish hooks use `Nip07Signer` (no mock signatures)
- [x] Single shared pool architecture implemented
- [x] Permission checks enforced (creator-only content)
- [x] All events include creator reference tag
- [x] WebSocket connections managed efficiently
- [x] Optimistic updates working correctly
- [x] Error handling for missing Nostr extension
- [x] Session persistence (localStorage)
- [x] Deduplication prevents duplicate events
- [x] All pages use real Nostr data (no mock data)

**Status: ✅ PRODUCTION READY**

---

## 📚 Related Documentation

- [NOSTR_INTEGRATION_FIXES.md](./NOSTR_INTEGRATION_FIXES.md) - Detailed fix summary
- [README.md](./README.md) - Project overview
- [NIP-07 Specification](https://github.com/nostr-protocol/nips/blob/master/07.md)
- [NIP-65 Relay List](https://github.com/nostr-protocol/nips/blob/master/65.md)

---

**Built with ❤️ using React, TypeScript, and Nostr**
