import { useEffect, useState } from "react";
import { Music } from "lucide-react";

const LASTFM_API_KEY = import.meta.env.VITE_LASTFM_API_KEY || "";
const LASTFM_USERNAME = "Amit-69";

const CurrentlyPlaying = () => {
  const [track, setTrack] = useState<{ name: string; artist: string } | null>(null);

  useEffect(() => {
    const fetchTrack = async () => {
      try {
        const res = await fetch(
          `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${LASTFM_USERNAME}&api_key=${LASTFM_API_KEY}&limit=1&format=json`,
        );
        const data = await res.json();

        const t = data.recenttracks?.track?.[0];
        
        if (t?.["@attr"]?.nowplaying === "true") {
          setTrack({
            name: t.name,
            artist: t.artist?.["#text"],
          });
        } else {
          setTrack(null);
        }
      } catch {
        setTrack(null);
      }
    };

    fetchTrack();
    const interval = setInterval(fetchTrack, 15000);
    return () => clearInterval(interval);
  }, []);

  if (!track) return null;

  return (
    <a
      href={`https://www.last.fm/user/${LASTFM_USERNAME}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-xs text-terminal-dim hover:text-terminal transition-colors"
    >
      <Music className="w-3 h-3" />
      <span className="hidden sm:inline">listening to</span>
      <span className="truncate max-w-[150px]">{track.name}</span>
      <span className="text-terminal-dim/50 hidden sm:inline">—</span>
      <span className="truncate max-w-[100px] hidden sm:inline">{track.artist}</span>
      <span className="ncmpcpp-viz">
        <span className="ncmpcpp-bar" />
        <span className="ncmpcpp-bar" />
        <span className="ncmpcpp-bar" />
        <span className="ncmpcpp-bar" />
        <span className="ncmpcpp-bar" />
      </span>
    </a>
  );
};

export default CurrentlyPlaying;
