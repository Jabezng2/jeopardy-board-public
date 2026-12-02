"use client";

import { ChevronDown, Palette } from "lucide-react";
import { THEMES, setTheme, useTheme, type ThemeId } from "@/lib/theme";

// A native <select> styled like the top bar's soft buttons: it opens the
// device's own picker, which is the easiest thing to use on an iPad or
// from across the room.
export function ThemePicker() {
  const theme = useTheme();

  return (
    <label
      title="Colour theme"
      className="relative flex h-10 items-center gap-2 rounded-xl border border-line bg-board-bg-2/80 pr-8 pl-3 text-[14.5px] font-semibold text-ink-soft shadow-[0_2px_8px_rgba(0,0,0,0.2)] transition-colors focus-within:border-gold hover:border-ink-soft/60 hover:bg-raised hover:text-ink"
    >
      <Palette className="size-4 flex-none" aria-hidden />
      <span className="sr-only">Colour theme</span>
      <select
        value={theme}
        onChange={(e) => setTheme(e.target.value as ThemeId)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {THEMES.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label} — {t.hint}
          </option>
        ))}
      </select>
      <span aria-hidden>{THEMES.find((t) => t.id === theme)?.label}</span>
      <ChevronDown className="pointer-events-none absolute right-2.5 size-4" aria-hidden />
    </label>
  );
}
