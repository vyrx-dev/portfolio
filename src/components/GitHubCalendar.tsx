import { useEffect, useState, useSyncExternalStore } from "react";
import { GitHubCalendar as ReactGitHubCalendar } from "react-github-calendar";
import { emptySubscribe, getClientSnapshot, getServerSnapshot } from "../lib/hooks";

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

interface GitHubCalendarProps {
  username: string;
}

const GitHubCalendar = ({ username }: GitHubCalendarProps) => {
  const { width } = useWindowSize();
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);

  if (!mounted) return <div className="min-h-[129px] flex-shrink-0" aria-hidden="true" />;

  return (
    <div className="flex-shrink-0">
      <ReactGitHubCalendar
        username={username}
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
          dark: ["#1d2021", "#2d4a3e", "#4a7c59", "#7fb069", "#a9b665"],
        }}
      />
    </div>
  );
};

export default GitHubCalendar;
