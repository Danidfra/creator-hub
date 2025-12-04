# FanHub Nostr Filters & Signing Fixes

## 📊 Summary

This document explains the changes made to fix Nostr filters and FanHub signing to properly distinguish between creator-owned content and fan/community content.

---

## 🎯 Goals Achieved

1. ✅ **Split subscription filters** into creator-owned vs. fan/community content
2. ✅ **Removed mock signatures** for FanHub events
3. ✅ **Implemented NIP-07 signing** for real user authentication
4. ✅ **Added UI guards** for users without Nostr extensions
5. ✅ **Maintained existing NostrPool** - no new connections created

---

## 📋 Filter Strategy

### Creator-Owned Content (WITH `authors: [artistPubkey]`)

These filters **MUST** include `authors: [artistPubkey]` to only fetch the creator's content:

```typescript
// Profile
{ kinds: [0], authors: [artistPubkey], limit: 1 }

// Works
{ kinds: [31001], authors: [artistPubkey], limit: 24 }

// Moodboards
{ kinds: [31002], authors: [artistPubkey], limit: 4 }

// Gear
{ kinds: [31003], authors: [artistPubkey], limit: 4 }

// Updates/news
{ kinds: [1], authors: [artistPubkey], '#t': ['update', 'news'], limit: 10 }

// Creative Lab (long-form)
{ kinds: [30023], authors: [artistPubkey], limit: 12 }

// Poll questions
{ kinds: [34189], authors: [artistPubkey], limit: 3 }
```

### Fan/Community Content (WITHOUT `authors` restriction)

These filters **MUST NOT** restrict by author - they accept content from any user that matches the tags:

```typescript
// Q&A questions (from ANY user)
{ kinds: [1], '#t': ['qa', 'question'], limit: 50 }

// Fan wall messages (from ANY user)
{ kinds: [1], '#t': ['fan-wall', 'message'], limit: 50 }

// Poll votes (from ANY user)
{ kinds: [8879], '#t': ['poll-vote'], limit: 200 }
```

**Why?** FanHub is meant to be a community space where fans can:
- Ask questions
- Post messages
- Vote on polls

If we restricted these to `authors: [artistPubkey]`, we'd only see the creator's own questions/messages/votes, which defeats the purpose.

---

## 🔐 Signing Changes

### Before: Mock Signatures ❌

```typescript
// OLD: Used hardcoded pubkey and mock signatures
const PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f';
const signer = new SimpleSigner({ pubkey: PUBKEY });

// Generated events like:
{
  "pubkey": "feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f",
  "sig": "mock_signature_abc123..."
}
```

### After: NIP-07 Real Signatures ✅

```typescript
// NEW: Uses browser extension for real user signatures
const signer = new Nip07Signer();

// Generates real signed events:
{
  "pubkey": "<user's actual pubkey from extension>",
  "sig": "<real cryptographic signature>"
}
```

---

## 📁 Files Changed

### 1. `src/lib/home-store.ts`

**Changed:** Subscription filters

```typescript
// BEFORE: All filters had authors: [artistPubkey]
{ kinds: [1], authors: [artistPubkey], '#t': ['qa', 'question'], limit: 10 }

// AFTER: Fan content has NO author restriction
{ kinds: [1], '#t': ['qa', 'question'], limit: 50 }
```

### 2. `src/lib/nostr-signer.ts`

**Added:** `Nip07Signer` class for NIP-07 browser extension signing

```typescript
export class Nip07Signer {
  async signEvent(event): Promise<NostrEvent> {
    if (!window.nostr) {
      throw new Error('Nostr extension not found');
    }
    return await window.nostr.signEvent(event);
  }

  static isAvailable(): boolean {
    return typeof window !== 'undefined' && !!window.nostr;
  }
}
```

### 3. `src/hooks/usePublishUpdates.ts`

**Changed:** Q&A and Fan Message hooks

```typescript
// BEFORE: Used SimpleSigner with hardcoded pubkey
const signer = new SimpleSigner({ pubkey: PUBKEY });

// AFTER: Uses NIP-07 for real user signatures
if (!Nip07Signer.isAvailable()) {
  throw new Error('Please install a Nostr browser extension');
}
const signer = new Nip07Signer();
```

**Hooks updated:**
- ✅ `usePublishQuestion()` - now uses NIP-07
- ✅ `usePublishFanMessage()` - now uses NIP-07
- ✅ `usePublishUpdate()` - still uses SimpleSigner (creator-owned)

### 4. `src/hooks/usePublishPolls.ts`

**Changed:** Poll voting hook

```typescript
// BEFORE: Used SimpleSigner with hardcoded pubkey
const signer = new SimpleSigner({ pubkey: PUBKEY });

// AFTER: Uses NIP-07 for real user signatures
if (!Nip07Signer.isAvailable()) {
  throw new Error('Please install a Nostr browser extension');
}
const signer = new Nip07Signer();
```

