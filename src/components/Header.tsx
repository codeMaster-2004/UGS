import { useEffect, useState } from "react";
import { business, copy, features, type Lang } from "../content";
import { useLang } from "../i18n";
import { IconClose, IconMenu } from "./ui";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-2xl font-bold tracking-tight ${className}`}>
      <span aria-hidden="true" className="inline-block h-4 w-4 rotate-45 rounded-[3px] bg-accent" />
      {business.name}
    </span>
  );
}

function LangSwitch() {
  const { lang, setLang, t } = useLang();
  if (!features.languageToggle) return null;
  return (
    <div role="group" aria-label={t.nav.language} className="flex rounded-full border-2 border-ink p-0.5 text-sm font-semibold">
      {(Object.keys(copy) as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`min-h-9 rounded-full px-3 ${lang === l ? "bg-ink text-paper" : "text-ink"}`}
        >
          {copy[l].langLabel}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#services", label: t.nav.services },
    { href: "#projects", label: t.nav.projects },
    { href: "#about", label: t.nav.about },
    { href: "#contact", label: t.nav.contact },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 h-(--header-h) border-b border-line/80 bg-ground/85 backdrop-blur-md">
      <div className="container-x flex h-full items-center justify-between gap-6">
        <a href="#top" className="rounded" aria-label={`${business.name} — home`}>
          <Wordmark />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="font-medium text-ink/80 transition-colors hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <LangSwitch />
          <a href="#contact" className="btn-accent min-h-11 px-5">
            {t.nav.getQuote}
          </a>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <a href="#contact" className="btn-accent min-h-11 px-4 text-sm">
            {t.nav.getQuote}
          </a>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-b border-line bg-ground md:hidden">
          <ul className="container-x flex flex-col py-3">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block py-3 font-display text-xl font-semibold">
                  {l.label}
                </a>
              </li>
            ))}
            {features.languageToggle && (
              <li className="py-3">
                <LangSwitch />
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
