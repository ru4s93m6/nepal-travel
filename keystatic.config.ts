import { config, singleton, fields } from '@keystatic/core';

const listItemLabel = (props: { value: string }) => props.value || '(empty)';

// Text content that exists once per language.
const localeFields = (lang: 'en' | 'zh-tw') =>
  fields.object(
    {
      title: fields.text({ label: 'Title', validation: { isRequired: true } }),
      subtitle: fields.text({ label: 'Subtitle', multiline: true }),
      overview: fields.text({ label: 'Overview', multiline: true }),
      priceNote: fields.text({
        label: 'Price note',
        description: 'Shown under the price, e.g. "Based on 2 travelers, standard tea house lodging. Only visible if the price is shown."',
        multiline: true,
      }),
      highlights: fields.array(fields.text({ label: 'Highlight' }), {
        label: 'Highlights',
        itemLabel: listItemLabel,
      }),
      itinerary: fields.array(
        fields.object({
          day: fields.integer({ label: 'Day' }),
          title: fields.text({ label: 'Title' }),
          description: fields.text({ label: 'Description', multiline: true }),
        }),
        {
          label: 'Itinerary',
          itemLabel: (props) => `Day ${props.fields.day.value ?? '?'}: ${props.fields.title.value}`,
        }
      ),
      includes: fields.array(fields.text({ label: 'Item' }), { label: 'Includes', itemLabel: listItemLabel }),
      excludes: fields.array(fields.text({ label: 'Item' }), { label: 'Excludes', itemLabel: listItemLabel }),
      notes: fields.array(fields.text({ label: 'Item' }), { label: 'Equipment', itemLabel: listItemLabel }),
      faq: fields.array(
        fields.object({
          question: fields.text({ label: 'Question' }),
          answer: fields.text({ label: 'Answer', multiline: true }),
        }),
        { label: 'FAQ', itemLabel: (props) => props.fields.question.value || '(empty)' }
      ),
    },
    {
      label: lang === 'en' ? '② English content' : '③ Chinese content',
      description: lang === 'en' ? 'Shown on the English pages (/en/).' : 'Shown on the Chinese pages (/zh-tw/).',
    }
  );

const tourSchema = {
  // Shared by both languages: edit once.
  common: fields.object(
    {
      durationDays: fields.integer({ label: 'Days', validation: { isRequired: true } }),
      maxAltitude: fields.integer({ label: 'Max altitude (m)', validation: { isRequired: true } }),
      difficulty: fields.text({ label: 'Difficulty', validation: { isRequired: true } }),
      currency: fields.select({
        label: 'Currency',
        description: 'Currency of the price.',
        options: [
          { label: 'USD', value: 'USD' },
          { label: 'NPR', value: 'NPR' },
        ],
        defaultValue: 'USD',
      }),
      // Text field (digits only) instead of fields.integer: clearing an integer field
      // in Keystatic leaves NaN and blocks saving, so an empty price could not be saved.
      priceFrom: fields.text({
        label: 'Price from',
        description: 'Per person, numbers only. Leave empty to hide the price on the page.',
        validation: { pattern: { regex: /^\d*$/, message: 'Numbers only' } },
      }),
      plans: fields.array(
        fields.object({
          tier: fields.select({
            label: 'Plan',
            options: [
              { label: 'Budget', value: 'budget' },
              { label: 'Standard', value: 'standard' },
              { label: 'Luxury', value: 'luxury' },
            ],
            defaultValue: 'standard',
          }),
          price: fields.text({
            label: 'Price',
            description: 'Per person, numbers only. Leave empty to show "contact us".',
            validation: { pattern: { regex: /^\d*$/, message: 'Numbers only' } },
          }),
          popular: fields.checkbox({ label: 'Mark as most popular' }),
          featuresZhTw: fields.text({ label: 'Chinese: what this plan includes (one per line)', multiline: true }),
          featuresEn: fields.text({ label: 'English: what this plan includes (one per line)', multiline: true }),
        }),
        {
          label: 'Plans',
          description: 'Optional. When filled, a plan comparison is shown on the page and "Price from" is replaced by the cheapest plan price.',
          itemLabel: (props) =>
            `${props.fields.tier.value}${props.fields.price.value ? `: ${props.fields.price.value}` : ''}`,
        }
      ),
    },
    {
      label: '① Common',
      description: 'These fields are shared by both languages: edit once, and the changes will be reflected on both language pages.',
      // Keystatic requires the spans to add up to a multiple of 12.
      // Row 1: days, altitude, difficulty. Row 2: currency, price. Row 3: plans.
      layout: [4, 4, 4, 3, 9, 12],
    }
  ),
  en: localeFields('en'),
  zhTw: localeFields('zh-tw'),
};

// One singleton per tour: fixed file path, no URL slug field, and tours cannot be
// created or deleted from the admin (new tours also need map data in code).
const tour = (label: string, id: string) =>
  singleton({
    label,
    path: `src/data/cms/tours/${id}`,
    format: { data: 'json' },
    schema: tourSchema,
  });

// Admin label and JSON file id (src/data/cms/tours/<id>.json) for each tour.
const trekking = {
  ebc: tour('Everest Base Camp Trek', 'ebc'),
  abc: tour('Annapurna Base Camp Trek', 'abc'),
  act: tour('Annapurna Circuit Trek', 'act'),
  gokyo: tour('Gokyo Lake Trek', 'gokyo'),
  langtang: tour('Langtang Valley Trek', 'langtang'),
  manaslu: tour('Manaslu Circuit Trek', 'manaslu'),
  poonHill: tour('Poon Hill Trek', 'poon_hill'),
};
const tours = {
  chitwan: tour('Chitwan National Park Tour', 'chitwan'),
  lumbini: tour('Lumbini Pilgrimage Tour', 'lumbini'),
  kathmanduValley: tour('Kathmandu Valley Tour', 'kathmandu_valley'),
  pokhara: tour('Pokhara Tour', 'pokhara'),
  bhutan: tour('Bhutan Highlights Tour', 'bhutan'),
};

// Dev: local mode, edits are written straight to the files in this repo.
// Production: Keystatic Cloud, where staff log in and each save is a commit to GitHub,
// which triggers a Vercel rebuild. To try Cloud mode locally, run the dev server with
// PUBLIC_KEYSTATIC_STORAGE=cloud and open http://127.0.0.1:4321/keystatic.
const useCloud = import.meta.env?.PROD || import.meta.env?.PUBLIC_KEYSTATIC_STORAGE === 'cloud';

export default config({
  storage: useCloud ? { kind: 'cloud' } : { kind: 'local' },
  cloud: { project: 'oriental-express/nepal-travel' },
  ui: {
    brand: { name: 'Oriental Express Travel' },
    navigation: {
      Trekking: Object.keys(trekking),
      Tours: Object.keys(tours),
    },
  },
  singletons: { ...trekking, ...tours },
});
