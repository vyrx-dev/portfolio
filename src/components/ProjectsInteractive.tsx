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
  preview?: string;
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

const ProjectImage = ({ project }: { project: Project }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, [project.video]);

  if (project.video || project.image) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-black/10">
        {project.image && (
          <img
            src={project.preview ?? project.image}
            alt={project.name}
            onLoad={() => setImgLoaded(true)}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ease-out ${
              !imgLoaded || project.video ? "opacity-0" : "opacity-100"
            }`}
          />
        )}
        {project.video && (
          <video
            ref={(element) => {
              videoRef.current = element;
              // react sets muted as a property, not an attribute the audit sees
              element?.setAttribute("muted", "");
            }}
            src={project.video}
            muted
            playsInline
            loop
            preload="none"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex aspect-video w-full items-center justify-center rounded-sm border border-dashed border-border">
      <span className="text-xs text-terminal-dim">no preview</span>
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
            aria-pressed={activeFilter === f.id}
            className={`cursor-pointer text-xs transition-colors duration-150 ${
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
        <Modal
          open={!!activeProject}
          onClose={() => setActiveProject(null)}
          label={activeProject.name}
        >
          <div className="p-5">
            <ProjectImage key={activeProject.name} project={activeProject} />

            <div className="mt-4 mb-2 flex items-center gap-2">
              <h2 className="text-base font-medium text-foreground">{activeProject.name}</h2>
              {activeProject.status && (
                <span
                  className={`rounded-sm border px-1.5 py-0.5 text-[9px] tracking-widest uppercase ${
                    activeProject.status === "completed"
                      ? "border-terminal/30 bg-terminal/5 text-terminal"
                      : activeProject.status === "building"
                        ? "border-terminal-yellow/30 bg-terminal-yellow/5 text-terminal-yellow"
                        : "border-terminal-dim/30 bg-terminal-dim/5 text-terminal-dim"
                  }`}
                >
                  {activeProject.status}
                </span>
              )}
            </div>

            <div className="mt-2 mb-4 space-y-4">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {activeProject.longDesc}
              </p>
              {activeProject.features && activeProject.features.length > 0 && (
                <ul className="ml-4 list-none space-y-2 text-xs text-muted-foreground">
                  {activeProject.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 leading-relaxed">
                      <span className={`${activeProject.color} shrink-0`}>▸</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mb-4 flex items-center gap-3 text-xs">
              <span
                className={`${activeProject.color} rounded-sm border border-border px-2 py-0.5`}
              >
                {activeProject.lang}
              </span>
              {activeProject.url &&
                activeProject.url.includes("github.com") &&
                !activeProject.url.includes("/blob/") &&
                !activeProject.url.includes("/tree/") && (
                  <StarCounter
                    url={activeProject.url}
                    className="text-[11px] whitespace-nowrap opacity-80"
                  />
                )}
            </div>

            <div className="flex items-center gap-3">
              {activeProject.url && (
                <a
                  href={activeProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-sm border border-border px-3 py-1.5 text-xs text-foreground transition-colors duration-75 hover:border-terminal/50 hover:bg-muted hover:text-terminal"
                >
                  <Code className="h-3.5 w-3.5" />
                  source
                </a>
              )}
              {activeProject.live && (
                <a
                  href={activeProject.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-sm border border-border px-3 py-1.5 text-xs text-foreground transition-colors duration-75 hover:border-terminal/50 hover:bg-muted hover:text-terminal"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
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
