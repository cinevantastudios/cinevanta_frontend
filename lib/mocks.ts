import { getEnvMockAdsMode, getEnvMockEventsMode } from "@/lib/env";
import { displayLimits, routes, site } from "@/lib/site";
import type { Ad, EventItem, EventStatus, WorkCategory, WorkItem, WorkResponse } from "@/types/api";

interface SvgPlaceholderOptions {
  width: number;
  height: number;
  background: string;
  foreground: string;
  accent?: string;
  title: string;
  subtitle?: string;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function createSvgDataUri({
  width,
  height,
  background,
  foreground,
  accent,
  title,
  subtitle,
}: SvgPlaceholderOptions): string {
  const titleFontSize = Math.max(24, Math.min(72, Math.round(height * 0.24)));
  const subtitleFontSize = Math.max(12, Math.min(20, Math.round(height * 0.08)));
  const safeTitle = escapeXml(title.toUpperCase());
  const safeSubtitle = subtitle ? escapeXml(subtitle.toUpperCase()) : "";
  const strokeColor = accent || foreground;

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="${background}"/>`,
    `<rect x="16" y="16" width="${width - 32}" height="${height - 32}" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-dasharray="8 8" opacity="0.35"/>`,
    `<text x="50%" y="${subtitle ? "46%" : "52%"}" text-anchor="middle" dominant-baseline="middle" fill="${foreground}" font-family="'Arial Black', Impact, sans-serif" font-weight="800" font-size="${titleFontSize}" letter-spacing="-1">${safeTitle}</text>`,
    subtitle
      ? `<text x="50%" y="68%" text-anchor="middle" dominant-baseline="middle" fill="${foreground}" opacity="0.8" font-family="monospace" font-weight="500" font-size="${subtitleFontSize}" letter-spacing="2">${safeSubtitle}</text>`
      : "",
    `</svg>`,
  ].join("");

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/**
 * Editorial showcase banners served from `public/images/banners/`.
 * Desktop assets are composed at 1920x300 and mobile assets at 750x300 to match
 * the exact aspect-ratio contract of `AdSlide` without triggering layout shift.
 */
const ALL_MOCK_ADS: Ad[] = [
  {
    id: "ad-mock-1",
    title: "Celebrity Cricket Cup — Ekana International Stadium, Lucknow",
    imageDesktop: "/images/banners/cricket-desktop.png",
    imageMobile: "/images/banners/cricket-mobile.png",
    alt: `Promotional banner for Celebrity Cricket Cup Lucknow by ${site.name}`,
    linkUrl: routes.eventsByStatus("past"),
    label: "Featured showcase",
    startsAt: "2025-01-01T00:00:00.000Z",
    endsAt: "2030-12-31T23:59:59.000Z",
    priority: 1,
  },
  {
    id: "ad-mock-2",
    title: "Kutumb: The Family — Feature Film Directed by Amit Shree Yadav",
    imageDesktop: "/images/banners/kutumb-desktop.png",
    imageMobile: "/images/banners/kutumb-mobile.png",
    alt: `Promotional banner for Kutumb: The Family by ${site.name}`,
    linkUrl: routes.workByCategory("film"),
    label: "Featured film",
    startsAt: "2025-01-01T00:00:00.000Z",
    endsAt: "2030-12-31T23:59:59.000Z",
    priority: 2,
  },
  {
    id: "ad-mock-3",
    title: "Mr. & Miss UP — Regional Fashion & Talent Discovery Platform",
    imageDesktop: "/images/banners/fashion-desktop.png",
    imageMobile: "/images/banners/fashion-mobile.png",
    alt: `Promotional banner for Mr. & Miss UP by ${site.name}`,
    linkUrl: routes.workByCategory("fashion"),
    label: "Talent platform",
    startsAt: "2025-01-01T00:00:00.000Z",
    endsAt: "2030-12-31T23:59:59.000Z",
    priority: 3,
  },
];

const ALL_MOCK_EVENTS: EventItem[] = [
  {
    id: "evt-upcoming-1",
    slug: "cinevanta-live-showcase-mock",
    title: "Cinevanta Live Showcase — Mock Event",
    date: "2027-06-15T18:30:00+05:30",
    venue: "Delhi NCR — Venue TBA",
    city: site.locality,
    posterUrl: createSvgDataUri({
      width: 800,
      height: 1000,
      background: "#15110E",
      foreground: "#FFC93C",
      accent: "#FFF6E3",
      title: "UPCOMING SHOWCASE",
      subtitle: "MOCK EVENT • DESIGN PLACEHOLDER",
    }),
    summary:
      "Design placeholder for an upcoming studio event. Official dates, venue, and registration details will be announced here soon.",
    status: "upcoming",
  },
  {
    id: "evt-past-1",
    slug: "celebrity-cricket-cup-lucknow-2018",
    title: "Celebrity Cricket Cup 2018 — Bollywood vs. UP Celebrities",
    date: "2018-12-02T14:00:00+05:30",
    venue: "Bharat Ratna Shri Atal Bihari Vajpayee Ekana International Cricket Stadium",
    city: "Lucknow",
    posterUrl: "https://i.ytimg.com/vi/mOokta31Fmk/hqdefault.jpg",
    summary:
      "High-profile T20 exhibition cricket spectacle organized by Amit Shree Yadav, ticketed via BookMyShow (ET00087651), featuring Bollywood captain Suniel Shetty, Sonu Sood, Rajpal Yadav, Ravi Kishan, Dinesh Lal Yadav (Nirahua), Aftab Shivdasani, and Jay Bhanushali.",
    status: "past",
  },
  {
    id: "evt-past-2",
    slug: "mr-and-miss-up-fashion-pageant",
    title: "Mr. & Miss UP — Regional Pageant & Talent Showcase",
    date: "2022-08-14T18:00:00+05:30",
    venue: "Uttar Pradesh Cultural & Runway Stage",
    city: "Lucknow",
    posterUrl: "https://i.ytimg.com/vi/7E4XKa8z1MQ/hqdefault.jpg",
    summary:
      "Statewide modeling and talent discovery platform featuring filmmaker Amit Shree Yadav as celebrity guest judge and mentor, covered by Saksham News India.",
    status: "past",
  },
  {
    id: "evt-past-3",
    slug: "kutumb-the-family-mumbai-music-launch-2017",
    title: "Kutumb: The Family — Grand Soundtrack Launch Gala",
    date: "2017-03-09T19:30:00+05:30",
    venue: "The Classic Club, Andheri West",
    city: "Mumbai",
    posterUrl: "https://i.ytimg.com/vi/0_Sg26I9pts/hqdefault.jpg",
    summary:
      "Official T-Series music launch gala for Amit Shree Yadav's feature film Kutumb: The Family, unveiled by Chief Guest Rakhi Sawant alongside producer Shyam Avtar Kedia, composer Aryan Jaiin, and lead actor Rajpal Yadav.",
    status: "past",
  },
];

const ALL_MOCK_WORK: WorkItem[] = [
  {
    id: "work-1",
    title: "Kutumb: The Family — Feature Film (T-Series)",
    category: "film",
    year: 2017,
    imageUrl: "https://i.ytimg.com/vi/PUoXll37KB4/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/watch?v=PUoXll37KB4",
    description:
      "Theatrical Hindi family drama written (story, screenplay & dialogues) and directed by Amit Shree Yadav, produced by Shyam Avtar Kedia (Shyam Entertainments Pvt. Ltd.). Starring Alok Nath, Rajpal Yadav, Alok Nair, Ritu Sharma, and Indrapal Yadav, with a 6-track T-Series soundtrack by Aryan Jaiin sung by Kumar Sanu, Alka Yagnik, Javed Ali, Shahid Mallya, and Rajpal Yadav.",
  },
  {
    id: "work-2",
    title: "Celebrity Cricket Cup 2018 — Ekana International Stadium, Lucknow",
    category: "live_event",
    year: 2018,
    imageUrl: "https://i.ytimg.com/vi/mOokta31Fmk/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/watch?v=mOokta31Fmk",
    description:
      "Star-studded T20 celebrity cricket tournament (Bollywood Celebrities vs. UP Celebrities) organized by Amit Shree Yadav on December 2, 2018 at Bharat Ratna Shri Atal Bihari Vajpayee Ekana International Cricket Stadium, Lucknow. Ticketed on BookMyShow and headlined by Bollywood captain Suniel Shetty, Sonu Sood, Rajpal Yadav, Ravi Kishan, Dinesh Lal Yadav (Nirahua), Aftab Shivdasani, and Jay Bhanushali.",
  },
  {
    id: "work-3",
    title: "Gannu — Inspirational Hindi Short Film (Pocket Films)",
    category: "film",
    year: 2021,
    imageUrl: "https://i.ytimg.com/vi/xSPEC6QVCM8/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/watch?v=xSPEC6QVCM8",
    description:
      "18-minute emotional Hindi short film written and directed by Amit Shree Yadav, produced by Sanjay Yadav and Vinay G. Rai under Navlam Film Productions (DOP, VFX & Dolby Sound by Naveen Dhiman; edited by Gunjan Singh). Starring Manomay Verma, Suniil Yaadav, Simran Nisha, and Ujjwal Mishra, exploring overprotective parenting and a child's creative freedom.",
  },
  {
    id: "work-4",
    title: "Suniel Shetty Captain Promo — Celebrity Cricket Cup Lucknow",
    category: "advertising",
    year: 2018,
    imageUrl: "https://i.ytimg.com/vi/rlwyqTEnh1w/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/watch?v=rlwyqTEnh1w",
    description:
      "Official celebrity promotional campaign film featuring Bollywood team captain Suniel Shetty for the Celebrity Cricket Cup at Ekana International Stadium, Lucknow, driving national awareness and BookMyShow ticket sales.",
  },
  {
    id: "work-5",
    title: "Mr. & Miss UP — Regional Fashion, Pageant & Talent Platform",
    category: "fashion",
    year: 2022,
    imageUrl: "https://i.ytimg.com/vi/7E4XKa8z1MQ/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/watch?v=7E4XKa8z1MQ",
    description:
      "Regional runway pageant and talent discovery initiative in Uttar Pradesh featuring director Amit Shree Yadav as celebrity guest judge and mentor, dedicated to scouting emerging regional actors and models for mainstream cinema (covered by Saksham News India).",
  },
  {
    id: "work-6",
    title: "Atal Stadium Celebrity Match — Multi-Cam Broadcast & Press Coverage",
    category: "corporate",
    year: 2018,
    imageUrl: "https://i.ytimg.com/vi/hsQqNP-azbI/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/watch?v=hsQqNP-azbI",
    description:
      "Turnkey stadium media production, celebrity press conference management, and regional/national television news coverage (Bharat Samachar) at Atal Bihari Vajpayee Ekana International Cricket Stadium, Lucknow.",
  },
  {
    id: "work-7",
    title: "Ekana Stadium Campaign & Bollywood Captain Byte — Suniel Shetty",
    category: "advertising",
    year: 2018,
    imageUrl: "https://i.ytimg.com/vi/jP2MyjpYrxE/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/watch?v=jP2MyjpYrxE",
    description:
      "Pre-tournament digital advertising spot and promotional strategy production (with Cherry Films) starring Suniel Shetty announcing his participation as Bollywood Captain at Ekana International Cricket Stadium, Lucknow.",
  },
];

/** Returns mock ads controlled by NEXT_PUBLIC_MOCK_ADS ("0" for none, "3" for active set). */
export function getMockAds(): Ad[] {
  const mode = getEnvMockAdsMode();
  if (mode === "0") {
    return [];
  }
  return ALL_MOCK_ADS.slice(0, 3);
}

/** Returns mock events controlled by NEXT_PUBLIC_MOCK_EVENTS ("none" or "some"), optionally filtered by status. */
export function getMockEvents(status?: EventStatus): EventItem[] {
  const mode = getEnvMockEventsMode();
  if (mode === "none") {
    return [];
  }
  if (!status) {
    return ALL_MOCK_EVENTS;
  }
  return ALL_MOCK_EVENTS.filter((event) => event.status === status);
}

export function getMockWork(
  category?: WorkCategory,
  page = 1,
  pageSize: number = displayLimits.workPageSize,
): WorkResponse {
  const filtered = category
    ? ALL_MOCK_WORK.filter((item) => item.category === category)
    : ALL_MOCK_WORK;

  const safePage = Math.max(1, page);
  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    total: filtered.length,
  };
}

export function waitMockLatency(ms = 600): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

