import { ServiceCategorySlug } from '../../core/api/models/service.models';

export type DestinationVisualKind = 'landmark' | 'beach' | 'heritage' | 'spiritual';

export interface ShowcaseCardItem {
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly tags: string;
  readonly route: readonly string[];
  readonly imagePath?: string;
  readonly imageSrcset?: string;
  readonly imageSizes?: string;
  readonly imageAlt?: string;
  readonly fallbackKind?: DestinationVisualKind;
  readonly fallbackKicker?: string;
}

export interface LandingCategoryItem {
  readonly slug: ServiceCategorySlug;
  readonly label: string;
  readonly iconPath: string;
  readonly keywords: readonly string[];
}

export interface PopularCityLink {
  readonly slug: string;
  readonly label: string;
}

export interface HeroPreviewData {
  readonly slug: string;
  readonly label: string;
  readonly imagePath: string;
  readonly imageSrcset: string;
  readonly imageSizes: string;
  readonly imageAlt: string;
}

export interface LandingSearchTarget {
  readonly commands: readonly string[];
  readonly queryParams?: Readonly<Record<string, string>>;
}

const SHOWCASE_CARD_IMAGE_SIZES =
  '(max-width: 599px) calc(100vw - 48px), (max-width: 899px) calc(50vw - 36px), 282px';

export const HERO_PREVIEW_CITY: HeroPreviewData = {
  slug: 'vijayawada',
  label: 'Vijayawada',
  imagePath: '/assets/images/city-vijayawada-1080w.webp',
  imageSrcset:
    '/assets/images/city-vijayawada-600w.webp 600w, /assets/images/city-vijayawada-1080w.webp 1080w',
  imageSizes: '(max-width: 899px) calc(100vw - 48px), 534px',
  imageAlt: 'Prakasam Barrage and Krishna River sunset view in Vijayawada',
};

export const HERO_POPULAR_CITIES: readonly PopularCityLink[] = [
  { slug: 'vijayawada', label: 'Vijayawada' },
  { slug: 'visakhapatnam', label: 'Visakhapatnam' },
  { slug: 'tirupati', label: 'Tirupati' },
];

export const HERO_TRUST_SIGNALS: readonly string[] = ['Curated city guides', 'Local insights'];

export const FEATURED_CITIES: readonly ShowcaseCardItem[] = [
  {
    slug: 'vijayawada',
    title: 'Vijayawada',
    subtitle: 'NTR district · Andhra Pradesh',
    description: 'Riverside energy. Everyday opportunity.',
    tags: 'Riverfront · Culture',
    imagePath: '/assets/images/city-vijayawada-600w.webp',
    imageSrcset:
      '/assets/images/city-vijayawada-600w.webp 600w, /assets/images/city-vijayawada-1080w.webp 1080w',
    imageSizes: SHOWCASE_CARD_IMAGE_SIZES,
    imageAlt: 'Prakasam Barrage across the Krishna River and Indrakeeladri hill in Vijayawada',
    route: ['/cities', 'vijayawada'],
  },
  {
    slug: 'visakhapatnam',
    title: 'Visakhapatnam',
    subtitle: 'Visakhapatnam district · Andhra Pradesh',
    description: 'Coastal living, with a world of possibility.',
    tags: 'Beaches · Nature',
    imagePath: '/assets/images/city-visakhapatnam-600w.webp',
    imageSrcset:
      '/assets/images/city-visakhapatnam-600w.webp 600w, /assets/images/city-visakhapatnam-1080w.webp 1080w',
    imageSizes: SHOWCASE_CARD_IMAGE_SIZES,
    imageAlt: 'Visakhapatnam coastline along RK Beach framed by green hills',
    route: ['/cities', 'visakhapatnam'],
  },
  {
    slug: 'guntur',
    title: 'Guntur',
    subtitle: 'Guntur district · Andhra Pradesh',
    description: 'A spirited city, rooted in rich heritage.',
    tags: 'Education · Heritage',
    imagePath: '/assets/images/city-guntur-600w.webp',
    imageSrcset:
      '/assets/images/city-guntur-600w.webp 600w, /assets/images/city-guntur-1080w.webp 1080w',
    imageSizes: SHOWCASE_CARD_IMAGE_SIZES,
    imageAlt: 'Historic Amaravati Maha Stupa near Guntur surrounded by lawns',
    route: ['/cities', 'guntur'],
  },
  {
    slug: 'tirupati',
    title: 'Tirupati',
    subtitle: 'Tirupati district · Andhra Pradesh',
    description: 'Sacred hills. Inspiring new beginnings.',
    tags: 'Spirituality · Hills',
    imagePath: '/assets/images/city-tirupati-600w.webp',
    imageSrcset:
      '/assets/images/city-tirupati-600w.webp 600w, /assets/images/city-tirupati-1080w.webp 1080w',
    imageSizes: SHOWCASE_CARD_IMAGE_SIZES,
    imageAlt: 'Temple architecture and lush green hills in Tirupati',
    route: ['/cities', 'tirupati'],
  },
];

