import { ExpenseCategoryId } from '../../core/api/models/budget.models';
import { SavedBudgetPlanDto, UserActivityItemDto } from '../../core/api/models/dashboard.models';
import {
  CityImagePaths,
  PILOT_CITIES,
  PILOT_PLACE_SUMMARIES,
  SERVICE_CATEGORY_TILES,
  getCityImagePaths,
  getPilotCityBySlug,
} from '../../shared/data/cities.data';
import {
  AccommodationType,
  EstimatorLifestyle,
  EstimatorPurposeProfile,
  buildDefaultAllocation,
  calculateCostEstimate,
  formatInr,
} from '../cost-estimator/cost-estimator.data';
import { SAMPLE_SERVICE_LISTINGS } from '../services-directory/services-directory.data';

export type SavedPlaceCategoryKey =
  'all' | 'hospitals' | 'colleges' | 'pgs-hostels' | 'restaurants' | 'attractions';

export type DashboardInterestKey =
  'student-life' | 'essential-services' | 'weekend-trips' | 'coastal-living' | 'heritage-food';

export interface DashboardSavedPlaceItem {
  readonly id: string;
  readonly slug: string;
  readonly category: Exclude<SavedPlaceCategoryKey, 'all'>;
  readonly categoryLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly citySlug: string;
  readonly iconPath: string;
  readonly viewedLabel?: string;
}

export interface DashboardSavedCityCard {
  readonly slug: string;
  readonly name: string;
  readonly district: string;
  readonly description: string;
  readonly images: CityImagePaths;
  readonly isPreferred: boolean;
}

export interface DashboardBudgetPlanCard extends SavedBudgetPlanDto {
  readonly source: 'sample' | 'estimator-session';
  readonly citySlug: string;
  readonly profile: EstimatorPurposeProfile;
  readonly lifestyle: EstimatorLifestyle;
  readonly accommodationType: AccommodationType;
  readonly monthlyBudgetInr: number;
  readonly bufferInr: number;
  readonly bufferLabel: string;
  readonly isOverBudget: boolean;
  readonly breakdown: Readonly<Record<ExpenseCategoryId, number>>;
  readonly breakdownRows: readonly {
    readonly id: ExpenseCategoryId;
    readonly label: string;
    readonly formattedAmount: string;
  }[];
  readonly estimateLinkParams: Readonly<Record<string, string | number>>;
}

export interface DashboardActivityRow extends UserActivityItemDto {
  readonly route: readonly string[];
  readonly queryParams?: Readonly<Record<string, string>>;
  readonly categoryLabel: string;
}

export interface DashboardInterestOption {
  readonly key: DashboardInterestKey;
  readonly label: string;
}

export interface DashboardPreferencesState {
  readonly cityRecommendations: boolean;
  readonly budgetReminders: boolean;
  readonly productUpdates: boolean;
  readonly personalizedRecommendations: boolean;
  readonly publicProfile: boolean;
  readonly saveRecentActivity: boolean;
}

export const DASHBOARD_SAVED_CATEGORY_OPTIONS: readonly {
  readonly key: SavedPlaceCategoryKey;
  readonly label: string;
}[] = [
  { key: 'all', label: 'All' },
  { key: 'hospitals', label: 'Hospitals' },
  { key: 'colleges', label: 'Colleges' },
  { key: 'pgs-hostels', label: 'PGs & hostels' },
  { key: 'restaurants', label: 'Restaurants' },
  { key: 'attractions', label: 'Attractions' },
];

export const DASHBOARD_INTEREST_OPTIONS: readonly DashboardInterestOption[] = [
  { key: 'student-life', label: 'Student life' },
  { key: 'essential-services', label: 'Essential services' },
  { key: 'weekend-trips', label: 'Weekend trips' },
  { key: 'coastal-living', label: 'Coastal living' },
  { key: 'heritage-food', label: 'Heritage & food' },
];

const BREAKDOWN_ROW_LABELS: readonly {
  readonly id: ExpenseCategoryId;
  readonly label: string;
}[] = [
  { id: 'accommodation', label: 'Accommodation' },
  { id: 'food-groceries', label: 'Food & groceries' },
  { id: 'transport', label: 'Transport' },
  { id: 'education', label: 'Education' },
  { id: 'lifestyle-leisure', label: 'Lifestyle & leisure' },
];

function getServiceIcon(category: string): string {
  return (
    SERVICE_CATEGORY_TILES.find((tile) => tile.slug === category)?.iconPath ??
    '/assets/icons/location-pin.svg'
  );
}

export function isValidSavedPlaceCategory(value: string | null): value is SavedPlaceCategoryKey {
  return DASHBOARD_SAVED_CATEGORY_OPTIONS.some((opt) => opt.key === value);
}

