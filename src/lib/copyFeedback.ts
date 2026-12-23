import { site } from "../config/site";

const feedback = document.querySelector<HTMLElement>("#copy-feedback")!;
const emailButton = document.querySelector<HTMLButtonElement>("#copy-email");
let reset: number;

export async function copyText(kind: "email" | "link") {
  const email = kind === "email";
  if (emailButton) delete emailButton.dataset.copied;
  try {
    await navigator.clipboard.writeText(email ? site.email : location.href);
    feedback.textContent = email ? "Email copied" : "Link copied";
    delete feedback.dataset.tone;
    if (email && emailButton) emailButton.dataset.copied = "true";
  } catch {
    const address = email && document.querySelector('#hire a[href^="mailto:"]');
    if (address) window.getSelection()?.selectAllChildren(address);
    feedback.textContent = address
      ? "Email selected. Use your device’s copy command."
      : "Copy failed";
    feedback.dataset.tone = "error";
  }
  clearTimeout(reset);
  reset = window.setTimeout(() => {
    feedback.textContent = "";
    delete feedback.dataset.tone;
    if (emailButton) delete emailButton.dataset.copied;
  }, 2000);
}
