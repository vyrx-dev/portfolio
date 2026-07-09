import { useState, useEffect, useCallback, useRef } from "react";
import { Helmet } from "react-helmet-async";
import {
  Monitor, Headphones, Terminal, SquareTerminal,
  AppWindow, Wrench, Globe, Github, ChevronLeft, ChevronRight,
  ExternalLink
} from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import Modal from "@/components/Modal";

// ─── GEAR DATA ─────────────────────────────────────────────────
interface GearItem { key: string; value: string; url?: string; action?: "launchers"; }
interface GearCategory { name: string; items: GearItem[]; }

const CATEGORIES: GearCategory[] = [
  { name: "hardware", items: [
    { key: "laptop", value: "asus vivobook pro 15", url: "https://www.flipkart.com/asus-vivobook-pro-15-creator-ryzen-5-hexa-core-5600h-8-gb-512-gb-ssd-windows-11-home-4-graphics-nvidia-geforce-rtx-2050-144-hz-m6500qf-hn522ws-gaming-laptop/p/itmb3fa5f59acd8a" },
    { key: "specs", value: "ryzen 5 5600h · 16gb · rtx 2050" },
    { key: "phone", value: "cmf phone 1", action: "launchers" },
    { key: "testing phone", value: "redmi 9 prime (lineageos)", url: "https://www.flipkart.com/redmi-9-prime-matte-black-64-gb/p/itmeeb1764ec0fcf" },
    { key: "keyboard", value: "aula f75 (black)", url: "https://hardwarecorpus.in/products/aula-f75-75-wireless-gasket-mechanical-keyboard?_pos=1&_psq=aula+&_ss=e&_v=1.0&variant=50285314670895" },
    { key: "mouse", value: "amkette xs series flow", url: "https://dl.flipkart.com/s/Q9xBAxNNNN" },
    { key: "monitor", value: "acer EK220Q", url: "https://www.flipkart.com/acer-21-5-inch-full-hd-led-backlit-va-panel-monitor-ek220q/p/itm53fe18f0d4eaa" },
  ]},
  { name: "audio", items: [
    { key: "iems", value: "7hz x crinacle zero:2", url: "https://www.headphonezone.in/products/7hz-x-crinacle-zero-2?variant=43146099622076" },
    { key: "tws", value: "oneplus buds 4", url: "https://www.amazon.in/OnePlus-Real-time-Adaptive-Dual-Device-connectivity/dp/B0FCMPJQ1J" },
    { key: "dac", value: "audiocular spark", url: "https://conceptkart.com/products/audiocular-spark-hi-res-dac-dongle-cx31993-max-amp" },
    { key: "cable", value: "audiocular co3 8 core upgrade cable", url: "https://conceptkart.com/products/audiocular-c03-8-core-upgrade-cable-for-iem?variant=41739129126986" },
    { key: "music daemon", value: "mpd", url: "https://github.com/MusicPlayerDaemon/MPD" },
    { key: "music client", value: "rmpc", url: "https://rmpc.mierak.dev/" },
    { key: "equalizer", value: "easyeffects", url: "https://github.com/wwmm/easyeffects.git" },
    { key: "online", value: "spotify (spicetify)", url: "https://open.spotify.com/user/r7n7kb5goi0nwnfhhwtr3j8sg" },
  ]},
  { name: "core", items: [
    { key: "os", value: "cachyos (arch)" },
    { key: "wm", value: "niri | sway" },
    { key: "terminal", value: "ghostty" },
    { key: "shell", value: "fish | starship" },
    { key: "font", value: "jetbrains mono nerd font" },
    { key: "editor", value: "neovim "},
  ]},
  { name: "cli", items: [
    { key: "multiplexer", value: "tmux", url: "https://github.com/tmux/tmux" },
    { key: "fuzzy finder", value: "fzf", url: "https://github.com/junegunn/fzf" },
    { key: "git", value: "lazygit", url: "https://github.com/jesseduffield/lazygit" },
    { key: "system monitor", value: "btop", url: "https://github.com/aristocratos/btop" },
    { key: "dotfiles manager", value: "stow", url: "https://github.com/aspiers/stow.git" },
    { key: "ai coding", value: "opencode", url:"https://opencode.ai/" },
    { key: "docker", value: "lazydocker", url: "https://github.com/jesseduffield/lazydocker" },
  ]},
  { name: "gui", items: [
    { key: "browser (primary)", value: "helium", url: "https://helium.computer/" },
    { key: "browser (secondary)", value: "zen", url: "https://zen-browser.app/" },
    { key: "messaging", value: "vesktop (vencord)", url: "https://vesktop.dev/" },
    { key: "email", value: "geary", url: "https://github.com/GNOME/geary" },
    { key: "games", value: "steam", url: "https://store.steampowered.com/" },
    { key: "sway launcher", value: "fuzzel", url:"https://github.com/emersion/mako.git" },
    { key: "niri launcher", value: "vicinae", url:"https://www.vicinae.com/" },
    { key: "notifications", value: "mako", url:"https://github.com/emersion/mako.git"},
    { key: "notes", value: "obsidian", url: "https://obsidian.md/" },
    { key: "file manager", value: "thunar", url:"https://gitlab.xfce.org/xfce/thunar" },
    { key: "flash cards", value: "anki", url: "https://ankiweb.net/" },
    { key: "office", value: "libreoffice", url: "https://www.libreoffice.org/" },
    { key: "phone mirror", value: "scrcpy", url: "https://scrcpy.org/" },
    { key: "file sharing", value: "localsend", url: "https://localsend.org/" },
    { key: "screen recording", value: "obs", url: "https://obsproject.com/" },
    { key: "login manager", value: "ly", url:"https://github.com/fairyglade/ly.git" },
    { key: "sway bar", value: "waybar",url:"https://github.com/Alexays/Waybar.git" },
    { key: "niri shell", value: "noctalia", url:"https://noctalia.dev/" },
  ]},
  { name: "browser extensions", items: [
    { key: "password manager", value: "bitwarden", url: "https://chromewebstore.google.com/detail/bitwarden-password-manage/nngceckbapebfimnlniiiahkandclblb" },
    { key: "add blocker", value: "ublock origin", url: "https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/" },
    { key: "reader", value: "dark reader", url: "https://chromewebstore.google.com/detail/dark-reader/eimadpbcbfnmbkopoojfekhnkhdbieeh" },
    { key: "clipper", value: "obsidian web clipper", url: "https://chromewebstore.google.com/detail/obsidian-web-clipper/cnjifjpddelmedmihgijeibhnjfabmlf" },
    { key: "navigation", value: "vimium", url: "https://chromewebstore.google.com/detail/vimium/dbepggeogbaibhgnhhndojpepiihcmeb" },
    { key: "vpn", value: "windscribe", url: "https://chromewebstore.google.com/detail/windscribe-free-proxy-and/hnmpcagpplmpfojmgmnngilcnanddlhb" },
  ]},
];

