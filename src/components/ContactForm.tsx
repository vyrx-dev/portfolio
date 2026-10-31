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
      className="mx-auto w-full max-w-4xl scroll-mt-24 px-4 py-6 sm:px-6 [&:target>form]:border-terminal [&:target>form]:shadow-[0_0_15px_rgba(184,197,114,0.12)]"
    >
      <p className="mb-6 text-xs text-muted-foreground">
        <span className="text-terminal">$</span> cat hire.me
      </p>
      <form
        onSubmit={handleSubmit}
        className="rounded-sm border border-border transition-colors duration-500"
      >
        <div className="flex min-w-0 items-center gap-2 border-b border-border px-4 py-2 text-sm">
          <span className="w-16 flex-shrink-0 text-terminal-aqua">to:</span>
          <span className="text-xs break-all text-foreground sm:text-sm">{HIRE_EMAIL}</span>
        </div>
        <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-sm">
          <label
            htmlFor="contact-email"
            className="w-16 flex-shrink-0 text-xs text-terminal-aqua sm:text-sm"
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
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50 placeholder:italic focus:outline-none focus-visible:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-sm">
          <label
            htmlFor="contact-subject"
            className="w-16 flex-shrink-0 text-xs text-terminal-aqua sm:text-sm"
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
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/50 placeholder:italic focus:outline-none focus-visible:outline-none"
          />
        </div>
        <div className="flex flex-col gap-3 px-4 py-3">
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
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/50 placeholder:italic focus:outline-none focus-visible:outline-none"
          />
          <div className="mt-1 flex items-center justify-between">
            <p
              id="contact-status"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`min-h-4 text-xs ${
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
              className="cursor-pointer text-xs text-muted-foreground transition-colors duration-150 hover:text-terminal disabled:cursor-not-allowed disabled:opacity-40"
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
