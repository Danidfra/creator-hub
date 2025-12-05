# Kind 0 Metadata Editing - Fix Documentation

## 🎯 Problem Statement

The initial implementation of the kind 0 (profile metadata) editor had critical issues:

1. **Overwrote existing fields** - Lost data like `nip05`, custom fields, and unknown keys
2. **Incorrect field mapping** - Converted `nip05` into a `fields` array entry (wrong!)
3. **No data preservation** - Didn't preserve unknown custom keys
4. **Destructive updates** - Replaced entire metadata instead of merging

### Example of the Bug

**Before edit (correct):**
```json
{
  "name": "Tester",
  "about": "dasdasd test",
  "picture": "https://example.svg",
  "nip05": "Hi@hi.com",
  "bot": false,
  "fields": [["wpp", "idk"]]
}
```

**After editing only "about" (WRONG - old implementation):**
```json
{
  "name": "Tester",
  "about": "Testando",
  "picture": "https://example.svg",
  "fields": [["NIP-05", "nostr:Hi@hi.com"]]  ❌ WRONG!
}
```

**Issues:**
- ❌ Lost `nip05` as top-level field
- ❌ Incorrectly added it to `fields` array
- ❌ Lost original `fields` entries like `["wpp", "idk"]`
- ❌ Lost `bot` flag

---

## ✅ Solution Implemented

### 1. Store Raw Kind 0 Event

**Added to `HomeStoreState`:**
```typescript
export interface HomeStoreState {
  creatorProfile?: ArtistProfile;
  creatorProfileEvent?: NostrEvent; // NEW: Raw kind 0 event
  // ... other fields
}
```

**Why:** We need access to the original JSON content to preserve all fields.

### 2. Proper Metadata Merging

**New merge logic in `usePublishProfile`:**

```typescript
// Get existing kind 0 event
const existingEvent = homeStore.getCreatorProfileEvent();
let existingMetadata: Record<string, unknown> = {};

if (existingEvent) {
  existingMetadata = JSON.parse(existingEvent.content);
}

// CRITICAL: Start with existing metadata to preserve ALL fields
const newMetadata: Record<string, unknown> = {
  ...existingMetadata, // Preserve everything (including unknown keys)
};

// Update ONLY the fields that were explicitly provided
newMetadata.name = metadata.name;
newMetadata.about = metadata.about;

// Optional fields - only update if provided
if (metadata.picture !== undefined) {
  if (metadata.picture) {
    newMetadata.picture = metadata.picture;
  } else {
    delete newMetadata.picture; // Explicitly cleared
  }
}

if (metadata.nip05 !== undefined) {
  if (metadata.nip05) {
    newMetadata.nip05 = metadata.nip05; // Keep as top-level!
  } else {
    delete newMetadata.nip05; // Explicitly cleared
  }
}

if (metadata.fields !== undefined) {
  if (metadata.fields.length > 0) {
    newMetadata.fields = metadata.fields;
  } else {
    delete newMetadata.fields; // Explicitly cleared
  }
}
```

**Key principles:**
1. ✅ Start with existing metadata (`...existingMetadata`)
2. ✅ Only overwrite fields that were explicitly edited
3. ✅ Preserve unknown keys (e.g., `website`, `twitter`, custom fields)
4. ✅ Keep `nip05` as top-level field (NOT in `fields` array)
5. ✅ Preserve existing `fields` array unless explicitly replaced

### 3. Load Complete Metadata in Edit Form

**Updated About page:**

```typescript
const handleEditClick = () => {
  // Get raw metadata from homeStore
  const rawEvent = homeStore.getCreatorProfileEvent();
  
  let aboutValue = profile.bio || '';
  let nip05Value = '';
  let fieldsValue: [string, string][] = [];
  
  if (rawEvent) {
    const metadata = JSON.parse(rawEvent.content);
    aboutValue = metadata.about || ''; // Full about text
    nip05Value = metadata.nip05 || '';
    fieldsValue = metadata.fields || [];
  }
  
  setFormData({
    name: profile.name || '',
    about: aboutValue,
    picture: profile.avatar || '',
    nip05: nip05Value,
    fields: fieldsValue,
  });
};
```

**Why:** Load ALL fields from the raw event, not just the parsed profile.

---

## 📊 Correct Behavior After Fix

### Scenario 1: Edit Only "About"

**Before:**
```json
{
  "name": "Tester",
  "about": "dasdasd test",
  "picture": "https://example.svg",
  "nip05": "Hi@hi.com",
  "bot": false,
  "fields": [["wpp", "idk"]]
}
```

**User changes:** Only edit "about" to "Testando"

