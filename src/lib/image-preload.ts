import type { GameData } from "./types";

/**
 * Warms the browser cache with every clue image as soon as game data
 * arrives, so a clue's image is already downloaded *and decoded* by the
 * time its tile is tapped. Without this, the overlay renders the
 * question first and the image pops in a moment later, shoving the
 * question down the screen.
 *
 * Module-level on purpose: the cache outlives any one overlay, and a
 * sheet re-sync just re-requests URLs that are already settled (no-op).
 */

export type ImageStatus = "loading" | "ready" | "error";

const status = new Map<string, ImageStatus>();
const pending = new Map<string, Promise<ImageStatus>>();

export function getImageStatus(url: string): ImageStatus {
  return status.get(url) ?? "loading";
}

export function preloadImage(url: string): Promise<ImageStatus> {
  const settled = status.get(url);
  if (settled && settled !== "loading") return Promise.resolve(settled);
  const existing = pending.get(url);
  if (existing) return existing;

  status.set(url, "loading");
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  // decode() resolves only once the image is ready to paint, which is
  // what prevents the layout jump — "onload" alone can still be a frame
  // early for large images.
  const promise = img
    .decode()
    .then((): ImageStatus => "ready")
    .catch((): ImageStatus => "error")
    .then((result) => {
      status.set(url, result);
      pending.delete(url);
      return result;
    });
  pending.set(url, promise);
  return promise;
}

// Round 1 first, in board order, since those are tapped first.
export function preloadGameImages(gameData: Pick<GameData, "round1" | "round2">): void {
  for (const round of [gameData.round1, gameData.round2]) {
    for (const category of round.categories) {
      for (const clue of category.clues) {
        if (clue.image) void preloadImage(clue.image);
      }
    }
  }
}
