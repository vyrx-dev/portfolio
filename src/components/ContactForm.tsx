import { useState } from "react";
import type { SubmitEvent } from "react";

const HIRE_EMAIL = "theamit.969@gmail.com";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ContactForm = () => {
  const [hireEmail, setHireEmail] = useState({
    subject: "",
    body: "",
    email: "",
  });
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<"idle" | "success" | "error">("idle");
  const [emailError, setEmailError] = useState("");

  const resetStatus = () => {
    setEmailStatus("idle");
    setEmailError("");
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (sendingEmail) return;
    if (!hireEmail.body.trim()) return;

    const emailVal = hireEmail.email.trim();
    if (!emailVal) {
      setEmailError("please add your email so I can reply");
      setEmailStatus("idle");
      return;
    }
    if (!EMAIL_PATTERN.test(emailVal)) {
      setEmailError("not a valid email address");
      setEmailStatus("idle");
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

  const statusMessage = emailError
    ? emailError
    : emailStatus === "success"
      ? "email sent successfully!"
      : emailStatus === "error"
        ? "something went wrong — please try again"
        : "";

  return (
    <section
      id="hire"
      className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 scroll-mt-24 [&:target>form]:border-terminal [&:target>form]:shadow-[0_0_15px_rgba(184,197,114,0.12)]"
    >
      <p className="text-xs text-muted-foreground mb-6">
        <span className="text-terminal">$</span> cat hire.me
      </p>
      <form
        onSubmit={handleSubmit}
        className="border rounded-sm border-border transition-colors duration-500"
      >
        <div className="px-4 py-2 border-b border-border flex items-center gap-2 text-sm min-w-0">
          <span className="text-terminal-aqua w-16 flex-shrink-0">to:</span>
          <span className="text-foreground break-all text-xs sm:text-sm">{HIRE_EMAIL}</span>
        </div>
        <div className="px-4 py-2 border-b border-border flex items-center gap-2 text-sm">
          <label
            htmlFor="contact-email"
            className="text-terminal-aqua w-16 flex-shrink-0 text-xs sm:text-sm"
          >
            from:
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={254}
            value={hireEmail.email}
            onChange={(e) => {
              setHireEmail((prev) => ({ ...prev, email: e.target.value }));
              resetStatus();
            }}
            aria-invalid={emailError ? true : undefined}
            aria-describedby="contact-status"
            placeholder="you@example.com"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 placeholder:italic outline-none focus:outline-none focus-visible:outline-none"
          />
        </div>
        <div className="px-4 py-2 border-b border-border flex items-center gap-2 text-sm">
          <label
            htmlFor="contact-subject"
            className="text-terminal-aqua w-16 flex-shrink-0 text-xs sm:text-sm"
          >
            subject:
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            autoComplete="off"
            maxLength={200}
            value={hireEmail.subject}
            onChange={(e) => {
              setHireEmail((prev) => ({ ...prev, subject: e.target.value }));
              resetStatus();
            }}
            placeholder="What's this about?"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 placeholder:italic outline-none focus:outline-none focus-visible:outline-none"
          />
        </div>
        <div className="px-4 py-3 flex flex-col gap-3">
          <label htmlFor="contact-message" className="sr-only">
            message
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            autoComplete="off"
            maxLength={5000}
            value={hireEmail.body}
            onChange={(e) => {
              setHireEmail((prev) => ({ ...prev, body: e.target.value }));
              resetStatus();
            }}
            aria-describedby="contact-status"
            placeholder="We found your profile and have an opportunity that matches your stack..."
            rows={4}
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 placeholder:italic resize-none leading-relaxed outline-none focus:outline-none focus-visible:outline-none"
          />
          <div className="flex items-center justify-between mt-1">
            <p
              id="contact-status"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`text-xs min-h-4 ${
                emailStatus === "success"
                  ? "text-terminal"
                  : emailStatus === "error" || emailError
                    ? "text-terminal-red"
                    : ""
              }`}
            >
              {statusMessage}
            </p>
            <button
              type="submit"
              disabled={sendingEmail || !hireEmail.body.trim()}
              className="text-xs text-muted-foreground hover:text-terminal transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {sendingEmail ? "sending..." : "send"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};

export default ContactForm;
