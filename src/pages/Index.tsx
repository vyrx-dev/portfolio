import { useState, useRef, useEffect } from "react";
import {
  Github,
  Linkedin,
  Mail,
  FileText,
  ExternalLink,
  Briefcase,
} from "lucide-react";
import AsciiPortrait from "@/components/AsciiPortrait";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { GitHubCalendar } from "react-github-calendar";
import RecruiterCard from "@/components/RecruiterCard";
import CodingStatus from "@/components/CodingStatus";

// ── data ──

const STACK = [
  // primary
  { name: "dart", color: "text-terminal-blue" },
  { name: "flutter", color: "text-terminal-blue" },
  { name: "riverpod", color: "text-terminal-blue" },
  { name: "javascript", color: "text-terminal-yellow" },
  { name: "lua", color: "text-terminal-purple" },
  { name: "go", color: "text-terminal-aqua" },
  { name: "bash", color: "text-terminal" },
  // frameworks & platforms
  { name: "node.js", color: "text-terminal" },
  { name: "firebase", color: "text-terminal-orange" },
  { name: "redis", color: "text-terminal-red" },
  { name: "vercel", color: "text-foreground" },
  // tools
  { name: "android studio", color: "text-terminal" },
  { name: "neovim", color: "text-terminal" },
  { name: "docker", color: "text-terminal-aqua" },
  { name: "git", color: "text-terminal-orange" },
  { name: "postman", color: "text-terminal-orange" },
  { name: "bruno", color: "text-terminal-yellow" },
  { name: "linux", color: "text-terminal-blue" },
  { name: "obsidian", color: "text-terminal-purple" },
];

const SOCIALS = [
  { icon: Github, href: "https://github.com/vyrx-dev", label: "github" },
  {
    icon: () => (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    href: "https://x.com/amitwt",
    label: "x",
  },
  { icon: Linkedin, href: "https://linkedin.com/in/vyrx", label: "linkedin" },
  { icon: Mail, href: "#hire", label: "email" },
  {
    icon: () => (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor">
        <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
      </svg>
    ),
    href: "https://medium.com/@amitwt",
    label: "medium",
  },
  {
    icon: () => (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor">
        <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
      </svg>
    ),
    href: "https://reddit.com/user/Amit7985",
    label: "reddit",
  },
];



const CONTRIBUTIONS = [
  {
    repo: "basecamp/omarchy",
    stars: "23k+",
    desc: "added kitty terminal configs for all themes with automatic theme switching",
    url: "https://github.com/basecamp/omarchy",
  },
  {
    repo: "ViscousPot/GitSync",
    stars: "1.8k+",
    desc: "fixed duplicate directory creation bug in the file explorer — second call was outside try-catch",
    url: "https://github.com/ViscousPot/GitSync",
  },
  {
    repo: "bjarneo/aether",
    stars: "560+",
    desc: "omarchy theme builder — added gruvbox-material dark preset + neovim plugin",
    url: "https://github.com/bjarneo/aether",
  },
  {
    repo: "bjarneo/tema",
    stars: "105+",
    desc: "theme generator — added kitty terminal template support",
    url: "https://github.com/bjarneo/tema",
  },
  {
    repo: "AHS-Mobile-Labs/openpdf_tools",
    stars: "6+",
    desc: "polished dark mode UI and responsive layouts for mobile/desktop",
    url: "https://github.com/AHS-Mobile-Labs/openpdf_tools",
  },
  {
    repo: "priyanshuwq/RC-Remote",
    stars: "5+",
    desc: "fixed AGP 8+ android build failure and refactored a 1600-line monolith screen into clean, modular flutter architecture",
    url: "https://github.com/priyanshuwq/RC-Remote",
  },
];


const EXPERIENCE = [
  {
    role: "freelance — local vendor site",
    desc: "built and deployed a responsive storefront for a local business, handling everything from product listings and client-side routing to making sure the layout held up cleanly across all screen sizes.",
    color: "terminal" as const,
  },
  {
    role: "workshop lead — linux & git",
    desc: "taught practical linux and git sessions entirely through the cli, walking students through disk partitioning, file permissions, ssh workflows, bash scripting, branching strategies, systemd service management, user and group administration and merge conflict resolution and rebasing workflows.",
    color: "terminal-aqua" as const,
  },
  {
    role: "maintainer — lineageOS (lancelot)",
    desc: "compiled and maintained stable lineageos builds for the redmi 9 / poco m2, working directly with device trees, kernel configurations, and proprietary vendor blobs to produce reliable releases for the community.",
    color: "terminal-yellow" as const,
  },
];

const EXP_DOT_CLASSES: Record<string, string> = {
  terminal: "bg-terminal",
  "terminal-aqua": "bg-terminal-aqua",
  "terminal-yellow": "bg-terminal-yellow",
  "terminal-orange": "bg-terminal-orange",
};

const EXP_TEXT_CLASSES: Record<string, string> = {
  terminal: "text-terminal",
  "terminal-aqua": "text-terminal-aqua",
  "terminal-yellow": "text-terminal-yellow",
  "terminal-orange": "text-terminal-orange",
};

const HIRE_EMAIL = "theamit.969@gmail.com";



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

const getISTTime = () =>
  new Date().toLocaleString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).toLowerCase();

