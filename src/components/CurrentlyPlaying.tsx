import { useEffect, useState } from "react";
import { Music } from "lucide-react";

const LASTFM_API_KEY = import.meta.env.VITE_LASTFM_API_KEY || "";
const LASTFM_USERNAME = "Amit-69";

type TrackInfo = {
  name: string;
  artist: string;
  isPlaying: boolean;
};

const CurrentlyPlaying = () => {
  const [track, setTrack] = useState<TrackInfo | null>(null);

  useEffect(() => {
    const fetchTrack = async () => {
      try {
        const res = await fetch(
          `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${LASTFM_USERNAME}&api_key=${LASTFM_API_KEY}&limit=1&format=json`
        );
        const data = await res.json();

        const t = data.recenttracks?.track?.[0];
        
        if (t) {
          setTrack({
            name: t.name,
            artist: t.artist?.["#text"],
            isPlaying: t?.["@attr"]?.nowplaying === "true",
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
      className="flex items-center gap-1.5 text-xs text-terminal-dim hover:text-terminal transition-colors"
    >
      <Music className="w-3 h-3 shrink-0" />
      {!track.isPlaying && (
        <span className="font-mono text-[10px] shrink-0">[last]</span>
      )}
      <span className="truncate max-w-[150px]">{track.name}</span>
      {track.isPlaying && (
        <>
          <span className="text-terminal-dim/50 hidden sm:inline">—</span>
          <span className="truncate max-w-[100px] hidden sm:inline">{track.artist}</span>
          <span className="ncmpcpp-viz -translate-y-[1.5px]">
            <span className="ncmpcpp-bar" />
            <span className="ncmpcpp-bar" />
            <span className="ncmpcpp-bar" />
            <span className="ncmpcpp-bar" />
            <span className="ncmpcpp-bar" />
          </span>
        </>
      )}
    </a>
  );
};

export default CurrentlyPlaying;
