import { lazy, Suspense, useState } from "react";
import { Send } from "lucide-react";
import { contactLinks } from "../data/contact";
import { iconRegistry } from "../lib/iconRegistry";
import PixelSpace from "./PixelSpace";

const StatusTicketModal = lazy(() => import("./StatusTicketModal"));

export default function ContactSection() {
  const [ticketOpen, setTicketOpen] = useState(false);

  return (
    <footer className="editorial-section editorial-footer" id="contact" tabIndex={-1}>
      <PixelSpace scene="footer" />
      <span className="editorial-footer-wordmark" aria-hidden="true">Rocket Puncher</span>
      <div className="editorial-container">
        <h2>Contact</h2>
        <button type="button" className="editorial-inquiry" onClick={() => setTicketOpen(true)}>
          <Send size={16} aria-hidden="true" /> Send an inquiry
        </button>
        <nav aria-label="Contact links">
          {contactLinks.map(({ id, link, platform, iconKey }) => {
            const Icon = iconRegistry[iconKey];
            return <a key={id} href={link}><Icon size={17} aria-hidden="true" />{platform}</a>;
          })}
        </nav>
      </div>
      {ticketOpen && (
        <Suspense fallback={null}>
          <StatusTicketModal open onClose={() => setTicketOpen(false)} />
        </Suspense>
      )}
    </footer>
  );
}
