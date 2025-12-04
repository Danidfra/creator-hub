# Authentication UI - Visual Guide

Quick visual reference for the new authentication UI in the header.

---

## 📱 Layout Overview

### Desktop Layout
```
┌─────────────────────────────────────────────────────────────────────────┐
│ [✨ Filemon Hub]  [Home] [About] [Works] ... [Updates] [FanHub]  [☀️] [Account] │
└─────────────────────────────────────────────────────────────────────────┘
     Logo            Navigation Links                      Theme  Account
```

### Mobile Layout
```
┌──────────────────────────────────────┐
│ [✨ Filemon Hub]         [☀️] [☰]   │
└──────────────────────────────────────┘
     Logo                  Theme Menu
```

---

## 🎨 UI States

### 1. Logged Out (No Extension)

**Desktop:**
```
┌────────────────────────────────────────────────────────────┐
│ ... [☀️] [Get Nostr Extension] [Login with Nostr ⚡] (disabled) │
└────────────────────────────────────────────────────────────┘
```

**What it shows:**
- Gray "Get Nostr Extension" link (opens https://getalby.com)
- Disabled "Login with Nostr" button
- Lightning bolt icon (⚡)

**User action:**
- Click "Get Nostr Extension" → Opens Alby website
- Install extension → Button becomes enabled

---

### 2. Logged Out (Extension Installed)

**Desktop:**
```
┌─────────────────────────────────────────────────┐
│ ... [☀️] [Login with Nostr ⚡]                  │
└─────────────────────────────────────────────────┘
```

**What it shows:**
- Primary blue button with lightning bolt
- Text: "Login with Nostr"
- Hover effect: slight scale and glow

**User action:**
- Click button → Extension prompts for permission
- Approve → Logs in and shows account menu

---

### 3. Logging In

**Desktop:**
```
┌─────────────────────────────────────────────────┐
│ ... [☀️] [Connecting... ⚡]                     │
└─────────────────────────────────────────────────┘
```

**What it shows:**
- Button shows "Connecting..."
- Button is disabled
- Loading state

**Duration:**
- Usually < 1 second

---

### 4. Logged In (No Profile Picture)

**Desktop:**
```
┌──────────────────────────────────────────────────────┐
│ ... [☀️] [[JD] John Doe ✓]                           │
└──────────────────────────────────────────────────────┘
            ↑     ↑       ↑
         Avatar  Name  Verified
```

**What it shows:**
- Circle with initials (JD)
- Gradient background (primary → accent)
- Display name
- Verified badge (if has NIP-05)

**User action:**
- Click anywhere → Opens dropdown menu

---

### 5. Logged In (With Profile Picture)

**Desktop:**
```
┌──────────────────────────────────────────────────────┐
│ ... [☀️] [[🖼️] John Doe ✓]                           │
└──────────────────────────────────────────────────────┘
            ↑     ↑       ↑
         Avatar  Name  Verified
```

**What it shows:**
- User's profile picture in circle
- Border with primary color
- Display name
- Verified badge (if has NIP-05)

**User action:**
- Click anywhere → Opens dropdown menu

---

### 6. Account Dropdown Menu (Open)

**Desktop:**
```
┌──────────────────────────────────────────────────────┐
│ ... [☀️] [[🖼️] John Doe ✓]                           │
└──────────────────────────────────────────────────────┘
                    ↓
            ┌────────────────────────────┐
            │ [🖼️] John Doe              │
            │ ⚡ john@nostr.com          │
            │ ┌──────────────────────┐  │
            │ │ npub1abc...xyz        │  │
            │ └──────────────────────┘  │
            ├──────────────────────────┤
            │ 👤 My Profile            │
            │ ⚙️  Creator Settings     │
            ├──────────────────────────┤
            │ 🚪 Logout                │
            └──────────────────────────┘
```

**What it shows:**
1. **Header Section:**
   - Large avatar (40x40px)
   - Display name (bold)
   - NIP-05 verification (if present)
   - Public key (shortened, monospace)

2. **Menu Items:**
   - My Profile → /about
   - Creator Settings → /creative-lab
   - Logout → Clears session

**User action:**
- Click "My Profile" → Navigate to About page
- Click "Creator Settings" → Navigate to Creative Lab
- Click "Logout" → Logs out and shows login button

---

### 7. Mobile Menu (Logged Out)

**Mobile:**
```
┌──────────────────────────────────┐
│ [✨ Filemon Hub]      [☀️] [☰]  │
└──────────────────────────────────┘
                            ↓
                    (Menu Opens)
                            ↓
┌──────────────────────────────────┐
│ ┌──────────────────────────────┐ │
│ │ [Login with Nostr ⚡]        │ │
│ └──────────────────────────────┘ │
├──────────────────────────────────┤
│ Home                             │
│ About                            │
│ Works                            │
│ Creative Lab                     │
│ Updates                          │
│ FanHub                           │
└──────────────────────────────────┘
```

**What it shows:**
- Login button at top of mobile menu
- Full width
- Above navigation links

---

### 8. Mobile Menu (Logged In)

**Mobile:**
```
┌──────────────────────────────────┐
│ [✨ Filemon Hub]      [☀️] [☰]  │
└──────────────────────────────────┘
                            ↓
                    (Menu Opens)
                            ↓
┌──────────────────────────────────┐
│ ┌──────────────────────────────┐ │
│ │ [🖼️] John Doe ✓              │ │
│ │ ↓ (Dropdown)                 │ │
│ └──────────────────────────────┘ │
├──────────────────────────────────┤
│ Home                             │
│ About                            │
│ Works                            │
│ Creative Lab                     │
│ Updates                          │
│ FanHub                           │
└──────────────────────────────────┘
```

**What it shows:**
- Account menu at top of mobile menu
- Dropdown works same as desktop
- Above navigation links

---

## 🎨 Visual Specifications

### Colors

**Light Mode:**
- Button: Primary blue (#8B5CF6-ish)
- Avatar border: Primary with 20% opacity
- Avatar fallback: Gradient from primary/20 to accent/20
- Text: Foreground color
- Hover: Accent/10 background

**Dark Mode:**
- Button: Bright primary (#A78BFA-ish)
- Avatar border: Primary with 20% opacity
- Avatar fallback: Gradient from primary/20 to accent/20
- Text: Foreground color
- Hover: Accent/10 background

### Sizes

**Avatar:**
- Desktop header: 32x32px (8 Tailwind units)
- Dropdown header: 40x40px (10 Tailwind units)
- Border: 2px
- Border radius: Full circle

**Button:**
- Height: 40px (10 Tailwind units)
- Padding: 8px horizontal
- Font size: 14px (sm)
- Gap between icon and text: 8px

**Dropdown:**
- Width: 256px (64 Tailwind units)
- Padding: 8px
- Border radius: 8px
- Shadow: Large

### Typography

**Display Name:**
- Font weight: 500 (medium)
- Font size: 14px (sm)
- Max width: 120px
- Overflow: Truncate with ellipsis

**Public Key:**
- Font family: Monospace
- Font size: 12px (xs)
- Color: Muted foreground
- Format: npub1abc...xyz (8 chars + ... + 8 chars)

**NIP-05:**
- Font size: 12px (xs)
- Color: Muted foreground
- Icon: Lightning bolt (Zap)
- Icon size: 12px

### Animations

**Button Hover:**
- Scale: 1.02
- Transition: 200ms ease

**Dropdown Open:**
- Animation: Fade in + slide down
- Duration: 150ms
- Easing: ease-out

**Avatar Hover:**
- Border color: Primary (full opacity)
- Transition: 200ms ease

---

## 🔍 Interactive States

### Login Button

**Default:**
```
┌──────────────────────────┐
│ ⚡ Login with Nostr       │
└──────────────────────────┘
```

**Hover:**
```
┌──────────────────────────┐
│ ⚡ Login with Nostr       │ ← Slightly larger, glowing
└──────────────────────────┘
```

**Disabled (no extension):**
```
┌──────────────────────────┐
│ ⚡ Login with Nostr       │ ← Grayed out, cursor not-allowed
└──────────────────────────┘
```

**Loading:**
```
┌──────────────────────────┐
│ ⚡ Connecting...          │ ← Disabled, shows progress
└──────────────────────────┘
```

### Account Button

**Default:**
```
┌─────────────────────┐
│ [JD] John Doe ✓     │
└─────────────────────┘
```

**Hover:**
```
┌─────────────────────┐
│ [JD] John Doe ✓     │ ← Light background
└─────────────────────┘
```

**Focus:**
```
┌─────────────────────┐
│ [JD] John Doe ✓     │ ← Ring around button
└─────────────────────┘
```

**Pressed:**
```
┌─────────────────────┐
│ [JD] John Doe ✓     │ ← Dropdown opens below
└─────────────────────┘
        ↓
    [Dropdown]
```

---

## 📐 Responsive Breakpoints

### Desktop (≥768px)
- Account menu visible in header
- Display name visible
- Verified badge visible
- Full button text

### Tablet (640px - 767px)
- Account menu visible in header
- Display name visible
- Verified badge hidden
- Full button text

### Mobile (<640px)
- Account menu in hamburger menu
- Mobile menu toggle visible
- Account menu at top of menu
- Shortened button text ("Login" instead of "Login with Nostr")

---

## 🎯 Accessibility

### Keyboard Navigation
- Tab to login button → Enter to login
- Tab to account button → Enter to open dropdown
- Arrow keys to navigate dropdown items
- Escape to close dropdown

### Screen Readers
- Login button: "Login with Nostr"
- Account button: "Account menu, {name}"
- Dropdown items: Proper labels for each action
- Avatar: Alt text with user name

### Focus Indicators
- Visible focus ring on all interactive elements
- Primary color ring with 2px offset
- High contrast in both light and dark modes

---

## 🎨 Theme Variations

### Light Mode
```
Background: White
Text: Dark gray
Button: Blue with white text
Avatar border: Blue/20
Dropdown: White with shadow
```

### Dark Mode
```
Background: Dark blue
Text: Light gray
Button: Purple with white text
Avatar border: Purple/20
Dropdown: Dark with shadow
```

Both modes maintain:
- ✅ WCAG 2.1 AA contrast ratios
- ✅ Readable text
- ✅ Visible borders
- ✅ Clear interactive states

---

## 🔧 Customization Examples

### Change Button Color
```typescript
// In AccountMenu.tsx
<Button
  onClick={login}
  variant="default"  // Change to "outline" or "secondary"
  size="sm"
  className="gap-2"
>
```

### Change Avatar Size
```typescript
// In AccountMenu.tsx (header button)
<Avatar className="h-10 w-10">  // Change from h-8 w-8

// In dropdown
<Avatar className="h-12 w-12">  // Change from h-10 w-10
```

### Add More Menu Items
```typescript
// In AccountMenu.tsx, inside DropdownMenuContent
<DropdownMenuItem asChild>
  <Link to="/settings">
    <Settings className="mr-2 h-4 w-4" />
    <span>Settings</span>
  </Link>
</DropdownMenuItem>
```

### Change Verified Badge
```typescript
// In AccountMenu.tsx
{profile?.nip05 && (
  <Badge variant="secondary" className="...">
    <CheckCircle className="h-3 w-3 mr-0.5" />  // Change icon
    Verified  // Change text
  </Badge>
)}
```

---

## ✅ Visual Checklist

When reviewing the UI, verify:

### Logged Out State
- [ ] Login button visible in header
- [ ] "Get Nostr Extension" link visible (if no extension)
- [ ] Button disabled if no extension
- [ ] Button enabled if extension installed
- [ ] Lightning bolt icon visible
- [ ] Hover effect works

### Logged In State
- [ ] Avatar displays (picture or initials)
- [ ] Display name shows
- [ ] Name truncates if too long
- [ ] Verified badge shows (if NIP-05)
- [ ] Dropdown opens on click
- [ ] Dropdown closes on outside click
- [ ] Dropdown closes on Escape key

### Dropdown Menu
- [ ] Avatar shows in header
- [ ] Display name shows
- [ ] NIP-05 shows (if present)
- [ ] Public key shows (shortened)
- [ ] "My Profile" link works
- [ ] "Creator Settings" link works
- [ ] Logout button works
- [ ] Hover effects on menu items

### Responsive
- [ ] Desktop layout correct
- [ ] Tablet layout correct
- [ ] Mobile layout correct
- [ ] Mobile menu includes account
- [ ] All touch targets ≥44px

### Theme Support
- [ ] Light mode looks good
- [ ] Dark mode looks good
- [ ] Transitions smooth
- [ ] Contrast ratios sufficient

---

**The authentication UI is complete and ready for production!** 🎉