const ISTClock = () => {
  const [time, setTime] = useState(() => getISTTime());

  useEffect(() => {
    setTime(getISTTime());
    const id = setInterval(() => setTime(getISTTime()), 1000);
    return () => clearInterval(id);
  }, []);

  return <>{time}</>;
};

const Index = () => {
  const { width } = useWindowSize();
  const isMobile = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  const belowHeroRef = useRef<HTMLElement>(null);
  const [showRecruiterCard, setShowRecruiterCard] = useState(false);
  const [mobileBadgeRotated, setMobileBadgeRotated] = useState(false);
  const [hireEmail, setHireEmail] = useState({
    subject: "",
    body: "",
    email: "",
  });
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<"idle" | "success" | "error">("idle");
  const [emailError, setEmailError] = useState("");
  const [highlightHire, setHighlightHire] = useState(false);

  const triggerHireHighlight = () => {
    setHighlightHire(true);
    setTimeout(() => {
      setHighlightHire(false);
    }, 800);
  };

  const handleSendEmail = async () => {
    if (!hireEmail.body.trim()) return;

    // client-side validation
    const emailVal = hireEmail.email.trim();
    if (!emailVal) {
      setEmailError("please add your email so I can reply");
      return;
    }
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    if (!isValidEmail) {
      setEmailError("not a valid email address");
      return;
    }

    setEmailError("");
    setSendingEmail(true);
    setEmailStatus("idle");

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: hireEmail.subject,
          message: hireEmail.body,
          email: emailVal,
        }),
      });

      if (res.ok) {
        setEmailStatus("success");
        setHireEmail({ subject: "", body: "", email: "" });
      } else {
        setEmailStatus("error");
      }
    } catch {
      setEmailStatus("error");
    } finally {
      setSendingEmail(false);
    }
  };


  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />

      {/* ═══════ HERO ═══════ */}
      <section className="min-h-[100dvh] md:min-h-0 w-full flex flex-col justify-center md:block px-4 sm:px-6 pt-20 md:pt-24 pb-16 relative">
        {/* open to work badge - absolute positioned in hero FOR MOBILE ONLY */}
        <div 
          onClick={() => setMobileBadgeRotated(!mobileBadgeRotated)}
          className={`md:hidden absolute top-24 right-8 ${mobileBadgeRotated ? "rotate-0" : "-rotate-[16deg]"} transition-transform duration-300 px-1 py-0.5 border border-terminal/50 rounded-sm bg-background z-20 select-none cursor-pointer`}
        >
          <div className="border border-terminal/30 px-1.5 py-px whitespace-nowrap">
            <span className="text-terminal font-bold text-[9px] tracking-widest uppercase">OPEN TO WORK</span>
          </div>
        </div>

        <div className="max-w-4xl mx-auto w-full grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 md:gap-14 items-center mt-[-40px] md:mt-0">
          {/* portrait column */}
          <div className="flex flex-col items-center gap-4 fade-in">
            <div className="relative w-[200px] sm:w-[240px] md:w-[280px]">
              <AsciiPortrait colorSrc="/avatar.png" />
            </div>

            {/* status badges (time + tldr) */}
            <div className="flex items-center justify-center gap-2.5 flex-wrap max-w-[280px]">
              <button
                onClick={() => setShowRecruiterCard(true)}
                className="flex items-center justify-center px-3 h-[26px] text-[11px] font-medium tracking-wide border border-terminal/30 rounded-[3px] text-terminal bg-terminal/5 hover:bg-terminal/15 hover:border-terminal/50 transition-all duration-200 cursor-pointer"
                title="recruiter summary"
              >
                tl;dr
              </button>
              
              <div
                className="flex items-center justify-center gap-2 px-3 h-[26px] text-[11px] font-medium tracking-wide border border-border rounded-[3px] text-foreground/80 bg-card/50 shadow-sm cursor-default"
                title="current local time"
              >
                <div className="relative flex items-center justify-center w-1.5 h-1.5">
                  <span className="absolute inline-flex w-full h-full rounded-full bg-terminal opacity-40 animate-pulse" />
                  <span className="relative inline-flex w-[4px] h-[4px] rounded-full bg-terminal" />
                </div>
                <span className="truncate max-w-[200px] sm:max-w-none">
                  <ISTClock />
                </span>
              </div>

              <CodingStatus />
            </div>
          </div>

          {/* identity column */}
          <div className="fade-in min-w-0 relative" style={{ animationDelay: "0.12s" }}>
            {/* Desktop OPEN TO WORK Badge */}
            <div className="hidden md:block absolute top-0 right-12 -rotate-[16deg] hover:rotate-0 transition-transform duration-300 px-1 py-0.5 border border-terminal/50 rounded-sm bg-background z-20 select-none cursor-default">
              <div className="border border-terminal/30 px-1.5 py-px whitespace-nowrap">
                <span className="text-terminal font-bold text-[10px] tracking-widest uppercase">OPEN TO WORK</span>
              </div>
            </div>

            <div className="flex items-start justify-between sm:items-center">
              <p className="text-muted-foreground text-xs mb-1.5 tracking-wide pt-1 sm:pt-0">
                <span className="text-terminal">~</span> whoami
              </p>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight leading-none">
              amit
              <a 
                href="https://www.google.com/search?q=who+is+vyrx-dev" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-terminal-dim font-normal text-base ml-2 hover:text-terminal transition-colors cursor-pointer"
                title="google search vyrx-dev"
              >
                / vyrx
              </a>
            </h1>

            <p className="text-muted-foreground text-sm mt-4 leading-relaxed max-w-lg">
              I build mobile apps and terminal tools. Sometimes I build things
              that shouldn't exist, and those are usually my favorites.
            </p>

            {/* currently building */}
            <div className="mt-4 flex items-center">
              <span className="text-sm font-mono text-muted-foreground flex flex-wrap items-center">
                <span className="text-terminal mr-2">▸</span>
                building <a href="https://x.com/kalamapp" target="_blank" rel="noopener noreferrer" className="text-terminal-orange font-medium ml-1.5 mr-2 hover:text-terminal transition-colors">kalam</a>
                <span className="text-muted-foreground/70">- note to self with voice memos</span>
              </span>
            </div>

            {/* stack */}
            <div className="mt-5">
              <div className="flex flex-wrap gap-1.5">
                {STACK.map((t) => (
                  <span
                    key={t.name}
                    className={`px-2 py-0.5 text-[11px] border border-border rounded-sm ${t.color} hover:border-current/20 transition-colors duration-150`}
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            </div>

            {/* socials */}
            <div className="mt-5 flex items-center gap-1">
              {SOCIALS.map((s) => {
                const Icon = s.icon;
                const href = s.label === "email" && isMobile
                  ? `mailto:${HIRE_EMAIL}`
                  : s.href;
                return (
                  <a
                    key={s.label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    onClick={() => {
                      if (href === "#hire") {
                        triggerHireHighlight();
                      }
                    }}
                    className="p-2.5 text-muted-foreground hover:text-terminal transition-colors duration-150"
                    title={s.label}
                    aria-label={s.label}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                  </a>
                );
              })}
            </div>

            {/* action buttons */}
            <div className="mt-3 flex items-center gap-2.5 flex-wrap">
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-border rounded-sm text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-colors duration-150"
              >
                <FileText className="w-3 h-3" />
                resume
              </a>
              <a
                href="https://cal.com/amitwt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-terminal-aqua/30 rounded-sm text-terminal-aqua hover:bg-terminal-aqua/10 transition-colors duration-150 cursor-pointer"
              >
                book a call
              </a>

            </div>
          </div>
        </div>
      </section>

      {/* ── activity ── */}
      <section
        ref={belowHeroRef}
        className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6"
      >
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-terminal-dim">
            $ cat activity.log
          </p>
        </div>
        <div className="border border-border rounded-sm p-4 w-full flex justify-center overflow-x-auto sm:custom-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="flex-shrink-0">
            <GitHubCalendar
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
                dark: ["#1d2021", "#2d4a3e", "#4a7c59", "#7fb069", "#a9b665"],
              }}
            />
          </div>
        </div>
      </section>

      {/* ── experience — for recruiters ── */}
      <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
          <span className="text-terminal">$</span> cat experience.log
          <Briefcase className="w-3 h-3 ml-auto" />
        </div>
        <div className="relative ml-3">
          {EXPERIENCE.map((exp, i) => {
            const isLast = i === EXPERIENCE.length - 1;
            return (
              <div key={i} className="relative flex gap-4 pb-6">
                {/* vertical line */}
                {!isLast && (
                  <div className="absolute left-[5px] top-3 bottom-0 w-px bg-border" />
                )}
                {/* dot */}
                <div
                  className={`relative z-10 mt-1 w-[11px] h-[11px] rounded-full flex-shrink-0 border-2 border-background ${EXP_DOT_CLASSES[exp.color]}`}
                />
                {/* content */}
                <div className="flex-1 min-w-0">
                  <span
                    className={`text-xs font-medium ${EXP_TEXT_CLASSES[exp.color]}`}
                  >
                    {exp.role}
                  </span>
                  <p className="text-sm text-foreground leading-relaxed mt-0.5">
                    {exp.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── contributions — external ── */}
      <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
        <p className="text-xs text-muted-foreground mb-4">
          <span className="text-terminal">$</span> gh contributions --external
        </p>
        <div className="space-y-2">
          {CONTRIBUTIONS.map((c) => (
            <a
              key={c.repo}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 p-3 border border-border rounded-sm hover:border-terminal/30 transition-colors duration-150 group"
            >
              <Github className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs sm:text-sm text-foreground group-hover:text-terminal transition-colors duration-150 truncate">
                    {c.repo}
                  </span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex-shrink-0" />
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {c.desc}
                </p>
              </div>
              <span className="text-xs text-terminal-dim flex-shrink-0">
                ★ {c.stars}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* ── hire me — TUI email compose ── */}
      <section id="hire" className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
        <p className="text-xs text-muted-foreground mb-6">
          <span className="text-terminal">$</span> cat hire.me
        </p>
        <div className={`border rounded-sm transition-colors duration-500 ${highlightHire ? "border-terminal" : "border-border"}`}>
          {/* to: field */}
          <div className="px-4 py-2 border-b border-border flex items-center gap-2 text-sm min-w-0">
            <span className="text-terminal-aqua w-16 flex-shrink-0">to:</span>
            <span className="text-foreground break-all text-xs sm:text-sm">{HIRE_EMAIL}</span>
          </div>
          {/* from/email: field */}
          <div className="px-4 py-2 border-b border-border flex items-center gap-2 text-sm">
            <span className="text-terminal-aqua w-16 flex-shrink-0 text-xs sm:text-sm">from:</span>
            <input
              type="email"
              value={hireEmail.email}
              onChange={(e) => { setHireEmail(prev => ({ ...prev, email: e.target.value })); setEmailError(""); }}
              placeholder="you@example.com"
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 placeholder:italic outline-none"
            />
          </div>
          {/* subject: field */}
          <div className="px-4 py-2 border-b border-border flex items-center gap-2 text-sm">
            <span className="text-terminal-aqua w-16 flex-shrink-0 text-xs sm:text-sm">subject:</span>
            <input
              type="text"
              value={hireEmail.subject}
              onChange={(e) => setHireEmail(prev => ({ ...prev, subject: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && handleSendEmail()}
              placeholder="What's this about?"
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 placeholder:italic outline-none"
            />
          </div>
          {/* body + send */}
          <div className="px-4 py-3 flex flex-col gap-3">
            <textarea
              value={hireEmail.body}
              onChange={(e) => setHireEmail(prev => ({ ...prev, body: e.target.value }))}
              placeholder="We found your profile and have an opportunity that matches your stack..."
              rows={4}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 placeholder:italic outline-none resize-none leading-relaxed"
            />
            <div className="flex items-center justify-between mt-1">
              <span className={`text-xs ${emailStatus === "success" ? "text-terminal" : (emailStatus === "error" || emailError) ? "text-terminal-red" : ""}`}>
                {emailError
                  ? emailError
                  : emailStatus === "success"
                    ? "email sent successfully!"
                    : emailStatus === "error"
                      ? "something went wrong — please try again"
                      : ""}
              </span>
              <button
                onClick={handleSendEmail}
                disabled={sendingEmail || !hireEmail.body.trim()}
                className="inline-flex items-center gap-2 text-terminal border border-terminal/30 px-3 py-1 rounded-sm hover:bg-terminal/10 transition-colors duration-150 text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {sendingEmail ? "sending..." : "send"}
              </button>
            </div>
          </div>
        </div>
      </section>


      {/* ── why ── */}
      <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
        <p className="text-xs text-muted-foreground mb-4">
          <span className="text-terminal">$</span> cat why.md
        </p>
        <div className="p-6 border border-terminal-dim/20 rounded-lg">
          <p className="text-sm font-mono text-muted-foreground leading-relaxed">
                        I don't believe in sticking to just one domain. I spend most of my time building mobile apps, but I'll also dive into writing lower-level systems or crafting terminal user interfaces. I want to understand things properly so the knowledge compounds across the stack. This turns out to be incredibly useful, having a broad understanding helps me build better, more resilient applications and push the quality of my mobile work even further.
          </p>
        </div>
      </section>

      <Footer />

      {showRecruiterCard && (
        <RecruiterCard onClose={() => setShowRecruiterCard(false)} onEmailClick={triggerHireHighlight} />
      )}
    </div>
  );
};

export default Index;
