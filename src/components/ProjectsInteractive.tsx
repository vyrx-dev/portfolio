import { useEffect, useRef, useState } from "react";
import { Code, ExternalLink } from "lucide-react";
import Modal from "./Modal";
import StarCounter from "./StarCounter";

interface Project {
  name: string;
  desc: string;
  longDesc: string;
  lang: string;
  color: string;
  url?: string;
  live?: string;
  image?: string;
  video?: string;
  tags: string[];
  featured: boolean;
  status?: "completed" | "building" | "pending";
  features?: string[];
}

type FilterId = "all" | "apps" | "tui";

interface ProjectsInteractiveProps {
  projects: Project[];
  filters: { id: FilterId; label: string }[];
}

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
      <div className="relative w-full aspect-video rounded-sm overflow-hidden bg-black/10">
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
            preload="none"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              shouldPlay ? "opacity-100" : "opacity-0"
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

const ProjectsInteractive = ({ projects, filters }: ProjectsInteractiveProps) => {
  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  useEffect(() => {
    const onCardClick = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const card = target.closest<HTMLElement>("[data-project]");
      if (!card) return;
      const project = projects.find((p) => p.name === card.dataset.project);
      if (project) setActiveProject(project);
    };
    document.addEventListener("click", onCardClick);
    return () => document.removeEventListener("click", onCardClick);
  }, [projects]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent<string>("vyrx:project-filter", { detail: activeFilter }));
  }, [activeFilter]);

  useEffect(() => {
    const onWheelOpen = (event: Event) => {
      const name = (event as CustomEvent<string>).detail;
      const project = projects.find((candidate) => candidate.name === name);
      if (project) setActiveProject(project);
    };
    window.addEventListener("vyrx:project-open", onWheelOpen);
    return () => window.removeEventListener("vyrx:project-open", onWheelOpen);
  }, [projects]);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-projects-root]");
    if (!root) return;
    const featuredGrid = root.querySelector<HTMLElement>('[data-grid="featured"]');
    const otherGrid = root.querySelector<HTMLElement>('[data-grid="other"]');
    const flatGrid = root.querySelector<HTMLElement>('[data-grid="flat"]');
    if (!featuredGrid || !otherGrid || !flatGrid) return;

    const showFlat = activeFilter !== "all";
    root.querySelectorAll<HTMLElement>("[data-section-header]").forEach((header) => {
      header.toggleAttribute("hidden", showFlat);
    });
    featuredGrid.toggleAttribute("hidden", showFlat);
    otherGrid.toggleAttribute("hidden", showFlat);
    flatGrid.toggleAttribute("hidden", !showFlat);

    Array.from(root.querySelectorAll<HTMLElement>("[data-project]"))
      .sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index))
      .forEach((card) => {
        const home = card.dataset.home === "featured" ? featuredGrid : otherGrid;
        const matches =
          activeFilter === "all" || (card.dataset.tags ?? "").split(" ").includes(activeFilter);
        (showFlat && matches ? flatGrid : home).append(card);
      });
  }, [activeFilter]);

  return (
    <div className="flex items-center gap-3" data-project-filters data-filter={activeFilter}>
      {filters.map((f, i) => (
        <div key={f.id} className="flex items-center gap-3">
          {i > 0 && <span className="text-border">/</span>}
          <button
            type="button"
            onClick={() => setActiveFilter(f.id)}
            className={`text-xs transition-colors duration-150 cursor-pointer ${
              activeFilter === f.id
                ? "text-terminal"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        </div>
      ))}

      {activeProject && (
        <Modal open={!!activeProject} onClose={() => setActiveProject(null)} label={activeProject.name}>
          <div className="p-5">
            <ProjectImage project={activeProject} alwaysPlay={true} />

            <div className="flex items-center gap-2 mt-4 mb-2">
              <h2 className="text-base font-medium text-foreground">
                {activeProject.name}
              </h2>
              {activeProject.status && (
                <span className={`text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded-sm border ${
                  activeProject.status === "completed" ? "text-terminal border-terminal/30 bg-terminal/5" :
                    activeProject.status === "building" ? "text-terminal-yellow border-terminal-yellow/30 bg-terminal-yellow/5" :
                      "text-terminal-dim border-terminal-dim/30 bg-terminal-dim/5"
                }`}>
                  {activeProject.status}
                </span>
              )}
            </div>

            <div className="space-y-4 mb-4 mt-2">
              <p className="text-xs text-muted-foreground leading-relaxed">
                {activeProject.longDesc}
              </p>
              {activeProject.features && activeProject.features.length > 0 && (
                <ul className="text-xs text-muted-foreground space-y-2 ml-4 list-none">
                  {activeProject.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 leading-relaxed">
                      <span className={`${activeProject.color} shrink-0`}>▸</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs mb-4">
              <span
                className={`${activeProject.color} border border-border rounded-sm px-2 py-0.5`}
              >
                {activeProject.lang}
              </span>
              {activeProject.url && activeProject.url.includes("github.com") &&
                !activeProject.url.includes("/blob/") && !activeProject.url.includes("/tree/") && (
                  <StarCounter
                    url={activeProject.url}
                    className="opacity-80 whitespace-nowrap text-[11px]"
                  />
                )}
            </div>

            <div className="flex items-center gap-3">
              {activeProject.url && (
                <a
                  href={activeProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-foreground border border-border rounded-sm px-3 py-1.5 hover:border-terminal/50 hover:bg-muted hover:text-terminal transition-colors duration-75"
                >
                  <Code className="w-3.5 h-3.5" />
                  source
                </a>
              )}
              {activeProject.live && (
                <a
                  href={activeProject.live}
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
        </Modal>
      )}
    </div>
  );
};

export default ProjectsInteractive;
