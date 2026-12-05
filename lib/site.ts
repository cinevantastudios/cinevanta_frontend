import { getEnvSiteUrl } from "@/lib/env";
import type { EnquiryType, EventStatus, WorkCategory } from "@/types/api";

/** Canonical brand color tokens shared by CSS variables, Open Graph images, PWA manifest, and SVG assets. */
export const themeColors = {
  cream: "#FFF6E3",
  ink: "#15110E",
  yellow: "#FFC93C",
  sand: "#FFE7B0",
  white: "#FFFFFF",
  muted: "#5C5249",
  mutedOnInk: "#D8CEBD",
  faint: "#A39787",
  lineOnInk: "#5A5148",
} as const;

/** Canonical application route paths and query URL builders so navigation, CTAs, and sitemaps share one source of truth. */
export const routes = {
  home: "/",
  services: "/services",
  work: "/work",
  events: "/events",
  about: "/about",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
  styleguide: "/styleguide",
  serviceAnchor: (category: WorkCategory) => `/services#${category}`,
  workByCategory: (category?: WorkCategory | "all") =>
    !category || category === "all" ? "/work" : `/work?category=${category}`,
  eventsByStatus: (status?: EventStatus) =>
    !status ? "/events" : `/events?status=${status}`,
  eventAnchor: (status: EventStatus, slug: string) =>
    `/events?status=${status}#${encodeURIComponent(slug)}`,
  contactByType: (type?: EnquiryType) =>
    !type ? "/contact" : `/contact?type=${type}`,
} as const;

/** Centralized pagination and section item-count limits across home, work, events, and ad strip. */
export const displayLimits = {
  workPageSize: 9,
  homeWorkPreviewCount: 6,
  homePastEventsCount: 4,
  maxAdSlides: 5,
} as const;

/** Centralized layout scale and container framing tokens so all pages and future components share one source of truth. */
export const layoutConfig = {
  rootScalePercent: 90,
  containerMaxWidthPx: 1318,
  containerMaxWidthCss: "var(--container-max-width)",
} as const;

/** Centralized UI interaction timings and scroll/gesture thresholds. */
export const uiConfig = {
  adAutoplayIntervalMs: 5500,
  adImpressionDelayMs: 1000,
  adSwipeDistancePx: 40,
  adSwipeVelocityPxPerMs: 0.3,
  toastDurationMs: 4000,
  navScrollBorderThresholdPx: 8,
  navScrollDeltaPx: 6,
  navHideThresholdPx: 72,
} as const;

/** Centralized responsive media queries, next/image `sizes` presets, and privacy video embed origins. */
export const mediaConfig = {
  mobileMediaQuery: "(max-width: 767px)",
  gridCardSizes: "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw",
  dialogHeroSizes: "(max-width: 767px) 100vw, 720px",
  thumbnailSizes: "(max-width: 639px) 100vw, 96px",
  youtubeEmbedBaseUrl: "https://www.youtube-nocookie.com",
  vimeoEmbedBaseUrl: "https://player.vimeo.com",
} as const;

/** Social media link rendered in the footer and contact details. */
export interface SocialLink {
  label: string;
  href: string;
}

/** Studio collaborator credit entry rendered in the home and about Partners marquee. */
export interface PartnerCredit {
  name: string;
  credit: string;
  year: string;
  href: string;
}

/** Editable client or collaborator review rendered inside the Partners & Reviews showcase panel. */
export interface ClientReview {
  quote: string;
  author: string;
  role: string;
  project: string;
  rating: number;
}

/** Optional hero showreel video and poster configuration. */
export interface ShowreelMedia {
  videoUrl: string;
  posterUrl?: string;
}

/** Global studio metadata, locale/timezone, and contact configuration. */
export interface SiteConfig {
  name: string;
  wordmark: string;
  shortMark: string;
  proprietorName: string;
  legalStructure: string;
  streetAddress: string;
  locality: string;
  postalCode: string;
  countryName: string;
  countryCode: string;
  city: string;
  address: string;
  locale: string;
  ogLocale: string;
  htmlLang: string;
  timeZone: string;
  foundedYear: number;
  email: string;
  phone: string;
  responseTime: string;
  copyright: string;
  url: string;
  showreel: ShowreelMedia | null;
  socials: SocialLink[];
  partners: PartnerCredit[];
  reviews: ClientReview[];
}

const STUDIO_NAME = "Cinevanta Studios";
const STUDIO_WORDMARK = "Cinevanta";
const STUDIO_PROPRIETOR_NAME = "Amit Shree Yadav";
const STUDIO_LEGAL_STRUCTURE = "Sole proprietorship";
const STUDIO_STREET_ADDRESS = "183, Mayur Vihar";
const STUDIO_LOCALITY = "Delhi";
const STUDIO_POSTAL_CODE = "110091";
const STUDIO_COUNTRY_NAME = "India";
const STUDIO_FOUNDED_YEAR = 2026;

