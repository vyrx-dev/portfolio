export type BlogTheme = "dark" | "paper" | "sepia" | "nord";

export const BLOG_THEMES: {
  id: BlogTheme;
  label: string;
  bg: string;
  accent: string;
}[] = [
  { id: "dark", label: "dark", bg: "#1d2021", accent: "#b8bb26" },
  { id: "paper", label: "paper", bg: "#fbf1c7", accent: "#5e7034" },
  { id: "sepia", label: "sepia", bg: "#f4ecd8", accent: "#9d5c26" },
  { id: "nord", label: "nord", bg: "#2e3440", accent: "#a3be8c" },
];

export const STORAGE_KEY = "vyrx_blog_theme";

export const setBlogTheme = (theme: BlogTheme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    return;
  }
};
