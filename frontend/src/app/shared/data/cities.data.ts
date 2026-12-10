import { CityInterestTag } from '../../core/api/models/city.models';
import { ServiceCategorySlug } from '../../core/api/models/service.models';

export type PilotDistrictKey = 'ntr' | 'visakhapatnam' | 'guntur' | 'tirupati';
export type DestinationVisualKind = 'landmark' | 'beach' | 'heritage' | 'spiritual';

export interface CanonicalServiceCategory {
  readonly slug: ServiceCategorySlug;
  readonly label: string;
  readonly iconPath: string;
}

export const SERVICE_CATEGORY_TILES: readonly CanonicalServiceCategory[] = [
  { slug: 'hospitals', label: 'Hospitals', iconPath: '/assets/icons/category-hospitals.svg' },
  { slug: 'colleges', label: 'Colleges', iconPath: '/assets/icons/category-colleges.svg' },
  { slug: 'schools', label: 'Schools', iconPath: '/assets/icons/category-schools.svg' },
  {
    slug: 'pgs-hostels',
    label: 'PGs & hostels',
    iconPath: '/assets/icons/category-pgs-hostels.svg',
  },
  { slug: 'restaurants', label: 'Restaurants', iconPath: '/assets/icons/category-restaurants.svg' },
  { slug: 'shopping', label: 'Shopping', iconPath: '/assets/icons/category-shopping.svg' },
  { slug: 'transport', label: 'Transport', iconPath: '/assets/icons/category-transport.svg' },
  { slug: 'government', label: 'Government', iconPath: '/assets/icons/category-government.svg' },
];

export interface CanonicalCityRecord {
  readonly slug: string;
  readonly name: string;
  readonly district: string;
  readonly districtKey: PilotDistrictKey;
  readonly description: string;
  readonly tagsLabel: string;
  readonly interests: readonly CityInterestTag[];
  readonly searchAliases: readonly string[];
  readonly imageAlt: string;
  readonly order: number;
}

export interface CanonicalPlaceRecord {
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly tags: string;
  readonly fallbackKind: DestinationVisualKind;
  readonly fallbackKicker: string;
  readonly route: readonly string[];
  readonly searchAliases: readonly string[];
}

export const CITY_INTEREST_LABELS: Readonly<Record<CityInterestTag, string>> = {
  'coastal-escapes': 'Coastal escapes',
  'education-hubs': 'Education hubs',
  'heritage-culture': 'Heritage & culture',
  'spiritual-journeys': 'Spiritual journeys',
};

export const PILOT_CITIES: readonly CanonicalCityRecord[] = [
  {
    slug: 'vijayawada',
    name: 'Vijayawada',
    district: 'NTR district · Andhra Pradesh',
    districtKey: 'ntr',
    description: 'Riverside energy. Everyday opportunity.',
    tagsLabel: 'Riverfront · Culture',
    interests: ['education-hubs', 'heritage-culture'],
    searchAliases: ['vijayawada', 'bezawada'],
    imageAlt: 'Prakasam Barrage across the Krishna River and Indrakeeladri hill in Vijayawada',
    order: 0,
  },
  {
    slug: 'visakhapatnam',
    name: 'Visakhapatnam',
    district: 'Visakhapatnam district · Andhra Pradesh',
    districtKey: 'visakhapatnam',
    description: 'Coastal living, with a world of possibility.',
    tagsLabel: 'Beaches · Nature',
    interests: ['coastal-escapes', 'education-hubs'],
    searchAliases: ['visakhapatnam', 'vizag', 'waltair'],
    imageAlt: 'Visakhapatnam coastline along RK Beach framed by green hills',
    order: 1,
  },
  {
    slug: 'guntur',
    name: 'Guntur',
    district: 'Guntur district · Andhra Pradesh',
    districtKey: 'guntur',
    description: 'A spirited city, rooted in rich heritage.',
    tagsLabel: 'Education · Heritage',
    interests: ['education-hubs', 'heritage-culture'],
    searchAliases: ['guntur'],
    imageAlt: 'Historic Amaravati Maha Stupa near Guntur surrounded by lawns',
    order: 2,
  },
  {
    slug: 'tirupati',
    name: 'Tirupati',
    district: 'Tirupati district · Andhra Pradesh',
    districtKey: 'tirupati',
    description: 'Sacred hills. Inspiring new beginnings.',
    tagsLabel: 'Spirituality · Hills',
    interests: ['spiritual-journeys', 'heritage-culture'],
    searchAliases: ['tirupati', 'tirumala temple town'],
    imageAlt: 'Temple architecture and lush green hills in Tirupati',
    order: 3,
  },
];

