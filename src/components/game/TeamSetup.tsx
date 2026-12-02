"use client";

import { useRef } from "react";
import { Minus, Plus } from "lucide-react";
import { PixelAvatar } from "./PixelAvatar";
import { MAX_TEAMS, MIN_TEAMS, useGameStore } from "@/lib/store";
import { triggerGrinchMode } from "@/lib/effects";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// Tracks the last-checked trimmed/lowercased name per team index, so
// the Grinch/Rudolph name eggs fire once on the transition into that
// name, not on every keystroke.
const lastCheckedName = new Map<number, string>();

function checkSpecialTeamName(i: number, name: string) {
  const normalized = (name || "").trim().toLowerCase();
  if (lastCheckedName.get(i) === normalized) return;
  lastCheckedName.set(i, normalized);
  if (normalized === "grinch") triggerGrinchMode();
}

interface TeamSetupProps {
  syncIcon?: React.ReactNode;
}

export function TeamSetup({ syncIcon }: TeamSetupProps) {
  const teams = useGameStore((s) => s.teams);
  const avatars = useGameStore((s) => s.avatars);
  const setTeamCount = useGameStore((s) => s.setTeamCount);
  const setTeamName = useGameStore((s) => s.setTeamName);

  return (
    <Card className="relative w-full gap-3.5 rounded-[10px] border border-line bg-board-bg-2 py-4.5 ring-0">
      {syncIcon}

      <CardContent className="flex flex-col items-center gap-3.5">
        <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-ink">Teams</div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Fewer teams"
            disabled={teams.length <= MIN_TEAMS}
            onClick={() => setTeamCount(teams.length - 1)}
            className="flex size-9 items-center justify-center rounded-full border border-line bg-raised text-ink transition-[background-color,border-color,transform] hover:border-gold/60 hover:bg-raised-hover active:scale-90 disabled:pointer-events-none disabled:opacity-35"
          >
            <Minus className="size-4" strokeWidth={3} />
          </button>
          <span className="min-w-[9ch] text-center font-display-block text-xl text-gold">
            {teams.length === 0 ? "No scoring" : `${teams.length} team${teams.length > 1 ? "s" : ""}`}
          </span>
          <button
            type="button"
            aria-label="More teams"
            disabled={teams.length >= MAX_TEAMS}
            onClick={() => setTeamCount(teams.length + 1)}
            className="flex size-9 items-center justify-center rounded-full border border-line bg-raised text-ink transition-[background-color,border-color,transform] hover:border-gold/60 hover:bg-raised-hover active:scale-90 disabled:pointer-events-none disabled:opacity-35"
          >
            <Plus className="size-4" strokeWidth={3} />
          </button>
        </div>

        {teams.length > 0 && (
          <>
            <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2.5">
              {teams.map((name, i) => (
                <TeamNameRow key={i} index={i} name={name} avatarId={avatars[i]} onChange={(v) => setTeamName(i, v)} />
              ))}
            </div>
            <div className="text-[13px] text-muted-ink">Tap an avatar to pick a new one</div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function TeamNameRow({
  index,
  name,
  avatarId,
  onChange,
}: {
  index: number;
  name: string;
  avatarId: number;
  onChange: (v: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isRudolph = (name || "").trim().toLowerCase() === "rudolph";
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-board-bg/60 py-2 pr-2.5 pl-2 transition-colors focus-within:border-gold/70">
      <PixelAvatar avatarId={avatarId} size="xl" isRudolph={isRudolph} teamIndex={index} showEditBadge />
      <Input
        ref={inputRef}
        type="text"
        id={`team-name-${index}`}
        value={name}
        placeholder={`Team ${index + 1}`}
        maxLength={24}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => checkSpecialTeamName(index, inputRef.current?.value ?? "")}
        className="h-auto min-w-0 flex-1 rounded-lg border-line bg-board-bg px-3 py-2 text-left text-[15px] font-bold text-ink placeholder:text-muted-ink focus-visible:border-gold focus-visible:ring-gold/50"
      />
    </div>
  );
}

// Re-exported so TopBar's reset handler can clear the "already checked
// this name" memory on a fresh game.
export function resetSpecialNameTracking() {
  lastCheckedName.clear();
}
