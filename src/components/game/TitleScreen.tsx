"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { TeamSetup } from "./TeamSetup";
import { useGameStore } from "@/lib/store";
import { formatRelativeTime } from "@/lib/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TitleScreenProps {
  sheetConfigured: boolean;
  syncedAt: Date | null;
  onRefreshData: () => Promise<void>;
}

export function TitleScreen({ sheetConfigured, syncedAt, onRefreshData }: TitleScreenProps) {
  const hasProgress = useGameStore((s) => s.hasProgress());
  const startGame = useGameStore((s) => s.startGame);
  const finalizeTeamNames = useGameStore((s) => s.finalizeTeamNames);
  const resetGame = useGameStore((s) => s.resetGame);

  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await onRefreshData();
    setRefreshing(false);
  }

  function handleStart() {
    if (!hasProgress) finalizeTeamNames();
    startGame();
  }

  return (
    <div className="flex w-full max-w-[620px] flex-col items-center gap-[22px] text-center">
      <h1 className="font-display-script text-[clamp(46px,10vw,88px)] font-bold leading-none text-gold [text-shadow:0_0_36px_rgba(243,193,74,0.4),0_0_10px_rgba(243,193,74,0.3)]">
        Nachos Christmas
        <br />
        Jeopardy
      </h1>

      <div className="flex w-full max-w-[440px] flex-col gap-3 text-left">
        <div className="flex items-baseline gap-3">
          <span className="w-[76px] flex-none font-display-block text-sm uppercase tracking-wider text-gold">Round 1</span>
          <span className="text-base leading-snug text-ink-soft">
            5 categories &middot; <strong className="font-bold text-ink [font-variant-numeric:tabular-nums]">$100&ndash;$500</strong> each
          </span>
        </div>
        <div className="flex items-baseline gap-3">
          <span className="w-[76px] flex-none font-display-block text-sm uppercase tracking-wider text-gold">Round 2</span>
          <span className="text-base leading-snug text-ink-soft">
            <strong className="font-bold text-ink [font-variant-numeric:tabular-nums]">$200&ndash;$1000</strong> each{" "}
            <Badge variant="outline" className="border-gold-soft bg-gold/15 text-[11px] font-bold text-gold">
              2&times; the stakes
            </Badge>
            <br />
            Unlocks once every Round 1 clue is answered
          </span>
        </div>
      </div>

      {!hasProgress && (
        <TeamSetup
          syncIcon={
            sheetConfigured ? (
              <button
                type="button"
                disabled={refreshing}
                onClick={handleRefresh}
                title={
                  syncedAt
                    ? `Questions synced ${formatRelativeTime(syncedAt)} — click to refresh`
                    : "Using built-in sample questions — click to refresh"
                }
                className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full border border-line bg-board-bg/60 text-muted-ink transition-[transform,color,border-color] hover:rotate-45 hover:border-ink-soft hover:text-ink disabled:opacity-60"
              >
                <RefreshCw className={refreshing ? "size-3.5 animate-spin" : "size-3.5"} />
              </button>
            ) : null
          }
        />
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <Button size="xl" variant="festive" onClick={handleStart}>
          {hasProgress ? "Resume game" : "Start Round 1"}
        </Button>
        {hasProgress && (
          <Button size="xl" variant="soft" onClick={resetGame} className="text-[15px]">
            Start a new game instead
          </Button>
        )}
      </div>
    </div>
  );
}
