export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

interface BurstOptions {
  emojis?: string[];
  count?: number;
  spread?: number;
  duration?: number;
  fall?: boolean;
}

// A small burst of emoji from one point — used for milestone sparkles,
// the lead-change fanfare and the negative-score snowball.
export function spawnBurstAt(
  x: number,
  y: number,
  { emojis = ["✨"], count = 10, spread = 50, duration = 800, fall = false }: BurstOptions = {}
) {
  if (prefersReducedMotion()) return;
  const layer = document.createElement("div");
  layer.className = "fixed inset-0 pointer-events-none z-[998]";
  for (let k = 0; k < count; k++) {
    const p = document.createElement("span");
    p.className = "absolute -translate-x-1/2 -translate-y-1/2";
    p.style.animationName = fall ? "burst-fall" : "burst-pop";
    p.style.animationTimingFunction = fall ? "ease-in" : "ease-out";
    p.style.animationFillMode = "forwards";
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const angle = Math.random() * Math.PI * 2;
    const dist = spread * (0.5 + Math.random() * 0.5);
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    p.style.setProperty("--dy", `${fall ? Math.abs(Math.sin(angle) * dist) + 24 : Math.sin(angle) * dist}px`);
    p.style.fontSize = `${14 + Math.random() * 10}px`;
    p.style.animationDuration = `${duration}ms`;
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), duration + 100);
}

// Hidden easter egg — the falling-emoji shower from clicking the logo
// 5 times quickly.
export function triggerSnowEasterEgg() {
  triggerEmojiShower(["🎄", "⭐", "❄️", "🌮", "🧀", "🎉"], 36);
}

// Full-screen falling emoji — the easter egg and the final-screen confetti.
export function triggerEmojiShower(emojis: string[], count: number) {
  if (prefersReducedMotion()) return;
  const layer = document.createElement("div");
  layer.className = "fixed inset-0 pointer-events-none z-[999] overflow-hidden";
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "absolute";
    p.style.top = "-40px";
    p.style.animationName = "egg-fall";
    p.style.animationTimingFunction = "linear";
    p.style.animationFillMode = "forwards";
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.left = `${Math.random() * 100}%`;
    p.style.fontSize = `${18 + Math.random() * 16}px`;
    p.style.animationDuration = `${2.5 + Math.random() * 2}s`;
    p.style.animationDelay = `${Math.random() * 1.2}s`;
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 5500);
}

export function showEggToast(text: string) {
  const toast = document.createElement("div");
  toast.textContent = text;
  toast.className =
    "fixed left-1/2 bottom-10 -translate-x-1/2 bg-board-bg-2 border border-gold text-gold px-[22px] py-3 rounded-full text-sm font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.4)] z-[1000]";
  toast.style.animation = "egg-toast-in 0.25s ease-out";
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

export function triggerGrinchMode() {
  showEggToast("🟢 Mr. Grinch has entered the building.");
  document.documentElement.classList.add("grinch-mode");
  setTimeout(() => document.documentElement.classList.remove("grinch-mode"), 10000);
}

// Finds whichever copy of a team's score pill is actually on screen —
// the board's scoreboard, or the clue overlay's score row if one is
// open (both can exist in the DOM at once).
export function getVisiblePillAmountEl(teamIndex: number, scopeEl?: HTMLElement | null): HTMLElement | null {
  const scope = scopeEl ?? document;
  const pill = scope.querySelector(`[data-team-index="${teamIndex}"]`);
  return pill ? pill.querySelector<HTMLElement>("[data-amount]") : null;
}

export const MILESTONE_SCORES = [500, 1000, 1225, 1700, 2000, 2500, 3000];

export function celebrateScoreChange(
  teamIndex: number,
  prevScore: number,
  newScore: number,
  overlayEl: HTMLElement | null
) {
  const pillAmount = getVisiblePillAmountEl(teamIndex, overlayEl ?? undefined);
  const origin = pillAmount
    ? (() => {
        const r = pillAmount.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      })()
    : null;

  if (MILESTONE_SCORES.includes(newScore) && origin) {
    spawnBurstAt(origin.x, origin.y, { emojis: ["✨", "⭐", "🌟"], count: 12, spread: 46, duration: 700 });
  }
  if (prevScore >= 0 && newScore < 0 && origin) {
    spawnBurstAt(origin.x, origin.y, { emojis: ["❄️", "🥶"], count: 8, spread: 34, duration: 750, fall: true });
  }
}

export function triggerLeadChangeFanfare(names: string[], isTie: boolean) {
  showEggToast(`👑 ${names.join(" & ")} ${isTie ? "tie for" : "takes"} the lead!`);
  spawnBurstAt(window.innerWidth / 2, window.innerHeight * 0.3, {
    emojis: ["🎺", "🏆", "🎉"],
    count: 16,
    spread: 90,
    duration: 900,
  });
}

// ---- Idle-board snow: gentle, continuous, starts after ~60s with no
// tile opened, stops the moment a tile is tapped again. ----

let idleSnowEl: HTMLElement | null = null;
let idleWatcherStarted = false;
let lastBoardActivity = Date.now();

export function resetIdleTimer() {
  lastBoardActivity = Date.now();
  stopIdleSnow();
}

export function startIdleWatcher(isOnIdleEligibleBoard: () => boolean) {
  if (idleWatcherStarted) return;
  idleWatcherStarted = true;
  setInterval(() => {
    if (isOnIdleEligibleBoard() && !idleSnowEl && Date.now() - lastBoardActivity > 60000) {
      startIdleSnow();
    }
  }, 4000);
}

function startIdleSnow() {
  const boardWrap = document.querySelector("[data-board-wrap]");
  if (!boardWrap || prefersReducedMotion()) return;
  const rect = boardWrap.getBoundingClientRect();

  const layer = document.createElement("div");
  layer.className = "fixed pointer-events-none overflow-hidden z-[5]";
  layer.style.left = `${rect.left}px`;
  layer.style.top = `${rect.top}px`;
  layer.style.width = `${rect.width}px`;
  layer.style.height = `${rect.height}px`;

  for (let i = 0; i < 18; i++) {
    const flake = document.createElement("span");
    flake.className = "absolute text-white/50";
    flake.style.top = "-20px";
    flake.style.animationName = "idle-snow-fall";
    flake.style.animationTimingFunction = "linear";
    flake.style.animationIterationCount = "infinite";
    flake.textContent = "❄";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${10 + Math.random() * 10}px`;
    flake.style.animationDuration = `${6 + Math.random() * 6}s`;
    flake.style.animationDelay = `${Math.random() * 6}s`;
    layer.appendChild(flake);
  }
  document.body.appendChild(layer);
  idleSnowEl = layer;
}

export function stopIdleSnow() {
  if (idleSnowEl) {
    idleSnowEl.remove();
    idleSnowEl = null;
  }
}
