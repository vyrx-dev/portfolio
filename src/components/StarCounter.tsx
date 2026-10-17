import { useEffect, useState, type ReactNode } from "react";
import { Star } from "lucide-react";

interface StarCounterProps {
  url: string;
  className?: string;
  icon?: ReactNode;
}

const StarCounter = ({ url, className = "", icon = <Star className="w-3 h-3" /> }: StarCounterProps) => {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    const match = url.match(/github\.com\/([^/]+\/[^/]+?)(?:\.git)?\/?$/);
    if (!match) return;

    fetch(`https://api.github.com/repos/${match[1]}`)
      .then((r) => r.json())
      .then((d) => { if (typeof d.stargazers_count === "number") setStars(d.stargazers_count); })
      .catch(() => {});
  }, [url]);

  return (
    <span className={`flex items-center gap-1 ${className}`}>
      {icon}{" "}
      {stars !== null
        ? stars
        : <span className="animate-pulse tracking-widest opacity-60">...</span>
      }
    </span>
  );
};

export default StarCounter;
