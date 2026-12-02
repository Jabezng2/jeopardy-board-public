import type { Category, Clue, GameData } from "./types";

/**
 * ============================================================
 *  GAME DATA — sample/fallback content, used when SHEET_CSV_URL
 *  is blank, unreachable, or returns nothing usable.
 * ============================================================
 */

function sampleClues(values: number[], topicLabel: string): Clue[] {
  return values.map((value) => ({
    value,
    question: `[Sample] $${value} clue for ${topicLabel} goes here.`,
    answer: `[Sample] Answer for the $${value} ${topicLabel} clue.`,
  }));
}

/**
 * ============================================================
 *  LIVE DATA SOURCE (optional) — have friends edit a shared
 *  Google Sheet instead of this file. Leave NEXT_PUBLIC_SHEET_CSV_URL
 *  unset to always use the sample data below.
 *
 *  Setup (one-time):
 *  1. Make a Google Sheet. Columns, exactly (row 1), in any order:
 *       Round | Category | Value | Question | Answer | Image | ImageAlt
 *     - Round: 1 or 2
 *     - Value: 100/200/300/400/500 for Round 1, 200/400/600/800/1000
 *       for Round 2 — anything else is skipped with a console warning
 *     - Image is the only optional part: leave it blank for a plain
 *       text clue, or add one and it shows above the question. Paste
 *       a Google Drive share link (Anyone with the link) and the app
 *       auto-converts it into a usable image; any other direct image
 *       URL also works as-is.
 *     - ImageAlt is optional alt text; leave blank to use the
 *       category name.
 *     - Category order in the sheet = category (column) order on the
 *       board, so put all of one category's rows together.
 *  2. Share → General access → "Anyone with the link".
 *  3. From the sheet's URL, copy the long ID between /d/ and /edit,
 *     and the exact tab name shown at the bottom (case-sensitive).
 *  4. Put this in `.env.local` (gitignored; see .env.example), and
 *     in your host's environment variables when deploying:
 *       NEXT_PUBLIC_SHEET_CSV_URL=https://docs.google.com/spreadsheets/d/SHEET_ID/gviz/tq?tqx=out:csv&sheet=TAB_NAME
 *     (spaces in the tab name become %20). It is inlined at build
 *     time, so restart `npm run dev` / redeploy after changing it.
 *
 *  After that, hit the 🔄 icon on the title screen to pull the
 *  latest edits — no redeploy needed.
 */
export const SHEET_CSV_URL = process.env.NEXT_PUBLIC_SHEET_CSV_URL ?? "";

export const R1_VALUES = [100, 200, 300, 400, 500];
export const R2_VALUES = [200, 400, 600, 800, 1000];

const round1Categories: Category[] = [
  { name: "Topic 1", clues: sampleClues(R1_VALUES, "Topic 1") },
  { name: "Topic 2", clues: sampleClues(R1_VALUES, "Topic 2") },
  { name: "Topic 3", clues: sampleClues(R1_VALUES, "Topic 3") },
  { name: "Topic 4", clues: sampleClues(R1_VALUES, "Topic 4") },
  { name: "Topic 5", clues: sampleClues(R1_VALUES, "Topic 5") },
];

const round2Categories: Category[] = [
  { name: "Topic 1", clues: sampleClues(R2_VALUES, "Topic 1 (Round 2)") },
  { name: "Topic 2", clues: sampleClues(R2_VALUES, "Topic 2 (Round 2)") },
  { name: "Topic 3", clues: sampleClues(R2_VALUES, "Topic 3 (Round 2)") },
  { name: "Topic 4", clues: sampleClues(R2_VALUES, "Topic 4 (Round 2)") },
  { name: "Topic 5", clues: sampleClues(R2_VALUES, "Topic 5 (Round 2)") },
];

export const SAMPLE_GAME_DATA: GameData = {
  teams: ["Team 1", "Team 2"],
  round1: { values: R1_VALUES, categories: round1Categories },
  round2: { values: R2_VALUES, categories: round2Categories },
};
