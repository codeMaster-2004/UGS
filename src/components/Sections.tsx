import { useEffect, useRef, useState } from "react";
import { business, isPlaceholder, projectImages, stats } from "../content";
import { useCopy } from "../i18n";
import { useReducedMotion } from "../hooks";
import { Eyebrow, Ph } from "./ui";

// ── Services ────────────────────────────────────────────────────────────────
export function Services() {
  const t = useCopy().services;
  return (
    <section id="services" aria-labelledby="services-title" className="bg-paper py-20 sm:py-28">
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <h2 id="services-title" className="heading-section mt-4">
              {t.title}
            </h2>
          </div>
          <p className="max-w-md text-lg text-muted md:justify-self-end">
            <Ph>{t.intro}</Ph>
          </p>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.items.map((s, i) => (
            <li key={i} className="group relative flex min-h-64 flex-col rounded-2xl border border-line bg-ground p-6 transition-colors hover:border-ink">
              <span aria-hidden="true" className="font-display text-5xl font-bold text-ink/50 transition-colors group-hover:text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-auto pt-10 font-display text-2xl font-bold">
                <Ph>{s.title}</Ph>
              </h3>
              <p className="mt-2 text-muted">
                <Ph>{s.text}</Ph>
              </p>
              <span aria-hidden="true" className="absolute top-6 right-6 h-3 w-3 rotate-45 bg-accent" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── Projects ────────────────────────────────────────────────────────────────
export function Projects() {
  const t = useCopy().projects;
  return (
    <section id="projects" aria-labelledby="projects-title" className="py-20 sm:py-28">
      <div className="container-x">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="projects-title" className="heading-section">
            {t.title}
          </h2>
          <p className="max-w-md text-lg text-muted">
            <Ph>{t.intro}</Ph>
          </p>
        </div>
        <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((p, i) => {
            const img = projectImages[i];
            return (
              <li key={i}>
                <article>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                    {img ? (
                      <img src={img.startsWith("/") ? import.meta.env.BASE_URL + img.slice(1) : img} alt={p.name} loading="lazy" decoding="async" width={800} height={600} className="h-full w-full object-cover" />
                    ) : (
                      <div className="photo-ph flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                        <span className="rounded-full bg-paper px-3 py-1 font-display text-sm font-semibold">{t.placeholderImage}</span>
                        <span className="font-mono text-xs text-muted">projectImages[{i}] in src/content.ts</span>
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-full bg-accent px-3 py-1 font-display text-xs font-bold text-ink">
                      <span className="sr-only">{t.labels.type}: </span>
                      <Ph>{p.type}</Ph>
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">
                    <Ph>{p.name}</Ph>
                  </h3>
                  <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                    <div className="flex gap-1.5">
                      <dt>{t.labels.location}:</dt>
                      <dd className="font-medium text-ink">
                        <Ph>{p.location}</Ph>
                      </dd>
                    </div>
                    <div className="flex gap-1.5">
                      <dt>{t.labels.year}:</dt>
                      <dd className="font-medium text-ink">
                        <Ph>{p.year}</Ph>
                      </dd>
                    </div>
                  </dl>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// ── Why UGS: count-up stats ─────────────────────────────────────────────────
function Counter({ value, suffix, display }: { value: number | null; suffix: string; display: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (value === null) return;
    if (reduced) return setN(value);
    const el = ref.current!;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1600;
        const tick = (now: number) => {
          const k = Math.min(1, (now - start) / dur);
          setN(Math.round(value * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, reduced]);

  if (value === null) {
    return (
      <span ref={ref} className="text-2xl sm:text-3xl">
        <Ph>{display}</Ph>
      </span>
    );
  }
  return (
    <span ref={ref}>
      {/* Screen readers get the final number, not every intermediate frame. */}
      <span aria-hidden="true">
        {n.toLocaleString("en-IN")}
        {suffix && <span className="text-accent">{suffix}</span>}
      </span>
      <span className="sr-only">
        {value.toLocaleString("en-IN")}
        {suffix}
      </span>
    </span>
  );
}

export function WhyUs() {
  const t = useCopy().why;
  return (
    <section id="why" aria-labelledby="why-title" className="bg-ink py-20 text-paper sm:py-28">
      <div className="container-x">
        <p className="flex items-center gap-3 font-display text-sm font-semibold tracking-[0.14em] text-paper/75 uppercase before:inline-block before:h-[3px] before:w-8 before:bg-accent">
          {t.eyebrow}
        </p>
        <h2 id="why-title" className="heading-section mt-4">
          {t.title}
        </h2>
        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-paper/15 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-col-reverse gap-3 bg-ink p-6 sm:p-8">
              <dt className="text-paper/75">
                <Ph>{t.labels[i]}</Ph>
              </dt>
              <dd className="font-display text-5xl font-bold tracking-tight tabular-nums sm:text-6xl">
                <Counter {...s} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// ── About ───────────────────────────────────────────────────────────────────
export function About() {
  const t = useCopy().about;
  return (
    <section id="about" aria-labelledby="about-title" className="bg-paper py-20 sm:py-28">
      <div className="container-x grid gap-8 md:grid-cols-[2fr_3fr] md:gap-16">
        <div>
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h2 id="about-title" className="heading-section mt-4">
            {t.title}
          </h2>
        </div>
        <div className="md:pt-12">
          <p className="text-xl leading-relaxed text-ink/85 sm:text-2xl">
            <Ph>{t.body}</Ph>
          </p>
          {!isPlaceholder(business.foundedYear) && <p className="mt-6 text-muted">Est. {business.foundedYear}</p>}
        </div>
      </div>
    </section>
  );
}
