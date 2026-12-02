"use client";

import { useEffect, useRef, useState } from "react";
import { TopBar } from "./TopBar";
import { TitleScreen } from "./TitleScreen";
import { Board } from "./Board";
import { ClueOverlay } from "./ClueOverlay";
import { Leaderboard } from "./Leaderboard";
import { FinalScreen } from "./FinalScreen";
import { resetSpecialNameTracking } from "./TeamSetup";
import { useGameStore } from "@/lib/store";
import { useGameData } from "@/lib/use-game-data";
import { SHEET_CSV_URL } from "@/lib/game-data";
import { resetIdleTimer, startIdleWatcher, triggerLeadChangeFanfare } from "@/lib/effects";

interface OpenClueRef {
  round: 1 | 2;
  catIndex: number;
  value: number;
}

export function JeopardyGame() {
  const { gameData, syncedAt, refresh } = useGameData(SHEET_CSV_URL);

  const started = useGameStore((s) => s.started);
  const round = useGameStore((s) => s.round);
  const hasTeams = useGameStore((s) => s.hasTeams());
  const markAnswered = useGameStore((s) => s.markAnswered);
  const resetGame = useGameStore((s) => s.resetGame);

  const [openClue, setOpenClue] = useState<OpenClueRef | null>(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [flashTeamIndex, setFlashTeamIndex] = useState<number | null>(null);

  const lastLeaderSignature = useRef<string | null>(null);

  // startIdleWatcher only ever registers its interval once (guarded
  // internally, same as the original), so the eligibility callback it's
  // given must read fresh state itself rather than close over this
  // render's props/state — otherwise it'd be frozen at whatever
  // started/round/openClue were on the very first render forever.
  const uiStateRef = useRef({ openClue, leaderboardOpen });
  useEffect(() => {
    uiStateRef.current = { openClue, leaderboardOpen };
  });

  // Any screen change (board open/closed, round transition, reset) is
  // the clearest "not idle" signal.
  useEffect(() => {
    resetIdleTimer();
  }, [started, round, openClue, leaderboardOpen]);

  useEffect(() => {
    startIdleWatcher(() => {
      const s = useGameStore.getState();
      return s.started && s.round !== "done" && !uiStateRef.current.openClue && !uiStateRef.current.leaderboardOpen;
    });
  }, []);

  function computeLeaderSignature(): string | null {
    // Read fresh from the store rather than this render's closed-over
    // `teams`/`scores` — adjustScore() just mutated the store
    // synchronously, but React hasn't necessarily re-rendered this
    // component yet, so the closure could still be one step behind.
    const current = useGameStore.getState();
    if (!current.hasTeams() || current.teams.length < 2) return null;
    const max = Math.max(...current.scores);
    return current.scores
      .map((s, i) => (s === max ? i : null))
      .filter((i): i is number => i !== null)
      .join(",");
  }

  function checkLeadChange() {
    const sig = computeLeaderSignature();
    if (sig === null) return;
    if (lastLeaderSignature.current !== null && sig !== lastLeaderSignature.current) {
      const leaderIndices = sig.split(",").map(Number);
      const names = leaderIndices.map((i) => useGameStore.getState().teams[i]);
      triggerLeadChangeFanfare(names, leaderIndices.length > 1);
    }
    lastLeaderSignature.current = sig;
  }

  function handleLeadChangeCheck(_prevScore: number, _newScore: number, teamIndex: number) {
    setFlashTeamIndex(teamIndex);
    checkLeadChange();
  }

  function handleReset() {
    resetGame();
    resetSpecialNameTracking();
    lastLeaderSignature.current = null;
    setOpenClue(null);
    setLeaderboardOpen(false);
  }

  function currentClue() {
    if (!openClue) return null;
    const roundData = openClue.round === 2 ? gameData.round2 : gameData.round1;
    const cat = roundData.categories[openClue.catIndex];
    if (!cat) return null;
    const clue = cat.clues.find((c) => c.value === openClue.value);
    return clue ? { clue, categoryName: cat.name } : null;
  }

  const clueInfo = currentClue();

  return (
    <div className="flex h-full flex-col">
      <TopBar hasTeams={hasTeams} onOpenLeaderboard={() => setLeaderboardOpen(true)} onReset={handleReset} />

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-0 px-4 py-2.5">
        {!started ? (
          <TitleScreen sheetConfigured={!!SHEET_CSV_URL} syncedAt={syncedAt} onRefreshData={refresh} />
        ) : round === "done" ? (
          <FinalScreen />
        ) : (
          <Board
            gameData={gameData}
            round={round}
            onOpenClue={(r, c, v) => setOpenClue({ round: r, catIndex: c, value: v })}
            flashTeamIndex={flashTeamIndex}
            onLeadChangeCheck={handleLeadChangeCheck}
          />
        )}
      </div>

      {clueInfo && openClue && (
        <ClueOverlay
          clue={clueInfo.clue}
          categoryName={clueInfo.categoryName}
          onLeadChangeCheck={handleLeadChangeCheck}
          onClose={(shouldMark) => {
            if (shouldMark) {
              markAnswered(`r${openClue.round}-c${openClue.catIndex}-v${openClue.value}`);
            }
            setOpenClue(null);
          }}
        />
      )}

      {leaderboardOpen && <Leaderboard onClose={() => setLeaderboardOpen(false)} />}
    </div>
  );
}
