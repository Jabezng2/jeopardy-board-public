"use client";

import { ScorePill } from "./ScorePill";
import { useGameStore } from "@/lib/store";
import { celebrateScoreChange } from "@/lib/effects";
import type { GameData } from "@/lib/types";
import { ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BoardProps {
  gameData: GameData;
  round: 1 | 2;
  onOpenClue: (round: 1 | 2, catIndex: number, value: number) => void;
  flashTeamIndex: number | null;
  onLeadChangeCheck: (prevScore: number, newScore: number, teamIndex: number) => void;
}

export function Board({ gameData, round, onOpenClue, flashTeamIndex, onLeadChangeCheck }: BoardProps) {
  const roundData = round === 2 ? gameData.round2 : gameData.round1;
  const answered = useGameStore((s) => s.answered);
  const unmarkAnswered = useGameStore((s) => s.unmarkAnswered);
  const hasTeams = useGameStore((s) => s.hasTeams());
  const teams = useGameStore((s) => s.teams);
  const setTeamName = useGameStore((s) => s.setTeamName);
  const adjustScore = useGameStore((s) => s.adjustScore);

  const totalClues = roundData.categories.length * roundData.values.length;
  const answeredCount = Object.keys(answered).filter((k) => k.startsWith(`r${round}-`) && answered[k]).length;
  const roundComplete = totalClues > 0 && answeredCount >= totalClues;

  function clueId(catIndex: number, value: number) {
    return `r${round}-c${catIndex}-v${value}`;
  }

  function handleAdjust(teamIndex: number, delta: number) {
    const { prevScore, newScore } = adjustScore(teamIndex, delta);
    celebrateScoreChange(teamIndex, prevScore, newScore, null);
    onLeadChangeCheck(prevScore, newScore, teamIndex);
  }

  return (
    <div data-board-wrap className="flex h-full w-full max-w-[1200px] flex-1 min-h-0 flex-col gap-2">
      <div className="self-center flex-none rounded-full border border-line bg-board-bg-2 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-gold shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
        Round {round} of 2 — {answeredCount} / {totalClues} answered
      </div>

      <div
        className="grid flex-1 min-h-0 w-full gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${roundData.categories.length}, 1fr)`,
          gridTemplateRows: `auto repeat(${roundData.values.length}, 1fr)`,
        }}
      >
        {roundData.categories.map((cat, i) => (
          <div
            key={`header-${i}`}
            className="flex min-h-10 items-center justify-center rounded-t-[10px] rounded-b border border-b-2 border-b-gold border-line bg-linear-to-b from-tile-bg to-tile-header-end px-2 py-2.5 text-center text-[clamp(11px,1.6vw,14px)] font-bold uppercase tracking-wide text-tile-text shadow-[0_2px_8px_rgba(0,0,0,0.2)] text-balance"
          >
            {cat.name || "—"}
          </div>
        ))}

        {roundData.values.map((value) =>
          roundData.categories.map((cat, catIndex) => {
            const clue = cat.clues.find((c) => c.value === value) ?? null;
            const id = clueId(catIndex, value);
            const done = !!answered[id];

            if (!clue) {
              return (
                <div
                  key={id}
                  className="flex items-center justify-center rounded-[10px] border border-line text-[12px] font-semibold text-muted-ink"
                >
                  N/A
                </div>
              );
            }

            if (done) {
              return (
                <div
                  key={id}
                  className="relative flex items-center justify-center rounded-[10px] border border-tile-done-border bg-tile-done"
                  aria-label={`${cat.name} for $${value} — already answered`}
                >
                  <button
                    type="button"
                    title="Mark as unanswered (undo)"
                    onClick={(e) => {
                      e.stopPropagation();
                      unmarkAnswered(id);
                    }}
                    className="absolute bottom-1 right-1 flex h-[22px] w-[22px] items-center justify-center rounded-full border border-muted-ink bg-board-bg-2 text-xs leading-none text-ink-soft hover:border-gold hover:text-gold"
                  >
                    ↺
                  </button>
                </div>
              );
            }

            return (
              <button
                key={id}
                type="button"
                onClick={() => onOpenClue(round, catIndex, value)}
                className="relative flex items-center justify-center rounded-[10px] border border-line bg-linear-[160deg] from-tile-bg-hover via-tile-bg to-tile-bg-deep font-display-block text-[clamp(18px,3.6vw,34px)] text-tile-ink shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_6px_14px_rgba(0,0,0,0.3)] [text-shadow:0_0_20px_rgba(243,193,74,0.3)] transition-all hover:-translate-y-0.5 hover:scale-[1.015] hover:shadow-[0_10px_22px_rgba(0,0,0,0.4),0_1px_0_rgba(255,255,255,0.08)_inset]"
              >
                ${value}
                {clue.image && (
                  <span className="absolute right-2 top-2 text-tile-ink/60" title="This clue includes an image">
                    <ImageIcon className="size-4" />
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {hasTeams && (
        <div className="flex flex-none flex-wrap justify-center gap-2.5">
          {teams.map((_, i) => (
            <ScorePill
              key={i}
              index={i}
              delta={100}
              editableName
              flash={flashTeamIndex === i}
              onAdjust={handleAdjust}
              onRename={setTeamName}
            />
          ))}
        </div>
      )}

      {roundComplete && (
        <div className="mt-2 flex flex-none flex-col items-center gap-4.5">
          <Button size="xl" variant="festive" onClick={() => useGameStore.getState().advanceRound(round)}>
            {round === 1 ? "Round 1 complete — Start Round 2" : "Round 2 complete — See results"}
          </Button>
        </div>
      )}
    </div>
  );
}
