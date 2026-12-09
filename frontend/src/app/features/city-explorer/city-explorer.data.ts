import { CityInterestTag } from '../../core/api/models/city.models';
import {
  CITY_INTEREST_LABELS,
  DestinationVisualKind,
  PILOT_CITIES,
  PILOT_PLACES,
  PilotDistrictKey,
  getCityImagePaths,
} from '../../shared/data/cities.data';

export type ExplorerInterestFilter = 'all' | CityInterestTag;
export type ExplorerDistrictFilter = 'all' | PilotDistrictKey;
export type ExplorerSortOption = 'recommended' | 'name-asc' | 'name-desc';
export type ExplorerFallbackKind = DestinationVisualKind;

export interface ExplorerCityItem {
  readonly slug: string;
  readonly name: string;
  readonly district: string;
  readonly districtKey: PilotDistrictKey;
  readonly description: string;
  readonly tagsLabel: string;
  readonly interests: readonly CityInterestTag[];
  readonly interestSearchTerms: readonly string[];
  readonly searchAliases: readonly string[];
  readonly imagePath: string;
  readonly imageSrcset: string;
  readonly imageSizes: string;
  readonly imageAlt: string;
  readonly order: number;
}

export interface ExplorerDestinationItem {
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly tags: string;
  readonly fallbackKind: ExplorerFallbackKind;
  readonly fallbackKicker: string;
  readonly route: readonly string[];
}

export interface ExplorerFilterOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface ExplorerFilterCriteria {
  readonly query: string;
  readonly district: ExplorerDistrictFilter;
  readonly interest: ExplorerInterestFilter;
  readonly sort: ExplorerSortOption;
}

export interface ExplorerUrlQueryParams {
  readonly q: string | null;
  readonly district: string | null;
  readonly interest: string | null;
  readonly sort: string | null;
}

const WIDE_CARD_IMAGE_SIZES = '(max-width: 899px) calc(100vw - 48px), 588px';

export const EXPLORER_CITIES: readonly ExplorerCityItem[] = PILOT_CITIES.map((city) => {
  const images = getCityImagePaths(city.slug);
  return {
    slug: city.slug,
    name: city.name,
    district: city.district,
    districtKey: city.districtKey,
    description: city.description,
    tagsLabel: city.tagsLabel,
    interests: city.interests,
    interestSearchTerms: city.interests.map((tag) => `${tag} ${CITY_INTEREST_LABELS[tag]}`),
    searchAliases: city.searchAliases,
    imagePath: images.thumb600,
    imageSrcset: images.srcset,
    imageSizes: WIDE_CARD_IMAGE_SIZES,
    imageAlt: city.imageAlt,
    order: city.order,
  };
});

export const EXPLORER_DISTRICT_OPTIONS: readonly ExplorerFilterOption<ExplorerDistrictFilter>[] = [
  { value: 'all', label: 'Andhra Pradesh' },
  { value: 'ntr', label: 'NTR district' },
  { value: 'visakhapatnam', label: 'Visakhapatnam district' },
  { value: 'guntur', label: 'Guntur district' },
  { value: 'tirupati', label: 'Tirupati district' },
];

export const EXPLORER_INTEREST_OPTIONS: readonly ExplorerFilterOption<ExplorerInterestFilter>[] = [
  { value: 'all', label: 'All cities' },
  { value: 'coastal-escapes', label: CITY_INTEREST_LABELS['coastal-escapes'] },
  { value: 'education-hubs', label: CITY_INTEREST_LABELS['education-hubs'] },
  { value: 'heritage-culture', label: CITY_INTEREST_LABELS['heritage-culture'] },
  { value: 'spiritual-journeys', label: CITY_INTEREST_LABELS['spiritual-journeys'] },
];

export const EXPLORER_SORT_OPTIONS: readonly ExplorerFilterOption<ExplorerSortOption>[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
];

export const EXPLORER_DESTINATIONS: readonly ExplorerDestinationItem[] = PILOT_PLACES.map(
  (place) => ({
    slug: place.slug,
    title: place.title,
    subtitle: place.subtitle,
    description: place.description,
    tags: place.tags,
    fallbackKind: place.fallbackKind,
    fallbackKicker: place.fallbackKicker,
    route: place.route,
  }),
);

export function isValidInterestFilter(value: string | null): value is ExplorerInterestFilter {
  return EXPLORER_INTEREST_OPTIONS.some((option) => option.value === value);
}

export function isValidDistrictFilter(value: string | null): value is ExplorerDistrictFilter {
  return EXPLORER_DISTRICT_OPTIONS.some((option) => option.value === value);
}

export function isValidSortOption(value: string | null): value is ExplorerSortOption {
  return EXPLORER_SORT_OPTIONS.some((option) => option.value === value);
}

export function normalizeExplorerSearchQuery(rawQuery: string): string {
  return rawQuery.trim().replace(/\s+/g, ' ');
}

export function buildExplorerQueryParams(criteria: ExplorerFilterCriteria): ExplorerUrlQueryParams {
  const normalized = normalizeExplorerSearchQuery(criteria.query);
  return {
    q: normalized.length > 0 ? normalized : null,
    district: criteria.district !== 'all' ? criteria.district : null,
    interest: criteria.interest !== 'all' ? criteria.interest : null,
    sort: criteria.sort !== 'recommended' ? criteria.sort : null,
  };
}

/**
 * Filters and sorts illustrative pilot city guides synchronously on the client/SSR pass.
 */
export function filterAndSortExplorerCities(
  cities: readonly ExplorerCityItem[],
  criteria: ExplorerFilterCriteria,
): ExplorerCityItem[] {
  const query = normalizeExplorerSearchQuery(criteria.query).toLowerCase();

  const filtered = cities.filter((city) => {
    if (criteria.district !== 'all' && city.districtKey !== criteria.district) {
      return false;
    }

    if (criteria.interest !== 'all' && !city.interests.includes(criteria.interest)) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      city.name,
      city.district,
      city.description,
      city.tagsLabel,
      ...city.searchAliases,
      ...city.interestSearchTerms,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sort) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      default:
        return a.order - b.order;
    }
  });
}
