import { ServiceCategorySlug } from '../../core/api/models/service.models';
import {
  CanonicalLocalityRecord,
  PILOT_CITIES,
  SERVICE_CATEGORY_TILES,
  getCityLocalities,
  getLocalityBySlug,
  isKnownPilotCitySlug,
  matchesWholeSearchTerm,
} from '../../shared/data/cities.data';

export type ServicesCityFilter = 'all' | 'vijayawada' | 'visakhapatnam' | 'guntur' | 'tirupati';
export type ServicesCategoryFilter = 'all' | ServiceCategorySlug;
export type ServiceFeatureKey = 'accessible' | 'appointment' | 'parking';
export type ServiceDistanceFilter = '2km' | '5km' | 'any';
export type ServicesSortOption = 'recommended' | 'name-asc' | 'city';

export interface ServiceFeatureOption {
  readonly key: ServiceFeatureKey;
  readonly label: string;
}

export interface ServiceDistanceOption {
  readonly value: ServiceDistanceFilter;
  readonly label: string;
}

export interface ServicesSortOptionItem {
  readonly value: ServicesSortOption;
  readonly label: string;
}

export interface ServiceDirectoryEntry {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly citySlug: Exclude<ServicesCityFilter, 'all'>;
  readonly cityName: string;
  readonly localitySlug: string;
  readonly localityName: string;
  readonly category: ServiceCategorySlug;
  readonly categoryLabel: string;
  readonly categoryEyebrow: string;
  readonly iconPath: string;
  readonly summary: string;
  readonly features: readonly ServiceFeatureKey[];
  readonly distanceBand: Exclude<ServiceDistanceFilter, 'any'>;
  readonly order: number;
  readonly searchKeywords: readonly string[];
}

export interface ServicesFilterCriteria {
  readonly query: string;
  readonly city: ServicesCityFilter;
  readonly category: ServicesCategoryFilter;
  readonly locality: string;
  readonly features: readonly ServiceFeatureKey[];
  readonly distance: ServiceDistanceFilter;
  readonly sort: ServicesSortOption;
}

export interface ServicesUrlQueryParams {
  readonly q: string | null;
  readonly city: string | null;
  readonly category: string | null;
  readonly locality: string | null;
  readonly features: string | null;
  readonly distance: string | null;
  readonly sort: string | null;
}

export const SERVICE_CATEGORY_FILTER_OPTIONS: readonly {
  readonly slug: ServicesCategoryFilter;
  readonly label: string;
}[] = [
  { slug: 'all', label: 'All services' },
  ...SERVICE_CATEGORY_TILES.map((cat) => ({
    slug: cat.slug,
    label: cat.slug === 'government' ? 'Government' : cat.label,
  })),
];

export const SERVICE_CITY_OPTIONS: readonly {
  readonly value: ServicesCityFilter;
  readonly label: string;
}[] = [
  { value: 'all', label: 'All cities' },
  ...PILOT_CITIES.map((city) => ({
    value: city.slug as Exclude<ServicesCityFilter, 'all'>,
    label: city.name,
  })),
];

export const SERVICE_FEATURE_OPTIONS: readonly ServiceFeatureOption[] = [
  { key: 'accessible', label: 'Accessible entrance' },
  { key: 'appointment', label: 'Online appointment' },
  { key: 'parking', label: 'Parking available' },
];

export const SERVICE_DISTANCE_OPTIONS: readonly ServiceDistanceOption[] = [
  { value: '2km', label: 'Within 2 km' },
  { value: '5km', label: 'Within 5 km' },
  { value: 'any', label: 'Anywhere in the city' },
];

export const SERVICE_SORT_OPTIONS: readonly ServicesSortOptionItem[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'city', label: 'City' },
];

export const SERVICES_TRANSPARENCY_NOTE =
  'Preview directory · Illustrative sample listings with non-fabricated placeholders. Confirm real providers, addresses, hours, and fees directly.';

export const SERVICES_LISTINGS_DISCLAIMER =
  'Sample preview listings only — not verified real businesses. Confirm real providers, addresses, hours, fees, and facilities directly.';

const CATEGORY_META: Readonly<
  Record<
    ServiceCategorySlug,
    {
      readonly eyebrow: string;
      readonly sampleNoun: string;
      readonly summary: string;
      readonly features: readonly ServiceFeatureKey[];
      readonly distanceBand: Exclude<ServiceDistanceFilter, 'any'>;
    }
  >
