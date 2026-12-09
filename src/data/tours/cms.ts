import type { PlanTier, TourContent, TourData, TourPlan } from './types';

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
    plans?: { tier: PlanTier; price: string; popular: boolean; featuresZhTw: string; featuresEn: string }[];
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
const toLines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);

export function fromCms(id: string, heroImage: string, data: CmsTour): TourData {
  const plans: TourPlan[] = (data.common.plans ?? []).map((p) => ({
    tier: p.tier,
    price: p.price ? Number(p.price) : undefined,
    popular: p.popular,
    features: { 'zh-tw': toLines(p.featuresZhTw), en: toLines(p.featuresEn) },
  }));
  // With plans, the hero "From" price is the cheapest plan's price.
  const planPrices = plans.map((p) => p.price).filter((n): n is number => n !== undefined);
  const priceFrom = planPrices.length
    ? Math.min(...planPrices)
    : data.common.priceFrom ? Number(data.common.priceFrom) : undefined;

  return {
    id,
    heroImage,
    durationDays: data.common.durationDays,
    difficulty: data.common.difficulty,
    maxAltitude: data.common.maxAltitude,
    priceFrom,
    priceCurrency: data.common.currency as TourData['priceCurrency'],
    plans,
    locales: {
      en: toContent(data.en),
      'zh-tw': toContent(data.zhTw),
    },
  };
}
