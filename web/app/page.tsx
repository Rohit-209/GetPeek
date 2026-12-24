import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import FeatureSection from "@/components/FeatureSection";
import HoverDemo from "@/components/HoverDemo";
import DepthDemo from "@/components/DepthDemo";
import SidePanelDemo from "@/components/SidePanelDemo";
import HowItWorks from "@/components/HowItWorks";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

export default function Page() {
  return (
    <main className="relative">
      <Nav />
      <Hero />

      <div id="features">
        <FeatureSection
          kicker="Peek"
          title="See what a video covers before you open it."
          body={
            <>
              Hover a thumbnail and click Peek, or hold Shift. A card opens next
              to the thumbnail with a short summary, the topics the video
              covers, and how much time it spends on each. You stay on the page
              you were browsing.
            </>
          }
          meta={[
            { label: "Start a brief", value: "Peek or Shift" },
            { label: "Long videos", value: "Up to a minute" },
            { label: "Seen it before", value: "Instant" }
          ]}
          visual={<HoverDemo />}
        />

        <FeatureSection
          kicker="Depth"
          flip
          title="Which topics get real time, and which get a passing mention."
          body={
            <>
              Each topic is marked shallow, moderate, or deep, based on what the
              video actually shows and says. A 40-minute video with one deep
              section and a lot of padding looks different from one that&apos;s
              dense all the way through.
            </>
          }
          meta={[{ label: "Topics per video", value: "3 to 6" }]}
          visual={<DepthDemo />}
        />

        <FeatureSection
          kicker="Side panel"
          title="Long video? Keep browsing."
          body={
            <>
              Click Background, or leave the card open for ten seconds, and the
              brief moves to the side panel. It fills in there when it&apos;s
              ready, next to your earlier briefs.
            </>
          }
          meta={[{ label: "Briefs kept", value: "Last 50" }]}
          visual={<SidePanelDemo />}
        />
      </div>

      <HowItWorks />
      <FinalCTA />
      <Footer />
    </main>
  );
}
