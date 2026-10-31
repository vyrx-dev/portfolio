import { useEffect, useState, type ReactNode } from "react";
import { Star } from "lucide-react";

const GITHUB_REPO_URL = /github\.com\/([^/]+\/[^/]+?)(?:\.git)?\/?$/;

interface StarCounterProps {
  url: string;
  className?: string;
  icon?: ReactNode;
  fallback?: number;
}

const StarCounter = ({
  url,
  className = "",
  icon = <Star className="h-3 w-3" />,
  fallback,
}: StarCounterProps) => {
  const [stars, setStars] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const repoMatch = GITHUB_REPO_URL.exec(url);

  useEffect(() => {
    const match = GITHUB_REPO_URL.exec(url);
    if (!match) return;

    fetch(`https://api.github.com/repos/${match[1]}`)
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.stargazers_count === "number") setStars(d.stargazers_count);
        else setFailed(true);
      })
      .catch(() => setFailed(true));
  }, [url]);

  if (!repoMatch || (failed && fallback === undefined)) return null;

  return (
    <span className={`flex items-center gap-1 ${className}`}>
      {icon}{" "}
      {stars !== null ? (
        stars
      ) : failed ? (
        fallback
      ) : (
        <span className="animate-pulse tracking-widest opacity-60">...</span>
      )}
    </span>
  );
};

export default StarCounter;
