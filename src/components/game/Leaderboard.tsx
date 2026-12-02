"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { PixelAvatar } from "./PixelAvatar";
import { useGameStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatScore } from "@/lib/utils";

// Medal discs are exactly the avatar's size (PixelAvatar xl = 4rem),
// so the rank reads as clearly as the team. Emoji medals render as a
// small disc on a ribbon and look tiny next to the avatar.
export const MEDALS: Record<number, string> = {
  1: "border-[#ffe28a] bg-[radial-gradient(circle_at_35%_30%,#fff2b8,#f3c14a_45%,#b07a12)] text-[#4a2f00] shadow-[0_0_18px_rgba(243,193,74,0.55)]",
  2: "border-[#f2f5f7] bg-[radial-gradient(circle_at_35%_30%,#ffffff,#c9d1d8_45%,#7d8a95)] text-[#27313a] shadow-[0_0_14px_rgba(220,228,235,0.3)]",
  3: "border-[#f0b48a] bg-[radial-gradient(circle_at_35%_30%,#ffd2b0,#cd7f45_45%,#7a3f17)] text-[#3a1a05] shadow-[0_0_14px_rgba(205,127,69,0.35)]",
};

function RankMedal({ rank }: { rank: number }) {
  const medal = MEDALS[rank];
  return (
    <div
      aria-label={`Rank ${rank}`}
      className={cn(
        "z-10 flex h-16 w-16 flex-none items-center justify-center rounded-full border-2 font-display-block text-[26px] leading-none",
        medal ?? "border-line bg-board-bg text-muted-ink"
      )}
    >
      <span className={medal ? "drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]" : undefined}>{rank}</span>
    </div>
  );
}

const CREDITS_LINE = "Made with 🎄 for the cell group outreach party";

interface LeaderboardProps {
  onClose: () => void;
}

export function Leaderboard({ onClose }: LeaderboardProps) {
  const teams = useGameStore((s) => s.teams);
  const scores = useGameStore((s) => s.scores);
  const avatars = useGameStore((s) => s.avatars);

  const [trophyClicks, setTrophyClicks] = useState(0);
  const showCredits = trophyClicks >= 3;

  const ranked = teams
    .map((name, i) => ({ name, i, score: scores[i] ?? 0, avatarId: avatars[i] }))
    .sort((a, b) => b.score - a.score);
  const maxScore = Math.max(1, ...ranked.map((r) => r.score));

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="animate-overlay-in fixed inset-0 z-50 flex flex-col bg-board-bg"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <div className="text-sm font-bold uppercase tracking-wider text-ink-soft">Standings</div>
          <div className="font-display-block text-3xl leading-tight text-gold">
            <span
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setTrophyClicks((c) => c + 1);
              }}
            >
              🏆
            </span>{" "}
            Leaderboard
          </div>
        </div>
        <Button variant="soft" size="md" onClick={onClose}>
          <X />
          Close
        </Button>
      </div>

      <div className="flex flex-1 cursor-default items-center justify-center overflow-y-auto px-8 py-6">
        <div className="flex w-full max-w-[620px] flex-col gap-3">
          {(() => {
            // Strict 1/2/3/... placement — even a tied score only ever
            // gives one team the gold medal (stable sort keeps tie order).
            return ranked.map((entry, idx) => {
              const rank = idx + 1;
              const pct = entry.score > 0 ? Math.max(0.04, entry.score / maxScore) : 0;
              return (
                <Card
                  key={entry.i}
                  className={cn(
                    "relative grid grid-cols-[auto_auto_1fr_auto] items-center gap-4 overflow-hidden rounded-2xl border bg-board-bg-2 px-4 py-3 ring-0",
                    rank === 1 ? "border-gold shadow-[0_0_20px_rgba(243,193,74,0.25)]" : "border-line"
                  )}
                >
                  <div
                    className="absolute inset-0 z-0 origin-left bg-gradient-to-r from-gold/[0.18] to-gold/[0.04] transition-transform duration-400"
                    style={{ transform: `scaleX(${pct})` }}
                  />
                  <RankMedal rank={rank} />
                  <PixelAvatar avatarId={entry.avatarId} size="xl" className="z-10" />
                  <div className="z-10 min-w-0 truncate text-lg font-bold text-ink">{entry.name}</div>
                  <div
                    className={cn(
                      "z-10 font-display-block text-[clamp(28px,4vw,38px)] leading-none tabular-nums",
                      entry.score < 0 ? "text-cranberry-soft" : "text-gold",
                      rank === 1 && "[text-shadow:0_0_18px_rgba(243,193,74,0.45)]"
                    )}
                  >
                    {formatScore(entry.score)}
                  </div>
                </Card>
              );
            });
          })()}

          {showCredits && <div className="mt-1.5 text-center text-xs italic text-muted-ink">{CREDITS_LINE}</div>}
        </div>
      </div>
    </div>
  );
}
