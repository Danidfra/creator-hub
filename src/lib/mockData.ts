/**
 * Mock data for Creator Hub
 * This will be replaced with Nostr data fetching in the future
 */

export interface CreatorProfile {
  name: string;
  tagline: string;
  bio: string;
  avatar: string;
  roles: string[];
  socialLinks: {
    platform: string;
    url: string;
    icon: string;
  }[];
  timeline: {
    year: string;
    title: string;
    description: string;
  }[];
}

export interface Work {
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

export interface Update {
  id: string;
  date: string;
  text: string;
  badge?: string;
}

export interface CreativeLabItem {
  id: string;
  title: string;
  content: string;
  type: 'lyric' | 'text' | 'script';
  tags?: string[];
}

export interface MoodboardItem {
  id: string;
  imageUrl: string;
  title: string;
  description?: string;
}

export interface GearItem {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl?: string;
}

export interface FanQuestion {
  id: string;
  question: string;
  answer?: string;
  askedBy: string;
  date: string;
}

export interface FanMessage {
  id: string;
  from: string;
  message: string;
  date: string;
}

export interface Poll {
  id: string;
  question: string;
  options: {
    id: string;
    text: string;
    votes: number;
  }[];
  totalVotes: number;
  endDate?: string;
}

// Mock Profile Data
export const mockProfile: CreatorProfile = {
  name: "Alex Rivers",
  tagline: "Crafting sonic landscapes and visual stories",
  bio: "Multi-disciplinary artist exploring the intersection of sound, light, and emotion. Based in Brooklyn, creating music that moves both body and soul.",
  avatar: "https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
  roles: ["Musician", "Producer", "Visual Artist"],
  socialLinks: [
    { platform: "YouTube", url: "https://youtube.com/@alexrivers", icon: "youtube" },
    { platform: "Instagram", url: "https://instagram.com/alexrivers", icon: "instagram" },
    { platform: "TikTok", url: "https://tiktok.com/@alexrivers", icon: "music" },
    { platform: "Nostr", url: "nostr:npub1alexrivers", icon: "zap" },
  ],
  timeline: [
    {
      year: "2025",
      title: "Midnight Echoes Released",
      description: "Third studio album exploring themes of nostalgia and hope"
    },
    {
      year: "2024",
      title: "European Tour",
      description: "32 cities across 12 countries, connecting with fans worldwide"
    },
    {
      year: "2023",
      title: "Neon Dreams EP",
      description: "Experimental electronic project with visual accompaniment"
    },
    {
      year: "2022",
      title: "First Headline Show",
      description: "Sold out Brooklyn Steel, a dream come true"
    }
  ]
};

// Mock Featured Works
export const mockFeaturedWorks: Work[] = [
  {
    id: "1",
    title: "Midnight Echoes",
    subtitle: "Studio Album",
    description: "A journey through the quiet moments of the night, exploring themes of memory, longing, and hope.",
    coverImage: "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=600&h=600&fit=crop",
    tags: ["Album", "Electronic", "Ambient"],
    featured: true,
    releaseDate: "2025-01-15",
    type: "music"
  },
  {
    id: "2",
    title: "Neon Horizons",
    subtitle: "Visual EP + Music Video Series",
    description: "Five tracks, five visual stories. An exploration of color, movement, and emotion.",
    coverImage: "https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=600&h=600&fit=crop",
    tags: ["EP", "Visual", "Synthwave"],
    featured: true,
    releaseDate: "2024-08-20",
    type: "video"
  },
  {
    id: "3",
    title: "Analog Sessions Vol. 1",
    subtitle: "Live Performance Series",
    description: "Intimate live recordings capturing the raw energy and emotion of live performance.",
    coverImage: "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=600&h=600&fit=crop",
    tags: ["Live", "Acoustic", "Raw"],
    featured: true,
    releaseDate: "2024-11-01",
    type: "music"
  }
];

// Mock Latest Works
export const mockLatestWorks: Work[] = [
  {
    id: "4",
    title: "Twilight Pulse",
    subtitle: "Single",
    description: "A late-night groove with shimmering synths and hypnotic beats.",
    coverImage: "https://images.pexels.com/photos/1389429/pexels-photo-1389429.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    tags: ["Single", "Dance"],
    featured: false,
    releaseDate: "2025-02-01",
    type: "music"
  },
  {
    id: "5",
    title: "Fractal Dreams",
    subtitle: "Generative Art Piece",
    description: "Audio-reactive visual art installation exploring patterns in chaos.",
    coverImage: "https://images.pexels.com/photos/2528118/pexels-photo-2528118.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    tags: ["Art", "Interactive"],
    featured: false,
    releaseDate: "2025-01-28",
    type: "art"
  },
  {
    id: "6",
    title: "Behind the Boards",
    subtitle: "Documentary Short",
    description: "A peek into my creative process and the studio where magic happens.",
    coverImage: "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    tags: ["Video", "Documentary"],
    featured: false,
    releaseDate: "2025-01-20",
    type: "video"
  },
  {
    id: "7",
    title: "Lost Frequencies",
    subtitle: "Remix",
    description: "A fresh take on an old favorite, with deep bass and ethereal vocals.",
    coverImage: "https://images.pexels.com/photos/1047442/pexels-photo-1047442.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    tags: ["Remix", "Bass"],
    featured: false,
    releaseDate: "2025-01-10",
    type: "music"
  },
  {
    id: "8",
    title: "Sunset Sessions",
    subtitle: "Playlist Curation",
    description: "A curated collection of tracks that capture the golden hour mood.",
    coverImage: "https://images.pexels.com/photos/1122868/pexels-photo-1122868.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    tags: ["Playlist", "Chill"],
    featured: false,
    releaseDate: "2025-01-05",
    type: "music"
  },
  {
    id: "9",
    title: "Urban Textures",
    subtitle: "Photography Series",
    description: "Capturing the rhythm and geometry of city life through my lens.",
    coverImage: "https://images.pexels.com/photos/1486222/pexels-photo-1486222.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    tags: ["Photography", "Urban"],
    featured: false,
    releaseDate: "2024-12-15",
    type: "art"
  }
];

// Mock Updates
export const mockUpdates: Update[] = [
  {
    id: "1",
    date: "2025-02-01",
    text: "Just dropped 'Twilight Pulse' 🌃 This one's for the late-night movers. Link in bio!",
    badge: "New Release"
  },
  {
    id: "2",
    date: "2025-01-28",
    text: "Super excited to share 'Fractal Dreams' - an audio-reactive art piece I've been working on for months. Check it out in the Works section!",
  },
  {
    id: "3",
    date: "2025-01-25",
    text: "In the studio working on something special. Can't wait to share it with you all 🎹✨",
  },
  {
    id: "4",
    date: "2025-01-20",
    text: "New mini-doc is live! Go behind the scenes and see how 'Midnight Echoes' came to life.",
    badge: "Video"
  },
  {
    id: "5",
    date: "2025-01-15",
    text: "Thank you all for the incredible support on 'Midnight Echoes'! Reading your messages has been overwhelming (in the best way). You're the reason I do this ❤️",
  }
];

// Mock Creative Lab Items
export const mockCreativeLabHighlights: CreativeLabItem[] = [
  {
    id: "1",
    title: "Echoes in the Dark",
    content: "Shadows whisper secrets / That only night can keep / While city lights are fading / And dreamers fall asleep",
    type: "lyric",
    tags: ["Midnight Echoes"]
  },
  {
    id: "2",
    title: "Notes on Synthesis",
    content: "The beauty of analog synthesis lies in its imperfection. Each oscillator drift, each filter sweep creates a living, breathing sound that digital can only approximate.",
    type: "text",
    tags: ["Production"]
  },
  {
    id: "3",
    title: "Neon Dreams",
    content: "Electric hearts beat faster / In the glow of neon signs / Dancing through the static / Where your world collides with mine",
    type: "lyric",
    tags: ["Neon Horizons"]
  }
];

// Mock Moodboard
export const mockMoodboard: MoodboardItem[] = [
  {
    id: "1",
    imageUrl: "https://images.pexels.com/photos/1631677/pexels-photo-1631677.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    title: "Cyberpunk Nights",
    description: "Neon-soaked streets and urban landscapes"
  },
  {
    id: "2",
    imageUrl: "https://images.pexels.com/photos/3782235/pexels-photo-3782235.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    title: "Vintage Synths",
    description: "The aesthetic that inspires my sound"
  },
  {
    id: "3",
    imageUrl: "https://images.pexels.com/photos/1629236/pexels-photo-1629236.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
    title: "Minimalist Spaces",
    description: "Clean lines, focused energy"
  }
];

// Mock Gear
export const mockGear: GearItem[] = [
  {
    id: "1",
    name: "Moog Subsequent 37",
    category: "Synthesizer",
    description: "My go-to analog synth for bass and lead sounds. The filter on this thing is pure magic.",
  },
  {
    id: "2",
    name: "Elektron Digitakt",
    category: "Drum Machine",
    description: "Perfect for crafting unique drum patterns and mangling samples.",
  },
  {
    id: "3",
    name: "Neumann U87",
    category: "Microphone",
    description: "Classic vocal mic that captures every nuance.",
  }
];

// Mock Fan Hub Preview Data
export const mockLatestQuestion: FanQuestion = {
  id: "1",
  question: "What's your creative process like when you're feeling stuck?",
  answer: "Great question! When I hit a creative block, I usually step away from the project entirely. Sometimes I'll go for a long walk, other times I'll work on something completely different - maybe visual art or just reorganizing my studio. The key is giving my subconscious time to work on the problem.",
  askedBy: "Sarah M.",
  date: "2025-01-28"
};

export const mockLatestFanMessage: FanMessage = {
  id: "1",
  from: "Jamie T.",
  message: "Your music got me through some really tough times last year. Thank you for creating such beautiful, honest work. Can't wait to see you live in March! 🙏",
  date: "2025-01-30"
};

export const mockActivePoll: Poll = {
  id: "1",
  question: "Which unreleased track should I finish next?",
  options: [
    { id: "1", text: "Crystal Waves (ambient)", votes: 142 },
    { id: "2", text: "Night Drive (synthwave)", votes: 198 },
    { id: "3", text: "Broken Circuits (experimental)", votes: 87 },
    { id: "4", text: "Golden Hour (acoustic)", votes: 156 }
  ],
  totalVotes: 583,
  endDate: "2025-02-07"
};
