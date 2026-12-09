/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  UGS website — ALL business details and copy live in this one file.
 *
 *  Anything written as "[LIKE THIS]" is a placeholder. Replace it with the real
 *  value. While a value is still a placeholder the site renders it with a
 *  dashed outline so it is easy to spot (see `isPlaceholder` below).
 *
 *  Nothing here is a real fact about the company yet — fill it in.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── Feature toggles ──────────────────────────────────────────────────────────
export const features = {
  /** Show the English / తెలుగు switch in the header. Default off. */
  languageToggle: false,
};

// ── Business details (not translated) ────────────────────────────────────────
export const business = {
  name: "UGS",
  legalName: "[COMPANY LEGAL NAME]",

  /**
   * [BRAND COLOR] — the only saturated colour on the site (cranes, trucks,
   * buttons, accent marks). #E8590C "safety orange" is the suggested default.
   * Text on accent buttons is dark ink, so any mid-tone accent stays readable.
   */
  brandColor: "#E8590C",

  /** Shown on screen, e.g. "+91 98xxx xxxxx" */
  phoneDisplay: "[PHONE]",
  /** Used in the tel: link, digits with country code, e.g. "+9198xxxxxxxx" */
  phoneHref: "[PHONE]",
  /** WhatsApp number in international format WITHOUT "+" or spaces, e.g. "9198xxxxxxxx" */
  whatsappNumber: "[NUMBER-WITH-91]",
  email: "[EMAIL]",
  address: "[ADDRESS]",
  /**
   * Google Maps embed URL for the office. In Google Maps: Share → Embed a map →
   * copy only the src="…" value. Leave "" to show a placeholder box.
   */
  mapEmbedUrl: "",
  /** Year for the footer copyright line is automatic; this is optional. */
  foundedYear: "[YEAR]",
};

// ── Stats ("Why UGS") — numbers are shared across languages ──────────────────
// Set `value` to a number to enable the count-up animation.
// While `value` is null the placeholder text in `display` is shown instead.
export const stats: { value: number | null; suffix: string; display: string }[] = [
  { value: null, suffix: "+", display: "[YEARS IN BUSINESS]" },
  { value: null, suffix: "+", display: "[PROJECTS COMPLETED]" },
  { value: null, suffix: "", display: "[SQ FT BUILT]" },
  { value: null, suffix: "", display: "[OTHER]" },
];

// ── Projects grid — images are shared across languages ───────────────────────
// Put photos in /public/projects/ and set image to "/projects/your-file.jpg".
// Leave image "" to show a clearly-marked placeholder tile.
export const projectImages: string[] = ["", "", "", "", "", ""];

