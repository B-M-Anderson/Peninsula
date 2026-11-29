"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { FileText, Menu, Moon, Search, Sun, X } from "lucide-react";
import { usePathname } from "next/navigation";
import Mark from "./brand/Mark";
import { RESUME_PATH, SITE_NAME } from "../data/site";
import { Button } from "./ui";
import { THEME_COLOR, readTheme, serverTheme, subscribeTheme, toggleTheme } from "../lib/theme";
import { OPEN_PALETTE_EVENT } from "./CommandPalette";
import { NodeDot } from "./NodeStatus";

// The mark and name also lead home; Home is listed too so it is never a guess.
const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/posts", label: "Posts" },
  { href: "/about", label: "About" },
  { href: "/chess", label: "JewelBot" },
  { href: "/contact", label: "Contact" },
];

// Phone-width store, so the hide-on-scroll behaviour follows the viewport if it
// is resized or rotated rather than whatever it was on first paint.
// Below this the links move into the Menu button (Tailwind's `md`).
const PHONE_QUERY = "(max-width: 767px)";
function subscribePhone(cb: () => void) {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const readPhone = () => window.matchMedia(PHONE_QUERY).matches;

export default function Navbar() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, serverTheme);
  const dark = theme === "dark";
  const phone = useSyncExternalStore(subscribePhone, readPhone, () => false);

  const [tucked, setTucked] = useState(false);
  const pathname = usePathname();
  // The phone menu, remembered against the page it was opened on, so following
  // a link closes it without an effect.
  const [menuOn, setMenuOn] = useState<string | null>(null);
  const menuOpen = phone && menuOn === pathname;
  // Only a phone ever hides the bar; wider viewports keep it pinned.
  const hidden = phone && tucked;

  // Keep the <html> ground class and the theme-color meta in sync at runtime
  // (toggle or OS change).
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("dark", dark);
    html.classList.toggle("light", !dark);
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
      m.content = dark ? THEME_COLOR.dark : THEME_COLOR.light;
    });
  }, [dark]);

  // On phones the bar tucks away while scrolling down and returns on the first
  // scroll up, giving the small screen back. Wider viewports keep it pinned.
  useEffect(() => {
    if (!phone) return;
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        // Ignore tiny jitters (rubber-banding, address-bar resize) so the bar
        // doesn't flicker.
        if (y < 20) setTucked(false);
        else if (Math.abs(y - lastY) > 6) setTucked(y > lastY);
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [phone, pathname]);

  // Toggle sets an explicit override (persisted); clearing it would fall back to
  // the browser preference again.

  return (
    <header
      inert={hidden && !menuOpen}
      data-long=""
      className={`md-site-header fixed top-0 left-0 w-full z-50 transition-[opacity,transform,background-color,border-color,color] duration-300 ease-in-out ${
        hidden && !menuOpen ? "opacity-0 -translate-y-full" : "opacity-100 translate-y-0"
      }`}
      style={{
        background: "color-mix(in srgb, var(--surface-page) 88%, transparent)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        borderBottom: "1px solid var(--border-subtle)",
        color: "var(--text-body)",
      }}
    >
      <nav aria-label="Primary" className="flex justify-between items-center gap-3 px-4 sm:px-6 py-2.5">
        {/* Left: mark + name */}
        <Link href="/" className="flex items-center gap-2.5 min-w-0 flex-shrink-0 rounded-sm">
          <Mark size={26} />
          {/* The name is the link's accessible name at every width; it's written out only on wide screens */}
          <span className="sr-only lg:hidden">{SITE_NAME}</span>
          <span
            className="hidden lg:block whitespace-nowrap"
            style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", letterSpacing: "-0.015em", color: "var(--text-strong)" }}
          >
            {SITE_NAME}
          </span>
        </Link>

        {/* Links + toggle. On narrow screens the links scroll horizontally between
            the pinned identity (left) and the toggle (right). */}
        <div className="flex items-center gap-2 lg:gap-4 min-w-0">
          <ul className="hidden md:flex gap-1 lg:gap-2 items-center min-w-0 m-0 p-0 list-none" style={{ fontFamily: "var(--font-body)", fontSize: "var(--text-sm)" }}>
            {links.map(({ href, label }) => {
              const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href} className="flex-shrink-0">
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className="md-nav-link block whitespace-nowrap px-2 py-2 rounded-sm"
                  >
                    {label}
                    {href === "/ask" ? <NodeDot withLabel /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* The resume is one click from every page on anything wider than a phone */}
          <span className="hidden md:block flex-shrink-0">
            <Button size="sm" variant="secondary" href={RESUME_PATH} newTab iconLeft={<FileText size={13} />}>
              Resume
            </Button>
          </span>

          {/* Phones: JewelBot is its logo in the bar instead of a line in the menu. */}
          <Link href="/chess" aria-label="JewelBot" aria-current={pathname === "/chess" || pathname.startsWith("/chess/") ? "page" : undefined} className="nav-jewel md:hidden flex-shrink-0 grid place-items-center -my-1">
            <span aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb-light" src="/thumbnails/jewel.png" alt="" width={30} height={30} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb-dark" src="/thumbnails/jewel-dark.png" alt="" width={30} height={30} />
            </span>
          </Link>

          {/* The command prompt: jump to any page or project, or run a command.
              Also opens with Ctrl/Cmd+K. */}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
            aria-label="Open the command prompt"
            aria-keyshortcuts="Control+K Meta+K"
            className="md-theme-btn flex-shrink-0 grid place-items-center -my-1"
            style={{ width: 44, height: 44, borderRadius: "var(--radius-sm)" }}
          >
            <Search size={17} aria-hidden />
          </button>

          {/* Ground toggle — overrides the browser preference; always pinned.
              The label is the same in both grounds so the server's markup never
              has to guess which one the visitor is in; CSS shows the right icon. */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark mode"
            className="md-theme-btn flex-shrink-0 grid place-items-center -my-1"
            style={{ width: 44, height: 44, borderRadius: "var(--radius-sm)" }}
          >
            <span className="md-theme-icon" data-icon="sun"><Sun size={17} aria-hidden /></span>
            <span className="md-theme-icon" data-icon="moon"><Moon size={17} aria-hidden /></span>
          </button>

          {/* Phones: the links live behind one Menu button. */}
          <button
            type="button"
            onClick={() => setMenuOn(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="nav-sheet"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="md-theme-btn md:hidden flex-shrink-0 grid place-items-center -my-1"
            style={{ width: 44, height: 44, borderRadius: "var(--radius-sm)" }}
          >
            {menuOpen ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
          </button>
        </div>
      </nav>
      {menuOpen ? (
        <div id="nav-sheet" className="nav-sheet md:hidden">
          <ul>
            {links.filter(({ href }) => href !== "/chess").map(({ href, label }) => {
              const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link href={href} aria-current={active ? "page" : undefined} className="nav-sheet-link" onClick={() => setMenuOn(null)}>
                    {label}
                    {href === "/ask" ? <NodeDot withLabel /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div style={{ marginTop: "var(--space-5)" }}>
            <Button variant="primary" href={RESUME_PATH} newTab iconLeft={<FileText size={15} />}>
              Resume (PDF)
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
