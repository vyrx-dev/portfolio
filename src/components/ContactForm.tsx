import { useEffect, useState } from "react";

const HIRE_EMAIL = "theamit.969@gmail.com";

const ContactForm = () => {
  const [hireEmail, setHireEmail] = useState({
    subject: "",
    body: "",
    email: "",
  });
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<"idle" | "success" | "error">("idle");
  const [emailError, setEmailError] = useState("");
  const [highlightHire, setHighlightHire] = useState(false);

  useEffect(() => {
    const triggerHireHighlight = () => {
      setHighlightHire(true);
      setTimeout(() => {
        setHighlightHire(false);
      }, 800);
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('a[href="#hire"]')) triggerHireHighlight();
    };

    window.addEventListener("hire-highlight", triggerHireHighlight);
    document.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("hire-highlight", triggerHireHighlight);
      document.removeEventListener("click", handleClick);
    };
  }, []);

  const handleSendEmail = async () => {
    if (!hireEmail.body.trim()) return;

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
    <section id="hire" className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
      <p className="text-xs text-muted-foreground mb-6">
        <span className="text-terminal">$</span> cat hire.me
      </p>
      <div className={`border rounded-sm transition-colors duration-500 ${highlightHire ? "border-terminal" : "border-border"}`}>
        <div className="px-4 py-2 border-b border-border flex items-center gap-2 text-sm min-w-0">
          <span className="text-terminal-aqua w-16 flex-shrink-0">to:</span>
          <span className="text-foreground break-all text-xs sm:text-sm">{HIRE_EMAIL}</span>
        </div>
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
  );
};

export default ContactForm;
