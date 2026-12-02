"use client";

import dynamic from "next/dynamic";

// The whole game is client-only (random avatars, localStorage-backed
// state, live DOM effects) — rendering it on the server would hydrate
// mismatched content (server and client would pick different random
// avatars on first paint). ssr: false sidesteps that entirely.
const JeopardyGame = dynamic(() => import("@/components/game/JeopardyGame").then((m) => m.JeopardyGame), {
  ssr: false,
});

export default function Home() {
  return <JeopardyGame />;
}