**Hooks updated:**
- ✅ `useVoteOnPoll()` - now uses NIP-07
- ✅ `usePublishPoll()` - still uses SimpleSigner (creator-owned)

### 5. `src/pages/FanHub.tsx`

**Added:** Extension detection and UI guards

```typescript
// Check for Nostr extension
const [hasNostrExtension, setHasNostrExtension] = useState(false);

useEffect(() => {
  setHasNostrExtension(Nip07Signer.isAvailable());
}, []);

// Show install prompt when extension not available
{!hasNostrExtension ? (
  <Alert>
    <AlertCircle className="h-4 w-4" />
    <AlertDescription>
      To ask questions, please install a Nostr browser extension like{' '}
      <a href="https://getalby.com">Alby</a> or{' '}
      <a href="https://github.com/fiatjaf/nos2x">nos2x</a>.
    </AlertDescription>
  </Alert>
) : (
  // Show input form
)}
```

**UI Changes:**
- ✅ Q&A input: Shows install prompt when no extension
- ✅ Fan messages input: Shows install prompt when no extension
- ✅ Poll voting: Disables voting and shows prompt when no extension

---

## 🔄 Publishing Flow

### Fan Content Publishing (Q&A, Messages, Votes)

1. **User Action:** User types question/message or clicks vote
2. **Extension Check:** `Nip07Signer.isAvailable()` checks for browser extension
3. **Sign Event:** Extension prompts user to sign the event
4. **Get Pubkey:** Event is signed with user's real pubkey from extension
5. **Optimistic Update:** `homeStore.addEventOptimistically(event)` adds to cache immediately
6. **Publish:** Event is published to relays via shared pool
7. **UI Update:** New content appears instantly (optimistic) + confirmed when relays respond

### Creator Content Publishing (Updates, Polls, Works)

- Still uses `SimpleSigner` with artist pubkey
- These are administrative actions, not fan-generated content
- No changes to existing flow

---

## 🎨 User Experience

### With Nostr Extension Installed ✅

- Users can ask questions
- Users can post fan messages
- Users can vote on polls
- Events are signed with their real identity
- Content appears instantly (optimistic updates)

### Without Nostr Extension ❌

- Questions section: Shows install prompt with links to Alby/nos2x
- Fan messages section: Shows install prompt with links to Alby/nos2x
- Poll voting: Disabled, shows small install prompt
- Users can still VIEW all content (questions, messages, poll results)

---

## 🧪 Testing

### Build Status
✅ **Build successful** - No TypeScript errors

### What to Test

1. **Without Extension:**
   - Visit FanHub page
   - Verify install prompts appear for Q&A, messages, and polls
   - Verify you can still VIEW all content

2. **With Extension (Alby/nos2x):**
   - Install a Nostr browser extension
   - Visit FanHub page
   - Try asking a question - should prompt for signature
   - Try posting a message - should prompt for signature
   - Try voting on a poll - should prompt for signature
   - Verify events appear immediately (optimistic update)

3. **Subscription Filters:**
   - Check browser console for subscription filters
   - Verify fan content filters have NO `authors` field
   - Verify creator content filters HAVE `authors: [artistPubkey]`

---

## 🔍 Key Differences

| Aspect | Before | After |
|--------|--------|-------|
| **Q&A Filter** | `authors: [artistPubkey]` | No `authors` (multi-author) |
| **Fan Messages Filter** | `authors: [artistPubkey]` | No `authors` (multi-author) |
| **Poll Votes Filter** | `authors: [artistPubkey]` | No `authors` (multi-author) |
| **Q&A Signing** | Mock signature | NIP-07 real signature |
| **Fan Message Signing** | Mock signature | NIP-07 real signature |
| **Poll Vote Signing** | Mock signature | NIP-07 real signature |
| **UI Guards** | None | Install prompts when no extension |
| **NostrPool** | Shared pool | Still shared pool (no changes) |

---

## 🚀 Next Steps (Future Enhancements)

1. **Profile Display:** Show user avatars/names for questions and messages
2. **Reply Threading:** Allow creator to reply to specific questions
3. **Moderation:** Add ability to hide/report inappropriate content
4. **Reactions:** Add like/emoji reactions to fan messages
5. **Real-time Updates:** Show notification when new questions/messages arrive
6. **User Profiles:** Click on a user's pubkey to see their profile

---

## 📝 Notes

- **No new WebSocket connections** - All publishing reuses the existing shared pool from `homeStore`
- **Optimistic updates** - Events appear instantly in UI before relay confirmation
- **Graceful degradation** - Users without extensions can still view all content
- **Type-safe** - No `any` types used, full TypeScript compliance
- **Backward compatible** - Creator-owned content still uses SimpleSigner (no breaking changes)

---

**Built with ❤️ using NIP-07 and Nostr**
