export enum Position {
  GK = 'GK',
  DEF = 'DEF',
  MID = 'MID',
  FWD = 'FWD'
}

export interface PlayerStats {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export interface Player {
  id: string;
  name: string;
  position: Position;
  rating: number; // 1-99
  stats: PlayerStats;
  photoUrl?: string;
  // Extended Metadata
  number?: number;
  age?: number;
  height?: number; // cm
  weight?: number; // kg
  nationality?: string;
  club?: string;
  marketValue?: string; // e.g. "50M€"
  secondaryPositions?: string[];
}

export interface Coach {
  id: string;
  name: string;
  nationality?: string;
  age?: number;
  photoUrl?: string;
  tacticalStyle: string;
  club?: string;
}

export interface Ball {
  id: string;
  name: string;
  imageUrl: string;
}

export interface Coordinate {
  x: number; // Percentage 0-100 (Left to Right)
  y: number; // Percentage 0-100 (Bottom to Top)
}

export interface Formation {
  name: string;
  positions: Record<number, Coordinate>; // 0=GK, 1-10=Field
}

export interface Team {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
  coach?: Coach;
  players: (Player | null)[]; // 11 slots
  formation: string; // Key of FORMATIONS
}

export interface MatchResult {
  scoreHome: number;
  scoreAway: number;
  prediction: string; // "Home Win", "Draw", etc.
  highlights: string[];
  analysis: string;
  mvp: string;
}

export interface FormationEvaluation {
  rating: number; // 0-10
  strengths: string[];
  weaknesses: string[];
  suggestions: string;
}

export interface UserProfile {
  username: string;
  avatarUrl: string;
  bannerUrl: string;
  bgUrl?: string;
}
