# Quick Reference: App Owner Tagging

## 🎯 One-Minute Overview

**Every event in this app MUST include a tag that references the app owner:**

```typescript
["p", "feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f"]
```

This creates a clear relationship: **"this event belongs to this specific app/creator"**.

---

## 📦 Import Pattern

```typescript
import { CREATOR_PUBKEY, getCreatorTag, isCreator } from '@/lib/config';
```

**Never hardcode the pubkey** - always use the centralized config.

---

## ✍️ Publishing Events

### Creator-Only Content (Works, Updates, etc.)

```typescript
export function usePublishWork(): UsePublishWorkResult {
  const { pubkey } = useAuth();

  const publish = useCallback(async (input: NewWorkInput) => {
    // 1. CHECK PERMISSION
    if (!isCreator(pubkey)) {
      throw new Error('Only the app owner can publish works.');
    }

    // 2. USE CREATOR PUBKEY
    const signer = new SimpleSigner({ pubkey: CREATOR_PUBKEY });

    // 3. BUILD TAGS
    const tags = [
      ['d', `work_${Date.now()}`],
      ['title', input.title],
      // ... other tags
    ];

    // 4. ADD CREATOR TAG
    tags.push(getCreatorTag());

    // 5. SIGN AND PUBLISH
    const event = await signer.signEvent(
      createEventTemplate(31001, '', tags)
    );
    
    await pool.publish(event);
  }, [pubkey]);
}
```

### Fan/Community Content (Q&A, Messages, Votes)

```typescript
export function usePublishQuestion(): UsePublishQuestionResult {
  const publish = useCallback(async (input: NewQuestionInput) => {
    // 1. CHECK NIP-07
    if (!Nip07Signer.isAvailable()) {
      throw new Error('Please install a Nostr extension');
    }

    // 2. USE USER'S PUBKEY (via NIP-07)
    const signer = new Nip07Signer();

    // 3. BUILD TAGS
    const tags = [
      ['t', 'qa'],
      ['t', 'question'],
    ];

    // 4. ADD CREATOR TAG (links to app)
    tags.push(getCreatorTag());

    // 5. SIGN WITH USER'S KEY
    const event = await signer.signEvent(
      createEventTemplate(1, input.question, tags)
    );
    
    await pool.publish(event);
  }, []);
}
```

---

## 🔍 Subscription Filters

### Creator-Owned Content

```typescript
// Use authors: [artistPubkey]
{ kinds: [31001], authors: [artistPubkey], limit: 24 }
```

### Fan/Community Content

```typescript
// Use #p: [artistPubkey] to scope to this app
{ kinds: [1], '#t': ['qa', 'question'], '#p': [artistPubkey], limit: 50 }
```

---

## ✅ Parsing/Validation

### Fan Content Parsers

```typescript
export function parseQuestion(event: NostrEvent): Question | null {
  // 1. Check kind
  if (event.kind !== 1) return null;

  // 2. Check tags
  const tags = getTagValues(event, 't');
  if (!tags.includes('qa')) return null;

  // 3. VALIDATE CREATOR TAG
  if (!hasCreatorTag(event)) return null;

  // 4. Parse content
  return {
    id: event.id,
    question: event.content,
    // ...
  };
}
```

---

## 🎨 UI Permission Guards

```typescript
import { useAuth } from '@/hooks/useAuth';
import { isCreator } from '@/lib/config';

export function MyPage() {
  const { pubkey } = useAuth();
  const canPublish = isCreator(pubkey);

  return (
    <>
      {/* Only show to creator */}
      {canPublish && (
        <Button onClick={handlePublish}>
          Add New Content
        </Button>
      )}
    </>
  );
}
```

---

## 📋 Checklist: Adding New Event Type

When adding a new event type, follow these steps:

### 1. Determine Ownership
- [ ] Creator-only? → Add permission check
- [ ] Fan/community? → Allow any user

### 2. Create Publishing Hook
- [ ] Import `CREATOR_PUBKEY`, `getCreatorTag`, `isCreator`
- [ ] Add permission check (if creator-only)
- [ ] Build event tags
- [ ] **Add `tags.push(getCreatorTag())`**
- [ ] Sign with appropriate signer
- [ ] Publish to relays

