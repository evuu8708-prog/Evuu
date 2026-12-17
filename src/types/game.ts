export type CharacterId = 'leo' | 'maya' | 'priya' | 'keller';
export type SpeakerId = CharacterId | 'narrator' | 'player';

export type GameScreen = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';
export type WeekPhase = 'ACTIVITY_PICK' | 'ACTIVITY_RESULT' | 'STORY_EVENT' | 'CHOICE_OUTCOME';

export type MajorId =
  | 'Computer Science'
  | 'Film & Media'
  | 'Literature & Journalism'
  | 'Economics & Policy';

export type HairStyle = 'swept' | 'curly' | 'bob' | 'buzz' | 'ponytail';
export type OutfitStyle = 'hoodie' | 'cardigan' | 'jacket' | 'sweater';
export type AccessoryStyle = 'none' | 'glasses' | 'headphones' | 'beanie';

export interface PlayerAppearance {
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  outfitStyle: OutfitStyle;
  outfitColor: string;
  accessory: AccessoryStyle;
}

export interface PlayerStats {
  academics: number; // Studying / Academics 0-100 -> GPA 1.60 - 4.00
  social: number; // Social Life 0-100
  energy: number; // Energy 0-100
  creativity: number; // Creative Spark 0-100
  funds: number; // Campus Funds $
}

export type AffinityMap = Record<CharacterId, number>; // 0-10

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  yearOrTitle: string;
  majorOrDept: string;
  voiceLabel: string;
  accentHex: string;
  portraitUrl?: string;
  bio: string;
  sampleLine: string;
  sampleEmotion: string;
}

export interface DialogueLine {
  speaker: SpeakerId;
  displayText: string;
  spokenText?: string;
  emotion?: string;
}

export interface StoryChoice {
  id: string;
  label: string;
  hint: string;
  statChanges: Partial<PlayerStats>;
  affinityChanges?: Partial<Record<CharacterId, number>>;
  requiresEnergy?: number;
  outcomeLines: DialogueLine[];
  journalSummary: string;
}

export interface StoryEvent {
  week: number;
  title: string;
  location: string;
  backdrop: 'quad' | 'dorm';
  featuredCharacters: CharacterId[];
  openingLines: DialogueLine[];
  choices: StoryChoice[];
}

export interface WeeklyActivity {
  id: string;
  title: string;
  location: string;
  description: string;
  characterId: CharacterId;
  statChanges: Partial<PlayerStats>;
  affinityGain: number;
  vignetteLines: DialogueLine[];
}

export interface JournalEntry {
  week: number;
  title: string;
  summary: string;
}

export interface ChatMessage {
  role: 'player' | 'npc';
  text: string;
  spokenText?: string;
  mood?: string;
}

export interface SavedGameState {
  playerName: string;
  major: MajorId;
  appearance: PlayerAppearance;
  week: number;
  phase: WeekPhase;
  stats: PlayerStats;
  affinity: AffinityMap;
  journal: JournalEntry[];
  activeOutcome: {
    choiceLabel: string;
    lines: DialogueLine[];
    statChanges: Partial<PlayerStats>;
    affinityChanges?: Partial<Record<CharacterId, number>>;
  } | null;
  activeActivityResult: {
    activityTitle: string;
    lines: DialogueLine[];
    statChanges: Partial<PlayerStats>;
    characterId: CharacterId;
    affinityGain: number;
  } | null;
}
