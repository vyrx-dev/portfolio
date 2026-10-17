import { useState } from "react";
import RecruiterCard from "@/components/RecruiterCard";

const RecruiterModal = () => {
  const [showRecruiterCard, setShowRecruiterCard] = useState(false);

  const triggerHireHighlight = () => {
    window.dispatchEvent(new Event("hire-highlight"));
  };

  return (
    <>
      <button
        onClick={() => setShowRecruiterCard(true)}
        className="flex items-center justify-center px-3 h-[26px] text-[11px] font-medium tracking-wide border border-border rounded-[3px] text-foreground/80 bg-card/50 shadow-sm cursor-pointer hover:border-terminal/40 hover:text-foreground transition-colors duration-150"
        title="recruiter summary"
      >
        tl;dr
      </button>

      {showRecruiterCard && (
        <RecruiterCard
          onClose={() => setShowRecruiterCard(false)}
          onEmailClick={triggerHireHighlight}
        />
      )}
    </>
  );
};

export default RecruiterModal;
