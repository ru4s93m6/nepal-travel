export interface DailyItinerary {
  day: number;
  title: string;
  description: string;
}

export interface TourContent {
  title: string;
  subtitle: string;
  overview: string;
  highlights: string[];
  itinerary: DailyItinerary[];
  includes: string[];
  excludes: string[];
  notes: string[];
  priceNote?: string;
  faq?: {
    question: string;
    answer: string;
  }[];
}

export interface TourData {
  id: string;
  heroImage: string;
  durationDays: number;
  difficulty: string;
  maxAltitude: number;
  priceFrom?: number;
  priceCurrency?: 'USD' | 'NPR';
  locales: {
    'zh-tw': TourContent;
    en: TourContent;
  };
}
