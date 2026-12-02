import Papa from "papaparse";
import type { Category, GameData } from "./types";
import { R1_VALUES, R2_VALUES, SAMPLE_GAME_DATA } from "./game-data";

const VALID_ROUND_VALUES: Record<number, number[]> = {
  1: R1_VALUES,
  2: R2_VALUES,
};

export const SHEET_CACHE_KEY = "jeopardy_sheet_cache_v1";

interface SheetRow {
  Round?: string;
  Category?: string;
  Value?: string;
  Question?: string;
  Answer?: string;
  Image?: string;
  ImageAlt?: string;
}

type SheetGameData = Pick<GameData, "round1" | "round2">;

// A brand-new Google Sheet defaults to 26 columns, so its CSV export
// trails every row with a long run of empty quoted fields (`"",""...`).
// PapaParse 5.x has a quote-validation bug that misfires on a long
// enough run of those, silently dropping rows. Stripping them before
// parsing sidesteps it — safe because our schema only ever reads the
// named columns, never positional/trailing ones.
export function stripTrailingEmptyColumns(csvText: string): string {
  return csvText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/(,"")+$/, "").replace(/,+$/, ""))
    .join("\n");
}

// Friends will usually paste whatever link Google Drive's "Get link"
// gives them (a share/view page, not a raw image). This rewrites the
// common Drive share-link shapes into a direct, embeddable image URL
// so they never have to construct one by hand. Anything else (Imgur,
// Google Photos, any plain image URL) passes through unchanged.
export function normalizeImageUrl(url: string): string {
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (fileMatch) return `https://drive.google.com/uc?export=view&id=${fileMatch[1]}`;
  const openMatch = url.match(/drive\.google\.com\/open\?id=([^&]+)/);
  if (openMatch) return `https://drive.google.com/uc?export=view&id=${openMatch[1]}`;
  return url;
}

// Turns parsed CSV rows into { round1: {...}, round2: {...} }. Category
// order follows first appearance in the sheet; unrecognized rows are
// skipped with a console warning rather than breaking the whole import.
export function buildGameDataFromRows(rows: SheetRow[]): SheetGameData | null {
  const byRound: Record<number, Record<string, Record<number, Category["clues"][number]>>> = {
    1: {},
    2: {},
  };
  const categoryOrder: Record<number, string[]> = { 1: [], 2: [] };

  rows.forEach((row) => {
    const round = parseInt(row.Round ?? "", 10);
    const value = parseInt(row.Value ?? "", 10);
    const category = (row.Category ?? "").trim();

    if (![1, 2].includes(round) || !category || !VALID_ROUND_VALUES[round].includes(value)) {
      if (row.Round || row.Category) console.warn("Skipping unrecognized sheet row:", row);
      return;
    }

    if (!byRound[round][category]) {
      byRound[round][category] = {};
      categoryOrder[round].push(category);
    }

    const clue: Category["clues"][number] = {
      value,
      question: (row.Question ?? "").trim(),
      answer: (row.Answer ?? "").trim(),
    };
    if (row.Image && row.Image.trim()) clue.image = normalizeImageUrl(row.Image.trim());
    if (row.ImageAlt && row.ImageAlt.trim()) clue.imageAlt = row.ImageAlt.trim();
    byRound[round][category][value] = clue;
  });

  function buildRound(roundNum: 1 | 2) {
    const values = VALID_ROUND_VALUES[roundNum];
    const categories: Category[] = categoryOrder[roundNum].map((name) => ({
      name,
      clues: values.map((v) => byRound[roundNum][name][v] || { value: v, question: "", answer: "" }),
    }));
    return { values, categories };
  }

  if (categoryOrder[1].length === 0 && categoryOrder[2].length === 0) return null;
  return { round1: buildRound(1), round2: buildRound(2) };
}

export interface SheetCache {
  data: SheetGameData;
  syncedAt: string;
}

export function loadCachedSheetData(): SheetCache | null {
  try {
    const raw = localStorage.getItem(SHEET_CACHE_KEY);
    return raw ? (JSON.parse(raw) as SheetCache) : null;
  } catch {
    return null;
  }
}

export interface SheetFetchResult {
  gameData: GameData;
  syncedAt: Date | null; // null means we're on sample data, not a real sync
}

// Fetches a Google Sheet CSV, parses it, and merges it onto the sample
// data (so `teams` always comes from the sample/default, only round1/
// round2 content comes from the sheet). Falls back to the last cached
// sync, then to the sample data — never throws, never leaves the
// caller with nothing to render.
export async function loadGameDataFromSheet(sheetCsvUrl: string): Promise<SheetFetchResult> {
  if (!sheetCsvUrl) {
    return { gameData: SAMPLE_GAME_DATA, syncedAt: null };
  }
  try {
    const res = await fetch(sheetCsvUrl, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = stripTrailingEmptyColumns(await res.text());
    const parsed = Papa.parse<SheetRow>(csvText, { header: true, skipEmptyLines: true }).data;
    const sheetData = buildGameDataFromRows(parsed);
    if (!sheetData) throw new Error("Sheet had no usable rows");

    const syncedAt = new Date();
    try {
      localStorage.setItem(SHEET_CACHE_KEY, JSON.stringify({ data: sheetData, syncedAt: syncedAt.toISOString() }));
    } catch (e) {
      console.warn("Could not cache sheet data locally.", e);
    }
    return { gameData: { ...SAMPLE_GAME_DATA, ...sheetData }, syncedAt };
  } catch (e) {
    console.warn("Could not load the Google Sheet, falling back.", e);
    const cached = loadCachedSheetData();
    if (cached) {
      return { gameData: { ...SAMPLE_GAME_DATA, ...cached.data }, syncedAt: new Date(cached.syncedAt) };
    }
    return { gameData: SAMPLE_GAME_DATA, syncedAt: null };
  }
}

export function formatRelativeTime(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
}
