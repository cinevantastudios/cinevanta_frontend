import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShowreelSection, toShowreelEmbedUrl, wrapOffset } from "@/components/home/ShowreelSection";
import * as analytics from "@/lib/analytics";
import { showreelVideos, type ShowreelVideo } from "@/lib/content";

describe("ShowreelSection", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("wraps scroll offsets cleanly in both directions without negative or out-of-range values", () => {
    expect(wrapOffset(120, 600)).toBe(120);
    expect(wrapOffset(650, 600)).toBe(50);
    expect(wrapOffset(-40, 600)).toBe(560);
    expect(wrapOffset(-640, 600)).toBe(560);
    expect(wrapOffset(50, 0)).toBe(0);
  });

  it("validates YouTube IDs strictly and builds privacy-enhanced embed URLs", () => {
    expect(toShowreelEmbedUrl("PUoXll37KB4")).toBe(
      "https://www.youtube-nocookie.com/embed/PUoXll37KB4?autoplay=0&rel=0",
    );
    expect(toShowreelEmbedUrl("  xSPEC6QVCM8  ", true)).toBe(
      "https://www.youtube-nocookie.com/embed/xSPEC6QVCM8?autoplay=1&rel=0",
    );
    expect(toShowreelEmbedUrl("")).toBeNull();
    expect(toShowreelEmbedUrl("javascript:alert(1)")).toBeNull();
    expect(toShowreelEmbedUrl("../evil?autoplay=1")).toBeNull();
    expect(toShowreelEmbedUrl("abc")).toBeNull();
  });

  it("renders the framed inline YouTube player with NOW PLAYING pill and framed Up next vertical rail with hover scroll controls", async () => {
    const featured = showreelVideos[0];
    expect(featured).toBeDefined();
    if (!featured) return;

    const { container } = render(<ShowreelSection videos={showreelVideos} />);

    // Default inline framed player shows title, NOW PLAYING badge, and ready (autoplay=0) YouTube iframe
    expect(screen.getByRole("heading", { level: 3, name: featured.title })).toBeInTheDocument();
    expect(screen.getByText("Now playing")).toBeInTheDocument();
    const iframe = screen.getByTitle(featured.title);
    expect(iframe.tagName).toBe("IFRAME");
    expect(iframe).toHaveAttribute(
      "src",
      `https://www.youtube-nocookie.com/embed/${featured.youtubeId}?autoplay=0&rel=0`,
    );

    // Framed Up next rail has no numeric 01/03 counter, exposes Up/Down nudge controls, and centers titles
    expect(screen.getByText("Up next")).toBeInTheDocument();
    expect(screen.queryByText("01 / 03")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Scroll reels up" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Scroll reels down" })).toBeInTheDocument();

    const railHeadings = screen.getAllByRole("heading", { level: 3 }).slice(1);
    expect(railHeadings.map((el) => el.textContent)).toEqual([
      "Trailers",
      "Ad Films",
      "Event Highlights",
    ]);
    for (const heading of railHeadings) {
      expect(heading).toHaveClass("text-center");
    }

    // Skip postMessage into cross-origin YouTube iframe under JSDOM while auditing frame-title and page DOM
    const results = await axe(container, { iframes: false });
    expect(results).toHaveNoViolations();
  });

  it("switches the main left player to autoplay when clicking any reel in the Up next rail and supports manual Up/Down nudges", async () => {
    const user = userEvent.setup();
    const featured = showreelVideos[0];
    const trailers = showreelVideos[1];
    expect(featured && trailers).toBeTruthy();
    if (!featured || !trailers) return;

    render(<ShowreelSection videos={showreelVideos} />);

    // Trigger manual scroll nudges without errors
    await user.click(screen.getByRole("button", { name: "Scroll reels down" }));
    await user.click(screen.getByRole("button", { name: "Scroll reels up" }));

    await user.click(
      screen.getByRole("button", { name: `Play ${trailers.title} (${trailers.duration})` }),
    );

    // Left main player updates to Trailers with autoplay=1
    const iframe = screen.getByTitle(trailers.title);
    expect(iframe).toHaveAttribute(
      "src",
      `https://www.youtube-nocookie.com/embed/${trailers.youtubeId}?autoplay=1&rel=0`,
    );

    // Previous main video moves into the right Up next rail so all reels remain reachable
    expect(
      screen.getByRole("button", { name: `Play ${featured.title} (${featured.duration})` }),
    ).toBeInTheDocument();
  });

  it("handles malformed YouTube IDs safely by logging an error and rendering a fallback message instead of an iframe", () => {
    const reportSpy = vi.spyOn(analytics, "reportError").mockImplementation(() => {});
    const malformedVideos: ShowreelVideo[] = [
      {
        title: "Broken Reel",
        youtubeId: "javascript:alert(1)",
        poster: "https://i.ytimg.com/vi/PUoXll37KB4/hqdefault.jpg",
        duration: "01:00",
      },
    ];

    const { container } = render(<ShowreelSection videos={malformedVideos} />);

    expect(reportSpy).toHaveBeenCalledTimes(1);
    expect(container.querySelector("iframe")).toBeNull();
    expect(
      screen.getByText(
        "This video could not be loaded right now. Try another reel or visit our work page.",
      ),
    ).toBeInTheDocument();
  });

  it("renders cleanly with an empty video array and passes axe", async () => {
    const { container } = render(<ShowreelSection videos={[]} />);

    expect(screen.getByText("[SHOWREEL STILL]")).toBeInTheDocument();
    expect(container.querySelector("iframe")).toBeNull();

    const results = await axe(container, { iframes: false });
    expect(results).toHaveNoViolations();
  });
});
