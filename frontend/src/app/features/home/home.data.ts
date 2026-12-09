import { ServiceCategorySlug } from '../../core/api/models/service.models';
import {
  DestinationVisualKind,
  PILOT_CITIES,
  PILOT_PLACES,
  getCityImagePaths,
  matchesWholeSearchTerm,
  resolveCanonicalCitySlug,
  resolveCanonicalPlaceSlug,
} from '../../shared/data/cities.data';

export type { DestinationVisualKind };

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

const vijayawadaImages = getCityImagePaths('vijayawada');

export const HERO_PREVIEW_CITY: HeroPreviewData = {
  slug: 'vijayawada',
  label: 'Vijayawada',
  imagePath: vijayawadaImages.full1080,
  imageSrcset: vijayawadaImages.srcset,
  imageSizes: '(max-width: 899px) calc(100vw - 48px), 534px',
  imageAlt: 'Prakasam Barrage and Krishna River sunset view in Vijayawada',
};

export const HERO_POPULAR_CITIES: readonly PopularCityLink[] = PILOT_CITIES.filter((city) =>
  ['vijayawada', 'visakhapatnam', 'tirupati'].includes(city.slug),
).map((city) => ({ slug: city.slug, label: city.name }));

export const HERO_TRUST_SIGNALS: readonly string[] = ['Curated city guides', 'Local insights'];

export const FEATURED_CITIES: readonly ShowcaseCardItem[] = PILOT_CITIES.map((city) => {
  const images = getCityImagePaths(city.slug);
  return {
    slug: city.slug,
    title: city.name,
    subtitle: city.district,
    description: city.description,
    tags: city.tagsLabel,
    imagePath: images.thumb600,
    imageSrcset: images.srcset,
    imageSizes: SHOWCASE_CARD_IMAGE_SIZES,
    imageAlt: city.imageAlt,
    route: ['/cities', city.slug],
  };
});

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

export const FEATURED_DESTINATIONS: readonly ShowcaseCardItem[] = PILOT_PLACES.map((place) => ({
  slug: place.slug,
  title: place.title,
  subtitle: place.subtitle,
  description: place.description,
  tags: place.tags,
  fallbackKind: place.fallbackKind,
  fallbackKicker: place.fallbackKicker,
  route: place.route,
}));

/**
 * Resolves a landing-page search query into the closest existing CitySphere route
 * without claiming live backend full-text search.
 */
export function resolveLandingSearchRoute(rawQuery: string): LandingSearchTarget {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return { commands: ['/explore'] };
  }

  const citySlug = resolveCanonicalCitySlug(normalized);
  if (citySlug) {
    return { commands: ['/cities', citySlug] };
  }

  const placeSlug = resolveCanonicalPlaceSlug(normalized);
  if (placeSlug) {
    return { commands: ['/places', placeSlug] };
  }

  for (const category of SERVICE_CATEGORIES) {
    if (category.keywords.some((kw) => matchesWholeSearchTerm(normalized, kw))) {
      return { commands: ['/services'], queryParams: { category: category.slug } };
    }
  }

  return {
    commands: ['/explore'],
    queryParams: { q: rawQuery.trim() },
  };
}
