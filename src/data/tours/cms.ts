import type { TourContent, TourData } from './types';

// Shape of a tour JSON file managed in Keystatic (see keystatic.config.ts).
interface CmsLocale {
  title: string;
  subtitle: string;
  overview: string;
  priceNote: string;
  highlights: string[];
  itinerary: { day: number | null; title: string; description: string }[];
  includes: string[];
  excludes: string[];
  notes: string[];
  faq: { question: string; answer: string }[];
}

export interface CmsTour {
  common: {
    durationDays: number;
    maxAltitude: number;
    difficulty: string;
    currency: string;
    priceFrom: string;
  };
  en: CmsLocale;
  zhTw: CmsLocale;
}

const toContent = (c: CmsLocale): TourContent => ({
  title: c.title,
  subtitle: c.subtitle,
  overview: c.overview,
  priceNote: c.priceNote || undefined,
  highlights: c.highlights,
  itinerary: c.itinerary.map((d) => ({ day: d.day ?? 0, title: d.title, description: d.description })),
  includes: c.includes,
  excludes: c.excludes,
  notes: c.notes,
  faq: c.faq,
});

// Converts Keystatic JSON into the TourData shape the pages use.
// id and heroImage stay in code: they are not editable in the admin.
export function fromCms(id: string, heroImage: string, data: CmsTour): TourData {
  return {
    id,
    heroImage,
    durationDays: data.common.durationDays,
    difficulty: data.common.difficulty,
    maxAltitude: data.common.maxAltitude,
    priceFrom: data.common.priceFrom ? Number(data.common.priceFrom) : undefined,
    priceCurrency: data.common.currency as TourData['priceCurrency'],
    locales: {
      en: toContent(data.en),
      'zh-tw': toContent(data.zhTw),
    },
  };
}
