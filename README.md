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

**All data is currently from mock files** (see `src/lib/mockData.ts`). In a future step, this will be replaced with Nostr integration to fetch real-time data from the Nostr network.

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
│   ├── mockData.ts      # All mock data (temporary)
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

## 📊 Mock Data Structure

### Data Types

```typescript
interface CreatorProfile {
  name: string;
  tagline: string;
  bio: string;
  avatar: string;
  roles: string[];
  socialLinks: { platform, url, icon }[];
  timeline: { year, title, description }[];
}

interface Work {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  coverImage: string;
  tags: string[];
  featured: boolean;
  releaseDate: string;
  type: 'music' | 'video' | 'art' | 'project';
}

interface Update {
  id: string;
  date: string;
  text: string;
  badge?: string;
}

interface CreativeLabItem {
  id: string;
  title: string;
  content: string;
  type: 'lyric' | 'text' | 'script';
  tags?: string[];
}

// Plus: MoodboardItem, GearItem, FanQuestion, FanMessage, Poll
```

All mock data is exported from `src/lib/mockData.ts`.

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

## 🚀 Future: Nostr Integration

The app is designed to be easily upgraded with Nostr integration:

### Planned Event Kinds

- **kind 0**: Profile metadata (name, bio, avatar, etc.)
- **kind 1**: Updates/news posts, Q&A answers, fan messages
- **kind 30023**: Long-form content (lyrics, scripts, blog posts)
- **kind 31001**: Works/releases (music, videos, projects)
- **kind 31002**: Moodboard images
- **kind 31003**: Gear/equipment
- **kind 34189**: Poll questions
- **kind 8879**: Poll votes

### Migration Path

1. Create a `useHomeData()` hook that subscribes to Nostr events
2. Map Nostr events to the same interface as mock data
3. Replace mock imports with the hook in each page
4. Add real-time subscriptions for live updates
5. Enable user interactions (voting, Q&A submission, messages)

The UI components are already separated from data sources, making this migration straightforward.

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