// ── Copy ─────────────────────────────────────────────────────────────────────
const en = {
  langLabel: "English",
  skipToContent: "Skip to content",
  nav: {
    services: "Services",
    projects: "Projects",
    about: "About",
    contact: "Contact",
    getQuote: "Get a Quote",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
  },
  hero: {
    eyebrow: "Construction · Warangal, Telangana",
    title: "[TAGLINE, e.g. Building Warangal since YEAR]",
    subtitle: "[HERO SUBLINE — one sentence on what UGS builds and for whom]",
    ctaProjects: "View Projects",
    ctaWhatsApp: "Talk to us on WhatsApp",
    scrollHint: "Scroll to watch a project come together",
  },
  story: {
    label: "How a project comes together",
    stageWord: "Stage",
    of: "of",
    goToStage: "Go to stage",
    stages: [
      {
        title: "Survey & planning",
        text: "Every build starts with the ground. The plot is surveyed, pegged out and planned before work begins.",
      },
      {
        title: "Excavation & foundation",
        text: "Trenches are dug, steel is tied and concrete is poured — a foundation sized for what will stand on it.",
      },
      {
        title: "Structure",
        text: "Columns and slabs rise floor by floor, with the crane keeping material moving across the site.",
      },
      {
        title: "Finishing",
        text: "Scaffolding comes down. Walls, windows, paint and landscaping turn a structure into a place to use.",
      },
      {
        title: "Completed work",
        text: "Homes, apartments, commercial spaces and roads — the kinds of projects we take on.",
      },
    ],
    /** Labels floating over the completed buildings in stage 5 */
    portfolioLabels: ["Residential Villa", "Apartment Block", "Commercial Building", "Roads"],
  },
  services: {
    eyebrow: "Services",
    title: "What we build",
    intro: "[SERVICES INTRO — one or two lines]",
    items: [
      { title: "[SERVICE 1]", text: "[SERVICE 1 — short description]" },
      { title: "[SERVICE 2]", text: "[SERVICE 2 — short description]" },
      { title: "[SERVICE 3]", text: "[SERVICE 3 — short description]" },
      { title: "[SERVICE 4]", text: "[SERVICE 4 — short description]" },
    ],
  },
  projects: {
    eyebrow: "Projects",
    title: "Recent work",
    intro: "[PROJECTS INTRO — one line]",
    placeholderImage: "Placeholder photo",
    labels: { type: "Type", location: "Location", year: "Year" },
    // [N] project cards — add or remove entries (and matching projectImages).
    items: [
      { name: "[PROJECT 1 NAME]", type: "[TYPE]", location: "[LOCATION]", year: "[YEAR]" },
      { name: "[PROJECT 2 NAME]", type: "[TYPE]", location: "[LOCATION]", year: "[YEAR]" },
      { name: "[PROJECT 3 NAME]", type: "[TYPE]", location: "[LOCATION]", year: "[YEAR]" },
      { name: "[PROJECT 4 NAME]", type: "[TYPE]", location: "[LOCATION]", year: "[YEAR]" },
      { name: "[PROJECT 5 NAME]", type: "[TYPE]", location: "[LOCATION]", year: "[YEAR]" },
      { name: "[PROJECT 6 NAME]", type: "[TYPE]", location: "[LOCATION]", year: "[YEAR]" },
    ],
  },
  why: {
    eyebrow: "Why UGS",
    title: "The numbers",
    labels: ["Years in business", "Projects completed", "Sq ft built", "[OTHER STAT LABEL]"],
  },
  about: {
    eyebrow: "About",
    title: "About UGS",
    body: "[ABOUT TEXT — a short paragraph about the company, its founders and how it works]",
  },
  contact: {
    eyebrow: "Contact",
    title: "Start your project",
    intro: "Call, message us on WhatsApp, or send an enquiry below — it opens WhatsApp with your message ready to send.",
    phone: "Phone",
    whatsapp: "WhatsApp",
    whatsappCta: "Chat on WhatsApp",
    email: "Email",
    address: "Office",
    mapTitle: "Map showing the UGS office location",
    mapPlaceholder: "[MAP — add the Google Maps embed URL in src/content.ts]",
    form: {
      title: "Send an enquiry",
      name: "Your name",
      phone: "Your phone number",
      service: "What do you need?",
      servicePlaceholder: "Choose a service",
      other: "Something else",
      message: "Tell us about your project",
      submit: "Send on WhatsApp",
      note: "Opens WhatsApp with your message pre-filled. Nothing is stored on this website.",
      // Lines of the pre-filled WhatsApp message
      greeting: "Hello UGS, I would like to enquire about a project.",
      lineName: "Name",
      linePhone: "Phone",
      lineService: "Service",
      lineMessage: "Details",
    },
  },
  footer: {
    rights: "All rights reserved.",
  },
  whatsappFab: "Chat with UGS on WhatsApp",
  whatsappDefaultMessage: "Hello UGS, I would like to know more about your services.",
};

export type Copy = typeof en;

/**
 * Telugu copy — only used when features.languageToggle is true.
 * Draft translation of the interface text: HAVE A NATIVE SPEAKER REVIEW IT
 * before turning the toggle on. Placeholders still need real Telugu content.
 */
