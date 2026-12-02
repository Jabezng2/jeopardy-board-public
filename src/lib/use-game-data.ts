"use client";

import { useCallback, useEffect, useState } from "react";
import { SAMPLE_GAME_DATA } from "./game-data";
import { loadGameDataFromSheet } from "./sheet";
import { preloadGameImages } from "./image-preload";
import type { GameData } from "./types";

export function useGameData(sheetCsvUrl: string) {
  const [gameData, setGameData] = useState<GameData>(SAMPLE_GAME_DATA);
  const [syncedAt, setSyncedAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(!!sheetCsvUrl);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await loadGameDataFromSheet(sheetCsvUrl);
    preloadGameImages(result.gameData);
    setGameData(result.gameData);
    setSyncedAt(result.syncedAt);
    setLoading(false);
  }, [sheetCsvUrl]);

  useEffect(() => {
    // Fetch-on-mount is one of the sanctioned uses of an effect (syncing
    // with an external system — the Google Sheet) even though `refresh`
    // itself calls setState; there's no external-system subscription to
    // rewrite this into.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { gameData, syncedAt, loading, refresh };
}
