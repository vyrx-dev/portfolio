export type BlogTheme = "dark" | "paper" | "sepia" | "nord";

export const BLOG_THEMES: {
  id: BlogTheme;
  label: string;
  bg: string;
  accent: string;
}[] = [
  { id: "dark", label: "dark", bg: "#0d0e0f", accent: "#b8c572" },
  { id: "paper", label: "paper", bg: "#fbf1c7", accent: "#5e7034" },
  { id: "sepia", label: "sepia", bg: "#f4ecd8", accent: "#9d5c26" },
  { id: "nord", label: "nord", bg: "#2e3440", accent: "#a3be8c" },
];

const STORAGE_KEY = "vyrx_blog_theme";

export const getBlogTheme = (): BlogTheme => {
  let stored: string | null = null;

  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }

  const match = BLOG_THEMES.find((theme) => theme.id === stored);

  if (match) {
    return match.id;
  }

  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  ) {
    return "paper";
  }

  return "dark";
};

export const setBlogTheme = (theme: BlogTheme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    return;
  }
};
