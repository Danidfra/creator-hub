# Analysis of Current Implementation

## 📊 How the App Currently Decides Event Ownership

### Current State: **NO APP-LEVEL TAGGING**

The app currently determines which events belong to it using **ONLY the `authors` filter**:

1. **Creator-owned content**: Uses `authors: [artistPubkey]` in subscription filters
   - Profile (kind 0)
   - Works (kind 31001)
   - Moodboards (kind 31002)
   - Gear (kind 31003)
   - Updates/news (kind 1 with t=update/news)
   - Creative Lab (kind 30023)
   - Poll questions (kind 34189)

2. **Fan/community content**: Uses **tag-based filtering only** (NO authors restriction)
   - Q&A questions (kind 1 with t=qa/question)
   - Fan wall messages (kind 1 with t=fan-wall/message)
   - Poll votes (kind 8879 with t=poll-vote)

### Problem with Current Approach

**There is NO relationship tag linking fan content to this specific app/creator.**

Example of current FanHub events:

```json
{
  "kind": 1,
  "pubkey": "<some_user_pubkey>",
  "created_at": 1764889630,
  "tags": [
    ["t", "fan-wall"],
    ["t", "message"]
  ],
  "content": "sap"
}
```

**Issue**: This event has NO reference to which creator/app it belongs to. If multiple apps use the same tag scheme (`t=fan-wall`), the subscription will receive events from ALL of them.

---

## 🎯 Content Categories

### Creator-Only Content (Currently uses SimpleSigner with hardcoded pubkey)

These should ONLY be publishable by the app owner:

1. **Works** (kind 31001)
   - Hook: `usePublishWork`
   - Pubkey: Hardcoded `PUBKEY` constant
   - Tags: `d`, `title`, `category`, `subtitle`, `description`, `image`, `published_at`, `featured`, `t`

2. **Creative Lab** (kind 30023)
   - Hook: `usePublishCreativeItem`
   - Pubkey: Hardcoded `PUBKEY` constant
   - Tags: `d`, `title`, `t` (type + additional tags)

3. **Updates/News** (kind 1)
   - Hook: `usePublishUpdate`
   - Pubkey: Hardcoded `ARTIST_PUBKEY` constant
   - Tags: `t=update`, `badge` (optional)

4. **Moodboards** (kind 31002)
   - Hook: `usePublishMoodboard`
   - Pubkey: Hardcoded `PUBKEY` constant
   - Tags: `d`, `title`, `summary`, `image` (multiple)

5. **Gear** (kind 31003)
   - Hook: `usePublishGearItem`
   - Pubkey: Hardcoded `PUBKEY` constant
   - Tags: `d`, `name`, `category`, `description`, `image`

6. **Poll Questions** (kind 34189)
   - Hook: `usePublishPoll`
   - Pubkey: Hardcoded `ARTIST_PUBKEY` constant
   - Tags: `d`, `poll-question`, `option` (multiple), `enddate`

### Community Content (Currently uses NIP-07 for any logged-in user)

These should be publishable by ANY user with a Nostr extension:

1. **Q&A Questions** (kind 1)
   - Hook: `usePublishQuestion`
   - Signer: `Nip07Signer` (real user)
   - Tags: `t=qa`, `t=question`
   - Current example:
   ```json
   {
     "kind": 1,
     "pubkey": "<user_pubkey_from_extension>",
     "tags": [["t","qa"], ["t","question"]],
     "content": "test"
   }
   ```

2. **Fan Wall Messages** (kind 1)
   - Hook: `usePublishFanMessage`
   - Signer: `Nip07Signer` (real user)
   - Tags: `t=fan-wall`, `t=message`
   - Current example:
   ```json
   {
     "kind": 1,
     "pubkey": "<user_pubkey_from_extension>",
     "tags": [["t","fan-wall"], ["t","message"]],
     "content": "sap"
   }
   ```

3. **Poll Votes** (kind 8879)
   - Hook: `useVoteOnPoll`
   - Signer: `Nip07Signer` (real user)
   - Tags: `e` (poll reference), `t=poll-vote`, `option`

