import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Github, FileText, Mail, Calendar } from "lucide-react";
import StarCounter from "@/components/StarCounter";

interface RecruiterCardProps {
    onClose: () => void;
    onEmailClick?: () => void;
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const RecruiterCard = ({ onClose, onEmailClick }: RecruiterCardProps) => {
    const mounted = useSyncExternalStore(
        emptySubscribe,
        getClientSnapshot,
        getServerSnapshot,
    );

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose]);

    if (!mounted) return null;

    return createPortal(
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
                        amit
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                        backend engineer · terminal tools · mobile apps
                    </p>
                </div>

                <div className="px-5 py-4 space-y-4">
                    {/* building */}
                    <div>
                        <p className="text-[10px] text-terminal-dim mb-1.5">building</p>
                        <p className="text-xs text-foreground">
                            <span className="text-terminal">▸ </span>
                            <a
                                href="https://github.com/vyrx-dev/tarang.git"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-foreground hover:text-terminal transition-colors cursor-pointer"
                            >
                                tarang
                            </a>
                            <span className="text-muted-foreground/50"> (tui)</span>
                            <span className="text-muted-foreground/60"> — effects library for tui</span>
                        </p>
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
                                <span className="text-xs text-muted-foreground">my linux setup (old)</span>
                                <StarCounter 
                                    url="https://github.com/vyrx-dev/symphony" 
                                    icon="★" 
                                    className="text-xs text-terminal-dim ml-auto" 
                                />
                            </a>
                            <a
                                href="https://github.com/vyrx-dev/toofan"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 group"
                            >
                                <Github className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                                <span className="text-sm text-foreground group-hover:text-terminal transition-colors duration-150">toofan</span>
                                <span className="text-xs text-muted-foreground">monkeytype for terminal</span>
                                <StarCounter 
                                    url="https://github.com/vyrx-dev/toofan" 
                                    icon="★" 
                                    className="text-xs text-terminal-dim ml-auto" 
                                />
                            </a>
                        </div>
                    </div>

                    {/* learning */}
                    <div>
                        <p className="text-[10px] text-terminal-dim mb-1.5">learning</p>
                        <p className="text-xs text-foreground">
                            backend system design
                        </p>
                    </div>

                    {/* reading — update manually */}
                    <div>
                        <p className="text-[10px] text-terminal-dim mb-1.5">reading</p>
                        <p className="text-xs text-foreground leading-snug">
                            designing data-intensive applications
                            <span className="text-terminal-dim mx-1">·</span>
                            <span className="text-muted-foreground">martin kleppmann</span>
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
                    <a
                        href="https://cal.com/amitwt"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-border rounded-sm text-muted-foreground hover:text-terminal hover:border-terminal/30 transition-colors duration-150"
                    >
                        <Calendar className="w-3 h-3" />
                        book a call
                    </a>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default RecruiterCard;