const te: Copy = {
  ...en,
  langLabel: "తెలుగు",
  skipToContent: "ముఖ్య విషయానికి వెళ్ళండి",
  nav: {
    services: "సేవలు",
    projects: "ప్రాజెక్టులు",
    about: "మా గురించి",
    contact: "సంప్రదించండి",
    getQuote: "కొటేషన్ పొందండి",
    openMenu: "మెనూ తెరవండి",
    closeMenu: "మెనూ మూసివేయండి",
    language: "భాష",
  },
  hero: {
    eyebrow: "నిర్మాణం · వరంగల్, తెలంగాణ",
    title: "[TAGLINE — తెలుగులో]",
    subtitle: "[HERO SUBLINE — తెలుగులో]",
    ctaProjects: "ప్రాజెక్టులు చూడండి",
    ctaWhatsApp: "వాట్సాప్‌లో మాతో మాట్లాడండి",
    scrollHint: "ఒక ప్రాజెక్ట్ ఎలా పూర్తవుతుందో చూడటానికి స్క్రోల్ చేయండి",
  },
  story: {
    label: "ఒక ప్రాజెక్ట్ ఎలా రూపుదిద్దుకుంటుంది",
    stageWord: "దశ",
    of: "/",
    goToStage: "దశకు వెళ్ళండి",
    stages: [
      { title: "సర్వే & ప్రణాళిక", text: "ప్రతి నిర్మాణం నేలతోనే మొదలవుతుంది. పని ప్రారంభానికి ముందు స్థలాన్ని సర్వే చేసి, గుర్తించి, ప్రణాళిక వేస్తాం." },
      { title: "తవ్వకం & పునాది", text: "కందకాలు తవ్వి, స్టీల్ కట్టి, కాంక్రీట్ పోస్తాం — దానిపై నిలిచే నిర్మాణానికి తగిన పునాది." },
      { title: "నిర్మాణం", text: "స్తంభాలు, స్లాబులు అంతస్తు అంతస్తుగా పెరుగుతాయి; క్రేన్ సామగ్రిని నిరంతరం అందిస్తుంది." },
      { title: "ఫినిషింగ్", text: "పరంజా తొలగిస్తాం. గోడలు, కిటికీలు, రంగులు, పచ్చదనం నిర్మాణాన్ని ఉపయోగించే స్థలంగా మారుస్తాయి." },
      { title: "పూర్తైన పనులు", text: "ఇళ్ళు, అపార్ట్‌మెంట్లు, వాణిజ్య భవనాలు, రోడ్లు — మేము చేపట్టే ప్రాజెక్టులు." },
    ],
    portfolioLabels: ["విల్లా", "అపార్ట్‌మెంట్", "వాణిజ్య భవనం", "రోడ్లు"],
  },
  services: { ...en.services, eyebrow: "సేవలు", title: "మేము నిర్మించేవి" },
  projects: {
    ...en.projects,
    eyebrow: "ప్రాజెక్టులు",
    title: "ఇటీవలి పనులు",
    placeholderImage: "ప్లేస్‌హోల్డర్ ఫోటో",
    labels: { type: "రకం", location: "ప్రాంతం", year: "సంవత్సరం" },
  },
  why: {
    eyebrow: "UGS ఎందుకు",
    title: "సంఖ్యల్లో",
    labels: ["వ్యాపారంలో సంవత్సరాలు", "పూర్తైన ప్రాజెక్టులు", "నిర్మించిన చదరపు అడుగులు", "[OTHER STAT LABEL]"],
  },
  about: { ...en.about, eyebrow: "మా గురించి", title: "UGS గురించి" },
  contact: {
    ...en.contact,
    eyebrow: "సంప్రదించండి",
    title: "మీ ప్రాజెక్ట్ ప్రారంభించండి",
    intro: "ఫోన్ చేయండి, వాట్సాప్‌లో సందేశం పంపండి, లేదా క్రింది ఫారం నింపండి — మీ సందేశంతో వాట్సాప్ తెరుచుకుంటుంది.",
    phone: "ఫోన్",
    whatsapp: "వాట్సాప్",
    whatsappCta: "వాట్సాప్‌లో చాట్ చేయండి",
    email: "ఇమెయిల్",
    address: "కార్యాలయం",
    mapTitle: "UGS కార్యాలయ స్థానాన్ని చూపే మ్యాప్",
    form: {
      ...en.contact.form,
      title: "విచారణ పంపండి",
      name: "మీ పేరు",
      phone: "మీ ఫోన్ నంబర్",
      service: "మీకు ఏమి కావాలి?",
      servicePlaceholder: "సేవను ఎంచుకోండి",
      other: "ఇతర",
      message: "మీ ప్రాజెక్ట్ గురించి చెప్పండి",
      submit: "వాట్సాప్‌లో పంపండి",
      note: "మీ సందేశంతో వాట్సాప్ తెరుచుకుంటుంది. ఈ వెబ్‌సైట్‌లో ఏదీ నిల్వ చేయబడదు.",
    },
  },
  footer: { rights: "సర్వ హక్కులు ప్రత్యేకించబడ్డాయి." },
  whatsappFab: "వాట్సాప్‌లో UGS తో చాట్ చేయండి",
};

export const copy = { en, te } as const;
export type Lang = keyof typeof copy;

// ── Helpers ──────────────────────────────────────────────────────────────────

/** True while a value is still an unfilled "[PLACEHOLDER]". */
export const isPlaceholder = (v: string | null | undefined) => !v || /^\[.*\]$/s.test(v.trim());

/** Click-to-chat link with an optional pre-filled message. */
export const whatsappLink = (message?: string) =>
  `https://wa.me/${business.whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
