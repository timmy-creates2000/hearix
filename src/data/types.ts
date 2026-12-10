export type Mood = 'stressed' | 'tired' | 'nervous' | 'unmotivated' | 'focused' | 'energised';

export type CategorySlug = 'study' | 'gym' | 'confidence' | 'business' | 'calm' | 'summaries';

export type AudioType = 'motivation' | 'podcast' | 'summary';

export type Access = 'free' | 'premium';

export type SectionKey = 'daily' | 'forYou' | 'new' | 'summaries' | 'editors' | 'trending';

export type Goal = 'study' | 'gym' | 'confidence' | 'business' | 'calm';

export type VoiceTone = 'calm' | 'warm' | 'energetic' | 'direct';

export type Creator = {
  id: string;
  name: string;
  bio: string;
  kind: 'house' | 'partner';
  /** Brand persona, not a real person. Shown as a label in the app. */
  isPersona: boolean;
};

export type Category = {
  slug: CategorySlug;
  name: string;
  blurb: string;
  icon: string;
};

export type AudioItem = {
  id: string;
  title: string;
  description: string;
  type: AudioType;
  categorySlug: CategorySlug;
  moods: Mood[];
  tags: string[];
  durationSec: number;
  /** Empty for now: covers are drawn from the category colour and the title. */
  coverUrl?: string;
  creatorId: string;
  access: Access;
  /** 'demo' plays the bundled clip. 'r2:<key>' plays a file in the R2 bucket. */
  audioUrl: string;
  isAiVoice: true;
  editorPick?: boolean;
  playCount: number;
  publishedAt: string;
  script: string;
  book?: {
    title: string;
    author: string;
    keyPoints: string[];
    buyUrl: string;
  };
};

export type PromoSlide = {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  colors: [string, string];
  kind: 'house' | 'sponsored';
  sponsor?: string;
  actionType: 'item' | 'category' | 'paywall';
  actionValue: string;
};

export type Playlist = {
  id: string;
  name: string;
  itemIds: string[];
};

export type Series = {
  id: string;
  title: string;
  subtitle: string;
  itemIds: string[];
  colors: [string, string];
};
