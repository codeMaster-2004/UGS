import { useState, type FormEvent, type ReactNode } from "react";
import { business, whatsappLink } from "../content";
import { useCopy } from "../i18n";
import { Wordmark } from "./Header";
import { Eyebrow, IconMail, IconPhone, IconPin, IconWhatsApp, Ph } from "./ui";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-ink">
        {icon}
      </span>
      <div>
        <p className="text-sm font-medium text-muted">{label}</p>
        <div className="mt-0.5 text-lg font-semibold">{children}</div>
      </div>
    </li>
  );
}

function EnquiryForm() {
  const t = useCopy();
  const f = t.contact.form;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");

  // No backend: build a WhatsApp message and open click-to-chat with it pre-filled.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const lines = [f.greeting, "", `${f.lineName}: ${name.trim()}`];
    if (phone.trim()) lines.push(`${f.linePhone}: ${phone.trim()}`);
    if (service) lines.push(`${f.lineService}: ${service}`);
    if (message.trim()) lines.push(`${f.lineMessage}: ${message.trim()}`);
    window.open(whatsappLink(lines.join("\n")), "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-paper p-6 sm:p-8" aria-labelledby="enquiry-title">
      <h3 id="enquiry-title" className="font-display text-2xl font-bold">
        {f.title}
      </h3>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="f-name" className="mb-1.5 block font-medium">
            {f.name}
          </label>
          <input id="f-name" className="field" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="f-phone" className="mb-1.5 block font-medium">
            {f.phone}
          </label>
          <input id="f-phone" className="field" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-service" className="mb-1.5 block font-medium">
            {f.service}
          </label>
          <select id="f-service" className="field" value={service} onChange={(e) => setService(e.target.value)}>
            <option value="">{f.servicePlaceholder}</option>
            {t.services.items.map((s) => (
              <option key={s.title} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value={f.other}>{f.other}</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="f-message" className="mb-1.5 block font-medium">
            {f.message}
          </label>
          <textarea id="f-message" className="field min-h-32" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
      </div>
      <button type="submit" className="btn-accent mt-6 w-full sm:w-auto">
        <IconWhatsApp width={20} height={20} />
        {f.submit}
      </button>
      <p className="mt-3 text-sm text-muted">{f.note}</p>
    </form>
  );
}

export function Contact() {
  const t = useCopy();
  const c = t.contact;
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-20 sm:py-28">
      <div className="container-x">
        <Eyebrow>{c.eyebrow}</Eyebrow>
        <h2 id="contact-title" className="heading-section mt-4">
          {c.title}
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">{c.intro}</p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[2fr_3fr]">
          <div className="flex flex-col gap-8">
            <ul className="flex flex-col gap-6">
              <Row icon={<IconPhone width={20} height={20} />} label={c.phone}>
                <a href={`tel:${business.phoneHref}`} className="underline-offset-4 hover:underline">
                  <Ph>{business.phoneDisplay}</Ph>
                </a>
              </Row>
              <Row icon={<IconWhatsApp width={22} height={22} />} label={c.whatsapp}>
                <a href={whatsappLink(t.whatsappDefaultMessage)} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  {c.whatsappCta}
                </a>
              </Row>
              <Row icon={<IconMail width={20} height={20} />} label={c.email}>
                <a href={`mailto:${business.email}`} className="break-all underline-offset-4 hover:underline">
                  <Ph>{business.email}</Ph>
                </a>
              </Row>
              <Row icon={<IconPin width={20} height={20} />} label={c.address}>
                <address className="not-italic">
                  <Ph>{business.address}</Ph>
                </address>
              </Row>
            </ul>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-line">
              {business.mapEmbedUrl ? (
                <iframe
                  src={business.mapEmbedUrl}
                  title={c.mapTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                  allowFullScreen
                />
              ) : (
                <div className="photo-ph grid h-full w-full place-items-center p-6 text-center">
                  <span className="ph px-2 font-medium">{c.mapPlaceholder}</span>
                </div>
              )}
            </div>
          </div>
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const t = useCopy();
  return (
    <footer className="bg-ink py-12 text-paper">
      <div className="container-x flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Wordmark className="text-3xl" />
          <p className="mt-3 text-paper/80">
            <Ph>{business.legalName}</Ph>
          </p>
          <address className="mt-1 text-paper/80 not-italic">
            <Ph>{business.address}</Ph>
          </address>
        </div>
        <p className="text-sm text-paper/75">
          © {new Date().getFullYear()} <Ph>{business.legalName}</Ph>. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  const t = useCopy();
  return (
    <a
      href={whatsappLink(t.whatsappDefaultMessage)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsappFab}
      className="fixed right-4 bottom-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-accent text-ink shadow-[0_8px_24px_-6px_rgba(28,26,23,0.45)] transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <IconWhatsApp width={28} height={28} />
    </a>
  );
}
