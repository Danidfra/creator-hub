# Visual Summary: Home Page Updates

## 🎯 Key Changes at a Glance

### 1. Full Screen Hero Section

**BEFORE:**
```
┌─────────────────────────────┐
│ Navbar                      │
├─────────────────────────────┤
│                             │
│    [Some padding/space]     │
│                             │
│      Creator Avatar         │
│      Creator Name           │
│      Creator Tagline        │
│      [CTA Buttons]          │
│                             │
│    [More content below]     │
│                             │
└─────────────────────────────┘
```

**AFTER:**
```
┌─────────────────────────────┐
│ Navbar                      │
├─────────────────────────────┤
│                             │
│                             │
│      Creator Avatar         │
│      Creator Name           │
│      Creator Tagline        │◄─── VERTICALLY
│      [CTA Buttons]          │    CENTERED
│                             │
│                             │
│   Takes 100vh (full screen) │
│                             │
└─────────────────────────────┘
[Featured Works section below]
```

---

## 2. Data Flow Architecture

### BEFORE (Ambiguous)
```
┌─────────────────────────────────────────────┐
│  Nostr Relay                                │
│                                             │
│  Kind 0 events from:                        │
│  - CREATOR_PUBKEY (??)                      │
│  - Logged-in user (??)                      │
│  - Anyone (??)                              │
└─────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────┐
│  home-store.ts                              │
│                                             │
│  state.profile = ???                        │
│  (Could be anyone's profile)                │
└─────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────┐
│  Home.tsx                                   │
│                                             │
│  displayProfile = profile || mockProfile    │
│  (Unclear whose profile this is)            │
└─────────────────────────────────────────────┘
```

### AFTER (Crystal Clear)
```
┌─────────────────────────────────────────────┐
│  Nostr Relay                                │
│                                             │
│  Kind 0 events ONLY from:                   │
│  ✅ CREATOR_PUBKEY (feb88e80...)            │
│  ❌ Anyone else (rejected)                  │
└─────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────┐
│  home-store.ts                              │
│                                             │
│  Subscription filter:                       │
│  { kinds: [0], authors: [CREATOR_PUBKEY] }  │
│                                             │
│  Event handler validation:                  │
│  if (event.pubkey !== CREATOR_PUBKEY) {     │
│    reject();                                │
│  }                                          │
│                                             │
│  state.creatorProfile = validated profile   │
│  (ALWAYS and ONLY the app creator)          │
└─────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────┐
│  useHomeData.ts                             │
│                                             │
│  Maps ArtistProfile → CreatorProfile        │
│  (Adds UI-friendly fields)                  │
└─────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────┐
│  Home.tsx                                   │
│                                             │
│  creatorProfile = profile || mockProfile    │
│  (ALWAYS the app creator, NEVER logged-in)  │
│                                             │
│  Displays in full-screen Hero section       │
└─────────────────────────────────────────────┘
```

---

## 3. Profile Data Structure

### Raw Nostr Event (Kind 0)
```json
{
  "kind": 0,
  "pubkey": "feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f",
  "content": {
    "name": "Alex Rivers",
    "picture": "https://example.com/avatar.jpg",
    "about": "Multi-disciplinary artist\nExploring sound and light",
    "website": "https://alexrivers.com",
    "nip05": "alex@alexrivers.com"
  }
}
```
↓ **Parsed by `parseProfile()`**

### ArtistProfile (Raw)
```typescript
{
  pubkey: "feb88e80...",
  name: "Alex Rivers",
  picture: "https://example.com/avatar.jpg",
  about: "Multi-disciplinary artist\nExploring sound and light",
  website: "https://alexrivers.com",
  nip05: "alex@alexrivers.com"
}
```
↓ **Mapped by `mapArtistProfileToCreatorProfile()`**

### CreatorProfile (UI-friendly)
```typescript
{
  pubkey: "feb88e80...",
  name: "Alex Rivers",           // ← Used in Hero
  tagline: "Multi-disciplinary artist",  // ← First line of 'about'
  bio: "Exploring sound and light",      // ← Rest of 'about'
  avatar: "https://example.com/avatar.jpg",  // ← Used in Hero
  roles: ["musician", "visual artist"],      // ← Extracted from keywords
  socialLinks: [
    { type: "website", label: "Website", url: "https://alexrivers.com" }
  ],
  timeline: []
}
```

---

## 4. Component Hierarchy

```
Home.tsx
│
├─ Hero Section (FULL SCREEN) ◄── ALWAYS shows creatorProfile
│  │
│  ├─ Animated Background
│  │  ├─ Gradient overlays
│  │  ├─ Animated blobs
│  │  └─ Noise texture
│  │
│  └─ Content (vertically centered)
│     ├─ Avatar (creatorProfile.avatar)
│     ├─ Name (creatorProfile.name)
│     ├─ Tagline (creatorProfile.tagline)
│     ├─ Role Badges (creatorProfile.roles)
│     ├─ CTA Buttons
│     └─ Social Links (creatorProfile.socialLinks)
│
├─ Featured Works Section
│
├─ Latest Works Section
│
├─ News & Updates Section
│
├─ Creative Lab Preview Section
│
└─ FanHub Preview Section
   ├─ Latest Q&A ◄── Can be from any user
   ├─ Fan Messages ◄── Can be from any user
   └─ Active Poll ◄── Votes from any user
```

