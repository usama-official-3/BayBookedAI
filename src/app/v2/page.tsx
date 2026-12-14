import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import "./v2.css";
import { StoryPlayer } from "@/components/v2/story/story-player";
import { ProductExplorer } from "@/components/v2/product-explorer";
import { SectionHead, V2Cta, V2Footer, V2Hero, V2Nav } from "@/components/v2/v2-sections";

/* The real BayBookedAI dashboard typeface, used inside the product previews. */
const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BayBookedAI — See a missed call become a booked appointment",
  description:
    "An interactive, cinematic walkthrough of BayBookedAI: a customer calls, the AI receptionist answers, books the appointment, sends the confirmation and updates the shop's dashboard.",
};

export default function VersionTwoPage() {
  return (
    <div className={`v2 palette-fixed ${sourceSans.variable} min-h-dvh overflow-x-clip`}>
      <V2Nav />
      <main>
        <V2Hero />

        <section id="story" className="relative scroll-mt-16 px-5 py-20 sm:px-8 sm:py-28">
          <SectionHead
            eyebrow="The story · 6 chapters"
            title="One phone call, start to finish."
            body="Watch what happens when a shop can't pick up. Turn the sound on to hear the full conversation — the transcript follows along."
          />
          <div className="mx-auto mt-12 max-w-[1180px]">
            <StoryPlayer />
          </div>
        </section>

        <section id="explore" className="relative scroll-mt-16 px-5 py-20 sm:px-8 sm:py-28">
          <SectionHead
            eyebrow="Explore the product"
            title="Click around the real dashboard."
            body="Pick a voice, browse calls and appointments, check availability and analytics. Every screen mirrors the BayBookedAI app — with demo data."
          />
          <div className="mx-auto mt-10 max-w-[1180px]">
            <ProductExplorer />
          </div>
        </section>

        <V2Cta />
      </main>
      <V2Footer />
    </div>
  );
}