> = {
  hospitals: {
    eyebrow: 'HEALTHCARE · SAMPLE GUIDE',
    sampleNoun: 'Multi-Care Clinic Guide',
    summary:
      'Illustrative medical & outpatient clinic placeholder for directory exploration and filter testing.',
    features: ['accessible', 'appointment', 'parking'],
    distanceBand: '2km',
  },
  colleges: {
    eyebrow: 'EDUCATION · SAMPLE GUIDE',
    sampleNoun: 'Higher Studies Campus Guide',
    summary:
      'Illustrative degree & technical institute placeholder highlighting campus access corridors.',
    features: ['accessible', 'parking'],
    distanceBand: '5km',
  },
  schools: {
    eyebrow: 'SCHOOLS · SAMPLE GUIDE',
    sampleNoun: 'K–12 School Directory Sample',
    summary:
      'Illustrative primary and secondary school placeholder in an established residential block.',
    features: ['accessible', 'parking'],
    distanceBand: '2km',
  },
  'pgs-hostels': {
    eyebrow: 'STAYS · SAMPLE GUIDE',
    sampleNoun: 'Student Stay & PG Sample',
    summary:
      'Illustrative student accommodation and working-professional hostel placeholder near transit.',
    features: ['appointment'],
    distanceBand: '2km',
  },
  restaurants: {
    eyebrow: 'FOOD & DINING · SAMPLE GUIDE',
    sampleNoun: 'Neighborhood Dining Sample',
    summary:
      'Illustrative regional meal & tiffin dining placeholder along everyday high-street routes.',
    features: ['accessible', 'parking'],
    distanceBand: '2km',
  },
  shopping: {
    eyebrow: 'SHOPPING · SAMPLE GUIDE',
    sampleNoun: 'Daily Retail & Market Sample',
    summary:
      'Illustrative retail centre & essential supplies placeholder with central neighbourhood access.',
    features: ['accessible', 'parking'],
    distanceBand: '5km',
  },
  transport: {
    eyebrow: 'TRANSPORT · SAMPLE GUIDE',
    sampleNoun: 'Commute & Transit Hub Sample',
    summary:
      'Illustrative local bus corridor & station access placeholder for day-to-day commuting.',
    features: ['accessible'],
    distanceBand: '2km',
  },
  government: {
    eyebrow: 'CIVIC SERVICES · SAMPLE GUIDE',
    sampleNoun: 'Civic Desk & Facilitation Sample',
    summary:
      'Illustrative municipal & citizen service counter placeholder — confirm official portals directly.',
    features: ['accessible', 'appointment'],
    distanceBand: '5km',
  },
};

function buildCityLocalityMatrix(): readonly ServiceDirectoryEntry[] {
  const entries: ServiceDirectoryEntry[] = [];
  let order = 0;

  for (const city of PILOT_CITIES) {
    const citySlug = city.slug as Exclude<ServicesCityFilter, 'all'>;
    const localities: readonly CanonicalLocalityRecord[] = getCityLocalities(citySlug);

    SERVICE_CATEGORY_TILES.forEach((catTile, categoryIndex) => {
      const meta = CATEGORY_META[catTile.slug];
      const locality = localities[categoryIndex % localities.length];
      const slug = `${citySlug}-${catTile.slug}-sample`;

      entries.push({
        id: `svc-${order + 1}`,
        slug,
        name: `${city.name} ${meta.sampleNoun}`,
        citySlug,
        cityName: city.name,
        localitySlug: locality.slug,
        localityName: locality.name,
        category: catTile.slug,
        categoryLabel: catTile.label,
        categoryEyebrow: meta.eyebrow,
        iconPath: catTile.iconPath,
        summary: meta.summary,
        features: meta.features,
        distanceBand: meta.distanceBand,
        order,
        searchKeywords: [
          ...city.searchAliases,
          catTile.slug,
          catTile.label,
          locality.name,
          locality.slug,
          meta.sampleNoun,
        ],
      });
      order++;
    });
  }

  return entries;
}

export const SAMPLE_SERVICE_LISTINGS: readonly ServiceDirectoryEntry[] = buildCityLocalityMatrix();

export function isValidServicesCityFilter(value: string | null): value is ServicesCityFilter {
  return value === 'all' || isKnownPilotCitySlug(value);
}

export function isValidServicesCategoryFilter(
  value: string | null,
): value is ServicesCategoryFilter {
  return SERVICE_CATEGORY_FILTER_OPTIONS.some((option) => option.slug === value);
}

