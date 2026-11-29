import { usePersona } from "../context/persona";
import { contactLinks } from "../data/contact";
import { iconRegistry } from "../lib/iconRegistry";
import favicon from "../assets/favicon.png";
import IdentitySwitch from "./IdentitySwitch";

export default function ContactSection() {
  const { identity } = usePersona();

  return (
    <footer className="github-footer github-footer--bleed">
      <div className="github-footer-inner">
        <div className="github-footer-brand"><img src={favicon} alt={identity.name} className="github-footer-favicon" /><span>© {new Date().getFullYear()} <IdentitySwitch showHint={false} /></span></div>
        <nav className="github-footer-links" aria-label="Contact links">
          {contactLinks.map((contact) => {
            const Icon = iconRegistry[contact.iconKey];
            return (
              <a
                key={contact.id}
                href={contact.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={contact.platform}
                title={contact.platform}
              >
                <Icon size={16} aria-hidden="true" />
                <span className="github-footer-link-label">{contact.platform}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}
