# Filemon Hub

A beautiful, single-creator web app designed for musicians, artists, and creators to showcase their work and connect with their community.

## 🎯 Overview

Filemon Hub is a complete web application built for **ONE creator only** — not a multi-user platform. Everything revolves around a single artist/creator profile. The app is designed with a vibrant, modern aesthetic that rivals Apple and Stripe-level polish.

### Key Features

- **Beautiful Home Page** with immersive hero section, animated gradients, and neon glows
- **Works Gallery** showcasing music, videos, art, and projects
- **Creative Lab** revealing behind-the-scenes lyrics, moodboards, and gear
- **Updates Feed** for news and announcements
- **FanHub** for Q&A, polls, and fan messages
- **About Page** with artist bio and timeline
- **Dark/Light Mode** with theme toggle
- **Fully Responsive** design for mobile, tablet, and desktop

## 🏗️ Architecture

### Tech Stack

- **React 18** + TypeScript
- **Tailwind CSS** for styling
- **shadcn/ui** components
- **lucide-react** icons
- **React Router** for navigation
- **TanStack Query** for future data fetching

### Current Implementation

**All data is fetched from Nostr in real-time**. The app connects to Nostr relays and fetches events from the configured creator's public key (CREATOR_PUBKEY). No mock data is used - everything is live from the Nostr network.

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── Layout.tsx       # Main layout with theme management
│   ├── Navbar.tsx       # Navigation with mobile menu
│   ├── Footer.tsx       # Footer with Nostr branding
│   ├── WorkCard.tsx     # Reusable work/project card
│   ├── UpdateCard.tsx   # News/update card
│   ├── CreativeLabCard.tsx  # Lyrics/text snippet card
│   └── SocialLinks.tsx  # Social media icon links
├── pages/
│   ├── Home.tsx         # Main landing page
│   ├── About.tsx        # Artist bio and timeline
│   ├── Works.tsx        # All works with filtering
│   ├── CreativeLab.tsx  # Behind-the-scenes content
│   ├── Updates.tsx      # News and announcements
│   └── FanHub.tsx       # Community Q&A, polls, messages
├── lib/
│   ├── config.ts        # App configuration (CREATOR_PUBKEY, relays)
│   ├── nostr-client.ts  # Nostr relay connection and event fetching
│   ├── nostr-signer.ts  # Nostr event signing (NIP-07)
│   ├── parsers.ts       # Event parsers for different kinds
│   ├── profile-utils.ts # Profile mapping utilities
│   ├── home-store.ts    # Centralized state for home page data
│   ├── types.ts         # TypeScript type definitions
│   └── utils.ts         # Utility functions
└── App.tsx              # Main app with routing
```

## 🎨 Design System

### Color Scheme

#### Light Mode
- Background: Warm, soft beige (#F9F4E8-ish)
- Primary: Vibrant purple (265° 85% 58%)
- Accent: Teal (180° 75% 45%)
- High contrast for accessibility

#### Dark Mode
- Background: Deep blue-tinted dark (240° 15% 6%)
- Primary: Bright neon purple (270° 90% 65%)
- Accent: Electric teal (175° 80% 50%)
- Glowing accents and subtle animations

### Typography

- **Display/Headings**: Bold, modern, tight tracking
- **Body**: Clean sans-serif, 18px+ for readability
- **Hierarchy**: Clear visual distinction between heading levels

### Components

All components follow these patterns:
- Hover effects with scale and shadow transitions
- Border color changes on hover (primary/accent colors)
- Smooth animations (300-500ms transitions)
- Rounded corners (1rem radius by default)
- Subtle gradients and glows for depth

## 🔄 Navigation

### Main Routes

- `/` - Home (hero, featured works, updates, creative lab preview, fanhub preview)
- `/about` - About (profile, bio, timeline, social links)
- `/works` - Works (filterable grid of all works)
- `/creative-lab` - Creative Lab (lyrics, moodboard, gear)
- `/updates` - Updates (news feed)
- `/fanhub` - FanHub (Q&A, polls, fan messages)

## 📊 Nostr Data Structure

### Event Kinds Used

- **kind 0**: Creator profile metadata (name, bio, avatar, social links via `fields` array)
- **kind 1**: Updates/news posts (with `t=update` or `t=news` tags)
- **kind 30023**: Long-form content for creative lab items (lyrics, scripts, writings)
- **kind 31001**: Works/releases (music, videos, art, projects)
- **kind 31002**: Moodboard collections
- **kind 31003**: Gear/equipment items
- **kind 34189**: Poll questions
- **kind 8879**: Poll votes
- **kind 1** (with specific tags): Q&A questions/answers and fan messages

### Profile Data Mapping (kind 0)

The creator's kind 0 profile event is parsed and mapped to:

- **name** → Profile name
- **about** → First line becomes tagline, rest becomes bio
- **picture** → Avatar image
- **fields** → Social links (YouTube, Instagram, Twitter, etc.)
  - Format: `[["label", "url"], ...]`
  - Automatically maps known platforms (youtube, instagram, x, spotify, etc.)
  - Unknown fields are treated as custom links
- **nip05**, **website**, **lud16** → Additional profile fields

All data structures are defined in `src/lib/types.ts`.

## 🎯 Home Page Sections

The Home page is the centerpiece of the app, featuring:

1. **Hero Section**
   - Animated gradient background with noise texture
   - Large artist avatar with glow effect
   - Artist name with gradient text animation
   - Tagline and role badges
   - Three CTA buttons (Explore Works, Creative Lab, Get in Touch)
   - Social media icon links

2. **Featured Works** (3 large cards)
   - Cover images with hover zoom
   - Title, subtitle, description
   - Tags and "Featured" badge

3. **Latest Content** (6 smaller cards)
   - Grid layout
   - "View All" button to Works page

4. **News & Updates** (3 recent updates)
   - Date, text, optional badge
   - "See All" button to Updates page

5. **From the Creative Lab**
   - Lyrics/text snippets (3 items)
   - Moodboard preview (3 images)
   - Gear highlights (3 items)
   - "Explore the Full Lab" button

6. **FanHub Preview**
   - Latest Q&A card
   - Latest fan message card
   - Active poll with vote percentages
   - "Go to FanHub" button

## 🔌 Nostr Integration

The app is fully integrated with Nostr:

### Configuration

Set the creator's public key in `src/lib/config.ts`:

```typescript
export const CREATOR_PUBKEY = 'your-hex-pubkey-here';
```

### Features

- **Real-time data fetching** from Nostr relays
- **Event subscriptions** for live updates
- **NIP-07 authentication** for creator actions (publishing works, updates, etc.)
- **Optimistic updates** for instant UI feedback
- **Relay management** via NIP-65
- **Centralized state** with HomeStore for efficient data caching

### Publishing (Creator Only)

Only the configured creator (matching CREATOR_PUBKEY) can publish:
- New works (kind 31001)
- Updates (kind 1 with tags)
- Creative lab items (kind 30023)
- Moodboards (kind 31002)
- Gear items (kind 31003)
- Polls (kind 34189)

All other users can view content but cannot publish.

## 🎨 Design Principles

- **Apple-level refinement**: Meticulous attention to detail
- **Emotional design**: Colors, motion, and composition evoke wonder and inspiration
- **No generic templates**: Every element feels custom-crafted
- **Dynamic headers**: Immersive, animated, storytelling-driven
- **Purposeful animations**: Scroll reveals, micro-interactions, smooth transitions
- **Accessibility first**: WCAG 2.1 AA compliance, keyboard navigation, screen reader support

## 🛠️ Development

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Type Check

```bash
npm run typecheck
```

## 📝 Notes

- All images are from Pexels (as per design guidelines)
- No `any` types used (strict TypeScript)
- Fully responsive with mobile-first approach
- Theme preference stored in localStorage
- Smooth page transitions with React Router

## 📄 License

This is a template project for creators. Customize it to make it your own!

---

**Built with ❤️ using React, TypeScript, Tailwind CSS, and shadcn/ui**

**Powered by ⚡ Nostr** (coming soon)
