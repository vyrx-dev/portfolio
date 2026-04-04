import { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { ExternalLink, Star, Github, Code } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

interface Project {
  name: string;
  desc: string;
  longDesc: string;
  stars?: string;
  lang: string;
  color: string;
  url: string;
  live?: string;
  image?: string;
  video?: string;
  section: "featured" | "tui" | "other";
  status?: "completed" | "building" | "pending";
  features?: string[];
}

const PROJECTS: Project[] = [
  {
    name: "symphony",
    desc: "a setup i wish already existed",
    longDesc: "my arch linux environment, refined over 8 years of daily driving linux. It's a carefully crafted ecosystem of applications, scripts, and custom themes designed for smooth performance and aesthetics. includes a plug-and-play installation script that automatically handles daemons, services, and global settings.",
    stars: "420+",
    lang: "Shell",
    color: "text-terminal-purple",
    url: "https://github.com/vyrx-dev/symphony",
    live: "https://symphony.vyrx.dev",
    image: "/projects/symphony/symphony-website.png",
    video: "/projects/symphony/symphony-showcase-opt.mp4",
    section: "featured",
    status: "building",
    features: [
      "seamlessly switches between beautiful aesthetics 'vibe mode' and distraction-free 'focus mode'",
      "beautifully written and organized scripts for maintainability",
      "custom CLI commands to control the entire environment from the terminal",
      "bundled with symphony-tui to effortlessly install and manage external themes"
    ]
  },
  {
    name: "Lumix",
    desc: "Mobile flashlight intensity controller",
    longDesc: "A minimalist flashlight app built with Flutter. The gesture-based interface was heavily inspired by the simplicity of Olauncher. I used Flutter's platform channels (MethodChannel) to communicate directly with native Android Kotlin code, something I hadn't explored before, to control the actual hardware flashlight intensity.",
    lang: "Dart · Flutter",
    color: "text-terminal-purple",
    url: "https://github.com/vyrx-dev/lumix.git",
    live: "https://lumix-website-delta.vercel.app/",
    image: "/projects/lumix/lumix-website.png",
    section: "featured",
    status: "completed",
    features: [
      "horizontal swipe for straightforward flashlight on/off toggling",
      "vertical drag gesture for precise brightness intensity control",
      "screen light mode (double tap) to illuminate your face in the dark",
      "warm/white toggle specifically designed to look better during late night video calls"
    ]
  },
  {
    name: "sloat.nvim",
    desc: "minimal float/bottom terminal plugin for neovim",
    longDesc: "minimal neovim plugin for toggleable float and bottom terminals. persists across buffers so you never lose your session.",
    lang: "Lua",
    color: "text-terminal-aqua",
    url: "https://github.com/vyrx-dev/sloat",
    image: "/projects/sloat/sloat-image.png",
    video: "/projects/sloat/sloat-video.mp4",
    section: "featured",
    status: "completed",
    features: [
      "works with lazy.nvim, packer, or any plugin manager",
      "configurable width and height for the floating terminal",
      "adjustable height for the bottom split terminal",
      "auto-detects project root from .git, Makefile, or package.json"
    ]
  },
  {
    name: "Self-Driving-Car",
    desc: "neural network car sim from scratch",
    longDesc: "A 2D car simulation where a neural network learns to drive. Built entirely in vanilla JS without dropping in external ML or physics libraries, a challenge I took to genuinely understand how these systems work under the hood.",
    lang: "JavaScript",
    color: "text-terminal-yellow",
    url: "https://github.com/vyrx-dev/Self-Driving-Car",
    live: "https://self-driving-car-sooty.vercel.app",
    image: "/projects/self-driving-car/car.png",
    video: "/projects/self-driving-car/car-video-opt.mp4",
    section: "featured",
    status: "completed",
    features: [
      "artificial ray-cast sensors to detect track boundaries and obstacles",
      "genetic algorithm iteratively evolves driving behavior over generations",
      "feed-forward network and 2D spatial collision detection written from scratch",
      "custom canvas rendering and game loop without relying on a game engine"
    ]
  },
  {
    name: "portfolio",
    desc: "this terminal-themed website",
    longDesc: "A personal portfolio built from scratch around the Gruvbox Material Dark palette (with a few custom tweaks) and terminal aesthetics. I had used templates for a long time but was never satisfied, so I built this to look and function exactly like my custom daily setup. This is more than just a developer portfolio. I added a personal section to share my actual journey, because being a developer is shaped by real experiences, not just coding projects.",
    lang: "React · TypeScript · Redis",
    color: "text-terminal-purple",
    url: "#",
    live: "https://vyrx.dev",
    image: "/projects/portfolio.png",
    section: "featured",
    status: "building",
    features: [
      "learned JS pixel manipulation to generate the dynamic ascii art portrait on the home page",
      "integrated a custom book suggestion section backed by a redis database",
      "focused heavily on SEO optimization and performance for better google ranking",
      "added subtle terminal-like touches using CLI commands and keybindings"
    ]
  },
  {
    name: "symphony-tui",
    desc: "TUI manager for symphony & omarchy themes",
    longDesc: "a bash-based terminal UI designed for Symphony. it fetches the latest themes from omarchythemes.com and dynamically converts color schemes to support all symphony applications interactively.",
    lang: "Bash",
    color: "text-terminal-orange",
    url: "https://github.com/vyrx-dev/symphony/blob/symphony-3.0/install/themes/symphony-tui",
    image: "/projects/symphony-tui/symphony-tui-image.png",
    video: "/projects/symphony-tui/symphony-tui-video-opt.mp4",
    section: "tui",
    status: "completed",
    features: [
      "browse community themes directly in the terminal with image previews",
      "interactively choose and set your preferred shell",
      "install, switch, or delete themes and web apps directly from the TUI",
      "built with gum and fzf for a fluid, mouse-free terminal experience and chafa for image rendering"
    ]
  },
  {
    name: "toofan",
    desc: "monkeytype for the terminal",
    longDesc: "a beautiful terminal typing practice tool built with Go. designed to look good enough to share screenshots on reddit or anywhere. you can switch between normal english words and code mode, which lets you practice typing actual code snippets across go, javascript, dart, lua, shell, and more.",
    lang: "Go",
    color: "text-terminal-aqua",
    url: "",
    image: "/projects/toofan/toofan-image.png",
    video: "/projects/toofan/toofan-video.mp4",
    section: "tui",
    status: "building",
    features: [
      "per-language lessons to practice typing specific syntax patterns",
      "various time modes from quick 15s sprints to infinite sessions",
      "detailed stats with last 10 results, personal bests, and a github-style activity heatmap to track consistency",
      "11 color themes and easy backup/restore with simple keybindings"
    ]
  },
  {
    name: "void.nvim",
    desc: "neovim colorscheme — void palette for late-night coding",
    longDesc: "a neovim colorscheme plugin built around the void color palette. dark, minimal, and explicitly designed to be easy on the eyes during late night coding sessions. listed officially on vimcolorschemes.com.",
    stars: "2",
    lang: "Lua",
    color: "text-terminal-aqua",
    url: "https://github.com/vyrx-dev/void.nvim",
    live: "https://vimcolorschemes.com/vyrx-dev/void.nvim",
    image: "/projects/void-nvim.png",
    section: "other",
    status: "pending",
    features: [
      "easy installation support explicitly out-of-the-box for the lazy.nvim plugin manager",
      "extended highlight support for many popular community plugins",
      "fully supports the latest neovim 0.9.0+ API and features"
    ]
  },
  {
    name: "rasoi",
    desc: "food delivery website",
    longDesc: "a fully responsive food-themed delivery website built purely with HTML, CSS, and vanilla JS. 'rasoi' means kitchen in hindi.",
    lang: "HTML · CSS",
    color: "text-terminal-red",
    url: "https://github.com/vyrx-dev/rasoi",
    live: "https://rasoi-nine.vercel.app/",
    image: "/projects/rasoi.png",
    section: "other",
    status: "completed",
  },
  {
    name: "omarchy-void-theme",
    desc: "void theme for omarchy",
    longDesc: "a deep, vibrant dark theme with a touch of red, inspired by a dark void palette but distinct from typical dracula colors. currently the 5th most popular theme on omarchytheme.com and featured in the official manual.",
    stars: "45+",
    lang: "CSS",
    color: "text-terminal-purple",
    url: "https://github.com/vyrx-dev/omarchy-void-theme",
    live: "https://omarchytheme.com/themes/void",
    image: "/projects/void-theme.png",
    section: "other",
    status: "completed",
  },
  {
    name: "omarchy-aamis-theme",
    desc: "aamis theme for omarchy",
    longDesc: "a premium dark theme featuring a black gradient with yellow accents. currently the 3rd most popular omarchy theme. features comprehensive syntax highlighting support for neovim.",
    stars: "55+",
    lang: "CSS",
    color: "text-terminal-purple",
    url: "https://github.com/vyrx-dev/omarchy-aamis-theme",
    live: "https://omarchytheme.com/themes/aamis",
    image: "/projects/aamis-theme.png",
    section: "other",
    status: "completed",
  }
];

const featured = PROJECTS.filter((p) => p.section === "featured");
const tuiProjects = PROJECTS.filter((p) => p.section === "tui");
const other = PROJECTS.filter((p) => p.section === "other");

const ProjectImage = ({ project, alwaysPlay = false }: { project: Project; alwaysPlay?: boolean }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const shouldPlay = alwaysPlay;

  useEffect(() => {
    if (videoRef.current) {
      if (shouldPlay) {
        videoRef.current.play().catch(() => { });
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [shouldPlay]);

  if (project.video || project.image) {
    return (
      <div
        className="relative w-full aspect-video rounded-sm overflow-hidden bg-black/10"
      >
        {project.image && (
          <img
            src={project.image}
            alt={project.name}
            onLoad={() => setImgLoaded(true)}
            className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-500 ease-out ${
              !imgLoaded ? "opacity-0" : shouldPlay && project.video ? "opacity-0" : "opacity-100"
            }`}
          />
        )}
        {project.video && (
          <video
            ref={videoRef}
            src={project.video}
            muted
            playsInline
            loop
            preload="auto"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${shouldPlay ? "opacity-100" : "opacity-0"
              }`}
          />
        )}
      </div>
    );
  }

  return (
    <div className="w-full aspect-video rounded-sm border border-dashed border-border flex items-center justify-center">
      <span className="text-xs text-terminal-dim">Error: no such image</span>
    </div>
  );
};

const ProjectCard = ({
  project,
  onClick,
}: {
  project: Project;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="block w-full text-left p-4 border border-border rounded-sm hover:border-terminal/40 transition-colors duration-75 group cursor-pointer"
  >
    <ProjectImage project={project} />

    <div className="flex items-center gap-2 flex-wrap gap-y-1 mt-4 mb-2">
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-base font-semibold text-foreground group-hover:text-terminal transition-colors duration-75">
          {project.name}
        </span>
      </div>
      <div className="flex-1" />
      {project.live && (
        <span className="flex items-center gap-1 text-[10px] text-terminal bg-terminal/10 px-1.5 py-0.5 rounded-sm border border-terminal/20">
          <span className="w-1.5 h-1.5 rounded-full bg-terminal animate-pulse" />
          live
        </span>
      )}
    </div>

    <p className="text-xs text-muted-foreground leading-relaxed mb-4 group-hover:text-foreground/80 transition-colors duration-75">
      {project.desc}
    </p>

    <div className="flex items-center gap-3 text-xs">
      <span className={project.color}>{project.lang}</span>
      {project.stars !== undefined && (
        <span className="flex items-center gap-1 text-terminal-dim">
          <Star className="w-3 h-3" /> {project.stars}
        </span>
      )}
    </div>
  </button>
);

const ProjectModal = ({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) => {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      ref={backdropRef}
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-background/80 backdrop-blur-sm p-4"
    >
      <div className="relative w-full max-w-2xl border border-border rounded-sm bg-card p-5 shadow-lg max-h-[90vh] overflow-y-auto my-4">
        <ProjectImage project={project} alwaysPlay={true} />

        <div className="flex items-center gap-2 mt-4 mb-2">
          <h2 className="text-base font-medium text-foreground">
            {project.name}
          </h2>
          {project.status && (
            <span className={`text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded-sm border ${project.status === "completed" ? "text-terminal border-terminal/30 bg-terminal/5" :
              project.status === "building" ? "text-terminal-yellow border-terminal-yellow/30 bg-terminal-yellow/5" :
                "text-terminal-dim border-terminal-dim/30 bg-terminal-dim/5"
              }`}>
              {project.status}
            </span>
          )}
        </div>

        <div className="space-y-4 mb-4 mt-2">
          <p className="text-xs text-muted-foreground leading-relaxed">
            {project.longDesc}
          </p>
          {project.features && project.features.length > 0 && (
            <ul className="text-xs text-muted-foreground space-y-2 ml-4 list-none">
              {project.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 leading-relaxed">
                  <span className={`${project.color} shrink-0`}>▸</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs mb-4">
          <span
            className={`${project.color} border border-border rounded-sm px-2 py-0.5`}
          >
            {project.lang}
          </span>
          {project.stars !== undefined && (
            <span className="flex items-center gap-1 text-terminal-dim">
              <Star className="w-3 h-3" /> {project.stars}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-foreground border border-border rounded-sm px-3 py-1.5 hover:border-terminal/50 hover:bg-muted hover:text-terminal transition-colors duration-75"
          >
            <Code className="w-3.5 h-3.5" />
            source
          </a>
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-foreground border border-border rounded-sm px-3 py-1.5 hover:border-terminal/50 hover:bg-muted hover:text-terminal transition-colors duration-75"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              live
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

const Projects = () => {
  const [activeTab, setActiveTab] = useState<"projects" | "tui">("projects");
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar />

      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 pt-20 pb-6 flex-1">
        <Helmet>
          <title>Projects | vyrx</title>
          <meta
            name="description"
            content="projects by Amit (vyrx) — flutter apps, TUI tools, neovim plugins, omarchy themes."
          />
          <link rel="canonical" href="https://vyrx.dev/projects" />
          <meta property="og:title" content="Projects | vyrx" />
          <meta property="og:description" content="flutter apps, TUI tools, neovim plugins, omarchy themes." />
          <meta property="og:url" content="https://vyrx.dev/projects" />
          <meta property="og:image" content="https://vyrx.dev/og-image.png" />
        </Helmet>

        {/* header */}
        <h1 className="sr-only">projects</h1>
        <div className="flex items-center justify-between flex-wrap gap-y-2 mb-8">
          <p className="text-xs text-muted-foreground">
            <span className="text-terminal mr-2">$</span>
            ls ~/{activeTab === "projects" ? "projects" : "tui"}
          </p>
          <a
            href="https://github.com/vyrx-dev"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-terminal transition-colors duration-75"
          >
            <Github className="w-3.5 h-3.5" /> all repos
          </a>
        </div>

        {/* tabs */}
        <div className="flex items-center gap-1 mb-6">
          <button
            onClick={() => setActiveTab("projects")}
            className={`px-3 py-1 text-xs border rounded-sm transition-colors duration-75 ${activeTab === "projects"
              ? "bg-card text-terminal border-terminal/40"
              : "text-muted-foreground border-border hover:text-foreground"
              }`}
          >
            projects
          </button>
          <span className="text-border mx-1">/</span>
          <button
            onClick={() => setActiveTab("tui")}
            className={`px-3 py-1 text-xs border rounded-sm transition-colors duration-75 ${activeTab === "tui"
              ? "bg-card text-terminal border-terminal/40"
              : "text-muted-foreground border-border hover:text-foreground"
              }`}
          >
            TUI
          </button>
        </div>

        {activeTab === "projects" && (
          <div className="animate-in fade-in duration-300">
            {/* featured */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-medium text-terminal tracking-widest uppercase">
                featured
              </span>
              <div className="flex-1 h-px bg-border" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
              {featured.map((p) => (
                <ProjectCard
                  key={p.name}
                  project={p}
                  onClick={() => setActiveProject(p)}
                />
              ))}
            </div>

            {/* other */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-medium text-terminal tracking-widest uppercase">
                other
              </span>
              <div className="flex-1 h-px bg-border" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
              {other.map((p) => (
                <ProjectCard
                  key={p.name}
                  project={p}
                  onClick={() => setActiveProject(p)}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === "tui" && (
          <div className="animate-in fade-in duration-300">
            {/* TUI */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-medium text-terminal tracking-widest uppercase">
                TUI
              </span>
              <div className="flex-1 h-px bg-border" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
              {tuiProjects.map((p) => (
                <ProjectCard
                  key={p.name}
                  project={p}
                  onClick={() => setActiveProject(p)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />

      {/* modal */}
      {activeProject && (
        <ProjectModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
        />
      )}
    </div>
  );
};

export default Projects;
