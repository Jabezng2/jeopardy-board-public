"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PixelAvatar } from "./PixelAvatar";
import { MEDALS } from "./Leaderboard";
import { useGameStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { prefersReducedMotion, spawnBurstAt, triggerEmojiShower } from "@/lib/effects";
import { cn, formatScore } from "@/lib/utils";

interface Entry {
  name: string;
  teamIndex: number;
  score: number;
  avatarId: number;
  /** Competition ranking: tied scores share a rank (1, 1, 3). */
  rank: number;
}

// Podium is laid out 2nd · 1st · 3rd, with 1st tallest in the middle.
const PODIUM_ORDER = [1, 0, 2];
const PODIUM_HEIGHTS = ["h-[clamp(90px,19vh,150px)]", "h-[clamp(64px,13vh,105px)]", "h-[clamp(44px,9vh,70px)]"];

// Springy pop for teams arriving: a little overshoot, then settle.
// Only transform and opacity animate, which keeps it smooth.
const SPRING = "transition-[transform,opacity] duration-600 ease-[cubic-bezier(0.34,1.56,0.64,1)]";

// Pause before each team is revealed. The winner gets the longest
// drum-roll; teams below the podium tick by quickly.
function delayBefore(position: number) {
  if (position === 0) return 1900;
  if (position <= 2) return 1100;
  return 450;
}

export function FinalScreen() {
  const teams = useGameStore((s) => s.teams);
  const scores = useGameStore((s) => s.scores);
  const avatars = useGameStore((s) => s.avatars);
  const hasTeams = useGameStore((s) => s.hasTeams());
  const playAgain = useGameStore((s) => s.playAgain);

  const ranked = useMemo<Entry[]>(() => {
    const entries = teams.map((name, i) => ({ name, teamIndex: i, score: scores[i] ?? 0, avatarId: avatars[i] }));
    entries.sort((a, b) => b.score - a.score);
    return entries.map((e) => ({ ...e, rank: 1 + entries.filter((o) => o.score > e.score).length }));
  }, [teams, scores, avatars]);

  const total = ranked.length;
  const winners = ranked.filter((e) => e.rank === 1);
  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  // `revealed` counts teams shown so far, from last place up, so
  // position p (0 = 1st) is visible once revealed >= total - p.
  const [revealed, setRevealed] = useState(0);
  const isShown = (position: number) => revealed >= total - position;
  const done = revealed >= total;

  const winnerRef = useRef<HTMLDivElement>(null);
  const celebratedRef = useRef(false);

  useEffect(() => {
    if (!hasTeams || done) return;
    if (prefersReducedMotion()) {
      const t = setTimeout(() => setRevealed(total), 0);
      return () => clearTimeout(t);
    }
    const nextPosition = total - revealed - 1;
    const t = setTimeout(() => setRevealed((r) => r + 1), revealed === 0 ? 600 : delayBefore(nextPosition));
    return () => clearTimeout(t);
  }, [hasTeams, revealed, total, done]);

  useEffect(() => {
    if (!done || celebratedRef.current || !hasTeams) return;
    const t = setTimeout(() => {
      celebratedRef.current = true;
      const r = winnerRef.current?.getBoundingClientRect();
      if (r) {
        spawnBurstAt(r.left + r.width / 2, r.top + r.height / 2, {
          emojis: ["🏆", "⭐", "🎉", "✨"],
          count: 20,
          spread: 120,
          duration: 1000,
        });
      }
      triggerEmojiShower(["🎉", "⭐", "🎄", "❄️", "🎁", "✨"], 48);
    }, 250);
    return () => clearTimeout(t);
  }, [done, hasTeams]);

  if (!hasTeams) {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <h2 className="font-display-block text-[clamp(30px,7vw,52px)] text-gold">Game complete</h2>
        <p className="text-ink-soft">Both rounds are done. Thanks for playing!</p>
        <Button size="xl" variant="festive" onClick={playAgain}>
          Play again
        </Button>
      </div>
    );
  }

  const headline = !done
    ? revealed >= total - 1
      ? "And the winner is…"
      : "Final standings"
    : winners.length > 1
      ? "It's a tie!"
      : `${winners[0].name} wins!`;

  return (
    <div
      className="flex max-h-full w-full max-w-[760px] flex-col items-center gap-[clamp(10px,2.2vh,20px)] overflow-y-auto py-2 text-center"
      onClick={() => !done && setRevealed(total)}
    >
      <div className="max-w-full">
        <div className="text-sm font-bold uppercase tracking-[0.2em] text-ink-soft">Game complete</div>
        <h2
          key={headline}
          className="animate-headline-in truncate font-display-block text-[clamp(30px,6.5vw,54px)] leading-tight text-gold [text-shadow:0_0_24px_rgba(243,193,74,0.35)]"
        >
          {done && "🏆 "}
          {headline}
          {done && " 🏆"}
        </h2>
      </div>

      {/* Podium */}
      <div className="flex w-full items-end justify-center gap-[clamp(6px,1.5vw,14px)]">
        {PODIUM_ORDER.filter((p) => p < podium.length).map((position) => {
          const entry = podium[position];
          const shown = isShown(position);
          const isTop = entry.rank === 1;
          return (
            <div key={entry.teamIndex} className="flex w-[clamp(110px,26vw,200px)] flex-col items-center">
              <div
                ref={position === 0 ? winnerRef : undefined}
                className={cn(
                  "mb-2 flex w-full flex-col items-center will-change-[transform,opacity]",
                  SPRING,
                  shown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                )}
              >
                {isTop && <div className="mb-0.5 text-[clamp(22px,4vh,32px)] leading-none">👑</div>}
                <PixelAvatar
                  avatarId={entry.avatarId}
                  size={isTop ? "xxl" : "xl"}
                  className={cn(isTop && "animate-winner-glow border-gold")}
                />
                <div className="mt-1.5 w-full truncate px-1 text-[clamp(14px,2vw,18px)] font-bold text-ink">{entry.name}</div>
                <div
                  className={cn(
                    "font-display-block leading-none tabular-nums",
                    isTop ? "text-[clamp(30px,4.5vw,44px)]" : "text-[clamp(24px,3.4vw,32px)]",
                    entry.score < 0 ? "text-cranberry-soft" : "text-gold",
                    isTop && entry.score >= 0 && "[text-shadow:0_0_18px_rgba(243,193,74,0.5)]"
                  )}
                >
                  {formatScore(entry.score)}
                </div>
              </div>
              <div
                className={cn(
                  "flex w-full justify-center rounded-t-xl border-x-2 border-t-2 bg-gradient-to-b from-raised-hover to-board-bg-2 pt-3 transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  PODIUM_HEIGHTS[position],
                  isTop ? "border-gold shadow-[0_-6px_28px_rgba(243,193,74,0.25)]" : "border-line",
                  // Wipe the block up from the floor rather than stretching it, so the
                  // medal is never squashed. Negative insets keep the glow visible.
                  shown ? "[clip-path:inset(-40px_-40px_0_-40px)]" : "[clip-path:inset(100%_0_0_0)]"
                )}
              >
                <RankDisc rank={entry.rank} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Everyone below the podium */}
      {rest.length > 0 && (
        <div className="-mt-[clamp(10px,2.2vh,20px)] flex w-full max-w-[560px] flex-col gap-1.5 border-t-2 border-line pt-3">
          {rest.map((entry, i) => {
            const shown = isShown(i + 3);
            return (
              <div
                key={entry.teamIndex}
                className={cn(
                  "grid grid-cols-[auto_auto_1fr_auto] items-center gap-3 rounded-xl border border-line bg-board-bg-2 px-3 py-1.5 will-change-[transform,opacity]",
                  SPRING,
                  shown ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0"
                )}
              >
                <div className="w-7 text-center font-display-block text-xl text-muted-ink">{entry.rank}</div>
                <PixelAvatar avatarId={entry.avatarId} size="md" />
                <div className="min-w-0 truncate text-left font-bold text-ink">{entry.name}</div>
                <div
                  className={cn(
                    "font-display-block text-2xl leading-none tabular-nums",
                    entry.score < 0 ? "text-cranberry-soft" : "text-gold"
                  )}
                >
                  {formatScore(entry.score)}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex h-13 items-center">
        {done ? (
          <Button size="xl" variant="festive" onClick={playAgain} className="animate-headline-in">
            Play again
          </Button>
        ) : (
          <span className="text-xs uppercase tracking-wider text-muted-ink">Tap to skip</span>
        )}
      </div>
    </div>
  );
}

function RankDisc({ rank }: { rank: number }) {
  return (
    <div
      aria-label={`Rank ${rank}`}
      className={cn(
        "flex h-[clamp(34px,6vh,48px)] w-[clamp(34px,6vh,48px)] items-center justify-center rounded-full border-2 font-display-block text-[clamp(18px,3.2vh,26px)] leading-none",
        MEDALS[rank] ?? "border-line bg-board-bg text-muted-ink"
      )}
    >
      <span className="drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">{rank}</span>
    </div>
  );
}
