import { useEffect, useState, ReactNode } from "react";
import { Star } from "lucide-react";

interface StarCounterProps {
  url: string;
  fallback: string;
  className?: string;
  icon?: ReactNode;
}

const StarCounter = ({ url, fallback, className = "", icon = <Star className="w-3 h-3" /> }: StarCounterProps) => {
  const [stars, setStars] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const match = url.match(/github\.com\/([^/]+\/[^/]+)/);
    if (!match) {
      setLoading(false);
      return;
    }

    fetch(`https://api.github.com/repos/${match[1]}`)
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.stargazers_count === "number") {
          setStars(d.stargazers_count);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [url]);

  return (
    <span className={`flex items-center gap-1 ${className}`}>
      {icon} {loading ? <span className="animate-pulse tracking-widest opacity-60">...</span> : (stars ?? fallback)}
    </span>
  );
};

export default StarCounter;