---

## 🔍 Current Filter Logic

### home-store.ts Filters

```typescript
const filters: NostrFilter[] = [
  // ========== CREATOR-OWNED CONTENT ==========
  { kinds: [0], authors: [artistPubkey], limit: 1 },
  { kinds: [31001], authors: [artistPubkey], limit: 24 },
  { kinds: [31002], authors: [artistPubkey], limit: 4 },
  { kinds: [31003], authors: [artistPubkey], limit: 4 },
  { kinds: [1], authors: [artistPubkey], '#t': ['update', 'news'], limit: 10 },
  { kinds: [30023], authors: [artistPubkey], limit: 12 },
  { kinds: [34189], authors: [artistPubkey], limit: 3 },

  // ========== FAN/COMMUNITY CONTENT ==========
  { kinds: [1], '#t': ['qa', 'question'], limit: 50 },
  { kinds: [1], '#t': ['fan-wall', 'message'], limit: 50 },
  { kinds: [8879], '#t': ['poll-vote'], limit: 200 },
];
```

**Problem**: Fan/community filters have NO `authors` restriction and NO app-specific tag filter. They will receive events from the ENTIRE network that match those tags.

---

## 📝 Current Parsing Logic

### parsers.ts

**parseQuestion** (Q&A):
```typescript
export function parseQuestion(event: NostrEvent): FanHubPreview['latestQuestion'] | null {
  if (event.kind !== 1) return null;
  
  const tags = getTagValues(event, 't');
  if (!tags.includes('qa') && !tags.includes('question')) {
    return null; // ❌ ONLY checks for t tags, NOT for app owner reference
  }
  
  // ... parse content
}
```

**parseFanMessage** (Fan Wall):
```typescript
export function parseFanMessage(event: NostrEvent): FanHubPreview['latestFanMessage'] | null {
  if (event.kind !== 1) return null;
  
  const tags = getTagValues(event, 't');
  if (!tags.includes('fan-wall') && !tags.includes('message')) {
    return null; // ❌ ONLY checks for t tags, NOT for app owner reference
  }
  
  // ... parse content
}
```

**No validation** that events belong to THIS specific app/creator.

---

## 🚨 Current Issues

### 1. No App-Level Scoping
- Fan content has NO link to the app owner
- Multiple apps using same tags would pollute each other's feeds
- No way to distinguish "this app's Q&A" vs "other app's Q&A"

### 2. No Permission Enforcement
- UI shows "Add New Work" button to EVERYONE
- No check if current user is the app owner
- Publishing hooks don't validate user permissions
- Anyone could theoretically call the hooks (if they bypass UI)

### 3. Hardcoded Pubkeys Everywhere
- `PUBKEY` and `ARTIST_PUBKEY` constants duplicated in 11+ files
- No single source of truth for the app owner
- Difficult to change or configure

### 4. No Relationship Between Events
- Poll votes reference poll events via `e` tag
- But there's no guarantee the poll belongs to this app
- Could vote on polls from other apps

---

## 🎯 What Needs to Change

### 1. Centralized App Owner Config
- Create single `CREATOR_PUBKEY` constant
- Export from one place (e.g., `lib/config.ts`)
- Use everywhere instead of duplicated constants

### 2. Add App Owner Tag to ALL Events
- Creator content: Add `["p", CREATOR_PUBKEY]` tag
- Fan content: Add `["p", CREATOR_PUBKEY]` tag
- This creates a clear relationship: "this event belongs to this app"

### 3. Update Filters
- Fan content filters should include `"#p": [CREATOR_PUBKEY]`
- This scopes subscriptions to only this app's events

### 4. Update Parsers
- Validate that events have the required `["p", CREATOR_PUBKEY]` tag
- Drop events that don't belong to this app

### 5. Enforce Permissions
- **UI Layer**: Hide/disable creator buttons for non-owner users
- **Logic Layer**: Validate user permissions in publish hooks
- Throw error if non-owner tries to publish creator content

