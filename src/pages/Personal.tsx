import { useState, useEffect, useCallback, useRef } from "react";
import { Helmet } from "react-helmet-async";
import {
  BookOpen, Send, Monitor, Headphones, Terminal, SquareTerminal,
  AppWindow, Wrench, Globe, Github, ChevronLeft, ChevronRight,
  ExternalLink
} from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

// ─── ABOUT DATA ────────────────────────────────────────────────
const TIMELINE = [
  { period: "the beginning", text: "First memory of caring about computers was playing IGI on this ancient PC at home. Everyone else wanted to finish the mission. I just kept wondering how the thing actually worked. That curiosity stuck around." },
  { period: "teaching before learning", text: "4th standard, my mom and maasi had their CCC exam coming up with no help around. So I sat with them and we figured it out together. That same summer I picked up Tally ERP9 because I had nothing better to do. Looking back, I was teaching people computers before I had any real understanding of them myself." },
  { period: "the jiophone hustle", text: "JioPhone had dirt cheap data plans since most keypad phone users barely touched the internet. I found a way to install a hotspot app and route that cheap plan to any smartphone. Class 9 me sold the setup to classmates for 100 rupees each. Ethically questionable, but it worked." },
  { period: "bricking phones for fun", text: "My phone was unusably slow so I decided to root it. Bricked it immediately. Then did it again. And again. Each time I killed it I picked up something new: custom recovery, flashing ROMs, platform tools, weird bypass methods. By the end I knew that device better than the factory that built it." },
  { period: "the linux rabbit hole", text: "Laptop was dying on Windows so I wiped it and installed Fedora. Broke everything on the first boot. Didn't even know what a terminal was. But that's how I ended up learning partitions, filesystems, chroot, bootloaders, all of it. If that laptop hadn't been such a wreck, I'd probably still be on Windows." },
  { period: "chess obsession", text: "Won a few intra-school matches and started coaching juniors. Only chess book I ever bought was Yasser Seirawan's 'Play Winning Chess', read it until the spine gave out. Then The Queen's Gambit dropped and I was learning openings at 2am. King's Indian for black, Italian for white." },
  { period: "now", text: "Arch Linux daily driver. The mouse is basically decorative at this point. Also picked up cubing after watching the Max Park vs Feliks documentary. Sitting at 23 seconds PB, 1:20 single-hand. Still working on it." },
];

const FAVORITES = [
  { category: "shows / movies", color: "text-terminal-red", items: ["succession", "mr robot", "game of thrones", "sherlock", "the office", "friends", "dune", "whiplash", "la la land"] },
  { category: "podcasts", color: "text-terminal-aqua", items: ["business movers", "my dad wrote a porno", "smartless", "permanent roommates", "the retrievals"] },
  { category: "songs", color: "text-terminal-yellow", items: ["linkin park — everything", "gracie abrams — that's so true", "gayle — abcdefu", "lamb of god — laid to rest", "ac/dc — tnt", "emiway — kyu jaane de"] },
  { category: "hobbies", color: "text-terminal-orange", items: ["chess", "tinkering my setup", "calisthenics", "making my own life hard"] },
];

interface Book { title: string; by: string; status: string; }

const READING: Book[] = [
  { title: "the little prince", by: "antoine de saint-exupéry", status: "reading" },
  { title: "the book thief", by: "markus zusak", status: "done" },
  { title: "ikigai", by: "héctor garcía & francesc miralles", status: "done" },
  { title: "10 complete novels of sherlock holmes", by: "arthur conan doyle", status: "done" },
  { title: "autobiography of a yogi", by: "paramahansa yogananda", status: "paused" },
  { title: "the fault in our stars", by: "john green", status: "done" },
  { title: "13 reasons why", by: "jay asher", status: "done" },
  { title: "verity", by: "colleen hoover", status: "dropped" },
  { title: "it", by: "stephen king", status: "done" },
  { title: "the alchemist", by: "paulo coelho", status: "done" },
  { title: "the psychology of money", by: "morgan housel", status: "done" },
  { title: "it ends with us", by: "colleen hoover", status: "dropped" },
  { title: "light falls", by: "brian greene", status: "done" },
  { title: "caffeine", by: "michael pollan", status: "done" },
  { title: "grieving conversations", by: "chris cander", status: "done" },
  { title: "normal people", by: "sally rooney", status: "done" },
  { title: "the palace of illusions", by: "chitra banerjee divakaruni", status: "done" },
  { title: "winning chess tactics", by: "yasser seirawan", status: "done" },
  { title: "the pragmatic programmer", by: "hunt & thomas", status: "done" },
];

