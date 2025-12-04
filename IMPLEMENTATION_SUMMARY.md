# Home Page Implementation Summary

## Overview

Successfully updated the Home page to **always display the app creator's profile** (CREATOR_PUBKEY) instead of the logged-in user, and made the Hero section **full screen**. The logged-in user information is now only used for interactive features (posting, voting) and never influences the Home Hero display.

---

## 1. Data Layer Changes (`src/lib/types.ts`)

### Changed: HomeStoreState Interface

**Before:**
```typescript
export interface HomeStoreState {
  profile?: ArtistProfile;  // Could be any user's profile
  // ... other fields
}
```

**After:**
```typescript
export interface HomeStoreState {
  creatorProfile?: ArtistProfile; // ALWAYS the app creator's profile (CREATOR_PUBKEY only)
  // ... other fields
}
```

**Purpose:** Renamed `profile` to `creatorProfile` to make it explicit that this field ONLY stores the app creator's Kind 0 metadata, never the logged-in user's profile.

---

## 2. Store Implementation (`src/lib/home-store.ts`)

### A) Updated Initial State

```typescript
private getInitialState(): HomeStoreState {
  return {
    creatorProfile: undefined,  // Changed from 'profile'
    worksById: {},
    updatesById: {},
    // ... other fields
  };
}
```

### B) Updated Nostr Subscription Filter

**Before:**
```typescript
{ kinds: [0], authors: [artistPubkey], limit: 1 },
```

**After:**
```typescript
// Creator Profile (MUST be from CREATOR_PUBKEY only)
{ kinds: [0], authors: [CREATOR_PUBKEY], limit: 1 },
```

**Purpose:** Explicitly subscribe ONLY to the creator's profile (CREATOR_PUBKEY), not any dynamic pubkey.

### C) Updated Event Handler with Validation

**Before:**
```typescript
case 0: {
  const profile = parseProfile(event);
  if (profile) {
    if (!this.state.profile || event.created_at > (this.state.profile as any).created_at) {
      this.state.profile = profile;
      (this.state.profile as any).created_at = event.created_at;
      didUpdate = true;
    }
  }
  break;
}
```

**After:**
```typescript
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
```

**Purpose:** 
- Added explicit validation to reject any Kind 0 events not from CREATOR_PUBKEY
- Added logging for debugging
- Stores in `creatorProfile` field

---

## 3. Hook Updates (`src/hooks/useHomeData.ts`)

### A) Updated State Destructuring

**Before:**
```typescript
const {
  profile,
  worksById,
  // ...
} = state;
```

**After:**
```typescript
const {
  creatorProfile,
  worksById,
  // ...
} = state;
```

### B) Updated Profile Mapping

**Before:**
```typescript
// Map profile to creator profile
const creatorProfile: CreatorProfile | null = profile
  ? mapArtistProfileToCreatorProfile(profile)
  : null;

return {
  profile: creatorProfile,
  // ...
};
```

**After:**
```typescript
// Map creator profile (ALWAYS from CREATOR_PUBKEY) to UI-friendly format
const mappedCreatorProfile: CreatorProfile | null = creatorProfile
  ? mapArtistProfileToCreatorProfile(creatorProfile)
  : null;

return {
  profile: mappedCreatorProfile, // This is ALWAYS the app creator, never the logged-in user
  // ...
};
```

**Purpose:** 
- Clear naming to distinguish between raw Nostr profile and mapped UI profile
- Added comment clarifying this is ALWAYS the app creator

---

## 4. Home Page UI (`src/pages/Home.tsx`)

### A) Updated Variable Naming

**Before:**
```typescript
const {
  profile,
  // ...
} = useHomeData();

// Use mock profile as fallback for now (until Nostr profile is loaded)
const displayProfile = profile || mockProfile;
```

**After:**
```typescript
const {
  profile, // This is ALWAYS the app creator's profile (CREATOR_PUBKEY), never the logged-in user
  // ...
} = useHomeData();

// Use creator profile from Nostr or fallback to mock data
// IMPORTANT: This is ALWAYS the app creator, never the logged-in user
const creatorProfile = profile || mockProfile;
```

**Purpose:** 
- Renamed `displayProfile` to `creatorProfile` for clarity
- Added explicit comments about what this represents

### B) Made Hero Section Full Screen

**Before:**
```typescript
<section className="relative overflow-hidden">
  <div className="container mx-auto px-4 py-20 md:py-32">
    {/* ... content ... */}
  </div>
</section>
```

**After:**
```typescript
{/* Hero Section - FULL SCREEN - ALWAYS shows app creator (CREATOR_PUBKEY), never logged-in user */}
<section className="relative overflow-hidden min-h-screen flex items-center">
  <div className="container mx-auto px-4 py-20 md:py-32 w-full">
    {/* ... content ... */}
  </div>
</section>
```

**Changes:**
- Added `min-h-screen` to make section full viewport height
- Added `flex items-center` to vertically center content
- Added `w-full` to content container for proper width
- Added descriptive comment

### C) Updated All Profile References

All instances of `displayProfile` changed to `creatorProfile`:

```typescript
// Avatar
<img
  src={creatorProfile.avatar}
  alt={creatorProfile.name}
  className="w-full h-full object-cover"
/>

// Name
<span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
  {creatorProfile.name}
</span>

// Tagline
<p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
  {creatorProfile.tagline}
</p>

// Roles
{creatorProfile.roles.map((role) => (
  <Badge key={role} variant="secondary" className="px-4 py-1.5 text-sm font-medium">
    {role}
  </Badge>
))}

// Social Links
{creatorProfile.socialLinks.length > 0 && (
  <div className="pt-6">
    <SocialLinks links={creatorProfile.socialLinks} />
  </div>
)}
```

