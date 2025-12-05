# Filemon Hub - Quick Reference Card

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Lint code
npm run lint
```

---

## ⚙️ Configuration

**File:** `src/lib/config.ts`

```typescript
// Set your creator's public key (hex format)
export const CREATOR_PUBKEY = 'feb88e80a63d6a25b4b56eed4fac67342a97f2206e0a04fad89eb24d55ea303f';

// Configure relays
export const DEFAULT_RELAYS = [
  'wss://relay.damus.io',
  'wss://relay.nostr.band',
  'wss://nos.lol',
];
```

---

## 📊 Event Kinds

| Kind | Type | Publisher | Description |
|------|------|-----------|-------------|
| 0 | Profile | Creator | Bio, avatar, social links |
| 1 | Update/Q&A/Message | Creator/Any | News, questions, messages |
| 30023 | Creative Lab | Creator | Lyrics, writings, scripts |
| 31001 | Work | Creator | Music, videos, art, projects |
| 31002 | Moodboard | Creator | Image collections |
| 31003 | Gear | Creator | Equipment, tools |
| 34189 | Poll | Creator | Poll questions |
| 8879 | Poll Vote | Any | Vote on polls |

---

## 🎯 Publishing Events

### Creator-Only Content

```typescript
import { usePublishWork } from '@/hooks/usePublishWork';

const { publish, isSubmitting } = usePublishWork();

await publish({
  title: 'My New Song',
  category: 'music',
  subtitle: 'Electronic EP',
  description: 'A journey through sound',
  coverImage: 'https://images.pexels.com/...',
  releaseDate: '2024-12-01',
  tags: ['electronic', 'ambient'],
  featured: true,
});
```

### Community Content

```typescript
import { usePublishQuestion } from '@/hooks/usePublishUpdates';

const { publish } = usePublishQuestion();

await publish({
  question: 'What inspired this work?',
});
```

---

## 🔐 Authentication

```typescript
import { useAuth } from '@/hooks/useAuth';

const { login, logout, pubkey, isAuthenticated } = useAuth();

// Login with Nostr extension
await login();

// Check if user is creator
import { isCreator } from '@/lib/config';
const canPublish = isCreator(pubkey);

// Logout
logout();
```

---

## 📡 Data Fetching

### Home Page Data

```typescript
import { useHomeData } from '@/hooks/useHomeData';

const {
  profile,           // Creator profile
  featuredWorks,     // Featured works (3)
  latestWorks,       // Latest works (6)
  latestUpdates,     // Recent updates (5)
  creativeLabHighlights, // Creative lab items (3)
  moodboardPreview,  // Moodboards (3)
  gearHighlights,    // Gear items (3)
  fanhubPreview,     // FanHub preview
  isLoading,
  refresh,
} = useHomeData();
```

### Works Page Data

```typescript
import { useWorksData } from '@/hooks/useWorksData';

const {
  works,          // All works
  featuredWorks,  // Featured works
  latestWorks,    // Latest works
  isLoading,
  refresh,
} = useWorksData();
```

### Creative Lab Data

```typescript
import { useCreativeLabData } from '@/hooks/useCreativeLabData';

const {
  creativeItems,  // All creative lab items
  moodboards,     // All moodboards
  gear,           // All gear items
  isLoading,
  refresh,
} = useCreativeLabData();
```

---

## 🏗️ Architecture

### Data Flow

```
Component → Hook → homeStore → NostrPool → Relays
```

### Publishing Flow

```
Form → Publish Hook → Nip07Signer → homeStore.publish() → Relays
```

---

## 🛠️ Common Tasks

### Add a New Work

1. Login as creator
2. Go to Works page
3. Click "Add New Work"
4. Fill in form
5. Submit (will prompt for signature)

### Edit Profile

1. Login as creator
2. Go to About page
3. Click "Edit Profile"
4. Update fields
5. Submit (will prompt for signature)

### Ask a Question (Fan)

1. Login with any Nostr account
2. Go to FanHub
3. Type question
4. Submit (will prompt for signature)

---

## 🐛 Debugging

### Check WebSocket Connections

1. Open DevTools → Network → WS
2. Should see 3-6 connections (not more)
3. Connections should persist across navigation

### Check Events in Console

```typescript
// Enable debug logging
localStorage.setItem('debug', 'nostr:*');
```

### Verify Event Structure

```typescript
// In browser console after publishing
console.log('Last published event:', event);
// Check:
// - sig: Should NOT start with "mock_signature_"
// - tags: Should include ["p", CREATOR_PUBKEY]
// - pubkey: Should match your logged-in pubkey
```

---

## 🎨 UI Components

### shadcn/ui Components

```typescript
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
```

### Custom Components

```typescript
import { WorkCard } from '@/components/WorkCard';
import { UpdateCard } from '@/components/UpdateCard';
import { CreativeLabCard } from '@/components/CreativeLabCard';
import { SocialLinks } from '@/components/SocialLinks';
```

---

## 🔒 Permission Checks

### In Hooks

```typescript
import { isCreator } from '@/lib/config';
import { useAuth } from '@/hooks/useAuth';

const { pubkey } = useAuth();

if (!isCreator(pubkey)) {
  throw new Error('Only the app owner can publish works.');
}
```

### In UI

```typescript
const canPublish = isCreator(pubkey);

{canPublish && (
  <Button onClick={handlePublish}>
    Add New Work
  </Button>
)}
```

---

## 📦 Build & Deploy

### Development Build

```bash
npm run build:dev
```

### Production Build

```bash
npm run build
# Output: dist/
```

### Deploy

1. Build the app: `npm run build`
2. Upload `dist/` folder to your hosting
3. Configure hosting for SPA (redirect all routes to `index.html`)

**Recommended Hosts:**
- Vercel
- Netlify
- GitHub Pages
- Cloudflare Pages

---

## 🔗 Useful Links

- [Nostr Protocol](https://nostr.com/)
- [NIP-07 (Browser Extension)](https://github.com/nostr-protocol/nips/blob/master/07.md)
- [Alby Extension](https://getalby.com/)
- [nos2x Extension](https://github.com/fiatjaf/nos2x)
- [shadcn/ui Docs](https://ui.shadcn.com/)
- [React Documentation](https://react.dev/)

---

## 📚 Project Documentation

- [README.md](./README.md) - Project overview
- [FIXES_SUMMARY.md](./FIXES_SUMMARY.md) - Summary of fixes
- [NOSTR_INTEGRATION_FIXES.md](./NOSTR_INTEGRATION_FIXES.md) - Detailed fix analysis
- [ARCHITECTURE_DIAGRAM.md](./ARCHITECTURE_DIAGRAM.md) - System architecture

---

## 💡 Tips

1. **Always test with a Nostr extension installed** (Alby or nos2x)
2. **Use the creator's pubkey** for testing creator features
3. **Check the browser console** for event logs and errors
4. **Events are immutable** - you can't edit them, only create new ones
5. **Profile updates replace** the previous profile (kind 0 is replaceable)
6. **Works use d-tags** - same d-tag replaces the previous event

---

**Happy building! ⚡🎨**