export const PILOT_PLACES: readonly CanonicalPlaceRecord[] = [
  {
    slug: 'prakasam-barrage',
    title: 'Prakasam Barrage',
    subtitle: 'Vijayawada · Andhra Pradesh',
    description: 'A golden-hour walk along the Krishna.',
    tags: 'LANDMARK',
    fallbackKind: 'landmark',
    fallbackKicker: 'RIVERFRONT LANDMARK',
    route: ['/places', 'prakasam-barrage'],
    searchAliases: ['prakasam', 'barrage', 'krishna'],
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
    searchAliases: ['rk beach', 'ramakrishna beach', 'beach'],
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
    searchAliases: ['amaravati', 'stupa'],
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
    searchAliases: ['tirumala', 'hills'],
  },
];

export interface CityImagePaths {
  readonly thumb600: string;
  readonly full1080: string;
  readonly srcset: string;
}

export function getCityImagePaths(slug: string): CityImagePaths {
  const thumb600 = `/assets/images/city-${slug}-600w.webp`;
  const full1080 = `/assets/images/city-${slug}-1080w.webp`;
  return {
    thumb600,
    full1080,
    srcset: `${thumb600} 600w, ${full1080} 1080w`,
  };
}

export function matchesWholeSearchTerm(normalizedQuery: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\b)${escaped}(?:\\b|$)`, 'i').test(normalizedQuery);
}

export function resolveCanonicalCitySlug(rawQuery: string): string | null {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  for (const city of PILOT_CITIES) {
    if (city.searchAliases.some((alias) => matchesWholeSearchTerm(normalized, alias))) {
      return city.slug;
    }
  }
  return null;
}

export function resolveCanonicalPlaceSlug(rawQuery: string): string | null {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  for (const place of PILOT_PLACES) {
    if (place.searchAliases.some((alias) => matchesWholeSearchTerm(normalized, alias))) {
      return place.slug;
    }
  }
  return null;
}

export function getPilotCityBySlug(
  slug: string | null | undefined,
): CanonicalCityRecord | undefined {
  if (!slug) {
    return undefined;
  }
  return PILOT_CITIES.find((city) => city.slug === slug);
}

export function isKnownPilotCitySlug(slug: string | null | undefined): boolean {
  return getPilotCityBySlug(slug) !== undefined;
}

export interface CanonicalLocalityRecord {
  readonly slug: string;
  readonly citySlug: string;
  readonly name: string;
  readonly eyebrow: string;
  readonly summary: string;
  readonly featuredInCityDetails: boolean;
}

export const PILOT_CITY_LOCALITIES: readonly CanonicalLocalityRecord[] = [
  {
    slug: 'benz-circle',
    citySlug: 'vijayawada',
    name: 'Benz Circle',
    eyebrow: 'WELL CONNECTED',
    summary: 'Shopping, dining and easy city access.',
    featuredInCityDetails: true,
  },
  {
    slug: 'patamata',
    citySlug: 'vijayawada',
    name: 'Patamata',
    eyebrow: 'EVERYDAY CONVENIENCE',
    summary: 'Residential streets, schools and essentials.',
    featuredInCityDetails: true,
  },
  {
    slug: 'governorpet',
    citySlug: 'vijayawada',
    name: 'Governorpet',
    eyebrow: 'CITY CENTRE',
    summary: 'Markets, transport and established commerce.',
    featuredInCityDetails: true,
  },
  {
    slug: 'labbipet',
    citySlug: 'vijayawada',
    name: 'Labbipet',
    eyebrow: 'RETAIL & OFFICES',
    summary: 'Commercial lanes, coaching centres and daily errands.',
    featuredInCityDetails: false,
  },
  {
    slug: 'tadepalli',
    citySlug: 'vijayawada',
    name: 'Tadepalli',
    eyebrow: 'RIVER CORRIDOR',
    summary: 'Growing residential corridor linking Vijayawada and Amaravati.',
    featuredInCityDetails: false,
  },
  {
    slug: 'mvp-colony',
    citySlug: 'visakhapatnam',
    name: 'MVP Colony',
    eyebrow: 'COASTAL RESIDENTIAL',
    summary: 'Walkable blocks near Beach Road, parks and daily stores.',
    featuredInCityDetails: true,
  },
  {
    slug: 'madhurawada',
    citySlug: 'visakhapatnam',
    name: 'Madhurawada',
    eyebrow: 'CAMPUS CORRIDOR',
    summary: 'Growing residential pockets near tech hubs and colleges.',
    featuredInCityDetails: true,
  },
  {
    slug: 'dwaraka-nagar',
    citySlug: 'visakhapatnam',
    name: 'Dwaraka Nagar',
    eyebrow: 'TRANSIT HUB',
    summary: 'Central access to main bus corridors, clinics and markets.',
    featuredInCityDetails: true,
  },
  {
    slug: 'brodipet',
    citySlug: 'guntur',
    name: 'Brodipet',
    eyebrow: 'STUDENT & RETAIL',
    summary: 'Bookshops, coaching centres, cafés and bus connectivity.',
    featuredInCityDetails: true,
  },
  {
    slug: 'lakshmipuram',
    citySlug: 'guntur',
    name: 'Lakshmipuram',
    eyebrow: 'RESIDENTIAL HUB',
    summary: 'Quiet avenues, clinics, grocery stores and dining spots.',
    featuredInCityDetails: true,
  },
  {
    slug: 'arundelpet',
    citySlug: 'guntur',
    name: 'Arundelpet',
    eyebrow: 'CENTRAL ACCESS',
    summary: 'Established commercial lanes close to station roads.',
    featuredInCityDetails: true,
  },
  {
    slug: 'tiruchanur-road',
    citySlug: 'tirupati',
    name: 'Tiruchanur Road',
    eyebrow: 'TRANSIT CORRIDOR',
    summary: 'Direct access to pilgrim stays, transit links and dining.',
    featuredInCityDetails: true,
  },
  {
    slug: 'alipiri',
    citySlug: 'tirupati',
    name: 'Alipiri',
    eyebrow: 'FOOTHILL ACCESS',
    summary: 'Gateway to Tirumala steps, serene lanes and nearby colleges.',
    featuredInCityDetails: true,
  },
  {
    slug: 'balaji-colony',
    citySlug: 'tirupati',
    name: 'Balaji Colony',
    eyebrow: 'STUDENT & FAMILY',
    summary: 'Established residential blocks with markets and clinics.',
    featuredInCityDetails: true,
  },
];

export function getCityLocalities(
  citySlug: string | null | undefined,
): readonly CanonicalLocalityRecord[] {
  if (!citySlug || citySlug === 'all') {
    return PILOT_CITY_LOCALITIES;
  }
  return PILOT_CITY_LOCALITIES.filter((loc) => loc.citySlug === citySlug);
}

export function getFeaturedCityLocalities(citySlug: string): readonly CanonicalLocalityRecord[] {
  return getCityLocalities(citySlug).filter((loc) => loc.featuredInCityDetails);
}

export function getLocalityBySlug(
  localitySlug: string | null | undefined,
  citySlug?: string | null,
): CanonicalLocalityRecord | undefined {
  if (!localitySlug) {
    return undefined;
  }
  return PILOT_CITY_LOCALITIES.find(
    (loc) =>
      loc.slug === localitySlug && (!citySlug || citySlug === 'all' || loc.citySlug === citySlug),
  );
}
