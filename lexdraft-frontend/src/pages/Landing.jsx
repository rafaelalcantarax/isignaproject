import LandingNavbar from "../components/landing/LandingNavbar";
import Hero from "../components/landing/Hero";
import TrustedBy from "../components/landing/TrustedBy";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
import TemplatesSection from "../components/landing/TemplatesSection";
import Pricing from "../components/landing/Pricing";
import FAQ from "../components/landing/FAQ";
import CTA from "../components/landing/CTA";
import Footer from "../components/landing/Footer";
import TemplatesShowcase from "../components/landing/TemplatesShowcase";
import ImportModelSection from "../components/landing/ImportModelSection";
import ValueSection from "../components/landing/ValueSection";



export default function Landing() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">

      {/* Glow branco + amber (deixa mais claro e premium) */}
      <div className="pointer-events-none fixed inset-0 opacity-100
        bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.06),transparent_40%),
            radial-gradient(circle_at_80%_10%,rgba(251,191,36,0.10),transparent_45%),
            radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.05),transparent_40%)]" 
      />

      {/* Conteúdo acima do glow */}
      <div className="relative">
        <LandingNavbar />
        <main>
          <Hero />
          
          <Features />
          <HowItWorks />
          <ValueSection />
            <TemplatesSection/>
            <ImportModelSection />
        
          <Pricing />
          <FAQ />
          <CTA />
          <TemplatesShowcase/>
         

        </main>
        <Footer />
      </div>
    </div>
  );
}
