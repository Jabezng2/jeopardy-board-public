"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { ScorePill } from "./ScorePill";
import { useGameStore } from "@/lib/store";
import { celebrateScoreChange, getVisiblePillAmountEl } from "@/lib/effects";
import type { Clue } from "@/lib/types";
import { getImageStatus, preloadImage, type ImageStatus } from "@/lib/image-preload";
import { Button } from "@/components/ui/button";

// Longer than a typical double-click interval (macOS default ≈ 0.5s),
// short enough that a deliberate tap never feels ignored.
const REVEAL_GRACE_MS = 600;
// Minimum gap between flips once the clue is showing, so an accidental
// double-tap doesn't reveal and instantly re-hide the answer.
const FLIP_DEBOUNCE_MS = 350;

interface ClueOverlayProps {
  clue: Clue;
  categoryName: string;
  onClose: (markAnswered: boolean) => void;
  onLeadChangeCheck: (prevScore: number, newScore: number, teamIndex: number) => void;
}

export function ClueOverlay({ clue, categoryName, onClose, onLeadChangeCheck }: ClueOverlayProps) {
  const [revealed, setRevealed] = useState(false);
  const [flashIndex, setFlashIndex] = useState<number | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const hasTeams = useGameStore((s) => s.hasTeams());
  const teams = useGameStore((s) => s.teams);
  const adjustScore = useGameStore((s) => s.adjustScore);

  // Accidental-reveal protection. A double-tap on a board tile opens the
  // clue with the first tap and would reveal the answer with the second,
  // before anyone has read the question. So:
  //  - a transparent shield swallows every tap for the first moment after
  //    opening (also protects "Mark answered", the score pills, and Close,
  //    which sit right where the $500 row's second tap tends to land);
  //  - revealing is impossible until the question is actually on screen
  //    (not while the image loader shows) and has been there a moment.
  const [tapShield, setTapShield] = useState(true);
  const revealAllowedAt = useRef(Infinity);

  useEffect(() => {
    const timer = setTimeout(() => setTapShield(false), REVEAL_GRACE_MS);
    return () => clearTimeout(timer);
  }, []);

  // Tapping flips between question and answer, so the host can go back
  // to the question (e.g. to re-read it) without closing the clue.
  function toggleReveal() {
    const now = performance.now();
    if (now < revealAllowedAt.current) return;
    revealAllowedAt.current = now + FLIP_DEBOUNCE_MS;
    setRevealed((r) => !r);
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose(false);
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        // A held key auto-repeats; never let that reveal the answer.
        if (!e.repeat) toggleReveal();
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // "ready" when the image was preloaded on the title screen — the common
  // case, which renders immediately with no loader and no fade.
  const [imageStatus, setImageStatus] = useState<ImageStatus>(() =>
    clue.image ? getImageStatus(clue.image) : "ready"
  );
  const [imageTimedOut, setImageTimedOut] = useState(false);

  useEffect(() => {
    if (!clue.image || getImageStatus(clue.image) !== "loading") return;
    let cancelled = false;
    preloadImage(clue.image).then((s) => {
      if (!cancelled) setImageStatus(s);
    });
    // Never hold the question hostage to a slow image (bad venue wifi):
    // after a few seconds show it anyway and let the image arrive late.
    const timer = setTimeout(() => {
      if (!cancelled) setImageTimedOut(true);
    }, 4000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [clue.image]);

  const waitingForImage = imageStatus === "loading" && !imageTimedOut;

  // The grace period starts when the question appears, not when the
  // overlay opens, so tapping through the image loader can't skip it.
  useEffect(() => {
    revealAllowedAt.current = waitingForImage ? Infinity : performance.now() + REVEAL_GRACE_MS;
  }, [waitingForImage]);
  const hasQuestion = !!clue.question?.trim();
  const hasAnswer = !!clue.answer?.trim();

  function handleAdjust(teamIndex: number, delta: number) {
    const { prevScore, newScore } = adjustScore(teamIndex, delta);
    celebrateScoreChange(teamIndex, prevScore, newScore, overlayRef.current);
    onLeadChangeCheck(prevScore, newScore, teamIndex);
    setFlashIndex(teamIndex);
    const amountEl = getVisiblePillAmountEl(teamIndex, overlayRef.current);
    if (amountEl) {
      amountEl.classList.remove("animate-score-flash");
      void amountEl.offsetWidth;
      amountEl.classList.add("animate-score-flash");
    }
  }

  function handleMarkAnswered() {
    onClose(true);
  }

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      className="animate-overlay-in fixed inset-0 z-50 flex flex-col bg-board-bg"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      {tapShield && <div aria-hidden className="absolute inset-0 z-10" />}
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <div className="text-sm font-bold uppercase tracking-wider text-ink-soft">{categoryName}</div>
          <div className="font-display-block text-3xl leading-tight text-gold">${clue.value}</div>
        </div>
        <Button variant="soft" size="md" onClick={() => onClose(false)}>
          <X />
          Close (don&apos;t mark answered)
        </Button>
      </div>

      <div
        className="flex min-h-0 flex-1 cursor-pointer items-center justify-center overflow-y-auto px-8 py-6 text-center"
        onClick={toggleReveal}
      >
        <div className="flex max-w-full flex-col items-center gap-6">
          {!revealed && waitingForImage ? (
            // Hold the whole clue back until its image is paintable, so the
            // image and question land together instead of the image popping
            // in later and shoving the question down. Usually skipped
            // entirely: images are preloaded on the title screen.
            <div
              role="status"
              aria-label="Loading clue image"
              className="size-10 animate-spin rounded-full border-4 border-line border-t-gold motion-reduce:animate-none"
            />
          ) : !revealed ? (
            <div className={imageStatus === "ready" ? "contents" : "animate-content-in contents"}>
              {clue.image &&
                (imageStatus === "error" ? (
                  <div className="text-base italic text-muted-ink">Image not found: {clue.image}</div>
                ) : (
                  // Arbitrary user-supplied URLs (Drive/Imgur/etc.) can't be
                  // pre-configured as next/image remote patterns.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={clue.image}
                    alt={clue.imageAlt || categoryName}
                    decoding="sync"
                    className="max-h-[46vh] max-w-full rounded-lg border border-line bg-board-bg-2 object-contain"
                    style={{ maxWidth: "min(100%, 720px)" }}
                    onError={() => setImageStatus("error")}
                  />
                ))}
              {hasQuestion ? (
                <div className="max-w-[900px] text-balance text-[clamp(22px,4.6vw,44px)] leading-tight text-ink">{clue.question}</div>
              ) : !clue.image ? (
                <div className="text-base italic text-muted-ink">No question written for this clue yet — tap to see the answer slot.</div>
              ) : null}
            </div>
          ) : hasAnswer ? (
            <div className="max-w-[900px] text-balance text-[clamp(22px,4.6vw,44px)] leading-tight text-gold">{clue.answer}</div>
          ) : (
            <div className="text-base italic text-muted-ink">No answer written yet.</div>
          )}
        </div>
      </div>

      <div className="pb-2 text-center text-[13px] font-semibold uppercase tracking-wider text-muted-ink">
        {revealed
          ? "Tap anywhere (or press space) to go back to the question"
          : "Tap anywhere (or press space) to reveal the answer"}{" "}
        &middot; Esc to close
      </div>

      {hasTeams && (
        <div className="flex flex-wrap justify-center gap-2.5 px-5 pb-3.5">
          {teams.map((_, i) => (
            <ScorePill key={i} index={i} delta={clue.value} flash={flashIndex === i} onAdjust={handleAdjust} />
          ))}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pb-6.5">
        <Button size="xl" variant="success" onClick={handleMarkAnswered}>
          <Check strokeWidth={3} />
          Mark answered & close
        </Button>
      </div>
    </div>
  );
}
