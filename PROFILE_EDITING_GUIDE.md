# Profile Editing - User Guide

## 📖 Overview

The About page now supports **in-app profile editing** for the creator. This guide explains how to use the feature.

---

## 🎯 Who Can Edit?

**Only the creator** (logged in as CREATOR_PUBKEY) can edit the profile.

- ✅ **Creator:** Sees "Edit Profile" button
- ❌ **Other users:** See read-only About page (no changes)

---

## 🚀 How to Edit Your Profile

### Step 1: Login as Creator

1. Click **"Connect Nostr"** in the header
2. Approve the permission in your Nostr extension (Alby, nos2x, etc.)
3. Verify you're logged in (your avatar appears in header)

### Step 2: Navigate to About Page

1. Click **"About"** in the navigation menu
2. You should see your current profile displayed

### Step 3: Enter Edit Mode

1. Click the **"Edit Profile"** button (top right, next to "About" heading)
2. The page switches to edit mode
3. Form fields are pre-filled with your current data

### Step 4: Edit Your Information

**Required Fields:**
- **Name** - Your display name (e.g., "Artist Name")
- **About** - Your bio/description (multi-line, first line becomes tagline)

**Optional Fields:**
- **Profile Image URL** - URL to your avatar image
- **NIP-05** - Your verified Nostr address (e.g., artist@domain.com)
- **Custom Fields** - Social links and other information

### Step 5: Add Social Links (Optional)

1. Click **"+ Add Field"** button
2. Enter a **Label** (e.g., "YouTube", "Instagram", "Website")
3. Enter a **URL** or value
4. Repeat for more links
5. Click the **trash icon** to remove a field

**Examples:**
```
Label: YouTube    | URL: https://youtube.com/@yourname
Label: Instagram  | URL: https://instagram.com/yourname
Label: Website    | URL: https://yourwebsite.com
Label: Email      | URL: artist@domain.com
```

### Step 6: Save Your Changes

1. Review your changes
2. Click **"Save Profile"** button
3. Your Nostr extension will prompt you to sign the event
4. Click **"Approve"** in the extension
5. Your profile updates immediately!

### Step 7: Cancel (Optional)

- Click **"Cancel"** to exit edit mode without saving
- All changes are discarded

---

## 🎨 Edit Mode Interface

```
┌────────────────────────────────────────────────────┐
│  About                          [Edit Profile]     │
│  Your tagline here                                 │
├────────────────────────────────────────────────────┤
│  ℹ️ These changes will update your Nostr profile   │
│     metadata (kind 0). Your profile will be       │
│     updated across all Nostr clients.             │
├────────────────────────────────────────────────────┤
│                                                    │
│  [Avatar Preview]  │  Name *                      │
│                    │  [________________]          │
│  Profile Image URL │                              │
│  [______________]  │  About *                     │
│                    │  [________________]          │
│                    │  [________________]          │
│                    │  [________________]          │
│                    │  First line = tagline        │
│                    │                              │
│                    │  NIP-05 Identifier           │
│                    │  [________________]          │
│                    │  name@domain.com (optional)  │
│                    │                              │
│                    │  Social Links & Fields       │
│                    │                [+ Add Field] │
│                    │                              │
│                    │  Label    URL/Value     [🗑️] │
│                    │  [_____]  [__________]  [🗑️] │
│                    │  [_____]  [__________]  [🗑️] │
│                    │                              │
│                    │  [Save Profile]  [Cancel]    │
└────────────────────────────────────────────────────┘
```

---

## 📝 Field Descriptions

### Name
- **Required**
- Your display name
- Shows on Home page, About page, and everywhere else
- Example: "John Doe", "Artist Name", "Creator Studio"

### About
- **Required**
- Multi-line text describing you
- **First line** becomes your tagline (shown on Home/About)
- **Rest** becomes your full bio (shown on About page)
- Supports line breaks

**Example:**
```
Music Producer & Creative Director
I create ambient soundscapes and visual art.
Based in Los Angeles, working on my debut album.
```

