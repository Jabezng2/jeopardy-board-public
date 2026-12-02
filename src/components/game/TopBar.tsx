"use client";

import { useRef, useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { triggerSnowEasterEgg } from "@/lib/effects";
import { Button } from "@/components/ui/button";
import { ThemePicker } from "./ThemePicker";

interface TopBarProps {
  hasTeams: boolean;
  onOpenLeaderboard: () => void;
  onReset: () => void;
}

export function TopBar({ hasTeams, onOpenLeaderboard, onReset }: TopBarProps) {
  const [confirming, setConfirming] = useState(false);
  const clickTimes = useRef<number[]>([]);

  function handleLogoClick() {
    const now = Date.now();
    clickTimes.current = clickTimes.current.filter((t) => now - t < 2500);
    clickTimes.current.push(now);
    if (clickTimes.current.length >= 5) {
      clickTimes.current = [];
      triggerSnowEasterEgg();
    }
  }

  return (
    <div className="relative z-[1] flex flex-none flex-wrap items-center justify-between gap-3 border-b border-line bg-gradient-to-b from-board-bg-2 to-(--topbar-fade) px-5 py-2.5 shadow-[0_2px_12px_rgba(0,0,0,0.25)]">
      {/* No text wordmark — the big title lives on the title screen. A
          tiny tree mark keeps the corner from feeling empty and doubles
          as the (undiscoverable-by-reading) easter egg trigger. */}
      <div
        className="cursor-pointer select-none text-xl opacity-85 transition-transform hover:scale-110 hover:-rotate-6 hover:opacity-100"
        onClick={handleLogoClick}
      >
        🎄
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <ThemePicker />
        {hasTeams && (
          <Button variant="gold" size="md" onClick={onOpenLeaderboard}>
            <Trophy />
            Leaderboard
          </Button>
        )}

        {confirming ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-cranberry/70 bg-board-bg-2 py-1.5 pr-1.5 pl-3.5 text-sm shadow-[0_4px_16px_rgba(0,0,0,0.35)]">
            <span className="font-semibold text-cranberry-soft">Reset everything — scores and progress?</span>
            <Button
              size="md"
              variant="danger-solid"
              onClick={() => {
                setConfirming(false);
                onReset();
              }}
            >
              Yes, reset
            </Button>
            <Button size="md" variant="soft" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="danger" size="md" onClick={() => setConfirming(true)}>
            <RotateCcw />
            Reset game
          </Button>
        )}
      </div>
    </div>
  );
}
