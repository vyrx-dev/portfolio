interface TabOption {
  id: string;
  label: string;
}

interface TabSwitcherProps {
  tabs: TabOption[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}

export default function TabSwitcher({ tabs, active, onChange, className = "mb-8" }: TabSwitcherProps) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {tabs.map((tab, i) => (
        <>
          {i > 0 && <span className="text-border mx-1">/</span>}
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`px-3 py-1 text-xs border rounded-sm transition-colors duration-150 ${
              active === tab.id
                ? "bg-card text-terminal border-terminal/30"
                : "text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        </>
      ))}
    </div>
  );
}
