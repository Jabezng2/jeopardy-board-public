"use client";

import { useRef, useState } from "react";
import { PixelAvatar } from "./PixelAvatar";
import { useGameStore } from "@/lib/store";
import { Minus, Plus } from "lucide-react";
import { cn, formatScore } from "@/lib/utils";
import { Input } from "@/components/ui/input";

const SCORE_BTN =
  "flex size-7 flex-none items-center justify-center rounded-full border border-line bg-raised text-ink transition-colors active:scale-90";

interface ScorePillProps {
  index: number;
  delta: number; // how much +/- adjusts by (flat 100 on the board, the clue's value in the overlay)
  editableName?: boolean; // only the board's scoreboard allows renaming
  flash?: boolean;
  onAdjust: (index: number, delta: number) => void;
  onRename?: (index: number, name: string) => void;
}

export function ScorePill({ index, delta, editableName = false, flash = false, onAdjust, onRename }: ScorePillProps) {
  const team = useGameStore((s) => s.teams[index]);
  const score = useGameStore((s) => s.scores[index] ?? 0);
  const avatarId = useGameStore((s) => s.avatars[index]);

  const isRudolph = (team || "").trim().toLowerCase() === "rudolph";

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(team);
  const inputRef = useRef<HTMLInputElement>(null);

  function commitRename() {
    const trimmed = draft.trim();
    onRename?.(index, trimmed || `Team ${index + 1}`);
    setEditing(false);
  }

  return (
    <div
      data-team-index={index}
      className="flex items-center gap-2 rounded-full border border-line bg-board-bg-2/90 p-1.5 text-[14px] shadow-[0_3px_10px_rgba(0,0,0,0.28)] backdrop-blur-sm"
    >
      <PixelAvatar avatarId={avatarId} size="md" isRudolph={isRudolph} teamIndex={index} />

      <button
        type="button"
        aria-label={`Subtract $${delta} from ${team}`}
        title={`-$${delta}`}
        className={cn(SCORE_BTN, "hover:border-cranberry-soft/70 hover:bg-cranberry/25 hover:text-[#ff9a90]")}
        onClick={(e) => {
          e.stopPropagation();
          onAdjust(index, -delta);
        }}
      >
        <Minus className="size-3.5" strokeWidth={3} />
      </button>

      {editing ? (
        <Input
          ref={inputRef}
          autoFocus
          maxLength={24}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === "Enter") inputRef.current?.blur();
            if (e.key === "Escape") {
              setDraft(team);
              inputRef.current?.blur();
            }
          }}
          onClick={(e) => e.stopPropagation()}
          className="h-auto w-24 rounded-md border-gold bg-board-bg px-2 py-0.5 text-[13px] text-ink focus-visible:ring-gold/50"
        />
      ) : (
        <span
          className={cn("max-w-[18ch] truncate font-bold text-ink-soft", editableName && "cursor-pointer border-b border-dashed border-transparent hover:border-muted-ink")}
          title={editableName ? "Click to rename" : undefined}
          onClick={(e) => {
            if (!editableName) return;
            e.stopPropagation();
            setDraft(team);
            setEditing(true);
          }}
        >
          {team}
        </span>
      )}

      <span
        data-amount
        className={cn(
          "min-w-[3.5ch] text-center font-display-block text-lg leading-none tabular-nums",
          score < 0 ? "text-cranberry-soft" : "text-gold",
          flash && "animate-score-flash"
        )}
      >
        {formatScore(score)}
      </span>

      <button
        type="button"
        aria-label={`Add $${delta} to ${team}`}
        title={`+$${delta}`}
        className={cn(SCORE_BTN, "hover:border-ok/70 hover:bg-ok/20 hover:text-ok")}
        onClick={(e) => {
          e.stopPropagation();
          onAdjust(index, delta);
        }}
      >
        <Plus className="size-3.5" strokeWidth={3} />
      </button>
    </div>
  );
}
