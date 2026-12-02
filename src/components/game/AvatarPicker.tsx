"use client";

import { useEffect, useRef, useState } from "react";
import { Dices } from "lucide-react";
import { PIXEL_AVATARS, randomAvatarId } from "@/lib/avatars";
import { useGameStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AvatarSvg } from "./AvatarSvg";

const SPIN_TICK_MS = 70;
const SPIN_DURATION_MS = 900;
const SPIN_SETTLE_MS = 450; // let the winner sit highlighted before closing

interface AvatarPickerProps {
  teamIndex: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AvatarPicker({ teamIndex, open, onOpenChange }: AvatarPickerProps) {
  const teams = useGameStore((s) => s.teams);
  const avatars = useGameStore((s) => s.avatars);
  const setAvatar = useGameStore((s) => s.setAvatar);

  // Slot-machine "Surprise me": the highlight races across the free
  // avatars, then lands. null = not spinning.
  const [spinId, setSpinId] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clearTimers() {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  }
  useEffect(() => clearTimers, []);

  const currentId = avatars[teamIndex];
  const teamName = teams[teamIndex]?.trim() || `Team ${teamIndex + 1}`;

  // avatarId -> name of the *other* team using it (teams keep unique avatars)
  const takenBy = new Map<number, string>();
  avatars.forEach((id, i) => {
    if (i !== teamIndex) takenBy.set(id, teams[i]?.trim() || `Team ${i + 1}`);
  });

  const spinning = spinId !== null;
  const highlightedId = spinId ?? currentId;

  function choose(id: number) {
    setAvatar(teamIndex, id);
    onOpenChange(false);
  }

  function surpriseMe() {
    const exclude = [...takenBy.keys(), currentId];
    const pool = PIXEL_AVATARS.map((_, id) => id).filter((id) => !exclude.includes(id));
    if (pool.length === 0) return;
    const finalId = randomAvatarId(exclude);
    clearTimers();
    for (let t = 0; t < SPIN_DURATION_MS; t += SPIN_TICK_MS) {
      timers.current.push(setTimeout(() => setSpinId(pool[Math.floor(Math.random() * pool.length)]), t));
    }
    timers.current.push(
      setTimeout(() => {
        setSpinId(finalId);
        setAvatar(teamIndex, finalId);
      }, SPIN_DURATION_MS)
    );
    timers.current.push(
      setTimeout(() => {
        setSpinId(null);
        onOpenChange(false);
      }, SPIN_DURATION_MS + SPIN_SETTLE_MS)
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          clearTimers();
          setSpinId(null);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="gap-4 border border-line bg-board-bg-2 p-5 text-ink ring-0 sm:max-w-[560px]">
        <div className="flex items-center gap-3.5 pr-8">
          <div className="flex h-16 w-16 flex-none items-center justify-center rounded-full border-2 border-gold bg-[radial-gradient(circle_at_32%_28%,var(--raised-hover),var(--raised)_70%)]">
            <div className="h-12 w-12">
              <AvatarSvg avatarId={highlightedId} />
            </div>
          </div>
          <div className="min-w-0">
            <DialogTitle className="truncate font-display-block text-lg text-gold">{teamName}</DialogTitle>
            <DialogDescription className="text-sm text-ink-soft">
              {spinning ? "Shuffling…" : <>Playing as <span className="font-semibold text-ink">{PIXEL_AVATARS[highlightedId]?.name}</span>. Pick a new look!</>}
            </DialogDescription>
          </div>
        </div>

        <div className="grid max-h-[55vh] grid-cols-4 gap-2 overflow-y-auto p-0.5 sm:grid-cols-6">
          {PIXEL_AVATARS.map((avatar, id) => {
            const owner = takenBy.get(id);
            const isCurrent = id === currentId;
            const isHighlighted = id === highlightedId;
            return (
              <button
                key={avatar.name}
                type="button"
                disabled={!!owner || spinning}
                aria-pressed={isCurrent}
                aria-label={owner ? `${avatar.name} (taken by ${owner})` : avatar.name}
                title={owner ? `Taken by ${owner}` : avatar.name}
                onClick={() => choose(id)}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-lg border border-transparent bg-board-bg px-1 pt-2 pb-1.5 transition-[transform,background-color,border-color] duration-100",
                  "enabled:hover:-translate-y-0.5 enabled:hover:border-line enabled:hover:bg-raised focus-visible:outline-2 focus-visible:outline-gold",
                  isHighlighted && "border-gold bg-raised",
                  owner && "cursor-not-allowed opacity-35",
                  spinning && !isHighlighted && "opacity-60"
                )}
              >
                <div className="h-9 w-9">
                  <AvatarSvg avatarId={id} />
                </div>
                <span className="w-full truncate text-center text-[10.5px] leading-tight text-ink-soft">{avatar.name}</span>
                {owner && (
                  <span className="absolute top-1 right-1 max-w-[80%] truncate rounded bg-board-bg-2 px-1 text-[9px] font-semibold leading-tight text-muted-ink">
                    {owner}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-ink">Faded ones are already taken by another team.</span>
          <Button size="md" variant="festive" onClick={surpriseMe} disabled={spinning}>
            <Dices className="h-4 w-4" />
            Surprise me
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
