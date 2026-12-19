import Link from "next/link";
import { studio } from "@/config/studio";
import { footerLinks } from "./nav";

export default function Footer() {
  return (
    <footer className="s-footer">
      <div className="s-wrap">
        <div className="s-footer-grid">
          <div className="s-footer-brand">
            <Link className="s-logo" href="/">
              PlanMy<span style={{ color: "var(--haldi)" }}>Marriage</span>
            </Link>
            <p>Hand-painted, animated wedding invitations for Indian families, with a named link for every guest family.</p>
          </div>
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4>{group}</h4>
              <ul>
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="s-footer-bottom">
          <span>© {new Date().getFullYear()} {studio.name} · Made in India</span>
          <a href={`https://www.instagram.com/${studio.instagram}/`} target="_blank" rel="noopener noreferrer">
            Instagram @{studio.instagram}
          </a>
        </div>
      </div>
    </footer>
  );
}
