import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { AdStrip } from "@/components/ads/AdStrip";
import { EventsSection } from "@/components/home/EventsSection";
import { Hero } from "@/components/home/Hero";
import { ShowreelSection } from "@/components/home/ShowreelSection";
import { getMockAds, getMockEvents } from "@/lib/mocks";

describe("Empty-state matrix (Spec section 15)", () => {
  const cases = [
    { name: "no ads, no events", hasAds: false, hasEvents: false },
    { name: "ads, no events", hasAds: true, hasEvents: false },
    { name: "no ads, events", hasAds: false, hasEvents: true },
    { name: "ads, events", hasAds: true, hasEvents: true },
  ] as const;

  for (const scenario of cases) {
    it(`renders cleanly and passes axe for (${scenario.name})`, async () => {
      const ads = scenario.hasAds ? getMockAds() : [];
      const upcoming = scenario.hasEvents ? getMockEvents("upcoming") : [];
      const past = scenario.hasEvents ? getMockEvents("past") : [];

      const { container } = render(
        <div>
          <AdStrip ads={ads} />
          <main id="main-content">
            <Hero />
            <ShowreelSection videos={[]} />
            <EventsSection upcomingEvents={upcoming} pastEvents={past} />
          </main>
        </div>,
      );

      // Showreel section always renders cleanly even when no videos or ads exist
      expect(screen.getByText("[SHOWREEL STILL]")).toBeInTheDocument();

      if (scenario.hasAds) {
        expect(screen.getByRole("region", { name: "Featured events" })).toBeInTheDocument();
      } else {
        expect(screen.queryByRole("region", { name: "Featured events" })).not.toBeInTheDocument();
      }

      if (scenario.hasEvents) {
        expect(
          screen.getByText("Cinevanta Live Showcase — Mock Event"),
        ).toBeInTheDocument();
      } else {
        expect(
          screen.getByText(
            "No events announced right now. Leave your details and we will message you when the next one opens.",
          ),
        ).toBeInTheDocument();
      }

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  }
});

