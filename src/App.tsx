import { LangProvider, useCopy } from "./i18n";
import { Header } from "./components/Header";
import { Story } from "./story/Story";
import { About, Projects, Services, WhyUs } from "./components/Sections";
import { Contact, Footer, WhatsAppFab } from "./components/Contact";

function Page() {
  const t = useCopy();
  return (
    <>
      <a href="#main" className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        {t.skipToContent}
      </a>
      <Header />
      <main id="main">
        <Story />
        <Services />
        <Projects />
        <WhyUs />
        <About />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Page />
    </LangProvider>
  );
}