**Result:**
- Tagline: "Music Producer & Creative Director"
- Bio: "I create ambient soundscapes and visual art. Based in Los Angeles, working on my debut album."

### Profile Image URL
- **Optional**
- URL to your avatar/profile picture
- Must be a valid image URL (HTTPS recommended)
- Example: `https://example.com/avatar.jpg`
- Preview updates as you type

### NIP-05
- **Optional**
- Verified Nostr address
- Format: `name@domain.com`
- Provides verification badge
- Example: `artist@nostr.band`

### Custom Fields
- **Optional**
- Unlimited fields
- Each has a **label** and **value**
- Used for social links, contact info, etc.

**Common uses:**
- Social media links (YouTube, Instagram, Twitter)
- Website URL
- Email address
- Phone number
- Location
- Any other custom information

---

## ⚡ Tips & Best Practices

### Profile Image
- ✅ Use square images (1:1 aspect ratio)
- ✅ Recommended size: 400x400px or larger
- ✅ Use HTTPS URLs for security
- ✅ Test the URL before saving (image should load)

### About Text
- ✅ Keep first line short and punchy (tagline)
- ✅ Use line breaks for readability
- ✅ Include your mission, background, or current projects
- ✅ Update regularly to keep fresh

### NIP-05
- ✅ Verify your address is working before adding
- ✅ Use a domain you control
- ✅ Follow NIP-05 setup instructions from your provider

### Custom Fields
- ✅ Use clear, recognizable labels ("YouTube" not "YT")
- ✅ Include full URLs for links
- ✅ Order by importance (most important first)
- ✅ Remove unused fields to keep clean

---

## 🐛 Troubleshooting

### "Edit Profile" button doesn't appear

**Possible causes:**
1. You're not logged in → Click "Connect Nostr" in header
2. You're not the creator → Only CREATOR_PUBKEY can edit
3. Page is still loading → Wait for profile to load

**Solution:**
- Verify you're logged in with the creator account
- Check that your pubkey matches CREATOR_PUBKEY in config

### Can't save - button is disabled

**Possible causes:**
1. Name field is empty → Name is required
2. About field is empty → About is required
3. Already saving → Wait for current save to complete

**Solution:**
- Fill in both Name and About fields
- Wait for "Saving..." to complete

### Extension doesn't prompt for signature

**Possible causes:**
1. Extension not installed → Install Alby or nos2x
2. Extension disabled → Enable in browser extensions
3. Extension not connected → Connect to your Nostr account

**Solution:**
- Install a Nostr browser extension
- Refresh the page and try again

### Profile doesn't update after saving

**Possible causes:**
1. Extension denied signature → Check extension for errors
2. Relay connection failed → Check internet connection
3. Event didn't publish → Check browser console for errors

**Solution:**
- Try saving again
- Check browser console (F12) for error messages
- Refresh the page to see if changes persisted

### Changes disappeared after reload

**Possible causes:**
1. You clicked Cancel instead of Save
2. Extension denied signature
3. Publish failed

**Solution:**
- Make changes again and click "Save Profile"
- Approve the signature in your extension
- Wait for success confirmation before leaving page

---

## 🔐 Security & Privacy

### What Gets Published

When you save your profile, a **kind 0 event** is published to Nostr relays with:
- ✅ Name
- ✅ About text
- ✅ Profile image URL
- ✅ NIP-05 (if provided)
- ✅ Custom fields (if any)

**This is public information** visible to anyone on Nostr.

### What's NOT Published

- ❌ Private keys (never leave your device)
- ❌ Email (unless you add it as a custom field)
- ❌ Phone number (unless you add it as a custom field)
- ❌ Location (unless you add it as a custom field)

### Signature Required

Every profile update must be signed by your Nostr extension:
- You control what gets published
- You can deny any signature request
- No one can publish on your behalf

### Data Ownership

- ✅ You own your data (stored on Nostr relays)
- ✅ You can update anytime
- ✅ You can delete fields
- ✅ You control what's public

---

## 📊 What Happens When You Save

