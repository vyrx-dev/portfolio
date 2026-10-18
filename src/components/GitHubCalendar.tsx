import { useEffect, useState, useSyncExternalStore } from "react";
import { GitHubCalendar as ReactGitHubCalendar } from "react-github-calendar";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1200,
  });

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setWindowSize({ width: window.innerWidth });
      }, 200);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  return windowSize;
};

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const CALENDAR_THEMES: Record<string, string[]> = {
  gruvbox: ["#1d2021", "#2d4a3e", "#4a7c59", "#7fb069", "#a9b665"],
  "black-metal": ["#121212", "#3a2a2a", "#5f4242", "#8f6060", "#dd9999"],
};

const subscribePalette = (notify: () => void) => {
  window.addEventListener("palette-change", notify);
  return () => window.removeEventListener("palette-change", notify);
};

const getPaletteSnapshot = () =>
  document.documentElement.dataset.palette === "black-metal" ? "black-metal" : "gruvbox";

const getPaletteServerSnapshot = () => "gruvbox";

const GitHubCalendar = () => {
  const { width } = useWindowSize();
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const palette = useSyncExternalStore(subscribePalette, getPaletteSnapshot, getPaletteServerSnapshot);

  if (!mounted) return <div className="flex-shrink-0 min-h-[129px]" aria-hidden="true" />;

  return (
    <div className="flex-shrink-0">
      <ReactGitHubCalendar
        username="vyrx-dev"
        colorScheme="dark"
        blockSize={width < 640 ? 6 : width < 1024 ? 11 : 13}
        blockMargin={width < 640 ? 1 : width < 1024 ? 2 : 3}
        fontSize={width < 640 ? 8 : 12}
        transformData={(data) => {
          const endDate = new Date();
          const startDate = new Date();
          const monthsToShow = 11;
          startDate.setMonth(endDate.getMonth() - monthsToShow);
          return data.filter((activity) => {
            const date = new Date(activity.date);
            return date >= startDate && date <= endDate;
          });
        }}
        theme={{
          dark: CALENDAR_THEMES[palette],
        }}
      />
    </div>
  );
};

export default GitHubCalendar;
