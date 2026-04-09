import { useEffect } from "react";
import { Github, FileText, Mail } from "lucide-react";

interface RecruiterCardProps {
    onClose: () => void;
    onEmailClick?: () => void;
}

const RecruiterCard = ({ onClose, onEmailClick }: RecruiterCardProps) => {

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md border border-border rounded-sm bg-card shadow-lg"
                onClick={(e) => e.stopPropagation()}
            >
                {/* header */}
                <div className="px-5 pt-5 pb-4 border-b border-border">
                    <p className="text-[10px] text-terminal-dim mb-1">$ whoami</p>
                    <h2 className="text-base font-semibold text-foreground">
                        amit{" "}
                        <span className="text-terminal-dim font-normal text-sm">/ vyrx</span>
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                        mobile developer · tui tools · linux
                    </p>
                </div>

                <div className="px-5 py-4 space-y-4">
                    {/* building */}
                    <div>
                        <p className="text-[10px] text-terminal-dim mb-1.5">building</p>
                        <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
                            <span className="text-terminal text-xs">▸</span>
                            <span className="text-sm text-foreground">ooly</span>
                            <span className="text-[10px] text-muted-foreground/50">(app)</span>
                            <span className="text-xs text-muted-foreground/60">- journal for your readings</span>
                        </div>
                        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mt-1.5">
                            <span className="text-terminal text-xs">▸</span>
                            <span className="text-sm text-foreground">toofan</span>
                            <span className="text-[10px] text-muted-foreground/50">(tui)</span>
                            <span className="text-xs text-muted-foreground/60">- monkeytype alternative</span>
                        </div>
                    </div>

                    {/* notable projects */}
                    <div>
                        <p className="text-[10px] text-terminal-dim mb-1.5">notable</p>
                        <div className="space-y-1.5">
                            <a
                                href="https://github.com/vyrx-dev/symphony"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 group"
                            >
                                <Github className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                                <span className="text-sm text-foreground group-hover:text-terminal transition-colors duration-150">symphony</span>
                                <span className="text-xs text-muted-foreground">arch linux dotfiles</span>
                                <span className="text-xs text-terminal-dim ml-auto">
                                    ★ 420+
                                </span>
                            </a>
                            <a
                                href="https://github.com/vyrx-dev/sloat"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 group"
                            >
                                <Github className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                                <span className="text-sm text-foreground group-hover:text-terminal transition-colors duration-150">sloat</span>
                                <span className="text-xs text-muted-foreground">neovim terminal plugin</span>
                            </a>
                        </div>
                    </div>

                    {/* learning */}
                    <div>
                        <p className="text-[10px] text-terminal-dim mb-1.5">learning</p>
                        <p className="text-xs text-foreground">
                            flutter
                            <span className="text-terminal-dim mx-1">·</span>
                            cybersecurity
                        </p>
                    </div>

                    {/* reading — update manually */}
                    <div>
                        <p className="text-[10px] text-terminal-dim mb-1.5">reading</p>
                        <p className="text-xs text-foreground leading-snug">
                            the little prince
                            <span className="text-terminal-dim mx-1">·</span>
                            <span className="text-muted-foreground">antoine de saint-exupéry</span>
                        </p>
                    </div>
                </div>

                {/* action buttons */}
                <div className="px-5 py-4 flex flex-wrap gap-2 border-t border-border">
                    <a
                        href="/resume.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-border rounded-sm text-muted-foreground hover:text-terminal hover:border-terminal/30 transition-colors duration-150"
                    >
                        <FileText className="w-3 h-3" />
                        resume
                    </a>
                    <a
                        href="#hire"
                        onClick={() => {
                            onClose();
                            if (onEmailClick) onEmailClick();
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-border rounded-sm text-muted-foreground hover:text-terminal hover:border-terminal/30 transition-colors duration-150"
                    >
                        <Mail className="w-3 h-3" />
                        email
                    </a>
                </div>
            </div>
        </div>
    );
};

export default RecruiterCard;