---

## 5. User Context Separation

### Creator Profile (App Owner)
```
┌─────────────────────────────────────────────┐
│  CREATOR_PUBKEY                             │
│  feb88e80a63d6a25b4b56eed4fac67342a97f...   │
│                                             │
│  Used for:                                  │
│  ✅ Home Hero section (avatar, name, etc.)  │
│  ✅ About page                              │
│  ✅ All creator-owned content               │
│  ✅ Works, updates, creative lab items      │
│                                             │
│  NEVER changes based on who's logged in     │
└─────────────────────────────────────────────┘
```

### Logged-in User (Visitor/Fan)
```
┌─────────────────────────────────────────────┐
│  User's pubkey (if authenticated)           │
│  abc123def456...                            │
│                                             │
│  Used for:                                  │
│  ✅ Account menu (Navbar)                   │
│  ✅ Posting Q&A questions                   │
│  ✅ Sending fan messages                    │
│  ✅ Voting on polls                         │
│                                             │
│  NEVER shown in Home Hero section           │
└─────────────────────────────────────────────┘
```

---

## 6. CSS Changes

### Hero Section Classes

**BEFORE:**
```tsx
<section className="relative overflow-hidden">
  <div className="container mx-auto px-4 py-20 md:py-32">
    {/* Content */}
  </div>
</section>
```

**AFTER:**
```tsx
<section className="relative overflow-hidden min-h-screen flex items-center">
  <div className="container mx-auto px-4 py-20 md:py-32 w-full">
    {/* Content */}
  </div>
</section>
```

**Key Additions:**
- `min-h-screen` → Makes section 100vh (full viewport height)
- `flex items-center` → Vertically centers content
- `w-full` → Ensures container takes full width

---

## 7. Code Quality Improvements

### Before (Ambiguous naming)
```typescript
const displayProfile = profile || mockProfile;

<img src={displayProfile.avatar} alt={displayProfile.name} />
```

### After (Clear naming)
```typescript
// This is ALWAYS the app creator's profile (CREATOR_PUBKEY), never the logged-in user
const creatorProfile = profile || mockProfile;

<img src={creatorProfile.avatar} alt={creatorProfile.name} />
```

**Benefits:**
- ✅ Self-documenting code
- ✅ Prevents confusion about whose profile is shown
- ✅ Makes intent explicit
- ✅ Easier for future developers to understand

---

## 8. Validation Flow

```
Nostr Event Received (Kind 0)
         │
         ▼
┌─────────────────────────┐
│ Is pubkey === CREATOR_  │
│ PUBKEY?                 │
└─────────────────────────┘
         │
    ┌────┴────┐
    │         │
   YES       NO
    │         │
    ▼         ▼
 Accept    Reject
    │         │
    ▼         └─── Log warning
Parse &            "Ignoring profile
Store as           from non-creator"
creatorProfile
    │
    ▼
Notify UI
to re-render
```

---

## 9. Error Handling

### Loading State
```tsx
{isLoading && !creatorProfile.avatar ? (
  <Skeleton className="relative w-32 h-32 md:w-40 md:h-40 rounded-full" />
) : (
  <img src={creatorProfile.avatar} alt={creatorProfile.name} />
)}
```

### Error State
```tsx
if (isError) {
  return (
    <Card className="border-destructive">
      <CardContent>
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h2>Failed to Load Data</h2>
        <p>{error?.message || 'Could not connect to Nostr relays'}</p>
        <Button onClick={refresh}>Try Again</Button>
      </CardContent>
    </Card>
  );
}
```

### Fallback
```tsx
const creatorProfile = profile || mockProfile;
// If Nostr profile fails to load, use mock data
```

---

## 10. Testing Scenarios

### ✅ Scenario 1: Fresh Page Load
1. User visits home page
2. Nostr subscription starts
3. Kind 0 event from CREATOR_PUBKEY received
4. Profile parsed and mapped
5. Hero section displays creator info
6. Full screen with vertical centering

### ✅ Scenario 2: Logged-in User
1. User logs in with NIP-07 extension
2. User's pubkey stored in auth context
3. Home Hero STILL shows CREATOR_PUBKEY profile
4. User's profile only used for posting/voting
5. No confusion about whose profile is displayed

### ✅ Scenario 3: Profile Update
1. Creator publishes new Kind 0 event
2. Event received by subscription
3. Validated (pubkey === CREATOR_PUBKEY)
4. Newer timestamp → replaces old profile
5. UI updates automatically
6. Hero section shows new info

### ✅ Scenario 4: Invalid Profile
1. Random user publishes Kind 0 event
2. Event received by subscription
3. Validation fails (pubkey !== CREATOR_PUBKEY)
4. Event rejected with warning
5. creatorProfile unchanged
6. Hero section unaffected

---

## Summary

All changes ensure the Home page **always displays the app creator** (CREATOR_PUBKEY) in a **full-screen, vertically-centered Hero section**, completely independent of any logged-in user. The architecture is now crystal clear, type-safe, and self-documenting.
