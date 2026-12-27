export const THEMES = [
  { name: "jinx", title: "Jinx" },
  { name: "rooftop", title: "Rooftop" },
  { name: "alley", title: "Alley" },
  { name: "sunset", title: "Sunset" },
  { name: "blossom", title: "Blossom" },
  { name: "pines", title: "Pines" },
  { name: "orbit", title: "Orbit" },
  { name: "yours", title: "Your picture" },
] as const;

export type ThemeName = (typeof THEMES)[number]["name"];
export type SceneName = Exclude<ThemeName, "yours">;

export const THEME_COOKIE = "jinx_theme";

export function parseTheme(value: string | undefined): ThemeName {
  return THEMES.find(({ name }) => name === value)?.name ?? "jinx";
}
