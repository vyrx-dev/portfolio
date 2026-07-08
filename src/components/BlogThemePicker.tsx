import { BLOG_THEMES, type BlogTheme } from "@/lib/blogTheme";

interface BlogThemePickerProps {
  value: BlogTheme;
  onChange: (theme: BlogTheme) => void;
}

// A compact row of colour swatches for switching the blog reading theme.
const BlogThemePicker = ({ value, onChange }: BlogThemePickerProps) => (
  <div className="flex items-center gap-1.5">
    {BLOG_THEMES.map((t) => {
        const active = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            aria-label={`${t.label} theme`}
            aria-pressed={active}
            title={t.label}
            className={`grid h-5 w-5 place-items-center rounded-full border transition-transform duration-150 ${
              active
                ? "border-terminal ring-1 ring-terminal"
                : "border-border hover:scale-110"
            }`}
            style={{ background: t.bg }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: t.accent }}
            />
          </button>
        );
      })}
  </div>
);

export default BlogThemePicker;
