import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { CtaBlock } from "@/components/home/CtaBlock";
import { EventsSection } from "@/components/home/EventsSection";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { Partners } from "@/components/home/Partners";
import { Services } from "@/components/home/Services";
import { ShowreelSection } from "@/components/home/ShowreelSection";
import { WorkPreview } from "@/components/home/WorkPreview";
import { showreelVideos } from "@/lib/content";
import { getMockEvents, getMockWork } from "@/lib/mocks";

describe("Home page sections", () => {
  it("renders Hero, ShowreelSection, Marquee, Services, WorkPreview, EventsSection, Partners, and CtaBlock with mock data and passes axe", async () => {
    const work = getMockWork(undefined, 1, 3);
    const upcoming = getMockEvents("upcoming");
    const past = getMockEvents("past");

    const { container } = render(
      <main id="main-content">
        <Hero />
        <ShowreelSection videos={showreelVideos} />
        <Marquee />
        <Services />
        <WorkPreview items={work.items} />
        <EventsSection upcomingEvents={upcoming} pastEvents={past} />
        <Partners />
        <CtaBlock />
      </main>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Films,\s*brands &\s*live moments\./,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Showreel" })).toBeInTheDocument();
    expect(screen.getByTitle("Cinevanta Studios Showcase")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/PUoXll37KB4?autoplay=0&rel=0",
    );
    expect(screen.getByRole("link", { name: /Film & Content/ })).toHaveAttribute(
      "href",
      "/work?category=film",
    );
    expect(screen.getByRole("link", { name: /Corporate Events/ })).toHaveAttribute(
      "href",
      "/work?category=corporate",
    );
    expect(
      screen.getByText("Cinevanta Live Showcase — Mock Event"),
    ).toBeInTheDocument();
    expect(screen.getByText("Got a story, a brand or a stage?")).toBeInTheDocument();

    const results = await axe(container, { iframes: false });
    expect(results).toHaveNoViolations();
  });

  it("opens WorkDialog when clicking a WorkFrame", async () => {
    const user = userEvent.setup();
    const work = getMockWork(undefined, 1, 3);
    render(<WorkPreview items={work.items} />);

    await user.click(
      screen.getByRole("button", { name: /Kutumb: The Family — Feature Film \(T-Series\)/ }),
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText(/Theatrical Hindi family drama written \(story, screenplay & dialogues\)/),
    ).toBeInTheDocument();
  });

  it("renders empty states for zero work items and zero upcoming/past events", () => {
    render(
      <div>
        <WorkPreview items={[]} />
        <EventsSection upcomingEvents={[]} pastEvents={[]} />
      </div>,
    );

    expect(screen.getByText("Projects will appear here soon.")).toBeInTheDocument();
    expect(screen.getByText("[FILM POSTER OR STILL]")).toBeInTheDocument();
    expect(
      screen.getByText(
        "No events announced right now. Leave your details and we will message you when the next one opens.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Past events will be listed here.")).toBeInTheDocument();
  });

  it("renders Partners & Reviews with divided reviews panel and dual-row marquee, collapses when empty, and rejects unsafe URLs", async () => {
    const { container, rerender } = render(<Partners />);

    expect(
      screen.getByRole("heading", { level: 2, name: /Words that\s*speak\./ }),
    ).toBeInTheDocument();
    expect(screen.getByText("Feature Film Partner")).toBeInTheDocument();
    expect(screen.getByText("Production Desk")).toBeInTheDocument();
    expect(screen.queryByText("Kutumb · 2017")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "T-Series" })).toHaveAttribute(
      "href",
      "/work?category=film",
    );
    expect(screen.getByRole("link", { name: "BookMyShow" })).toHaveAttribute(
      "href",
      "/events?status=past",
    );
    expect(screen.getByRole("link", { name: "Cherry Films" })).toHaveAttribute(
      "href",
      "/work?category=advertising",
    );
    expect(container.querySelector(".animate-marquee")).not.toBeNull();
    expect(container.querySelector(".animate-marquee-reverse")).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();

    // Unsafe href falls back to non-link pill without throwing
    rerender(
      <Partners
        reviews={[]}
        partners={[
          {
            name: "Untrusted Partner",
            credit: "External",
            year: "2026",
            href: "javascript:alert(1)",
          },
        ]}
      />,
    );
    expect(screen.getAllByText("Untrusted Partner").length).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: /Untrusted Partner/ })).not.toBeInTheDocument();

    // Empty reviews and partners arrays collapse completely
    rerender(<Partners partners={[]} reviews={[]} />);
    expect(container.firstChild).toBeNull();
  });
});

