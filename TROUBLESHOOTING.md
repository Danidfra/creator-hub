# Troubleshooting Guide

## Browser Shows "mockXXX is not defined" Errors

If you're seeing errors like "mockFeaturedWorks is not defined" in the browser console, this is a **caching issue**, not a code issue.

### Solution 1: Hard Refresh

1. Open the app in your browser
2. Press `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
3. This forces the browser to reload without using cached files

### Solution 2: Clear Browser Cache

1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

### Solution 3: Disable Cache in DevTools

1. Open DevTools (F12)
2. Go to Network tab
3. Check "Disable cache"
4. Keep DevTools open while developing

### Verification

The code is correct - you can verify by checking:

```bash
# No mock imports in Home.tsx (except mockProfile fallback)
grep "import.*mock" src/pages/Home.tsx

# Should only show:
# import { mockProfile } from '@/lib/mockData';
```

The build output in `dist/` is fresh and correct. The browser just needs to reload it.

## WebSocket Connection Issues

### Relay Not Connecting

If you see "[Nostr] Failed to connect" errors:

1. **Check relay URLs** in `src/hooks/useHomeData.ts`:
   ```typescript
   const RELAYS = [
     'wss://relay.damus.io',
     'wss://relay.nostr.band',
     'wss://nos.lol',
   ];
   ```

2. **Test relays individually**: Try connecting to each relay URL in a WebSocket client

3. **Check CORS/Firewall**: Some networks block WebSocket connections

4. **Try different relays**: Replace with known working relays

### Connection Drops

If connections drop frequently:

1. Check your internet connection stability
2. The client has auto-reconnect built-in (3-second delay)
3. Check browser console for specific error messages

## No Data Appearing

### Empty Home Page

If the home page loads but shows no data:

1. **Check the artist pubkey** in `src/hooks/useHomeData.ts`:
   ```typescript
   const ARTIST_PUBKEY = 'your-pubkey-here';
   ```

2. **Verify events exist**: Use a Nostr client to check if events exist for that pubkey

3. **Check event kinds**: Ensure you're publishing the right event kinds:
   - kind 0: Profile
   - kind 31001: Works
   - kind 1 with `t=update`: Updates
   - etc.

4. **Check browser console**: Look for parsing errors or WebSocket messages

### Slow Loading

If data takes a long time to load:

1. **Reduce filter limits** in `src/lib/home-store.ts`
2. **Use closer/faster relays**
3. **Check network performance** in DevTools

## TypeScript Errors

### "Cannot find module" Errors

If you see import errors:

```bash
# Reinstall dependencies
npm install

# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Type Errors

The codebase has zero `any` types. If you see type errors:

1. Make sure all imports are correct
2. Check that you're using the right type from `src/lib/types.ts`
3. Run type check:
   ```bash
   npm run typecheck
   ```

## Build Issues

### Build Fails

```bash
# Clean and rebuild
rm -rf dist
npm run build
```

### "Out of Memory" Error

```bash
# Increase Node memory limit
NODE_OPTIONS=--max_old_space_size=4096 npm run build
```

## Runtime Errors

### "useSyncExternalStore is not defined"

Make sure you're using React 18+:

```bash
# Check React version
npm list react

# Should be 18.x.x or higher
```

### Store Not Updating

If new events don't appear:

1. Check that subscription is active (console should show "[Nostr] Connected")
2. Verify events are being received (check WebSocket traffic in Network tab)
3. Check that `handleEvent()` is being called

### Memory Leaks

If memory usage grows over time:

1. Make sure components unmount properly
2. Check that `useHomeData()` cleanup runs (should see reference count decrease)
3. Verify subscriptions are closed when components unmount

## Development Tips

### Enable Debug Logging

In `src/lib/nostr-client.ts`, uncomment debug logs:

```typescript
console.log('[Nostr] Sending:', message);
console.log('[Nostr] Received:', data);
```

### Inspect Store State

In browser console:

```javascript
import { homeStore } from './lib/home-store';
console.log(homeStore.getState());
```

### Monitor Subscriptions

Check active subscriptions:

```javascript
// In NostrClient class, add:
getSubscriptionCount() {
  return this.subscriptions.size;
}
```

### Test Parsers

Test individual parsers:

```javascript
import { parseWork } from './lib/parsers';

const testEvent = { /* ... */ };
const result = parseWork(testEvent);
console.log(result);
```

## Common Mistakes

### ❌ Creating Multiple Stores

```typescript
// DON'T DO THIS
const store1 = new HomeStore();
const store2 = new HomeStore();

// DO THIS - use the singleton
import { homeStore } from './lib/home-store';
```

### ❌ Forgetting to Clean Up

```typescript
// DON'T DO THIS
useEffect(() => {
  homeStore.init(config);
  homeStore.acquire();
  // Missing cleanup!
}, []);

// DO THIS
useEffect(() => {
  homeStore.init(config);
  homeStore.acquire();
  return () => homeStore.release(); // ✅
}, []);
```

### ❌ Mutating Store State

```typescript
// DON'T DO THIS
const state = homeStore.getState();
state.worksById['new'] = newWork; // ❌ Direct mutation

// DO THIS - let the store handle updates
// Events are automatically parsed and added via handleEvent()
```

## Still Having Issues?

1. **Check browser console** for detailed error messages
2. **Check Network tab** for WebSocket traffic
3. **Verify environment** (React 18+, modern browser)
4. **Review documentation** in `NOSTR_DATA_LAYER.md`
5. **Check git history** to see what changed

## Quick Diagnostics

Run this in browser console:

```javascript
// Check store state
const state = window.__homeStore?.getState();
console.log('Store state:', state);
console.log('Works:', Object.keys(state?.worksById || {}).length);
console.log('Updates:', Object.keys(state?.updatesById || {}).length);
console.log('Loading:', state?.isLoading);
console.log('Error:', state?.isError, state?.error);
```

---

**Most issues are browser caching. Try a hard refresh first!**
