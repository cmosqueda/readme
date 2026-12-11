import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { contactLinks } from "../data/contact";

type Props = { open: boolean; onClose: () => void };
const email = contactLinks.find((contact) => contact.iconKey === "email")?.value ?? "";

export default function StatusTicketModal({ open, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const description = useId();
  const [draft, setDraft] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  useLayoutEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  if (!open) return null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = String(form.get("subject")).trim();
    const message = String(form.get("message")).trim();
    const body = `${message}\n\n${String(form.get("name")).trim()}\n${String(form.get("email")).trim()}`;
    setDraft(`To: ${email}\nSubject: ${subject}\n\n${body}`);
    setCopyStatus("");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyStatus("Draft copied.");
    } catch {
      setCopyStatus("Select and copy the message from the form.");
    }
  }

  return createPortal(
    <dialog
      ref={dialog}
      className="inquiry-dialog"
      aria-labelledby={title}
      aria-describedby={description}
      onClose={() => { setDraft(""); setCopyStatus(""); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) {
          dialog.current?.close();
        }
      }}
    >
      <header className="inquiry-heading">
        <div>
          <h2 id={title}>Send an inquiry</h2>
          <p id={description}>Open a draft in your email app.</p>
        </div>
        <button type="button" className="inquiry-close" aria-label="Close inquiry" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <form className="inquiry-form" onSubmit={submit}>
        <div className="inquiry-identity">
          <label>Name<input name="name" autoComplete="name" required /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        </div>
        <label>Subject<input name="subject" required /></label>
        <label>Message<textarea name="message" rows={4} required /></label>
        <div className="inquiry-actions">
          {draft && <button type="button" className="inquiry-copy" onClick={copyDraft}>Copy draft</button>}
          <button type="submit" className="inquiry-submit">Open email draft</button>
        </div>
        {draft && <p role="status">{copyStatus || "Use Copy draft if your email app didn’t open."}</p>}
      </form>
    </dialog>,
    document.body,
  );
}