### 3. Update Subscription Filter
- [ ] Creator-only: Use `authors: [artistPubkey]`
- [ ] Fan/community: Use `#p: [artistPubkey]`

### 4. Create/Update Parser
- [ ] Check event kind
- [ ] Check required tags
- [ ] **Validate creator tag** (if fan/community)
- [ ] Parse content

### 5. Add UI (if needed)
- [ ] Permission guard (if creator-only)
- [ ] Form/input component
- [ ] Error handling

---

## 🚨 Common Mistakes

### ❌ Hardcoding Pubkey
```typescript
const PUBKEY = 'feb88e80...'; // DON'T DO THIS
```

### ✅ Use Centralized Config
```typescript
import { CREATOR_PUBKEY } from '@/lib/config';
```

---

### ❌ Forgetting Creator Tag
```typescript
const tags = [
  ['t', 'qa'],
  ['t', 'question'],
];
// Missing creator tag!
```

### ✅ Always Add Creator Tag
```typescript
const tags = [
  ['t', 'qa'],
  ['t', 'question'],
];
tags.push(getCreatorTag()); // ✅
```

---

### ❌ No Permission Check (Creator Content)
```typescript
export function usePublishWork() {
  const publish = async (input) => {
    // No check - anyone can publish!
    const event = await signer.signEvent(...);
  };
}
```

### ✅ Validate Permissions
```typescript
export function usePublishWork() {
  const { pubkey } = useAuth();
  
  const publish = async (input) => {
    if (!isCreator(pubkey)) {
      throw new Error('Only the app owner can publish works.');
    }
    const event = await signer.signEvent(...);
  };
}
```

---

### ❌ Wrong Filter for Fan Content
```typescript
// Will only get creator's questions!
{ kinds: [1], authors: [artistPubkey], '#t': ['qa'] }
```

### ✅ Use #p Filter for Fan Content
```typescript
// Gets questions from any user, scoped to this app
{ kinds: [1], '#t': ['qa'], '#p': [artistPubkey] }
```

---

## 🔑 Key Functions

### `isCreator(pubkey)`
```typescript
// Returns true if pubkey matches CREATOR_PUBKEY
const canPublish = isCreator(currentUser.pubkey);
```

### `getCreatorTag()`
```typescript
// Returns ["p", CREATOR_PUBKEY]
tags.push(getCreatorTag());
```

### `hasCreatorTag(event)`
```typescript
// Returns true if event has ["p", CREATOR_PUBKEY] tag
if (!hasCreatorTag(event)) return null;
```

---

## 📊 Event Tag Examples

### Work (Creator-Only)
```json
{
  "kind": 31001,
  "pubkey": "feb88e80...",
  "tags": [
    ["d", "work_1733357890"],
    ["title", "My Album"],
    ["category", "music"],
    ["p", "feb88e80..."]  ← CREATOR TAG
  ]
}
```

### Q&A Question (Fan Content)
```json
{
  "kind": 1,
  "pubkey": "<fan_pubkey>",
  "tags": [
    ["t", "qa"],
    ["t", "question"],
    ["p", "feb88e80..."]  ← CREATOR TAG
  ],
  "content": "What inspired your song?"
}
```

### Poll Vote (Fan Content)
```json
{
  "kind": 8879,
  "pubkey": "<fan_pubkey>",
  "tags": [
    ["e", "<poll_id>"],
    ["t", "poll-vote"],
    ["option", "A"],
    ["p", "feb88e80..."]  ← CREATOR TAG
  ]
}
```

---

## 🎯 Remember

1. **Every event** needs `["p", CREATOR_PUBKEY]` tag
2. **Creator-only** hooks check `isCreator(pubkey)`
3. **Fan content** filters use `#p: [artistPubkey]`
4. **Parsers validate** creator tag for fan content
5. **UI hides** creator buttons for non-owners

---

**Quick Reference Complete!** 🚀

For detailed documentation, see:
- `APP_OWNER_TAGGING.md` - Full architecture guide
- `IMPLEMENTATION_SUMMARY.md` - What was implemented
- `ANALYSIS_CURRENT_IMPLEMENTATION.md` - Before/after comparison
