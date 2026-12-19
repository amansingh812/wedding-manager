"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navLinks } from "./nav";
import { MenuIcon } from "./icons";
import WhatsAppButton from "./WhatsAppButton";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);
  return (
    <header className="s-header">
      <div className="s-wrap s-header-in">
        <Link className="s-logo" href="/">
          PlanMy<span>Marriage</span>
        </Link>
        <nav className="s-nav" aria-label="Main">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} aria-current={current(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <WhatsAppButton label="WhatsApp us" />
        <button
          type="button"
          className="s-menu-btn"
          aria-expanded={open}
          aria-controls="s-mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <MenuIcon open={open} />
        </button>
      </div>
      <nav id="s-mobile-nav" className="s-mobile-nav" data-open={open} aria-label="Main">
        {navLinks.map((l) => (
          <Link key={l.href} href={l.href} aria-current={current(l.href)}>
            {l.label}
          </Link>
        ))}
        <WhatsAppButton label="Chat on WhatsApp" />
      </nav>
    </header>
  );
}
