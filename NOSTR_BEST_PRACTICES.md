# Nostr Best Practices - Quick Reference

This guide provides quick rules for working with Nostr in this codebase.

---

## 🚫 **DON'T DO THIS**

### ❌ Creating New NostrPool Instances
```typescript
// ❌ WRONG - Creates new WebSocket connections
const pool = new NostrPool(RELAYS);
await pool.connect();
await pool.publish(event);
pool.close();
```

### ❌ Calling refresh() After Publishing
```typescript
// ❌ WRONG - Tears down and recreates subscriptions
const result = await publish(input);
if (result.ok) {
  refresh();  // DON'T DO THIS
}
```

### ❌ Missing Authors Filter
```typescript
// ❌ WRONG - Receives events from entire network
const filters: NostrFilter[] = [
  { kinds: [1], '#t': ['update'], limit: 10 }  // Missing authors!
];
```

### ❌ Not Checking for Duplicates
```typescript
// ❌ WRONG - Processes duplicate events
private handleEvent(event: NostrEvent): void {
  this.state.worksById[event.id] = parseWork(event);
  this.notifyListeners();  // Every time!
}
```

### ❌ Calling notifyListeners() Directly
```typescript
// ❌ WRONG - Causes excessive re-renders
this.state.worksById[work.id] = work;
this.notifyListeners();  // After EVERY event
```

---

## ✅ **DO THIS INSTEAD**

### ✅ Use Shared NostrPool
```typescript
// ✅ CORRECT - Reuses existing WebSocket connections
const pool = homeStore.getPublisher();

if (!pool) {
  throw new Error('Nostr pool not initialized. Please wait for connection.');
}

await pool.publish(event);
// DO NOT close the pool - it's shared!
```

### ✅ Use Optimistic Updates
```typescript
// ✅ CORRECT - Instant UI feedback
const event = await signer.signEvent(eventTemplate);

// Add to cache immediately
homeStore.addEventOptimistically(event);

// Publish to relays (async, no waiting)
const result = await pool.publish(event);

if (result.ok) {
  // NO refresh() call needed!
}
```

### ✅ Always Add Authors Filter
```typescript
// ✅ CORRECT - Only receives creator's events
const filters: NostrFilter[] = [
  { kinds: [1], authors: [artistPubkey], '#t': ['update'], limit: 10 }
];
```

### ✅ Check for Duplicates
```typescript
// ✅ CORRECT - Deduplication and timestamp checking
private handleEvent(event: NostrEvent): void {
  // Skip if already processed
  if (this.seenEventIds.has(event.id)) {
    return;
  }
  this.seenEventIds.add(event.id);

  let didUpdate = false;

  const work = parseWork(event);
  if (work) {
    const existing = this.state.worksById[work.id];
    // Only update if newer or doesn't exist
    if (!existing || event.created_at >= existing.createdAt) {
      this.state.worksById[work.id] = work;
      didUpdate = true;
    }
  }

  if (didUpdate) {
    this.scheduleBatchedNotification();
  }
}
```

### ✅ Use Batched Notifications
```typescript
// ✅ CORRECT - Batch multiple updates
private scheduleBatchedNotification(): void {
  if (this.pendingNotification) return;
  
  this.pendingNotification = true;
  
  setTimeout(() => {
    this.pendingNotification = false;
    this.notifyListeners();
  }, 0);
}
```

---

## 📝 **Publishing Event Checklist**

When creating a new publish hook, follow this checklist:

- [ ] Import `homeStore` instead of creating new `NostrPool`
- [ ] Get pool via `const pool = homeStore.getPublisher()`
- [ ] Check if pool exists before using
- [ ] Create and sign event
- [ ] Call `homeStore.addEventOptimistically(event)` BEFORE publishing
- [ ] Publish to relays
- [ ] DO NOT close the pool
- [ ] DO NOT call `refresh()` in the component

---

## 🏗️ **Event Structure Standards**

### Kind 1 (Updates/News)
```typescript
const tags = [
  ['t', 'update'],  // Required tag
  ['badge', 'New Release'],  // Optional badge
];
const event = createEventTemplate(1, content, tags);
```

### Kind 31001 (Works)
```typescript
const tags = [
  ['d', `work_${Date.now()}`],  // Unique identifier
  ['title', input.title],
  ['category', input.category],
  ['subtitle', input.subtitle],
  ['description', input.description],
  ['image', input.coverImage],
  ['published_at', input.releaseDate],
  ['t', 'featured'],  // If featured
  ['t', 'music'],     // Category tags
];
const event = createEventTemplate(31001, '', tags);
```

