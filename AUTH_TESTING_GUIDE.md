# Nostr Authentication - Testing Guide

## 🧪 How to Test the Auth Fixes

This guide will help you verify that the authentication system is working correctly with no multiple permission prompts and proper session persistence.

---

## Prerequisites

1. **Nostr Browser Extension** installed (one of):
   - [Alby](https://getalby.com/) (recommended)
   - [nos2x](https://github.com/fiatjaf/nos2x)
   - [Flamingo](https://www.getflamingo.org/)

2. **Development server running**:
   ```bash
   npm run dev
   ```

3. **Browser DevTools open** (F12):
   - Console tab for logs
   - Application tab → Local Storage for session data

---

## Test 1: First Login (No Session)

### Steps:

1. **Clear any existing session**:
   ```javascript
   // In browser console
   localStorage.removeItem('filemonhub_auth_session')
   location.reload()
   ```

2. **Verify initial state**:
   - [ ] Header shows "Connect Nostr" button
   - [ ] No permission prompt appears automatically
   - [ ] Console shows: `[Auth] Restoring session for:` (should NOT appear)

3. **Click "Connect Nostr" button**:
   - [ ] Extension popup appears (Alby/nos2x permission dialog)
   - [ ] Click "Approve" in extension
   - [ ] Console shows: `[Auth] Login successful: abc123...`

4. **Verify logged-in state**:
   - [ ] Header shows your avatar and name
   - [ ] Account menu dropdown works
   - [ ] Console shows NO additional permission prompts

5. **Check localStorage**:
   ```javascript
   // In browser console
   JSON.parse(localStorage.getItem('filemonhub_auth_session'))
   // Should show: { pubkey: "...", timestamp: ... }
   ```

### Expected Result:
✅ **ONE permission prompt** when clicking "Connect Nostr"  
✅ **No additional prompts** after login  
✅ **Session saved** to localStorage

---

## Test 2: Session Persistence (Page Reload)

### Steps:

1. **After Test 1, reload the page** (F5 or Cmd+R):
   - [ ] Console shows: `[Auth] Restoring session for: abc123...`
   - [ ] NO permission prompt appears
   - [ ] Header immediately shows your avatar and name

2. **Navigate between pages**:
   - [ ] Go to Home → About → Works → Creative Lab → Updates → FanHub
   - [ ] Each page load: NO permission prompts
   - [ ] You remain logged in on all pages

3. **Close and reopen browser tab**:
   - [ ] Open new tab with the app URL
   - [ ] You're still logged in
   - [ ] NO permission prompt

4. **Check console logs**:
   ```
   [Auth] Restoring session for: abc123...
   ```
   - [ ] Should appear ONCE on page load
   - [ ] Should NOT see "Login successful" (that's only for explicit login)

### Expected Result:
✅ **No permission prompts** on reload  
✅ **Session restored** silently from localStorage  
✅ **User stays logged in** across pages and browser restarts

---

## Test 3: No Multiple Prompts (Page Navigation)

### Steps:

1. **While logged in, navigate rapidly between pages**:
   - Home → Works → FanHub → About → Creative Lab → Updates → Home
   - Do this 5-10 times quickly

2. **Monitor console**:
   - [ ] Should see NO "getPublicKey" calls
   - [ ] Should see NO permission prompts
   - [ ] Should see NO "Login successful" messages

3. **Check extension logs** (if available):
   - [ ] Alby: Click extension icon → Activity
   - [ ] Should show only ONE "getPublicKey" request (from initial login)

### Expected Result:
✅ **No permission prompts** during navigation  
✅ **No repeated extension calls**  
✅ **Smooth page transitions**

---

## Test 4: Logout Flow

### Steps:

1. **Click account menu → Logout**:
   - [ ] Header immediately shows "Connect Nostr" button
   - [ ] Avatar and name disappear
   - [ ] Console shows: `[Auth] Logging out...`

2. **Check localStorage**:
   ```javascript
   localStorage.getItem('filemonhub_auth_session')
   // Should return: null
   ```

3. **Reload the page**:
   - [ ] You're still logged out
   - [ ] Shows "Connect Nostr" button
   - [ ] NO automatic login attempt

4. **Try to post to FanHub**:
   - [ ] Go to FanHub page
   - [ ] Try to post a message
   - [ ] Should show "Please install a Nostr browser extension" error

### Expected Result:
✅ **Session cleared** from localStorage  
✅ **User logged out** immediately  
✅ **Stays logged out** after reload

---

## Test 5: Session Expiration

### Steps:

1. **Manually set an expired session**:
   ```javascript
   // In browser console
   const expiredSession = {
     pubkey: "abc123...",
     timestamp: Date.now() - (31 * 24 * 60 * 60 * 1000) // 31 days ago
   };
   localStorage.setItem('filemonhub_auth_session', JSON.stringify(expiredSession));
   location.reload();
   ```

2. **Verify expired session is cleared**:
   - [ ] Console shows: `[Auth] Session expired, clearing...`
   - [ ] Header shows "Connect Nostr" button
   - [ ] localStorage is cleared

### Expected Result:
✅ **Expired sessions** are auto-cleared  
✅ **User must login again** if session expired

---

## Test 6: No Extension Behavior

### Steps:

1. **Disable your Nostr extension**:
   - Chrome: Extensions → Toggle off
   - Firefox: Add-ons → Disable

2. **Reload the page**:
   - [ ] Header shows "Get Extension" link
   - [ ] "Connect Nostr" button is disabled
   - [ ] Tooltip shows: "Install a Nostr extension first"

3. **Try to click "Connect Nostr"**:
   - [ ] Button is disabled (grayed out)
   - [ ] Nothing happens

4. **Browse the app**:
   - [ ] All pages load correctly
   - [ ] Creator content is visible (Home, About, Works, etc.)
   - [ ] FanHub is visible (read-only)

5. **Re-enable extension and reload**:
   - [ ] "Connect Nostr" button becomes enabled
   - [ ] Can login normally

### Expected Result:
✅ **App works** without extension (read-only mode)  
✅ **Clear messaging** about missing extension  
✅ **Graceful degradation**

---

## Test 7: Creator vs User Separation

### Steps:

**Part A: Login as Regular User (Not Creator)**

1. **Login with a non-creator account**:
   - [ ] Click "Connect Nostr"
   - [ ] Approve with your personal Nostr account

2. **Check Home page**:
   - [ ] Hero shows CREATOR's avatar/name (not yours)
   - [ ] Featured works are CREATOR's (not yours)

3. **Check About page**:
   - [ ] Bio/timeline is CREATOR's (not yours)

4. **Check Works page**:
   - [ ] Shows CREATOR's works
   - [ ] "Add Work" button is HIDDEN (you're not the creator)

5. **Check FanHub**:
   - [ ] Can post questions ✅
   - [ ] Can post messages ✅
   - [ ] Can vote on polls ✅

**Part B: Login as Creator (CREATOR_PUBKEY)**

1. **Login with the creator account**:
   - [ ] Use the account matching CREATOR_PUBKEY in config

2. **Check Works page**:
   - [ ] "Add Work" button is VISIBLE ✅
   - [ ] Can publish new works ✅

3. **Check Updates page**:
   - [ ] "Add Update" button is VISIBLE ✅
   - [ ] Can publish updates ✅

4. **Check Creative Lab**:
   - [ ] Can add lyrics/moodboards/gear ✅

### Expected Result:
✅ **Creator content** always shows CREATOR's data (not logged-in user)  
✅ **Regular users** can interact with FanHub only  
✅ **Creator** can publish content everywhere

---

## Test 8: Multiple Browser Windows

### Steps:

1. **Login in Window 1**:
   - [ ] Click "Connect Nostr" and login

2. **Open Window 2** (same browser):
   - [ ] Open new window/tab with app URL
   - [ ] You're automatically logged in (session shared)

3. **Logout in Window 1**:
   - [ ] Click Logout in Window 1

4. **Check Window 2**:
   - [ ] Reload Window 2
   - [ ] You're logged out there too (session cleared)

### Expected Result:
✅ **Session shared** across browser windows  
✅ **Logout affects** all windows

---

## Test 9: Edge Cases

### Test 9a: Corrupted localStorage

```javascript
// In browser console
localStorage.setItem('filemonhub_auth_session', 'invalid json');
location.reload();
```

- [ ] App doesn't crash
- [ ] Session is cleared
- [ ] Shows "Connect Nostr" button

### Test 9b: Missing pubkey in session

```javascript
localStorage.setItem('filemonhub_auth_session', JSON.stringify({ timestamp: Date.now() }));
location.reload();
```

- [ ] Session is cleared
- [ ] Shows "Connect Nostr" button

### Test 9c: User denies permission

1. Click "Connect Nostr"
2. Click "Deny" in extension popup
3. [ ] Error message shown
4. [ ] Can try again
5. [ ] App doesn't crash

### Expected Result:
✅ **Graceful error handling**  
✅ **No crashes**  
✅ **Clear error messages**

---

## 🐛 Common Issues & Solutions

### Issue: Still seeing multiple prompts

**Check:**
1. Clear browser cache and localStorage
2. Make sure you're using the latest code (git pull)
3. Check console for errors
4. Verify extension is up to date

**Solution:**
```bash
# Clear everything and restart
localStorage.clear()
location.reload()
```

### Issue: Session not persisting

**Check:**
1. Browser is not in incognito/private mode
2. localStorage is not disabled
3. Browser has cookies/storage enabled

**Solution:**
```javascript
// Check if localStorage works
localStorage.setItem('test', 'value');
console.log(localStorage.getItem('test')); // Should print 'value'
```

### Issue: Wrong user data showing

**Check:**
1. Verify you're looking at the right data source
2. Home/About/Works should ALWAYS show CREATOR_PUBKEY data
3. Only FanHub posts should show your data

**Solution:**
```javascript
// Check config
import { CREATOR_PUBKEY } from '@/lib/config';
console.log('Creator:', CREATOR_PUBKEY);

// Check logged-in user
const { pubkey } = useAuth();
console.log('Logged in:', pubkey);
```

---

## 📊 Success Criteria

All tests should show:

- ✅ **ONE permission prompt** on explicit login
- ✅ **ZERO prompts** on page reload/navigation
- ✅ **Session persists** across reloads and browser restarts
- ✅ **Logout works** and clears session
- ✅ **Creator vs user** data is properly separated
- ✅ **No extension** = graceful degradation
- ✅ **Edge cases** handled without crashes

---

## 🎯 Quick Smoke Test

**5-Minute Test:**

1. Clear localStorage → Reload → No prompts ✅
2. Click "Connect Nostr" → ONE prompt → Login ✅
3. Reload page → No prompts → Still logged in ✅
4. Navigate Home→Works→FanHub → No prompts ✅
5. Logout → Session cleared ✅
6. Reload → Still logged out ✅

**If all 6 steps pass, the auth system is working correctly! 🎉**

---

## 📝 Reporting Issues

If you find issues, please provide:

1. **Browser & extension**: Chrome + Alby v1.2.3
2. **Steps to reproduce**: Clear localStorage → Login → Reload
3. **Expected behavior**: Should stay logged in
4. **Actual behavior**: Logged out after reload
5. **Console logs**: Copy any errors from console
6. **localStorage data**: `localStorage.getItem('filemonhub_auth_session')`

---

**Happy Testing! 🚀**