export function buildSeededSavedPlaces(): readonly DashboardSavedPlaceItem[] {
  const hospital = SAMPLE_SERVICE_LISTINGS.find((s) => s.slug === 'vijayawada-hospitals-sample')!;
  const college = SAMPLE_SERVICE_LISTINGS.find((s) => s.slug === 'vijayawada-colleges-sample')!;
  const pg = SAMPLE_SERVICE_LISTINGS.find((s) => s.slug === 'vijayawada-pgs-hostels-sample')!;
  const restaurant = SAMPLE_SERVICE_LISTINGS.find(
    (s) => s.slug === 'vijayawada-restaurants-sample',
  )!;
  const attraction = PILOT_PLACE_SUMMARIES.find((p) => p.slug === 'prakasam-barrage')!;

  return [
    {
      id: `saved-${hospital.slug}`,
      slug: hospital.slug,
      category: 'hospitals',
      categoryLabel: 'Hospital',
      title: hospital.name,
      subtitle: `Hospital · ${hospital.localityName}, ${hospital.cityName} · Sample listing`,
      citySlug: hospital.citySlug,
      iconPath: hospital.iconPath,
      viewedLabel: 'Viewed in preview · 2 hours ago',
    },
    {
      id: `saved-${college.slug}`,
      slug: college.slug,
      category: 'colleges',
      categoryLabel: 'College',
      title: college.name,
      subtitle: `College · ${college.localityName}, ${college.cityName} · Sample listing`,
      citySlug: college.citySlug,
      iconPath: college.iconPath,
    },
    {
      id: `saved-${pg.slug}`,
      slug: pg.slug,
      category: 'pgs-hostels',
      categoryLabel: 'PG',
      title: pg.name,
      subtitle: `PG · ${pg.localityName}, ${pg.cityName} · Example listing`,
      citySlug: pg.citySlug,
      iconPath: pg.iconPath,
    },
    {
      id: `saved-${restaurant.slug}`,
      slug: restaurant.slug,
      category: 'restaurants',
      categoryLabel: 'Restaurant',
      title: restaurant.name,
      subtitle: `Restaurant · ${restaurant.localityName}, ${restaurant.cityName} · Sample listing`,
      citySlug: restaurant.citySlug,
      iconPath: restaurant.iconPath,
    },
    {
      id: `saved-${attraction.slug}`,
      slug: attraction.slug,
      category: 'attractions',
      categoryLabel: 'Attraction',
      title: attraction.title,
      subtitle: `Attraction · ${attraction.areaLabel}, Vijayawada`,
      citySlug: attraction.citySlug,
      iconPath: '/assets/icons/location-pin.svg',
    },
  ];
}

export function buildRecentlyViewedItems(): readonly DashboardSavedPlaceItem[] {
  const hospital = SAMPLE_SERVICE_LISTINGS.find((s) => s.slug === 'vijayawada-hospitals-sample')!;
  const shopping = SAMPLE_SERVICE_LISTINGS.find((s) => s.slug === 'vijayawada-shopping-sample')!;

  return [
    {
      id: `recent-${hospital.slug}`,
      slug: hospital.slug,
      category: 'hospitals',
      categoryLabel: 'Hospital',
      title: hospital.name,
      subtitle: `Hospital · ${hospital.localityName} · Sample listing`,
      citySlug: hospital.citySlug,
      iconPath: hospital.iconPath,
      viewedLabel: 'Example view · 2 hours ago',
    },
    {
      id: `recent-${shopping.slug}`,
      slug: shopping.slug,
      category: 'attractions',
      categoryLabel: 'Shopping',
      title: shopping.name,
      subtitle: `Shopping · ${shopping.localityName} · Sample listing`,
      citySlug: shopping.citySlug,
      iconPath: shopping.iconPath,
      viewedLabel: 'Example view · 4 hours ago',
    },
  ];
}

export function buildRecommendedForCity(citySlug: string): readonly DashboardSavedPlaceItem[] {
  const entries = SAMPLE_SERVICE_LISTINGS.filter(
    (item) =>
      item.citySlug === citySlug &&
      (item.category === 'hospitals' ||
        item.category === 'colleges' ||
        item.category === 'restaurants'),
  ).slice(0, 3);

  return entries.map((item) => ({
    id: `rec-${item.slug}`,
    slug: item.slug,
    category:
      item.category === 'hospitals' ||
      item.category === 'colleges' ||
      item.category === 'restaurants'
        ? item.category
        : 'attractions',
    categoryLabel: item.categoryLabel,
    title: item.name,
    subtitle: `${item.categoryLabel} · ${item.localityName} · Illustrative`,
    citySlug: item.citySlug,
    iconPath: getServiceIcon(item.category),
  }));
}

