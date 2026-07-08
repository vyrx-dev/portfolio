// Reading themes for the blog pages only. The chosen theme is applied by setting
// data-reading-theme on the blog page wrapper (see index.css for the palettes)
// and persisted in localStorage so it carries between the list and each post.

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
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && BLOG_THEMES.some((t) => t.id === stored)) {
      return stored as BlogTheme;
    }
  } catch {
    // ignore storage failures
  }
  return "dark";
};

export const setBlogTheme = (theme: BlogTheme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore storage failures
  }
};
