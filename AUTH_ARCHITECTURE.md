# Nostr Authentication Architecture

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Filemon Hub App                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
    ┌───────────────────┐       ┌──────────────────┐
    │  Creator Content  │       │  Logged-in User  │
    │   (Read-Only)     │       │   (Interactive)  │
    └───────────────────┘       └──────────────────┘
                │                           │
                │                           │
                ▼                           ▼
    ┌───────────────────┐       ┌──────────────────┐
    │   CREATOR_PUBKEY  │       │     useAuth()    │
    │   (from config)   │       │  (localStorage)  │
    └───────────────────┘       └──────────────────┘
                │                           │
                │                           │
                ▼                           ▼
    ┌───────────────────┐       ┌──────────────────┐
    │    homeStore      │       │  User NostrPool  │
    │  (shared pool)    │       │  (user profile)  │
    └───────────────────┘       └──────────────────┘
                │                           │
                │                           │
                └───────────┬───────────────┘
                            │
                            ▼
                ┌───────────────────┐
                │   Nostr Relays    │
                │  - relay.damus.io │
                │  - relay.nostr.band│
                │  - nos.lol        │
                └───────────────────┘
```

---

## 🔄 Authentication Flow

### 1️⃣ First Visit (Not Logged In)

```
User opens app
      │
      ▼
useAuth checks localStorage
      │
      ├─ No session found
      │
      ▼
Show "Connect Nostr" button
      │
      ▼
User can browse all creator content (read-only)
```

### 2️⃣ Login Flow

```
User clicks "Connect Nostr"
      │
      ▼
useAuth.login() called
      │
      ▼
window.nostr.getPublicKey() ← ONLY PERMISSION PROMPT
      │
      ▼
Save to localStorage:
{
  pubkey: "abc123...",
  timestamp: 1234567890
}
      │
      ▼
Fetch user profile from Nostr
      │
      ▼
User is logged in ✅
```

### 3️⃣ Page Reload (Session Restore)

```
User reloads page
      │
      ▼
useAuth checks localStorage
      │
      ├─ Session found
      │
      ▼
Restore session silently (NO getPublicKey call)
      │
      ▼
Fetch user profile from Nostr
      │
      ▼
User is logged in ✅
(No permission prompt!)
```

### 4️⃣ Logout Flow

```
User clicks "Logout"
      │
      ▼
useAuth.logout() called
      │
      ▼
Clear localStorage
      │
      ▼
Close NostrPool
      │
      ▼
Reset state
      │
      ▼
User is logged out
Show "Connect Nostr" button
```

---

## 🗂️ Data Separation

### Creator Content (Always CREATOR_PUBKEY)

```
Pages:
├── Home (/)
│   └── Hero, Featured Works, Updates, Creative Lab, FanHub Preview
├── About (/about)
│   └── Profile, Bio, Timeline, Social Links
├── Works (/works)
│   └── All Works (filterable)
├── Creative Lab (/creative-lab)
│   └── Lyrics, Moodboards, Gear
└── Updates (/updates)
    └── News Feed

Data Source: homeStore (CREATOR_PUBKEY)
```

### User-Generated Content (Logged-in User)

```
Pages:
└── FanHub (/fanhub)
    ├── Q&A Questions (kind 1, t=question)
    ├── Fan Messages (kind 1, t=fan-wall)
    └── Poll Votes (kind 8879)