```
1. You click "Save Profile"
        ↓
2. App builds a kind 0 event with your data
        ↓
3. Your Nostr extension prompts for signature
        ↓
4. You approve the signature
        ↓
5. App publishes event to Nostr relays
        ↓
6. Profile updates immediately (optimistic update)
        ↓
7. Edit mode exits automatically
        ↓
8. You see your updated profile!
```

**Behind the scenes:**
- Event is signed with your private key (in extension)
- Event is published to multiple Nostr relays
- Other Nostr clients will see your updated profile
- Your profile on this app updates instantly

---

## 🎯 Common Workflows

### First Time Setup
```
1. Login as creator
2. Go to About page
3. Click "Edit Profile"
4. Fill in Name and About (required)
5. Add Profile Image URL
6. Add NIP-05 (optional)
7. Add social links (YouTube, Instagram, etc.)
8. Click "Save Profile"
9. Approve signature
10. Done! ✅
```

### Update Bio
```
1. Go to About page
2. Click "Edit Profile"
3. Update About text
4. Click "Save Profile"
5. Approve signature
6. Done! ✅
```

### Add Social Link
```
1. Go to About page
2. Click "Edit Profile"
3. Click "+ Add Field"
4. Enter label (e.g., "TikTok")
5. Enter URL (e.g., "https://tiktok.com/@artist")
6. Click "Save Profile"
7. Approve signature
8. Done! ✅
```

### Change Avatar
```
1. Go to About page
2. Click "Edit Profile"
3. Update Profile Image URL
4. Preview updates automatically
5. Click "Save Profile"
6. Approve signature
7. Done! ✅
```

### Remove Social Link
```
1. Go to About page
2. Click "Edit Profile"
3. Click trash icon next to the field
4. Click "Save Profile"
5. Approve signature
6. Done! ✅
```

---

## ✨ Pro Tips

### Keep It Fresh
- Update your bio regularly with current projects
- Add new social links as you create accounts
- Remove outdated links
- Update your avatar seasonally

### Make It Engaging
- Use your About text to tell your story
- Include your mission or vision
- Mention current projects or releases
- Add a call-to-action (e.g., "Check out my latest album!")

### Optimize for Discovery
- Use keywords in your About text
- Include your location if relevant
- Add all your active social platforms
- Use a high-quality, recognizable avatar

### Test Before Saving
- Preview your avatar URL before saving
- Check that social links work
- Read your About text for typos
- Verify NIP-05 is correct

---

## 📱 Mobile Editing

The edit form is **fully responsive** and works great on mobile:

- ✅ Touch-friendly buttons
- ✅ Proper keyboard types (URL, text)
- ✅ Scrollable form
- ✅ Large tap targets
- ✅ Mobile-optimized layout

**Tip:** For best experience, edit on desktop for the first time, then use mobile for quick updates.

---

## 🎓 Understanding Kind 0 Events

Your profile is stored as a **kind 0 event** on Nostr:

```json
{
  "kind": 0,
  "content": "{\"name\":\"Artist\",\"about\":\"Bio...\",\"picture\":\"https://...\",\"fields\":[[\"YouTube\",\"https://...\"]]}",
  "tags": [],
  "pubkey": "your-pubkey",
  "created_at": 1234567890,
  "sig": "signature"
}
```

**What this means:**
- Your profile is **decentralized** (stored on multiple relays)
- Your profile is **portable** (works across all Nostr apps)
- Your profile is **yours** (you control updates)
- Your profile is **public** (anyone can read it)

---

## 🔗 Related Features

- **Home Page:** Shows your avatar, name, and tagline
- **About Page:** Shows full bio and social links
- **FanHub:** Uses your profile for creator identification
- **Social Links:** Displayed as icons and text links

All these features automatically update when you save your profile!

---

## 📞 Need Help?

**Common issues:**
- Check PROFILE_EDITING_SUMMARY.md for technical details
- Check browser console (F12) for error messages
- Verify Nostr extension is working
- Try refreshing the page

**Still stuck?**
- Make sure you're logged in as the creator
- Try a different browser
- Check internet connection
- Verify extension has latest updates

---

**Happy editing! 🎨**

---

_User Guide - December 4, 2025_
