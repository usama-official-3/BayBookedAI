import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero/hero";
import { Navbar } from "@/components/navbar";
import { FeaturesBento } from "@/components/sections/features-bento";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Proof } from "@/components/sections/proof";
import { TrustMarquee } from "@/components/sections/trust-marquee";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustMarquee />
        <HowItWorks />
        <FeaturesBento />
        <Proof />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