export const SERVICE_CATEGORIES: readonly LandingCategoryItem[] = [
  {
    slug: 'hospitals',
    label: 'Hospitals',
    iconPath: '/assets/icons/category-hospitals.svg',
    keywords: ['hospital', 'hospitals', 'clinic', 'clinics', 'medical', 'health', 'doctor'],
  },
  {
    slug: 'colleges',
    label: 'Colleges',
    iconPath: '/assets/icons/category-colleges.svg',
    keywords: ['college', 'colleges', 'university', 'universities', 'campus', 'degree'],
  },
  {
    slug: 'schools',
    label: 'Schools',
    iconPath: '/assets/icons/category-schools.svg',
    keywords: ['school', 'schools', 'academy', 'academies'],
  },
  {
    slug: 'pgs-hostels',
    label: 'PGs & hostels',
    iconPath: '/assets/icons/category-pgs-hostels.svg',
    keywords: ['pg', 'pgs', 'hostel', 'hostels', 'accommodation', 'stay', 'stays', 'room', 'rooms'],
  },
  {
    slug: 'restaurants',
    label: 'Restaurants',
    iconPath: '/assets/icons/category-restaurants.svg',
    keywords: ['restaurant', 'restaurants', 'food', 'dining', 'cafe', 'cafes'],
  },
  {
    slug: 'shopping',
    label: 'Shopping',
    iconPath: '/assets/icons/category-shopping.svg',
    keywords: ['shop', 'shopping', 'mall', 'malls', 'market', 'markets', 'store', 'stores'],
  },
  {
    slug: 'transport',
    label: 'Transport',
    iconPath: '/assets/icons/category-transport.svg',
    keywords: [
      'transport',
      'bus',
      'buses',
      'train',
      'trains',
      'metro',
      'commute',
      'station',
      'stations',
    ],
  },
  {
    slug: 'government',
    label: 'Government',
    iconPath: '/assets/icons/category-government.svg',
    keywords: ['government', 'civic', 'municipal', 'office', 'offices', 'passport'],
  },
];

export const FEATURED_DESTINATIONS: readonly ShowcaseCardItem[] = [
  {
    slug: 'prakasam-barrage',
    title: 'Prakasam Barrage',
    subtitle: 'Vijayawada · Andhra Pradesh',
    description: 'A golden-hour walk along the Krishna.',
    tags: 'LANDMARK',
    fallbackKind: 'landmark',
    fallbackKicker: 'RIVERFRONT LANDMARK',
    route: ['/places', 'prakasam-barrage'],
  },
  {
    slug: 'rk-beach',
    title: 'RK Beach',
    subtitle: 'Visakhapatnam · Andhra Pradesh',
    description: 'Sea breeze, slow walks and coastal views.',
    tags: 'BEACH',
    fallbackKind: 'beach',
    fallbackKicker: 'COASTAL PROMENADE',
    route: ['/places', 'rk-beach'],
  },
  {
    slug: 'amaravati-stupa',
    title: 'Amaravati Stupa',
    subtitle: 'Near Guntur · Andhra Pradesh',
    description: 'Discover Andhra’s Buddhist heritage.',
    tags: 'HERITAGE',
    fallbackKind: 'heritage',
    fallbackKicker: 'ANCIENT HERITAGE',
    route: ['/places', 'amaravati-stupa'],
  },
  {
    slug: 'tirumala-hills',
    title: 'Tirumala Hills',
    subtitle: 'Tirupati · Andhra Pradesh',
    description: 'A peaceful escape above the city.',
    tags: 'SPIRITUAL',
    fallbackKind: 'spiritual',
    fallbackKicker: 'SACRED HILLS',
    route: ['/places', 'tirumala-hills'],
  },
];

const CITY_SEARCH_ALIASES: readonly { readonly slug: string; readonly terms: readonly string[] }[] =
  [
    { slug: 'vijayawada', terms: ['vijayawada', 'bezawada'] },
    { slug: 'visakhapatnam', terms: ['visakhapatnam', 'vizag', 'waltair'] },
    { slug: 'guntur', terms: ['guntur'] },
    { slug: 'tirupati', terms: ['tirupati', 'tirumala temple town'] },
  ];

const PLACE_SEARCH_ALIASES: readonly {
  readonly slug: string;
  readonly terms: readonly string[];
}[] = [
  { slug: 'prakasam-barrage', terms: ['prakasam', 'barrage', 'krishna'] },
  { slug: 'rk-beach', terms: ['rk beach', 'ramakrishna beach', 'beach'] },
  { slug: 'amaravati-stupa', terms: ['amaravati', 'stupa'] },
  { slug: 'tirumala-hills', terms: ['tirumala', 'hills'] },
];

function matchesWholeTerm(normalizedQuery: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\b)${escaped}(?:\\b|$)`, 'i').test(normalizedQuery);
}

/**
 * Resolves a landing-page search query into the closest existing CitySphere route
 * without claiming live backend full-text search.
 */
export function resolveLandingSearchRoute(rawQuery: string): LandingSearchTarget {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return { commands: ['/explore'] };
  }

  for (const city of CITY_SEARCH_ALIASES) {
    if (city.terms.some((term) => matchesWholeTerm(normalized, term))) {
      return { commands: ['/cities', city.slug] };
    }
  }

  for (const place of PLACE_SEARCH_ALIASES) {
    if (place.terms.some((term) => matchesWholeTerm(normalized, term))) {
      return { commands: ['/places', place.slug] };
    }
  }

  for (const category of SERVICE_CATEGORIES) {
    if (category.keywords.some((kw) => matchesWholeTerm(normalized, kw))) {
      return { commands: ['/services'], queryParams: { category: category.slug } };
    }
  }

  return {
    commands: ['/explore'],
    queryParams: { q: rawQuery.trim() },
  };
}