### 6. Maintain Current Architecture
- Keep using shared NostrPool from homeStore
- Keep using optimistic updates
- Keep using NIP-07 for fan content
- Keep using SimpleSigner for creator content (for now)

---

## 📋 Summary Table

| Content Type | Kind | Current Author | Current Tags | Missing |
|--------------|------|----------------|--------------|---------|
| Profile | 0 | Creator (filter) | - | `["p", CREATOR_PUBKEY]` |
| Works | 31001 | Creator (signer) | `d`, `title`, `category`, etc. | `["p", CREATOR_PUBKEY]` |
| Creative Lab | 30023 | Creator (signer) | `d`, `title`, `t` | `["p", CREATOR_PUBKEY]` |
| Updates | 1 | Creator (signer) | `t=update/news`, `badge` | `["p", CREATOR_PUBKEY]` |
| Moodboards | 31002 | Creator (signer) | `d`, `title`, `image` | `["p", CREATOR_PUBKEY]` |
| Gear | 31003 | Creator (signer) | `d`, `name`, `category` | `["p", CREATOR_PUBKEY]` |
| Poll Questions | 34189 | Creator (signer) | `d`, `poll-question`, `option` | `["p", CREATOR_PUBKEY]` |
| Q&A | 1 | Any user (NIP-07) | `t=qa`, `t=question` | `["p", CREATOR_PUBKEY]` |
| Fan Messages | 1 | Any user (NIP-07) | `t=fan-wall`, `t=message` | `["p", CREATOR_PUBKEY]` |
| Poll Votes | 8879 | Any user (NIP-07) | `e`, `t=poll-vote`, `option` | `["p", CREATOR_PUBKEY]` |

---

## 🔄 Current Publishing Flow

### Creator Content (Works, Updates, etc.)
1. User clicks "Add New Work" (NO permission check)
2. Fills out form
3. Calls `usePublishWork` hook
4. Hook uses `SimpleSigner` with hardcoded `PUBKEY`
5. Creates event with tags (NO `["p", CREATOR_PUBKEY]`)
6. Signs with mock signature
7. Publishes to relays
8. Optimistic update to homeStore

### Fan Content (Q&A, Messages, Votes)
1. User clicks "Ask Question" (checks for NIP-07 extension)
2. Fills out form
3. Calls `usePublishQuestion` hook
4. Hook uses `Nip07Signer` (real user signature)
5. Creates event with tags (NO `["p", CREATOR_PUBKEY]`)
6. Signs with user's real key via extension
7. Publishes to relays
8. Optimistic update to homeStore

---

## 📁 Files That Need Changes

### Core Config
- [ ] Create `src/lib/config.ts` - centralized CREATOR_PUBKEY

### Subscription & Parsing
- [ ] `src/lib/home-store.ts` - update filters to include `#p` for fan content
- [ ] `src/lib/parsers.ts` - validate `["p", CREATOR_PUBKEY]` in all parsers

### Publishing Hooks (add `["p", CREATOR_PUBKEY]` + permission checks)
- [ ] `src/hooks/usePublishWork.ts`
- [ ] `src/hooks/usePublishCreativeItem.ts`
- [ ] `src/hooks/usePublishUpdates.ts`
- [ ] `src/hooks/usePublishMoodboard.ts`
- [ ] `src/hooks/usePublishGearItem.ts`
- [ ] `src/hooks/usePublishPolls.ts` (both poll creation and voting)

### UI Components (add permission checks)
- [ ] `src/pages/Works.tsx` - hide "Add New Work" for non-owners
- [ ] `src/pages/CreativeLab.tsx` - hide "Add Item" for non-owners
- [ ] `src/pages/Updates.tsx` - hide "Post Update" for non-owners
- [ ] `src/pages/FanHub.tsx` - allow any user (already correct)

### Auth Context
- [ ] Potentially update `src/hooks/useAuth.ts` to expose current user pubkey

---

**Next Step**: Implement the changes systematically, starting with the config, then filters/parsers, then publishing hooks, then UI.
