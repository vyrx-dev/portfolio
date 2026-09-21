import { Link, useLocation } from "react-router-dom";

const NAV = [
  { to: "/projects", label: "projects" },
  { to: "/blog", label: "blog" },
  { to: "/gears", label: "gears" },
] as const;

const NavBar = () => {
  const { pathname } = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <nav className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
        <Link
          to="/"
          className="text-terminal terminal-glow text-sm font-semibold tracking-wider shrink-0 hover:opacity-80 transition-opacity"
        >
          amit
        </Link>
        <div className="flex items-center gap-2.5 sm:gap-4 overflow-x-auto scrollbar-none">
          {NAV.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-xs transition-colors duration-150 whitespace-nowrap ${pathname === link.to
                ? "text-terminal terminal-glow"
                : "text-muted-foreground hover:text-foreground"
                }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