**After (CORRECT):**
```json
{
  "name": "Tester",
  "about": "Testando",
  "picture": "https://example.svg",
  "nip05": "Hi@hi.com",           ✅ Preserved
  "bot": false,                    ✅ Preserved
  "fields": [["wpp", "idk"]]      ✅ Preserved
}
```

### Scenario 2: Add NIP-05

**Before:**
```json
{
  "name": "Artist",
  "about": "Bio text",
  "picture": "https://example.jpg",
  "fields": [["YouTube", "https://youtube.com/@artist"]]
}
```

**User changes:** Add NIP-05 "artist@domain.com"

**After (CORRECT):**
```json
{
  "name": "Artist",
  "about": "Bio text",
  "picture": "https://example.jpg",
  "nip05": "artist@domain.com",                            ✅ Added as top-level
  "fields": [["YouTube", "https://youtube.com/@artist"]]  ✅ Preserved
}
```

### Scenario 3: Update Custom Fields

**Before:**
```json
{
  "name": "Artist",
  "about": "Bio",
  "nip05": "artist@domain.com",
  "fields": [["YouTube", "https://youtube.com/@old"]]
}
```

**User changes:** Update fields to add Instagram

**After (CORRECT):**
```json
{
  "name": "Artist",
  "about": "Bio",
  "nip05": "artist@domain.com",                           ✅ Preserved
  "fields": [
    ["YouTube", "https://youtube.com/@old"],
    ["Instagram", "https://instagram.com/artist"]
  ]
}
```

### Scenario 4: Preserve Unknown Keys

**Before:**
```json
{
  "name": "Artist",
  "about": "Bio",
  "picture": "https://example.jpg",
  "website": "https://example.com",    // Unknown key
  "twitter": "artist123",              // Unknown key
  "customField": "value"               // Unknown key
}
```

**User changes:** Only edit "name" to "New Name"

**After (CORRECT):**
```json
{
  "name": "New Name",
  "about": "Bio",
  "picture": "https://example.jpg",
  "website": "https://example.com",    ✅ Preserved
  "twitter": "artist123",              ✅ Preserved
  "customField": "value"               ✅ Preserved
}
```

---

## 🔧 Files Modified

### 1. `src/lib/types.ts`
**Change:** Added `creatorProfileEvent` to `HomeStoreState`

```typescript
export interface HomeStoreState {
  creatorProfile?: ArtistProfile;
  creatorProfileEvent?: NostrEvent; // NEW: Raw kind 0 event
  // ...
}
```

**Why:** Store the raw kind 0 event for editing.

### 2. `src/lib/home-store.ts`
**Changes:**
- Added `creatorProfileEvent` to initial state
- Store raw event when handling kind 0
- Added `getCreatorProfileEvent()` method

```typescript
case 0: {
  const profile = parseProfile(event);
  if (profile) {
    this.state.creatorProfile = profile;
    this.state.creatorProfileEvent = event; // NEW: Store raw event
    didUpdate = true;
  }
  break;
}

// NEW: Method to get raw event
getCreatorProfileEvent(): NostrEvent | undefined {
  return this.state.creatorProfileEvent;
}
```

**Why:** Make raw event accessible for editing.

### 3. `src/hooks/usePublishProfile.ts`
**Changes:**
- Load existing metadata from raw event
- Proper merge logic (preserve all fields)
- Only update fields explicitly provided
- Keep `nip05` as top-level field
- Preserve unknown keys

**Key improvement:**
```typescript
// OLD (WRONG):
const newMetadata = {
  name: metadata.name,
  about: metadata.about,
  picture: metadata.picture,
  // ... lost everything else
};

// NEW (CORRECT):
const newMetadata = {
  ...existingMetadata,  // Preserve ALL existing fields
  name: metadata.name,  // Only overwrite what's provided
  about: metadata.about,
};
```

### 4. `src/pages/About.tsx`
**Changes:**
- Load raw metadata when entering edit mode
- Get `nip05` from raw event
- Get `fields` from raw event
- Get full `about` text from raw event

**Why:** Pre-fill form with complete, accurate data.

---

## 🧪 Testing

### Build Status
```bash
npm run build
# ✓ built in 1.12s
# No TypeScript errors
```

### Manual Testing Checklist

**Test 1: Preserve nip05**
- [ ] Create profile with nip05
- [ ] Edit only "about" field
- [ ] Save
- [ ] Verify nip05 still exists as top-level field
- [ ] Verify nip05 NOT in fields array

**Test 2: Preserve custom fields**
- [ ] Create profile with fields: [["YouTube", "url"]]
- [ ] Edit only "name" field
- [ ] Save
- [ ] Verify fields array still contains YouTube entry