const SCREENSHOTS = ["/desktop/desktop-1.jpg", "/desktop/desktop-2.jpg", "/desktop/desktop-3.jpg"];
const LAUNCHERS = [
  { name: "Nothing Launcher", image: "/launchers/nothing.png" },
  { name: "Olauncher", image: "/launchers/olauncher.png" },
  { name: "Niagara Launcher", image: "/launchers/niagara.png" },
];

const CATEGORY_STYLES: Record<string, { color: string; icon: typeof Monitor }> = {
  hardware: { color: "text-terminal-orange", icon: Monitor },
  audio: { color: "text-terminal-yellow", icon: Headphones },
  core: { color: "text-terminal", icon: Terminal },
  cli: { color: "text-terminal-aqua", icon: SquareTerminal },
  gui: { color: "text-terminal-purple", icon: AppWindow },
  utilities: { color: "text-terminal-yellow", icon: Wrench },
  "browser extensions": { color: "text-terminal-blue", icon: Globe },
};

// ─── COMPONENT ─────────────────────────────────────────────────
const Gear = () => {
  const [showFetch, setShowFetch] = useState(false);
  const [screenshotIdx, setScreenshotIdx] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showLaunchers, setShowLaunchers] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const [launcherIdx, setLauncherIdx] = useState(0);
  const touchStartLauncherX = useRef(0);
  const touchEndLauncherX = useRef(0);

  const changeScreenshot = useCallback((newIdx: number) => {
    if (isAnimating || newIdx === screenshotIdx) return;
    setIsAnimating(true);
    setScreenshotIdx(newIdx);
    setTimeout(() => setIsAnimating(false), 300);
  }, [isAnimating, screenshotIdx]);

  const prevScreenshot = useCallback(() => {
    changeScreenshot((screenshotIdx - 1 + SCREENSHOTS.length) % SCREENSHOTS.length);
  }, [screenshotIdx, changeScreenshot]);

  const nextScreenshot = useCallback(() => {
    changeScreenshot((screenshotIdx + 1) % SCREENSHOTS.length);
  }, [screenshotIdx, changeScreenshot]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") prevScreenshot();
      else if (e.key === "ArrowRight") nextScreenshot();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [prevScreenshot, nextScreenshot]);

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.touches[0].clientX; };
  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) { if (diff > 0) nextScreenshot(); else prevScreenshot(); }
  };

  const handleLauncherTouchStart = (e: React.TouchEvent) => { touchStartLauncherX.current = e.touches[0].clientX; };
  const handleLauncherTouchMove = (e: React.TouchEvent) => { touchEndLauncherX.current = e.touches[0].clientX; };
  const handleLauncherTouchEnd = () => {
    const diff = touchStartLauncherX.current - touchEndLauncherX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) setLauncherIdx((p) => (p + 1) % LAUNCHERS.length);
      else setLauncherIdx((p) => (p - 1 + LAUNCHERS.length) % LAUNCHERS.length);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />

      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 pt-20 pb-6 flex-1">
        <Helmet>
          <title>Gears | vyrx</title>
          <meta name="description" content="the hardware, software, and setup vyrx (Amit) uses day to day." />
          <link rel="canonical" href="https://vyrx.dev/gear" />
          <meta property="og:title" content="Gears | vyrx" />
          <meta property="og:description" content="desktop setup, gears, and the tools I use." />
          <meta property="og:url" content="https://vyrx.dev/gear" />
          <meta property="og:image" content="https://vyrx.dev/og-image.png" />
        </Helmet>

        <div className="flex items-center justify-between flex-wrap gap-y-2 mb-8">
          <p className="text-xs text-muted-foreground"><span className="text-terminal">$</span> cat setup.yml</p>
          <a href="https://github.com/vyrx-dev/dotfiles.git" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors group">
            <Github className="w-3.5 h-3.5 group-hover:text-terminal transition-colors" />
            <span>dotfiles</span>
          </a>
        </div>

        {/* ── DESKTOP SCREENSHOTS ── */}
        <div className="mb-10">
          <p className="text-xs text-terminal-dim mb-3">## setup</p>
          <div className="mb-2 overflow-hidden rounded-sm border border-border">
            <div className="flex transition-transform duration-300 ease-out" style={{ transform: `translateX(-${screenshotIdx * 100}%)` }} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
              {SCREENSHOTS.map((src, i) => (
                <img key={i} src={src} alt={`setup screenshot ${i + 1}`} className="w-full flex-shrink-0 object-contain max-h-[500px]" />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 mb-2">
            <button onClick={prevScreenshot} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-terminal transition-colors duration-150"><ChevronLeft className="w-4 h-4" /><span>prev</span></button>
            <button onClick={nextScreenshot} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-terminal transition-colors duration-150"><span>next</span><ChevronRight className="w-4 h-4" /></button>
          </div>
          <div className="flex items-center justify-center gap-2">
            {SCREENSHOTS.map((_, i) => (
              <button key={i} onClick={() => setScreenshotIdx(i)} className={`w-2 h-2 rounded-full transition-colors duration-150 ${i === screenshotIdx ? "bg-terminal shadow-[0_0_8px_rgba(var(--terminal),0.5)]" : "bg-border hover:bg-muted-foreground"}`} />
            ))}
          </div>
        </div>

        {/* ── FASTFETCH STYLE HEADER ── */}
        <div className={showFetch ? "mb-10" : "mb-2"}>
          <button
            onClick={() => setShowFetch(!showFetch)}
            className={`flex items-center gap-2 text-xs text-terminal-dim hover:text-terminal transition-colors duration-150 ${showFetch ? "mb-4" : "mb-0"}`}
          >
            <span className="text-terminal">❯_</span>
            <span>$ {showFetch ? "exit" : "fastfetch"}</span>
          </button>

          {showFetch && (
            <div className="flex flex-col sm:flex-row gap-6 p-5 border border-border bg-transparent animate-in fade-in duration-300">
              <div className="w-[120px] h-[120px] flex-shrink-0 mx-auto sm:mx-0 flex items-center justify-center">
                <pre className="text-terminal font-bold text-[10px] leading-tight select-none">
{`       /\\
      /  \\
     /    \\
    /      \\
   /   ,,   \\
  /   |  |   \\
 /_-''    ''-_\\`}
                </pre>
              </div>
              <div className="flex-1 text-[11px] space-y-2">
                <div className="flex items-center gap-1 pb-1 border-b border-border/50 mb-2">
                  <span className="font-bold text-terminal-aqua">amit</span>
                  <span className="text-muted-foreground">@</span>
                  <span className="font-bold text-terminal-orange">vyrx</span>
                </div>
                {CATEGORIES.find(c => c.name === "core")?.items.slice(0, 8).map(item => (
                  <div key={item.key} className="flex">
                    <span className="text-terminal-blue font-medium w-24 flex-shrink-0">{item.key}</span>
                    <span className="text-foreground">{item.value}</span>
                  </div>
                ))}
                <div className="flex gap-1.5 mt-3 pt-2">
                  {[...Array(7)].map((_, i) => (
                    <span key={i} className={`w-3 h-3 rounded-full ${
                      i === 0 ? "bg-terminal-red" :
                      i === 1 ? "bg-terminal-orange" :
                      i === 2 ? "bg-terminal-yellow" :
                      i === 3 ? "bg-terminal-aqua" :
                      i === 4 ? "bg-terminal-blue" :
                      i === 5 ? "bg-terminal-purple" :
                      "bg-terminal"
                    }`} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-12 mt-10 max-w-4xl">
          {CATEGORIES.filter(c => c.name !== "core").map((category) => {
            const style = CATEGORY_STYLES[category.name];
            const Icon = style?.icon ?? Monitor;
            const colorClass = style?.color ?? "text-terminal-dim";
            return (
              <section key={category.name} className="animate-in fade-in duration-700">
                <div className="flex items-center gap-2 mb-4 border-b border-border/30 pb-2">
                  <Icon className={`w-3.5 h-3.5 ${colorClass} opacity-90`} />
                  <p className={`text-[11px] uppercase tracking-[0.2em] font-bold ${colorClass}`}>{category.name}</p>
                </div>
                <div className="flex flex-col space-y-0 text-[13px]">
                  {category.items.map((item) => {
                    const content = (
                      <div className={`py-3 flex items-center border-b border-border/5 last:border-0 group/item ${item.action || item.url ? "cursor-pointer" : ""}`}>
                        <div className="flex items-center gap-6 sm:gap-12 w-full overflow-hidden">
                          <span className="text-[10px] uppercase font-medium text-muted-foreground w-[100px] sm:w-[160px] flex-shrink-0 tracking-wider group-hover/item:text-terminal-dim transition-colors">{item.key}</span>
                          <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-xs sm:text-[13px] text-foreground font-light group-hover/item:text-terminal transition-colors truncate">{item.value}</span>
                            {(item.action || item.url) && (
                              <ExternalLink className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                            )}
                          </div>
                        </div>
                      </div>
                    );

                    if (item.action === "launchers") {
                      return <div key={item.key} className="block" onClick={() => setShowLaunchers(true)}>{content}</div>;
                    }
                    return item.url
                      ? <a key={item.key} href={item.url} target="_blank" rel="noopener noreferrer" className="block outline-none">{content}</a>
                      : <div key={item.key} className="group/none cursor-default block">{content}</div>;
                  })}
                </div>
              </section>
            );
          })}
        </div>
        <p className="text-xs text-terminal-dim mt-6">this page is updated as my setup evolves.</p>

        {/* ════════ LAUNCHERS MODAL ════════ */}
        <Modal open={showLaunchers} onClose={() => setShowLaunchers(false)} label="launchers">
          <div className="p-4 sm:p-6">
            <p className="text-xs text-terminal mb-4">launchers i use</p>
            <div className="hidden sm:grid sm:grid-cols-3 gap-4">
              {LAUNCHERS.map((l) => (
                <div key={l.name} className="text-center">
                  <img src={l.image} alt={l.name} className="w-full rounded-sm border border-border object-contain mb-2 max-h-[70vh]" />
                  <p className="text-[10px] text-muted-foreground">{l.name}</p>
                </div>
              ))}
            </div>
            <div className="sm:hidden flex flex-col items-center w-full">
              <div className="w-full mb-3 overflow-hidden">
                <div className="flex transition-transform duration-300 ease-out" style={{ transform: `translateX(-${launcherIdx * 100}%)` }} onTouchStart={handleLauncherTouchStart} onTouchMove={handleLauncherTouchMove} onTouchEnd={handleLauncherTouchEnd}>
                  {LAUNCHERS.map((l) => (
                    <img key={l.name} src={l.image} alt={l.name} className="w-full flex-shrink-0 object-contain max-h-[65vh]" />
                  ))}
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mb-3 text-center">{LAUNCHERS[launcherIdx].name}</p>
              <div className="flex items-center justify-center gap-2">
                {LAUNCHERS.map((_, i) => (
                  <button key={i} onClick={() => setLauncherIdx(i)} className={`w-2 h-2 rounded-full transition-colors duration-150 ${i === launcherIdx ? "bg-terminal" : "bg-border hover:bg-muted-foreground"}`} />
                ))}
              </div>
            </div>
          </div>
        </Modal>

        <p className="text-xs text-terminal-dim mt-8">
          <span className="text-terminal" style={{ animation: "blink 900ms steps(1) infinite" }}>▊</span> end of file
        </p>
      </main>

      <Footer />
    </div>
  );
};

export default Gear;
