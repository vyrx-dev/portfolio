import type { ProjectView } from "../ProjectsInteractive";

interface ProjectDetailsProps {
  project: ProjectView;
}

const ProjectDetails = ({ project }: ProjectDetailsProps) => (
  <div className="pointer-events-none relative -mt-32">
    <div className="mx-auto flex max-w-3xl items-center justify-center gap-3">
      <h2
        aria-live="polite"
        aria-atomic="true"
        className="text-3xl font-medium tracking-tight text-foreground"
      >
        {project.name}
      </h2>
      {(project.repo || project.live) && (
        <span className="-mr-1.25 ml-0.25 flex items-center text-terminal-dim">
          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="github"
              className="pointer-events-auto p-1.25 transition-colors duration-150 hover:text-foreground"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-github h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </a>
          )}
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="live"
              className="pointer-events-auto p-1.25 transition-colors duration-150 hover:text-foreground"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-external-link h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M15 3h6v6" />
                <path d="M10 14 21 3" />
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              </svg>
            </a>
          )}
        </span>
      )}
    </div>

    <p className="mx-auto mt-2 max-w-xl text-center text-[15px] leading-relaxed text-foreground/75">
      {project.tagline}
    </p>

    <div className="mt-3 flex flex-wrap items-center justify-center text-[13px] font-medium tracking-[0.12em]">
      <span className="flex flex-wrap items-center justify-center">
        {project.tech.map((item, i) => (
          <span key={item} className="flex items-center">
            {i > 0 && (
              <span aria-hidden="true" className="mx-2 text-terminal-dim">
                ·
              </span>
            )}
            <span className="text-foreground/90">{item.toLowerCase()}</span>
          </span>
        ))}
      </span>
    </div>

    {project.highlights.length > 0 && (
      <div className="pointer-events-auto mx-auto mt-8 max-w-2xl rounded-sm border border-border bg-card px-5 py-4 text-left transition-transform duration-300 ease-out hover:scale-105">
        <ul className="space-y-2.5">
          {project.highlights.map((feature) => (
            <li
              key={feature}
              className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground"
            >
              <span aria-hidden="true" className="shrink-0 text-terminal">
                ▸
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

export default ProjectDetails;