/** Canonical site configuration shared across pages, metadata, JSON-LD, date formatters, and layout. */
export const site: SiteConfig = {
  name: STUDIO_NAME,
  wordmark: STUDIO_WORDMARK,
  shortMark: `${STUDIO_WORDMARK.charAt(0).toUpperCase()}*`,
  proprietorName: STUDIO_PROPRIETOR_NAME,
  legalStructure: STUDIO_LEGAL_STRUCTURE,
  streetAddress: STUDIO_STREET_ADDRESS,
  locality: STUDIO_LOCALITY,
  postalCode: STUDIO_POSTAL_CODE,
  countryName: STUDIO_COUNTRY_NAME,
  countryCode: "IN",
  city: `${STUDIO_LOCALITY}, ${STUDIO_COUNTRY_NAME}`,
  address: `${STUDIO_STREET_ADDRESS}, ${STUDIO_LOCALITY} – ${STUDIO_POSTAL_CODE}, ${STUDIO_COUNTRY_NAME}`,
  locale: "en-IN",
  ogLocale: "en_IN",
  htmlLang: "en",
  timeZone: "Asia/Kolkata",
  foundedYear: STUDIO_FOUNDED_YEAR,
  email: "amitshreeyadav@gmail.com",
  phone: "+91 7992022400",
  responseTime: "We reply within 1–2 working days.",
  copyright: `© ${STUDIO_FOUNDED_YEAR} ${STUDIO_NAME}`,
  url: getEnvSiteUrl(),
  showreel: {
    videoUrl: "https://www.youtube.com/watch?v=PUoXll37KB4",
    posterUrl: "https://i.ytimg.com/vi/PUoXll37KB4/hqdefault.jpg",
  },
  socials: [
    { label: "Instagram", href: "#" },
    { label: "YouTube", href: "https://www.youtube.com/@ammiyadav" },
    { label: "LinkedIn", href: "#" },
    { label: "X", href: "#" },
  ],
  partners: [
    {
      name: "T-Series",
      credit: "Kutumb",
      year: "2017",
      href: routes.workByCategory("film"),
    },
    {
      name: "Pocket Films",
      credit: "Gannu",
      year: "2021",
      href: routes.workByCategory("film"),
    },
    {
      name: "BookMyShow",
      credit: "Ekana Stadium",
      year: "2018",
      href: routes.eventsByStatus("past"),
    },
    {
      name: "Shyam Entertainments",
      credit: "Feature Unit",
      year: "2017",
      href: routes.workByCategory("film"),
    },
    {
      name: "Navlam Film Productions",
      credit: "Short Film Unit",
      year: "2021",
      href: routes.workByCategory("film"),
    },
    {
      name: "Prizm Production",
      credit: "Aftermovie Capture",
      year: "2018",
      href: routes.eventsByStatus("past"),
    },
    {
      name: "Cherry Films",
      credit: "Campaign Promos",
      year: "2018",
      href: routes.workByCategory("advertising"),
    },
    {
      name: "Bharat Samachar",
      credit: "Broadcast Coverage",
      year: "2018",
      href: routes.workByCategory("corporate"),
    },
    {
      name: "Ekana Stadium",
      credit: "50K Live Venue",
      year: "2018",
      href: routes.eventsByStatus("past"),
    },
    {
      name: "Times of India",
      credit: "Film Coverage",
      year: "2017",
      href: routes.workByCategory("film"),
    },
    {
      name: "Bollywood Hungama",
      credit: "Press Feature",
      year: "2017",
      href: routes.workByCategory("film"),
    },
    {
      name: "Deccan Chronicle",
      credit: "Director Interview",
      year: "2017",
      href: routes.about,
    },
  ],
  reviews: [
    {
      quote:
        "From screenplay to final theatrical masters, the direction and on-set discipline kept every schedule tight and every emotional beat intact.",
      author: "Production Desk",
      role: "Feature Film Partner",
      project: "Kutumb · 2017",
      rating: 5,
    },
    {
      quote:
        "Managing celebrity rosters, stadium cameras, and a 50,000-seat arena crowd without a single hiccup showed real command of live scale.",
      author: "Event Operations",
      role: "Live Stadium Partner",
      project: "Celebrity Cricket Cup",
      rating: 5,
    },
    {
      quote:
        "Sharp storytelling paired with clean post-production and sound craft—delivered festival-ready masters ahead of our digital release window.",
      author: "Distribution Partner",
      role: "Short Film Release",
      project: "Gannu · 2021",
      rating: 5,
    },
  ],
};

/** Formats the studio's single-line contact summary (email • phone • city) from `site`. */
export function formatStudioContactSummary(separator = " • "): string {
  return [site.email, site.phone, site.city].join(separator);
}