export function buildBudgetPlanCardFromAmounts(params: {
  readonly id: string;
  readonly name: string;
  readonly citySlug: string;
  readonly profile: EstimatorPurposeProfile;
  readonly lifestyle: EstimatorLifestyle;
  readonly accommodationType: AccommodationType;
  readonly monthlyBudgetInr: number;
  readonly amounts: Readonly<Record<ExpenseCategoryId, number>>;
  readonly updatedAt: string;
  readonly source: 'sample' | 'estimator-session';
}): DashboardBudgetPlanCard {
  const summary = calculateCostEstimate({
    citySlug: params.citySlug,
    profile: params.profile,
    lifestyle: params.lifestyle,
    accommodationType: params.accommodationType,
    monthlyBudgetInr: params.monthlyBudgetInr,
    amounts: params.amounts,
  });
  const delta = summary.monthlyBudgetInr - summary.totalMonthlyInr;
  const isOverBudget = delta < 0;

  return {
    id: params.id,
    name: params.name,
    cityName: summary.cityName,
    monthlyTotalInr: summary.totalMonthlyInr,
    updatedAt: params.updatedAt,
    source: params.source,
    citySlug: summary.citySlug,
    profile: params.profile,
    lifestyle: params.lifestyle,
    accommodationType: params.accommodationType,
    monthlyBudgetInr: summary.monthlyBudgetInr,
    bufferInr: delta,
    bufferLabel: isOverBudget ? `${formatInr(Math.abs(delta))} over target` : formatInr(delta),
    isOverBudget,
    breakdown: { ...params.amounts },
    breakdownRows: BREAKDOWN_ROW_LABELS.map((row) => ({
      id: row.id,
      label: row.label,
      formattedAmount: formatInr(params.amounts[row.id]),
    })),
    estimateLinkParams: {
      city: summary.citySlug,
      profile: params.profile,
      lifestyle: params.lifestyle,
      stay: params.accommodationType,
      budget: summary.monthlyBudgetInr,
    },
  };
}

export function buildSeededBudgetPlans(): readonly DashboardBudgetPlanCard[] {
  const vijayawadaAmounts = buildDefaultAllocation(
    'vijayawada',
    'student',
    'balanced',
    'pg-hostel',
  );
  const vizagAmounts = buildDefaultAllocation('visakhapatnam', 'student', 'balanced', 'pg-hostel');

  return [
    buildBudgetPlanCardFromAmounts({
      id: 'sample-plan-vijayawada',
      name: 'Student living',
      citySlug: 'vijayawada',
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: 20_000,
      amounts: vijayawadaAmounts,
      updatedAt: 'Illustrative sample · One person / shared stay',
      source: 'sample',
    }),
    buildBudgetPlanCardFromAmounts({
      id: 'sample-plan-visakhapatnam',
      name: 'Coastal city move',
      citySlug: 'visakhapatnam',
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: 22_000,
      amounts: vizagAmounts,
      updatedAt: 'Illustrative sample · One person / shared stay',
      source: 'sample',
    }),
  ];
}

export function buildSavedCityCards(
  savedSlugs: readonly string[],
  preferredSlug: string,
): readonly DashboardSavedCityCard[] {
  return savedSlugs
    .map((slug) => getPilotCityBySlug(slug))
    .filter((city): city is NonNullable<typeof city> => city !== undefined)
    .map((city) => ({
      slug: city.slug,
      name: city.name,
      district: city.district,
      description:
        city.slug === preferredSlug
          ? 'Your preferred city for everyday discovery.'
          : city.description,
      images: getCityImagePaths(city.slug),
      isPreferred: city.slug === preferredSlug,
    }));
}

export function buildSeededActivityTimeline(): readonly DashboardActivityRow[] {
  return [
    {
      id: 'act-seed-1',
      action: 'Searched Vijayawada',
      targetLabel: 'City search · Andhra Pradesh',
      categoryLabel: 'City search',
      occurredAt: 'Example · 1 hour ago',
      route: ['/explore'],
      queryParams: { q: 'Vijayawada' },
    },
    {
      id: 'act-seed-2',
      action: 'Viewed Vijayawada Multi-Care Clinic Guide',
      targetLabel: 'Sample place viewed · Vijayawada',
      categoryLabel: 'Place viewed',
      occurredAt: 'Example · 2 hours ago',
      route: ['/places', 'vijayawada-hospitals-sample'],
    },
    {
      id: 'act-seed-3',
      action: 'Viewed Prakasam Barrage',
      targetLabel: 'Canonical place viewed · Vijayawada',
      categoryLabel: 'Place viewed',
      occurredAt: 'Example · 4 hours ago',
      route: ['/places', 'prakasam-barrage'],
    },
    {
      id: 'act-seed-4',
      action: 'Searched Visakhapatnam',
      targetLabel: 'City search · Andhra Pradesh',
      categoryLabel: 'City search',
      occurredAt: 'Example · Yesterday',
      route: ['/cities', 'visakhapatnam'],
    },
    {
      id: 'act-seed-5',
      action: 'Compared Vijayawada and Visakhapatnam',
      targetLabel: 'City comparison · 2 cities',
      categoryLabel: 'Comparison',
      occurredAt: 'Example · Yesterday',
      route: ['/compare'],
      queryParams: { cities: 'vijayawada,visakhapatnam' },
    },
    {
      id: 'act-seed-6',
      action: 'Searched Guntur',
      targetLabel: 'City search · Andhra Pradesh',
      categoryLabel: 'City search',
      occurredAt: 'Example · 2 days ago',
      route: ['/cities', 'guntur'],
    },
  ];
}

export function getPilotCityOptions(): readonly { readonly slug: string; readonly name: string }[] {
  return PILOT_CITIES.map((city) => ({ slug: city.slug, name: city.name }));
}
