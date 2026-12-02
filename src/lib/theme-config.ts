// Colour themes. Each id matches an html[data-theme="…"] block in
// globals.css; "pine" is the default palette defined on :root.
export const THEMES = [
  { id: "pine", label: "Pine Night", hint: "Dark green and gold" },
  { id: "snow", label: "Snow Day", hint: "Parchment with green tiles" },
  { id: "candy", label: "Candy Cane", hint: "Rose with red tiles" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "pine";
export const THEME_STORAGE_KEY = "jeopardy_theme";

// Runs inline in <head> before first paint (see layout.tsx), so a saved
// light theme never flashes dark on load. Keep it dependency-free.
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(${JSON.stringify(
  THEMES.map((t) => t.id)
)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((t) => t.id === value);
}