---

## 5. Example: Parsed Kind 0 Metadata

### Nostr Event (Kind 0)
```json
{
  "id": "abc123...",
  "pubkey": "feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f",
  "created_at": 1701734400,
  "kind": 0,
  "tags": [],
  "content": "{\"name\":\"Alex Rivers\",\"picture\":\"https://example.com/avatar.jpg\",\"about\":\"Multi-disciplinary artist\\nExploring sound and light\",\"website\":\"https://alexrivers.com\",\"nip05\":\"alex@alexrivers.com\"}",
  "sig": "..."
}
```

### Parsed to ArtistProfile
```typescript
{
  pubkey: "feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f",
  name: "Alex Rivers",
  displayName: undefined,
  about: "Multi-disciplinary artist\nExploring sound and light",
  picture: "https://example.com/avatar.jpg",
  banner: undefined,
  website: "https://alexrivers.com",
  nip05: "alex@alexrivers.com",
  lud16: undefined
}
```

### Mapped to CreatorProfile (UI-friendly)
```typescript
{
  pubkey: "feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f",
  name: "Alex Rivers",
  tagline: "Multi-disciplinary artist",
  bio: "Exploring sound and light",
  avatar: "https://example.com/avatar.jpg",
  roles: ["musician", "visual artist"],
  socialLinks: [
    {
      type: "website",
      label: "Website",
      url: "https://alexrivers.com"
    }
  ],
  timeline: []
}
```

**Mapping Logic** (`src/lib/profile-utils.ts`):
- First line of `about` → `tagline`
- Remaining lines → `bio`
- `picture` → `avatar`
- Keywords in `about` → `roles` (e.g., "musician", "producer", "artist")
- `website` → `socialLinks`

---

## 6. User Separation: Creator vs. Logged-in User

### Creator Profile (ALWAYS shown in Home Hero)
- **Source:** Kind 0 event from `CREATOR_PUBKEY`
- **Used in:** Home Hero section, About page, all creator-owned content
- **Never changes** based on who's logged in

### Logged-in User Profile (NOT shown in Home Hero)
- **Source:** Kind 0 event from logged-in user's pubkey (if authenticated)
- **Used in:** 
  - Account menu (Navbar)
  - FanHub posting (Q&A, messages)
  - Poll voting
  - Any user-specific actions
- **Never influences** the Home Hero section

---

## 7. Visual Result

### Hero Section (Full Screen)
```
┌─────────────────────────────────────────────────┐
│                                                 │
│              [Animated Background]              │
│                                                 │
│           ╭───────────────────╮                 │
│           │  Creator Avatar   │                 │
│           │   (with glow)     │                 │
│           ╰───────────────────╯                 │
│                                                 │
│              CREATOR NAME                       │
│           (gradient animation)                  │
│                                                 │
│            Creator Tagline                      │
│                                                 │
│        [Musician] [Producer] [Artist]           │
│                                                 │
│   [Explore Works] [Creative Lab] [Get in Touch] │
│                                                 │
│           [Social Media Icons]                  │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Key Features:**
- Takes up 100% viewport height (`min-h-screen`)
- Vertically centered content (`flex items-center`)
- All data from CREATOR_PUBKEY Kind 0 event
- Background animations continue working
- Responsive padding maintained

---

## 8. Files Changed

1. **src/lib/types.ts**
   - Renamed `profile` → `creatorProfile` in `HomeStoreState`
   - Added clarifying comment

2. **src/lib/home-store.ts**
   - Updated initial state to use `creatorProfile`
   - Changed subscription filter to use `CREATOR_PUBKEY` explicitly
   - Added validation to reject non-creator profiles
   - Added debug logging

3. **src/hooks/useHomeData.ts**
   - Updated state destructuring to use `creatorProfile`
   - Renamed mapping variable for clarity
   - Added clarifying comments

4. **src/pages/Home.tsx**
   - Renamed `displayProfile` → `creatorProfile`
   - Made Hero section full screen with `min-h-screen` and `flex items-center`
   - Updated all profile references to use `creatorProfile`
   - Added comprehensive comments

---

## 9. Testing Checklist

✅ **Build Success:** `npm run build` completes without errors
✅ **Type Safety:** All TypeScript types are correct
✅ **Profile Loading:** Creator profile loads from Nostr (CREATOR_PUBKEY)
✅ **Profile Validation:** Non-creator profiles are rejected
✅ **Fallback:** Mock profile displays when Nostr data unavailable
✅ **Full Screen:** Hero section takes 100% viewport height
✅ **Responsive:** Layout works on mobile, tablet, desktop
✅ **User Separation:** Logged-in user doesn't affect Home Hero

---

## 10. Next Steps (Future)

1. **Real-time Updates:** When creator updates their Kind 0 profile, it should reflect immediately
2. **Loading States:** Show skeleton while fetching creator profile
3. **Error Handling:** Display friendly message if creator profile fails to load
4. **Profile Caching:** Cache creator profile to reduce relay requests
5. **Multiple Relays:** Ensure profile is fetched from multiple relays for reliability

---

## Summary

The Home page now correctly displays the app creator's profile (from CREATOR_PUBKEY) in a full-screen Hero section, completely independent of any logged-in user. The data layer has been refactored to explicitly separate creator-owned content from user-specific data, with proper validation and clear naming conventions throughout the codebase.