Data Source: useAuth (logged-in user's pubkey)
Requires: User must be logged in
```

### Creator-Only Actions (CREATOR_PUBKEY only)

```
Actions:
├── Publish Works (kind 31001)
├── Publish Updates (kind 1, t=update)
├── Publish Creative Lab Items (kind 30023)
├── Publish Moodboards (kind 31002)
├── Publish Gear (kind 31003)
└── Create Polls (kind 34189)

Permission Check: isCreator(pubkey)
Requires: Logged in as CREATOR_PUBKEY
```

---

## 🔐 Permission Matrix

| Action | Not Logged In | Logged In (User) | Logged In (Creator) |
|--------|--------------|------------------|---------------------|
| View Creator Content | ✅ | ✅ | ✅ |
| View FanHub | ✅ (read-only) | ✅ (read-only) | ✅ (read-only) |
| Post Q&A Question | ❌ | ✅ | ✅ |
| Post Fan Message | ❌ | ✅ | ✅ |
| Vote on Poll | ❌ | ✅ | ✅ |
| Publish Works | ❌ | ❌ | ✅ |
| Publish Updates | ❌ | ❌ | ✅ |
| Publish Creative Lab | ❌ | ❌ | ✅ |
| Create Polls | ❌ | ❌ | ✅ |

---

## 💾 Storage Schema

### localStorage Key: `filemonhub_auth_session`

```json
{
  "pubkey": "feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f",
  "timestamp": 1733356800000
}
```

**Expiration:** 30 days from timestamp

**Validation:**
- Check if key exists
- Parse JSON
- Verify pubkey is valid hex string
- Check if timestamp is within 30 days
- If any check fails, clear session

---

## 🎯 Key Principles

### 1. Single Source of Truth
- `useAuth()` is the ONLY source for logged-in user state
- All components import and use `useAuth()` - never call `window.nostr` directly

### 2. Explicit Permission Requests
- `window.nostr.getPublicKey()` is ONLY called in `useAuth.login()`
- User must explicitly click "Connect Nostr" button
- No automatic/background permission requests

### 3. Trust Stored Sessions
- Once logged in, trust localStorage session
- Don't re-verify with extension on every load
- Only clear session on explicit logout or expiration

### 4. Separate Creator from User
- Creator content uses CREATOR_PUBKEY (config constant)
- User interactions use logged-in pubkey (from useAuth)
- Never mix the two data sources

### 5. Graceful Degradation
- App works perfectly without login (read-only mode)
- Clear UI states for: not logged in, logging in, logged in
- Helpful messages when extension is missing

---

## 🧩 Component Integration

### Using Auth in Components

```typescript
import { useAuth } from '@/hooks/useAuth';
import { isCreator } from '@/lib/config';

function MyComponent() {
  const { isAuthenticated, pubkey, profile, login, logout, isLoading } = useAuth();

  // Check if user is the creator
  const canPublish = isCreator(pubkey);

  // Show different UI based on auth state
  if (!isAuthenticated) {
    return <button onClick={login}>Connect to Post</button>;
  }

  return (
    <div>
      <p>Logged in as: {profile?.name}</p>
      {canPublish && <button>Publish Work</button>}
    </div>
  );
}
```

### Publishing Content

```typescript
import { usePublishFanMessage } from '@/hooks/usePublishUpdates';

function FanWall() {
  const { publish, isSubmitting } = usePublishFanMessage();

  const handlePost = async () => {
    // This uses NIP-07 signer with logged-in user's key
    await publish({ content: 'Hello from the fan wall!' });
  };

  return <button onClick={handlePost} disabled={isSubmitting}>Post</button>;
}
```

### Creator-Only Actions

```typescript
import { usePublishWork } from '@/hooks/usePublishWork';
import { useAuth } from '@/hooks/useAuth';
import { isCreator } from '@/lib/config';

function WorksPage() {
  const { pubkey } = useAuth();
  const { publish } = usePublishWork();

  // Permission check
  const canPublish = isCreator(pubkey);

  if (!canPublish) {
    return <div>Only the creator can publish works</div>;
  }

  return <button onClick={() => publish({ ... })}>Add Work</button>;
}
```

---

## 🔍 Debugging

### Check Auth State

```javascript
// In browser console
localStorage.getItem('filemonhub_auth_session')
```

### Clear Session Manually

```javascript
// In browser console
localStorage.removeItem('filemonhub_auth_session')
location.reload()
```

### Check if User is Creator

```javascript
// In component
console.log('Is Creator:', isCreator(pubkey));
console.log('Creator Pubkey:', CREATOR_PUBKEY);
console.log('User Pubkey:', pubkey);
```

---

## 📊 State Management

### useAuth State

```typescript
{
  isAuthenticated: boolean;  // Is user logged in?
  pubkey: string | null;     // User's public key
  profile: ArtistProfile | null;  // User's Nostr profile
  isLoading: boolean;        // Is auth operation in progress?
  error: Error | null;       // Last error (if any)
  hasNostrExtension: boolean; // Is NIP-07 extension available?
}
```

### State Transitions

```
Initial State (on mount)
  isAuthenticated: false
  isLoading: true
      │
      ├─ No session → isLoading: false
      │
      └─ Session found → Restore session
                          isAuthenticated: true
                          isLoading: false

Login Flow
  isLoading: true
      │
      ├─ Success → isAuthenticated: true
      │            isLoading: false
      │
      └─ Error → isAuthenticated: false
                 isLoading: false
                 error: Error

Logout Flow
  isAuthenticated: false
  pubkey: null
  profile: null
  error: null
```

---

## 🎨 UI States

### Header Account Menu

```
┌─────────────────────────────────────────┐
│ Not Logged In:                          │
│   [Get Extension] [Connect Nostr]       │
├─────────────────────────────────────────┤
│ Logging In:                             │
│   [Connecting...]                       │
├─────────────────────────────────────────┤
│ Logged In (User):                       │
│   [Avatar] [Name]                       │
│   └─ Dropdown:                          │
│      - My Profile                       │
│      - Logout                           │
├─────────────────────────────────────────┤
│ Logged In (Creator):                    │
│   [Avatar] [Name] [Verified]            │
│   └─ Dropdown:                          │
│      - My Profile                       │
│      - Creator Settings                 │
│      - Logout                           │
└─────────────────────────────────────────┘
```

---

## ✅ Best Practices

1. **Always use `useAuth()`** - Never call `window.nostr` directly
2. **Check permissions** - Use `isCreator(pubkey)` before creator actions
3. **Handle loading states** - Show spinners/skeletons during auth
4. **Graceful errors** - Show helpful messages when auth fails
5. **Test both states** - Verify app works logged in AND logged out
6. **Clear feedback** - Tell users what's happening during login/logout
7. **Respect privacy** - Only request permissions when needed

---

## 🚀 Performance

### Optimizations

1. **Single NostrPool per user** - Reuse connection for profile fetching
2. **Separate pools** - Creator data (homeStore) vs user data (useAuth)
3. **Lazy profile loading** - Only fetch user profile after login
4. **Session caching** - Avoid re-authentication on every load
5. **Cleanup on unmount** - Close connections when component unmounts

### Memory Management

```typescript
useEffect(() => {
  // Initialize
  const pool = new NostrPool(...);
  const unsub = pool.subscribe(...);

  // Cleanup on unmount
  return () => {
    unsub();
    pool.close();
  };
}, []);
```

---

**This architecture ensures a smooth, secure, and performant authentication experience with minimal user friction and clear separation of concerns.**
