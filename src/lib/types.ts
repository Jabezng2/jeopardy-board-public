export interface Clue {
  value: number;
  question: string;
  answer: string;
  image?: string;
  imageAlt?: string;
}

export interface Category {
  name: string;
  clues: Clue[];
}

export interface RoundData {
  values: number[];
  categories: Category[];
}

export interface GameData {
  teams: string[];
  round1: RoundData;
  round2: RoundData;
}

export type RoundNumber = 1 | 2;
export type RoundState = RoundNumber | "done";