// add new statuses here — just pick a color
const STATUS_STYLES: Record<string, string> = {
  reading: "text-terminal-yellow border-terminal-yellow/30",
  done: "text-terminal-aqua border-terminal-aqua/30",
  dropped: "text-terminal-red border-terminal-red/30",
  paused: "text-terminal-orange border-terminal-orange/30",
};

// ─── GEAR DATA ─────────────────────────────────────────────────
interface UsesItem { key: string; value: string; url?: string; action?: "launchers"; }
interface UsesCategory { name: string; items: UsesItem[]; }

const CATEGORIES: UsesCategory[] = [
  { name: "hardware", items: [
    { key: "laptop", value: "asus vivobook pro 15", url: "https://www.flipkart.com/asus-vivobook-pro-15-creator-ryzen-5-hexa-core-5600h-8-gb-512-gb-ssd-windows-11-home-4-graphics-nvidia-geforce-rtx-2050-144-hz-m6500qf-hn522ws-gaming-laptop/p/itmb3fa5f59acd8a" },
    { key: "specs", value: "ryzen 5 5600h · 16gb · rtx 2050" },
    { key: "phone", value: "cmf phone 1", action: "launchers" },
    { key: "testing phone", value: "redmi 9 prime (lineageos)", url: "https://www.flipkart.com/redmi-9-prime-matte-black-64-gb/p/itmeeb1764ec0fcf" },
    { key: "keyboard", value: "aula f75 (black)", url: "https://hardwarecorpus.in/products/aula-f75-75-wireless-gasket-mechanical-keyboard?_pos=1&_psq=aula+&_ss=e&_v=1.0&variant=50285314670895" },
    { key: "mouse", value: "evofox blaze", url: "https://www.flipkart.com/evofox-blaze-12800-dpi-gaming-sensor-8-buttons-rgb-wired-ambidextrous-optical-mouse/p/itm90ddb8ff5d08f?pid=ACCHFQXVKZ4ZFGJD&marketplace=FLIPKART&lid=LSTACCHFQXVKZ4ZFGJD6SQNAR&pageUID=1773577357787" },
    { key: "monitor", value: "acer EK220Q", url: "https://www.flipkart.com/acer-21-5-inch-full-hd-led-backlit-va-panel-monitor-ek220q/p/itm53fe18f0d4eaa" },
  ]},
  { name: "audio", items: [
    { key: "iems", value: "7hz x crinacle zero:2", url: "https://www.headphonezone.in/products/7hz-x-crinacle-zero-2?variant=43146099622076" },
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
    { key: "panel", value: "waybar" },
    { key: "terminal", value: "ghostty" },
    { key: "shell", value: "fish | starship" },
    { key: "editor", value: "neovim (primary) | vs code (mobile dev)" },
    { key: "ai coding", value: "opencode | windsurf" },
    { key: "file manager", value: "yazi | thunar" },
    { key: "launcher", value: "fuzzel" },
    { key: "colorscheme", value: "custom" },
    { key: "font", value: "jetbrains mono nerd font" },
    { key: "notifications", value: "mako" },
    { key: "login manager", value: "ly" },
  ]},
  { name: "cli", items: [
    { key: "multiplexer", value: "tmux", url: "https://github.com/tmux/tmux" },
    { key: "fuzzy finder", value: "fzf", url: "https://github.com/junegunn/fzf" },
    { key: "git", value: "lazygit", url: "https://github.com/jesseduffield/lazygit" },
    { key: "system monitor", value: "btop", url: "https://github.com/aristocratos/btop" },
    { key: "dotfiles manager", value: "stow", url: "https://github.com/aspiers/stow.git" },
  ]},
  { name: "gui", items: [
    { key: "browser (primary)", value: "brave", url: "https://brave.com/" },
    { key: "browser (secondary)", value: "zen", url: "https://zen-browser.app/" },
    { key: "messaging", value: "vesktop (vencord)", url: "https://vesktop.dev/" },
    { key: "email", value: "geary", url: "https://github.com/GNOME/geary" },
    { key: "games", value: "steam", url: "https://store.steampowered.com/" },
    { key: "notes", value: "obsidian", url: "https://obsidian.md/" },
    { key: "flash cards", value: "anki", url: "https://ankiweb.net/" },
    { key: "office", value: "libreoffice", url: "https://www.libreoffice.org/" },
    { key: "phone mirror", value: "scrcpy", url: "https://scrcpy.org/" },
    { key: "file sharing", value: "localsend", url: "https://localsend.org/" },
    { key: "screen recording", value: "obs", url: "https://obsproject.com/" },
  ]},
  { name: "browser extensions", items: [
    { key: "password manager", value: "bitwarden", url: "https://chromewebstore.google.com/detail/bitwarden-password-manage/nngceckbapebfimnlniiiahkandclblb" },
    { key: "content blocker", value: "ublock origin", url: "https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/" },
    { key: "privacy", value: "dark reader", url: "https://chromewebstore.google.com/detail/dark-reader/eimadpbcbfnmbkopoojfekhnkhdbieeh" },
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
const Personal = () => {
  const [activeTab, setActiveTab] = useState<"about" | "gear">("about");
  const [showFetch, setShowFetch] = useState(false);


  const [suggestInput, setSuggestInput] = useState("");
  const [suggestName, setSuggestName] = useState("");
  const [suggestStatus, setSuggestStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [suggestions, setSuggestions] = useState<{ title: string; name: string; at: number }[]>([]);
  const [showAllBooks, setShowAllBooks] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [adminKeyConfirmed, setAdminKeyConfirmed] = useState(false);


  const [screenshotIdx, setScreenshotIdx] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showLaunchers, setShowLaunchers] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const [launcherIdx, setLauncherIdx] = useState(0);
  const touchStartLauncherX = useRef(0);
  const touchEndLauncherX = useRef(0);


  const closeModal = () => { setShowSuggestions(false); setAdminKey(""); setAdminKeyConfirmed(false); };

  useEffect(() => {
    if (activeTab !== "about") return;
    fetch("/api/get-suggestions")
      .then((r) => r.json())
      .then((d) => setSuggestions(d.suggestions ?? []))
      .catch(() => {});
  }, [activeTab]);

  useEffect(() => {
    if (!showSuggestions) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [showSuggestions]);

  const handleSuggest = async () => {
    const title = suggestInput.trim();
    if (!title) return;
    setSuggestStatus("sending");
    try {
      const res = await fetch("/api/suggest-book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, name: suggestName.trim() }),
      });
      if (res.ok) {
        setSuggestStatus("done");
        setSuggestions((prev) => [{ title, name: suggestName.trim() || "anonymous", at: Date.now() }, ...prev]);
        setSuggestInput("");
        setSuggestName("");
      } else {
        setSuggestStatus("error");
      }
    } catch {
      setSuggestStatus("error");
    }
  };

  const deleteSuggestion = async (s: { title: string; name: string; at: number }) => {
    if (!adminKeyConfirmed || !adminKey) return;
    const res = await fetch("/api/delete-suggestion", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminKey}` },
      body: JSON.stringify(s),
    });
    if (res.ok) setSuggestions((prev) => prev.filter((x) => x.at !== s.at));
    else { setAdminKey(""); setAdminKeyConfirmed(false); }
  };


  useEffect(() => {
    if (!showLaunchers) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setShowLaunchers(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showLaunchers]);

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
    if (activeTab !== "gear") return;
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") prevScreenshot();
      else if (e.key === "ArrowRight") nextScreenshot();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeTab, prevScreenshot, nextScreenshot]);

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
          <title>Personal | vyrx</title>
          <meta name="description" content="the non-code side of vyrx — desktop setup, gear, launchers, and books." />
          <link rel="canonical" href="https://vyrx.dev/personal" />
          <meta property="og:title" content="Personal | vyrx" />
          <meta property="og:description" content="desktop setup, gear, launchers, and books." />
          <meta property="og:url" content="https://vyrx.dev/personal" />
          <meta property="og:image" content="https://vyrx.dev/og-image.png" />
        </Helmet>

        <h1 className="sr-only">personal</h1>

        {/* ── TAB SWITCHER ── */}
        <div className="flex items-center gap-1 mb-8">
          <button
            onClick={() => setActiveTab("about")}
            className={`px-3 py-1 text-xs border rounded-sm transition-colors duration-150 ${
              activeTab === "about"
                ? "bg-card text-terminal border-terminal/30"
                : "text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            about
          </button>
          <span className="text-border mx-1">/</span>
          <button
            onClick={() => setActiveTab("gear")}
            className={`px-3 py-1 text-xs border rounded-sm transition-colors duration-150 ${
              activeTab === "gear"
                ? "bg-card text-terminal border-terminal/30"
                : "text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            uses
          </button>
        </div>

        {/* ════════════════════ ABOUT TAB ════════════════════ */}
        {activeTab === "about" && (
          <div>
            {/* life story */}
            <section className="pt-2 pb-6">
              <p className="text-xs text-terminal-dim mb-6">$ cat ~/life/story.md</p>
              <div className="relative ml-4">
                <div className="absolute left-0 top-2 bottom-2 w-px bg-border" />
                {TIMELINE.map((entry, i) => (
                  <div key={i} className="relative pl-6 pb-8 last:pb-0">
                    <div className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-terminal -translate-x-[3.5px]" />
                    <p className="text-xs text-terminal font-medium mb-1.5">{entry.period}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{entry.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* favorites */}
            <section className="py-6">
              <p className="text-xs text-terminal-dim mb-6">$ cat ~/favorites.yml</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {FAVORITES.map((fav) => (
                  <div key={fav.category}>
                    <p className={`text-xs ${fav.color} font-medium mb-2.5`}>{fav.category}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {fav.items.map((item) => (
                        <span key={item} className="text-[11px] text-muted-foreground px-2 py-0.5 border border-border rounded-sm hover:border-muted-foreground/30 transition-colors duration-150">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* reading list */}
            <section className="py-6">
              <p className="text-xs text-terminal-dim mb-6">$ ls ~/reading</p>
              <div className="space-y-2">
                {READING.filter((b) => b.status === "reading").map((book) => (
                  <div key={book.title} className="flex items-center gap-3 p-3 border border-border rounded-sm hover:bg-card/50 transition-colors duration-150">
                    <BookOpen className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground truncate">{book.title}</p>
                      <p className="text-[10px] text-muted-foreground">{book.by}</p>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 border rounded-sm ${STATUS_STYLES[book.status] ?? "text-muted-foreground border-border"}`}>{book.status}</span>
                  </div>
                ))}
                {(() => {
                  const rest = READING.filter((b) => b.status !== "reading").sort((a, b) => a.title.localeCompare(b.title));
                  const visible = showAllBooks ? rest : rest.slice(0, 3);
                  return (
                    <>
                      {visible.map((book) => (
                        <div key={book.title} className="flex items-center gap-3 p-3 border border-border rounded-sm hover:bg-card/50 transition-colors duration-150">
                          <BookOpen className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-foreground truncate">{book.title}</p>
                            <p className="text-[10px] text-muted-foreground">{book.by}</p>
                          </div>
                          <span className={`text-[10px] px-1.5 py-0.5 border rounded-sm ${STATUS_STYLES[book.status] ?? "text-muted-foreground border-border"}`}>{book.status}</span>
                        </div>
                      ))}
                      {rest.length > 3 && (
                        <button onClick={() => setShowAllBooks((v) => !v)} className="text-[11px] text-terminal-dim hover:text-terminal transition-colors duration-150">
                          {showAllBooks ? "show less" : `+ ${rest.length - 3} more`}
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>
            </section>

            {/* suggest a book */}
            <section className="py-6">
              <p className="text-xs text-terminal-dim mb-2">$ echo &gt; ~/reading/suggestions</p>
              <p className="text-[11px] text-muted-foreground mb-4">read something good? drop the title — might pick it up.</p>
              <div className="border border-border rounded-sm mb-2 focus-within:border-terminal/30 transition-colors">
                <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
                  <span className="text-terminal text-xs">▸</span>
                  <input type="text" value={suggestInput} onChange={(e) => { setSuggestInput(e.target.value); setSuggestStatus("idle"); }} onKeyDown={(e) => e.key === "Enter" && handleSuggest()} placeholder="book title..." maxLength={120} className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/50 outline-none" />
                  <button onClick={handleSuggest} disabled={suggestStatus === "sending" || !suggestInput.trim()} className="text-terminal-dim hover:text-terminal transition-colors duration-150 disabled:opacity-40" aria-label="suggest">
                    <Send className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex items-center gap-2 px-3 py-2">
                  <span className="text-terminal-dim text-xs">~</span>
                  <input type="text" value={suggestName} onChange={(e) => setSuggestName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSuggest()} placeholder="your name (optional)..." maxLength={40} className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/50 outline-none" />
                </div>
              </div>
              {suggestStatus === "done" && <p className="text-[11px] text-terminal mb-3">noted. will check it out.</p>}
              {suggestStatus === "error" && <p className="text-[11px] text-terminal-red mb-3">something went wrong — try again.</p>}
              {suggestions.length > 0 && (
                <button onClick={() => setShowSuggestions(true)} className="text-[11px] text-terminal-dim hover:text-terminal transition-colors duration-150">
                  {suggestions.length} suggestion{suggestions.length !== 1 ? "s" : ""} →
                </button>
              )}
            </section>
          </div>
        )}

        {/* ════════════════════ GEAR TAB ════════════════════ */}
        {activeTab === "gear" && (
          <div>
            <div className="flex items-center justify-between flex-wrap gap-y-2 mb-8">
              <p className="text-xs text-muted-foreground"><span className="text-terminal">$</span> cat setup.yml</p>
              <div className="flex items-center gap-3">
                <a href="https://github.com/vyrx-dev/dotfiles.git" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors group">
                  <Github className="w-3.5 h-3.5 group-hover:text-terminal transition-colors" />
                  <span>dotfiles</span>
                </a>
              </div>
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
                <div className="flex flex-col sm:flex-row gap-6 p-5 border border-border bg-transparent animate-in fade-in slide-in-from-top-2 duration-300">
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
                  <section key={category.name} className="animate-in fade-in slide-in-from-bottom-3 duration-700">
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
          </div>
        )}

        {/* ════════ MODALS ════════ */}

        {/* suggestions modal */}
        {showSuggestions && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm" onClick={() => { setShowSuggestions(false); setAdminKey(""); }}>
            <div className="w-full max-w-md border border-border rounded-sm bg-card" onClick={(e) => e.stopPropagation()}>
              <div className="px-4 pt-4 pb-3 border-b border-border">
                <p className="text-[10px] text-terminal-dim mb-1">$ cat ~/reading/suggestions</p>
                <p className="text-xs text-muted-foreground">{suggestions.length} book{suggestions.length !== 1 ? "s" : ""} suggested</p>
              </div>
              <div className="px-4 py-3 max-h-64 overflow-y-auto space-y-1.5">
                {suggestions.map((s, i) => (
                  <div key={i} onClick={() => adminKeyConfirmed && deleteSuggestion(s)} className={`flex items-center gap-2 py-0.5 rounded-sm transition-colors ${adminKeyConfirmed ? "cursor-pointer hover:bg-terminal-red/10" : ""}`}>
                    <span className="text-xs text-foreground flex-1 truncate">{s.title}</span>
                    <span className="text-[10px] text-terminal-dim">— {s.name}</span>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 border-t border-border flex items-center gap-2">
                <span className="text-terminal-dim text-xs font-mono">$ sudo</span>
                <input type="password" value={adminKey} onChange={(e) => setAdminKey(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") setAdminKeyConfirmed(true); }} placeholder="admin key..." className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground/50 outline-none font-mono" />
              </div>
            </div>
          </div>
        )}

        {/* launchers modal */}
        {showLaunchers && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowLaunchers(false)}>
            <div className="border border-border rounded-sm bg-card p-4 sm:p-6 max-w-[280px] sm:max-w-3xl w-full mx-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-terminal">launchers i use</p>
                <button onClick={() => setShowLaunchers(false)} className="text-xs text-muted-foreground hover:text-foreground">
                  <span className="hidden sm:inline">esc</span>
                  <span className="sm:hidden">close</span>
                </button>
              </div>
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
          </div>
        )}

        <p className="text-xs text-terminal-dim mt-8">
          <span className="text-terminal" style={{ animation: "blink 900ms steps(1) infinite" }}>▊</span> end of file
        </p>
      </main>

      <Footer />
    </div>
  );
};

export default Personal;