### Kind 30023 (Creative Lab)
```typescript
const tags = [
  ['d', `creative_${Date.now()}`],
  ['title', input.title],
  ['t', 'lyrics'],  // Type tag
  ['t', 'custom-tag'],  // Additional tags
];
const content = `# ${input.title}\n\n${input.content}`;
const event = createEventTemplate(30023, content, tags);
```

### Kind 34189 (Polls)
```typescript
const tags = [
  ['d', `poll_${Date.now()}`],
  ['option', 'A', 'First Option'],
  ['option', 'B', 'Second Option'],
  ['enddate', endTimestamp.toString()],
];
const event = createEventTemplate(34189, question, tags);
```

### Kind 8879 (Poll Votes)
```typescript
const tags = [
  ['e', pollId],  // Reference to poll event
  ['t', 'poll-vote'],
  ['option', optionKey],  // e.g., 'A', 'B', 'C'
];
const event = createEventTemplate(8879, optionKey, tags);
```

---

## 🔍 **Debugging Tips**

### Check WebSocket Connections
1. Open Chrome DevTools
2. Go to Network tab
3. Filter by "WS" (WebSocket)
4. Should see exactly 3 connections (one per relay)
5. Connections should stay open (not opening/closing repeatedly)

### Check Event Filtering
1. Open Console
2. Look for `[HomeStore]` logs
3. Verify `authors` filter is present in all REQ messages
4. Check that only creator's pubkey appears in received events

### Check Optimistic Updates
1. Publish an event
2. Should appear in UI immediately (< 100ms)
3. Console should show: `[HomeStore] Adding event optimistically: <event-id>`
4. Should NOT see subscription recreation logs

### Check Deduplication
1. Monitor console for duplicate event warnings
2. Should see: `[HomeStore]` skipping already-seen events
3. UI should not flicker or show duplicate items

---

## 📚 **Common Patterns**

### Publishing Pattern
```typescript
export function usePublishThing(): UsePublishThingResult {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const publish = useCallback(async (input: NewThingInput): Promise<PublishResult> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const signer = new SimpleSigner({ pubkey: PUBKEY });
      const pool = homeStore.getPublisher();
      
      if (!pool) {
        throw new Error('Nostr pool not initialized. Please wait for connection.');
      }

      // Create tags
      const tags = [
        ['d', `thing_${Date.now()}`],
        ['title', input.title],
      ];

      // Create and sign event
      const eventTemplate = createEventTemplate(KIND, content, tags);
      const event = await signer.signEvent(eventTemplate);

      // OPTIMISTIC UPDATE
      homeStore.addEventOptimistically(event);

      // Publish to relays
      const result = await pool.publish(event);

      if (result.ok) {
        setLastEventId(result.eventId || null);
      } else {
        setError(result.error || new Error('Failed to publish'));
      }

      return result;

    } catch (e) {
      const error = toError(e);
      setError(error);
      return { ok: false, error };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return { publish, isSubmitting, error, lastEventId };
}
```

### Page Handler Pattern
```typescript
const handlePublish = async (formData: FormData) => {
  const input = {
    title: formData.get('title') as string,
    content: formData.get('content') as string,
  };

  const result = await publish(input);
  
  if (result.ok) {
    setShowForm(false);
    // NO refresh() call!
    const form = document.getElementById('form-id') as HTMLFormElement;
    form?.reset();
  }
};
```

---

## ⚠️ **Common Pitfalls**

### 1. Forgetting to Check Pool Exists
```typescript
// ❌ WRONG
const pool = homeStore.getPublisher();
await pool.publish(event);  // May crash if pool is null!

// ✅ CORRECT
const pool = homeStore.getPublisher();
if (!pool) {
  throw new Error('Nostr pool not initialized');
}
await pool.publish(event);
```

### 2. Creating Events Without Optimistic Update
```typescript
// ❌ WRONG - User waits 2-5 seconds for feedback
const event = await signer.signEvent(eventTemplate);
const result = await pool.publish(event);

// ✅ CORRECT - User sees update instantly
const event = await signer.signEvent(eventTemplate);
homeStore.addEventOptimistically(event);  // Add this!
const result = await pool.publish(event);
```

### 3. Using Wrong Tag Names
```typescript
// ❌ WRONG - Parser won't recognize these
tags.push(['poll-option', 'A', 'First']);
tags.push(['poll-end-time', timestamp]);

// ✅ CORRECT - Matches parser expectations
tags.push(['option', 'A', 'First']);
tags.push(['enddate', timestamp]);
```

### 4. Forgetting Authors Filter
```typescript
// ❌ WRONG - Gets events from entire network
{ kinds: [1], '#t': ['update'] }

// ✅ CORRECT - Only gets creator's events
{ kinds: [1], authors: [artistPubkey], '#t': ['update'] }
```

---

## 🎯 **Quick Rules**

1. **One Pool to Rule Them All** - Always use `homeStore.getPublisher()`
2. **Optimistic First** - Call `addEventOptimistically()` before publishing
3. **No Refresh** - Never call `refresh()` after publishing
4. **Always Filter** - Every filter needs `authors: [artistPubkey]`
5. **Dedupe Everything** - Check `seenEventIds` before processing
6. **Batch Notifications** - Use `scheduleBatchedNotification()`
7. **Check Pool** - Always verify pool exists before using
8. **Match Tags** - Use tag names that match parser expectations

---

## 📖 **Further Reading**

- [NOSTR_FIXES_SUMMARY.md](./NOSTR_FIXES_SUMMARY.md) - Complete analysis of fixes
- [NIP-01](https://github.com/nostr-protocol/nips/blob/master/01.md) - Basic protocol
- [NIP-19](https://github.com/nostr-protocol/nips/blob/master/19.md) - bech32-encoded entities
- [NIP-23](https://github.com/nostr-protocol/nips/blob/master/23.md) - Long-form content

---

**Remember:** When in doubt, check how existing publish hooks are implemented!
