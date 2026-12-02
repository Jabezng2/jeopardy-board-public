import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PIXEL_AVATARS, randomAvatarId } from "./avatars";
import { SAMPLE_GAME_DATA } from "./game-data";
import type { RoundState } from "./types";

export const MIN_TEAMS = 0; // 0 = no scoreboard at all
export const MAX_TEAMS = 8;

function defaultTeamNames(): string[] {
  const base = (SAMPLE_GAME_DATA.teams ?? []).filter(Boolean);
  return base.length ? base.slice() : ["Team 1", "Team 2"];
}

function freshTeamsAndAvatars() {
  const teams = defaultTeamNames();
  const avatars: number[] = [];
  teams.forEach(() => avatars.push(randomAvatarId(avatars)));
  return { teams, avatars, scores: teams.map(() => 0) };
}

interface GameState {
  started: boolean;
  round: RoundState;
  answered: Record<string, boolean>;
  teams: string[];
  avatars: number[];
  scores: number[];

  hasTeams: () => boolean;
  hasProgress: () => boolean;

  startGame: () => void;
  resetGame: () => void;
  playAgain: () => void;

  setTeamCount: (n: number) => void;
  setTeamName: (i: number, name: string) => void;
  finalizeTeamNames: () => void;
  /** Picker choice for team i. Out-of-range ids are ignored. */
  setAvatar: (i: number, avatarId: number) => void;

  markAnswered: (clueId: string) => void;
  unmarkAnswered: (clueId: string) => void;
  advanceRound: (fromRound: 1 | 2) => void;

  /** Returns the previous and new score, for the caller to trigger
   * celebration effects (milestones, negative dip, lead change). */
  adjustScore: (teamIndex: number, delta: number) => { prevScore: number; newScore: number };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      started: false,
      round: 1,
      answered: {},
      ...freshTeamsAndAvatars(),

      hasTeams: () => get().teams.length > 0,
      hasProgress: () => Object.keys(get().answered).length > 0 || get().scores.some((s) => s !== 0),

      startGame: () => set({ started: true }),

      resetGame: () =>
        set({
          started: false,
          round: 1,
          answered: {},
          ...freshTeamsAndAvatars(),
        }),

      playAgain: () =>
        set({
          started: false,
          round: 1,
          answered: {},
          ...freshTeamsAndAvatars(),
        }),

      setTeamCount: (n) => {
        n = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, n));
        const { teams, avatars, scores } = get();
        const nextTeams = teams.slice();
        const nextAvatars = avatars.slice();
        if (n > teams.length) {
          for (let i = teams.length; i < n; i++) {
            nextTeams.push(`Team ${i + 1}`);
            nextAvatars.push(randomAvatarId(nextAvatars));
          }
        } else if (n < teams.length) {
          nextTeams.length = n;
          nextAvatars.length = n;
        }
        const nextScores = nextTeams.map((_, i) => scores[i] ?? 0);
        set({ teams: nextTeams, avatars: nextAvatars, scores: nextScores });
      },

      setTeamName: (i, name) =>
        set((s) => {
          const teams = s.teams.slice();
          teams[i] = name;
          return { teams };
        }),

      finalizeTeamNames: () =>
        set((s) => ({
          teams: s.teams.map((name, i) => {
            const trimmed = (name || "").trim();
            return trimmed || `Team ${i + 1}`;
          }),
        })),

      setAvatar: (i, avatarId) =>
        set((s) => {
          if (!PIXEL_AVATARS[avatarId] || i < 0 || i >= s.avatars.length) return {};
          const avatars = s.avatars.slice();
          avatars[i] = avatarId;
          return { avatars };
        }),

      markAnswered: (clueId) => set((s) => ({ answered: { ...s.answered, [clueId]: true } })),

      unmarkAnswered: (clueId) =>
        set((s) => {
          const answered = { ...s.answered };
          delete answered[clueId];
          return { answered };
        }),

      advanceRound: (fromRound) => set({ round: fromRound === 1 ? 2 : "done" }),

      adjustScore: (teamIndex, delta) => {
        const prevScore = get().scores[teamIndex] ?? 0;
        const newScore = prevScore + delta;
        set((s) => {
          const scores = s.scores.slice();
          scores[teamIndex] = newScore;
          return { scores };
        });
        return { prevScore, newScore };
      },
    }),
    {
      name: "jeopardy_game_state_v3",
      // Defensive merge: a data.js/sheet change (new team count, etc.)
      // or a stale save from an older schema should never crash the
      // app — pad/trim arrays to stay consistent instead.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>;
        const teams = Array.isArray(p.teams) && p.teams.length ? p.teams : current.teams;
        const scores = teams.map((_, i) => (Array.isArray(p.scores) && typeof p.scores[i] === "number" ? p.scores[i] : 0));
        const avatars: number[] = [];
        teams.forEach((_, i) => {
          const existing = Array.isArray(p.avatars) ? p.avatars[i] : undefined;
          const isValid = typeof existing === "number" && PIXEL_AVATARS[existing];
          avatars.push(isValid ? (existing as number) : randomAvatarId(avatars));
        });
        return {
          ...current,
          ...p,
          teams,
          scores,
          avatars,
          answered: { ...(p.answered ?? {}) },
        };
      },
    }
  )
);