export function isValidServiceDistanceFilter(value: string | null): value is ServiceDistanceFilter {
  return SERVICE_DISTANCE_OPTIONS.some((option) => option.value === value);
}

export function isValidServicesSortOption(value: string | null): value is ServicesSortOption {
  return SERVICE_SORT_OPTIONS.some((option) => option.value === value);
}

export function isValidServiceFeatureKey(value: string): value is ServiceFeatureKey {
  return SERVICE_FEATURE_OPTIONS.some((option) => option.key === value);
}

export function parseFeaturesParam(rawFeatures: string | null): readonly ServiceFeatureKey[] {
  if (!rawFeatures) {
    return [];
  }
  const selected = new Set<ServiceFeatureKey>();
  for (const part of rawFeatures.split(',')) {
    const trimmed = part.trim();
    if (isValidServiceFeatureKey(trimmed)) {
      selected.add(trimmed);
    }
  }
  // Preserve canonical option order so URL encoding is deterministic and loop-free
  return SERVICE_FEATURE_OPTIONS.map((opt) => opt.key).filter((key) => selected.has(key));
}

export function normalizeServicesSearchQuery(rawQuery: string): string {
  return rawQuery.trim().replace(/\s+/g, ' ');
}

export function resolveServicesCityName(city: ServicesCityFilter): string {
  if (city === 'all') {
    return 'Andhra Pradesh';
  }
  return PILOT_CITIES.find((item) => item.slug === city)?.name ?? 'Andhra Pradesh';
}

export function resolveValidLocalityForCity(
  rawLocality: string | null,
  city: ServicesCityFilter,
): string {
  if (!rawLocality || rawLocality === 'all') {
    return 'all';
  }
  const matched = getLocalityBySlug(rawLocality, city);
  return matched ? matched.slug : 'all';
}

export function buildServicesQueryParams(criteria: ServicesFilterCriteria): ServicesUrlQueryParams {
  const normalizedQ = normalizeServicesSearchQuery(criteria.query);
  const canonicalFeatures = SERVICE_FEATURE_OPTIONS.map((opt) => opt.key).filter((key) =>
    criteria.features.includes(key),
  );
  const canonicalLocality = resolveValidLocalityForCity(criteria.locality, criteria.city);

  return {
    q: normalizedQ.length > 0 ? normalizedQ : null,
    city: criteria.city !== 'all' ? criteria.city : null,
    category: criteria.category !== 'all' ? criteria.category : null,
    locality: canonicalLocality !== 'all' ? canonicalLocality : null,
    features: canonicalFeatures.length > 0 ? canonicalFeatures.join(',') : null,
    distance: criteria.distance !== 'any' ? criteria.distance : null,
    sort: criteria.sort !== 'recommended' ? criteria.sort : null,
  };
}

export function filterAndSortServices(
  listings: readonly ServiceDirectoryEntry[],
  criteria: ServicesFilterCriteria,
): ServiceDirectoryEntry[] {
  const normalizedQuery = normalizeServicesSearchQuery(criteria.query).toLowerCase();
  const validLocality = resolveValidLocalityForCity(criteria.locality, criteria.city);

  const filtered = listings.filter((item) => {
    if (criteria.city !== 'all' && item.citySlug !== criteria.city) {
      return false;
    }

    if (criteria.category !== 'all' && item.category !== criteria.category) {
      return false;
    }

    if (validLocality !== 'all' && item.localitySlug !== validLocality) {
      return false;
    }

    if (
      criteria.features.length > 0 &&
      !criteria.features.every((required) => item.features.includes(required))
    ) {
      return false;
    }

    if (criteria.distance === '2km' && item.distanceBand !== '2km') {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      item.name,
      item.cityName,
      item.localityName,
      item.categoryLabel,
      item.categoryEyebrow,
      item.summary,
      ...item.searchKeywords,
    ]
      .join(' ')
      .toLowerCase();

    if (haystack.includes(normalizedQuery)) {
      return true;
    }

    // Also match multi-word queries when every distinct non-trivial token matches anywhere
    const tokens = normalizedQuery.split(' ').filter((token) => token.length >= 2);
    return (
      tokens.length > 1 &&
      tokens.every((token) => matchesWholeSearchTerm(haystack, token) || haystack.includes(token))
    );
  });

  if (criteria.sort === 'name-asc') {
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }

  if (criteria.sort === 'city') {
    return [...filtered].sort((a, b) => a.cityName.localeCompare(b.cityName) || a.order - b.order);
  }

  return [...filtered].sort((a, b) => a.order - b.order);
}