**Test 3: Preserve unknown keys**
- [ ] Manually create kind 0 with custom keys (website, twitter, etc.)
- [ ] Edit profile via app
- [ ] Verify custom keys preserved in new event

**Test 4: Update nip05**
- [ ] Profile without nip05
- [ ] Add nip05 via edit form
- [ ] Save
- [ ] Verify nip05 added as top-level field

**Test 5: Clear nip05**
- [ ] Profile with nip05
- [ ] Clear nip05 field in edit form
- [ ] Save
- [ ] Verify nip05 removed from metadata

**Test 6: Update fields**
- [ ] Profile with existing fields
- [ ] Add new field via edit form
- [ ] Save
- [ ] Verify both old and new fields present

---

## 📋 NIP-01 Compliance

### Kind 0 Metadata Structure

According to NIP-01, kind 0 content should be a JSON object with these common fields:

```json
{
  "name": "string",
  "about": "string",
  "picture": "string (URL)",
  "nip05": "string (identifier)",
  "banner": "string (URL)",
  "website": "string (URL)",
  "lud16": "string (lightning address)",
  "fields": [["label", "value"], ...]  // Custom fields
}
```

**Our implementation:**
- ✅ Follows NIP-01 structure
- ✅ Preserves all standard fields
- ✅ Preserves unknown/custom fields
- ✅ Keeps `nip05` as top-level (not in `fields`)
- ✅ Properly handles `fields` array
- ✅ Non-destructive updates

---

## 🎯 Key Principles

### 1. Non-Destructive Updates
**Rule:** Only modify fields explicitly edited by the user.

**Implementation:**
```typescript
const merged = {
  ...existingMetadata,  // Start with everything
  ...updatedFields,     // Overwrite only what changed
};
```

### 2. Preserve Unknown Keys
**Rule:** Don't remove fields we don't understand.

**Implementation:**
```typescript
// Existing metadata might have:
// { name, about, customField1, customField2, ... }

// We preserve ALL of it, only updating what we know about
```

### 3. Explicit Field Handling
**Rule:** Only update fields that are defined (not `undefined`).

**Implementation:**
```typescript
if (metadata.picture !== undefined) {
  if (metadata.picture) {
    newMetadata.picture = metadata.picture;
  } else {
    delete newMetadata.picture; // Explicitly cleared
  }
}
// If undefined, don't touch it (preserve existing)
```

### 4. Correct Field Placement
**Rule:** `nip05` is ALWAYS a top-level field, NEVER in `fields` array.

**Implementation:**
```typescript
// CORRECT:
newMetadata.nip05 = "artist@domain.com";

// WRONG:
newMetadata.fields = [["NIP-05", "artist@domain.com"]];
```

---

## 🔍 Debugging

### Check Raw Event Content

```javascript
// In browser console
const homeStore = require('@/lib/home-store').homeStore;
const event = homeStore.getCreatorProfileEvent();
console.log('Raw metadata:', JSON.parse(event.content));
```

### Verify Merge Logic

```javascript
// Add to usePublishProfile hook
console.log('Existing metadata:', existingMetadata);
console.log('Updated metadata:', metadata);
console.log('Merged metadata:', newMetadata);
```

### Compare Before/After

```javascript
// Before edit
const before = JSON.parse(homeStore.getCreatorProfileEvent().content);

// After edit (check published event)
const after = JSON.parse(newEvent.content);

// What changed?
console.log('Removed keys:', 
  Object.keys(before).filter(k => !(k in after))
);
console.log('Added keys:', 
  Object.keys(after).filter(k => !(k in before))
);
```

---

## ✨ Summary

### What Was Broken
- ❌ Lost `nip05` field
- ❌ Converted `nip05` to `fields` entry (wrong!)
- ❌ Lost existing `fields` array
- ❌ Lost unknown custom keys
- ❌ Destructive updates

### What Was Fixed
- ✅ Preserve ALL existing metadata
- ✅ Keep `nip05` as top-level field
- ✅ Preserve existing `fields` array
- ✅ Preserve unknown custom keys
- ✅ Non-destructive merge logic
- ✅ Only update explicitly edited fields

### Impact
- 😊 **Safe editing** - Won't lose data
- 😊 **NIP-01 compliant** - Correct metadata structure
- 😊 **Future-proof** - Preserves unknown fields
- 😊 **Predictable** - Clear merge behavior

---

**The kind 0 metadata editing is now SAFE, CORRECT, and NIP-01 COMPLIANT! ✅**

---

_Last updated: December 4, 2025_
_Status: ✅ FIXED_
_Build: ✅ PASSING_
