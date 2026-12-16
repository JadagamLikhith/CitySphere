import { ExpenseCategoryId, LivingProfile } from '../../core/api/models/budget.models';
import { PILOT_CITIES, getPilotCityBySlug } from '../../shared/data/cities.data';

export type EstimatorPurposeProfile = LivingProfile | 'visitor';
export type EstimatorLifestyle = 'budget' | 'balanced' | 'comfortable';
export type AccommodationType =
  'pg-hostel' | 'shared-flat' | 'private-1bhk' | 'family-apartment' | 'short-stay';

export type BudgetStatusKind = 'within-budget' | 'at-limit' | 'over-budget' | 'no-budget-set';

export interface EstimatorOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
}

export interface ExpenseCategoryDefinition {
  readonly id: ExpenseCategoryId;
  readonly label: string;
  readonly legendLabel: string;
  readonly color: string;
  readonly stepInr: number;
  readonly maxInrByProfile: Readonly<Record<EstimatorPurposeProfile, number>>;
  readonly typicalRangeByProfile: Readonly<
    Record<EstimatorPurposeProfile, readonly [number, number]>
  >;
  readonly descriptionsByProfile: Readonly<Record<EstimatorPurposeProfile, string>>;
}

export interface ExpenseCategoryViewItem {
  readonly id: ExpenseCategoryId;
  readonly label: string;
  readonly legendLabel: string;
  readonly description: string;
  readonly rangeLabel: string;
  readonly minInr: number;
  readonly maxInr: number;
  readonly stepInr: number;
  readonly amountInr: number;
  readonly sharePercent: number;
  readonly exactRatio: number;
  readonly color: string;
}

export interface DonutSegment {
  readonly id: ExpenseCategoryId;
  readonly label: string;
  readonly color: string;
  readonly sharePercent: number;
  readonly dashArray: string;
  readonly dashOffset: number;
}

export interface CostEstimateSummary {
  readonly citySlug: string;
  readonly cityName: string;
  readonly profile: EstimatorPurposeProfile;
  readonly lifestyle: EstimatorLifestyle;
  readonly accommodationType: AccommodationType;
  readonly monthlyBudgetInr: number;
  readonly totalMonthlyInr: number;
  readonly estimatedYearlyInr: number;
  readonly activeCategoryCount: number;
  readonly budgetDeltaInr: number;
  readonly utilizationPercent: number;
  readonly clampedUtilizationPercent: number;
  readonly status: BudgetStatusKind;
  readonly statusHeading: string;
  readonly deltaLabel: string;
  readonly utilizationSummary: string;
  readonly recommendation: string;
  readonly items: readonly ExpenseCategoryViewItem[];
  readonly donutSegments: readonly DonutSegment[];
}

export interface CostGuidanceCard {
  readonly title: string;
  readonly body: string;
}

export interface EstimatorUrlState {
  readonly city: string;
  readonly profile: EstimatorPurposeProfile;
  readonly lifestyle: EstimatorLifestyle;
  readonly stay: AccommodationType;
  readonly budget?: number;
  readonly amounts?: Readonly<Record<ExpenseCategoryId, number>>;
}

export const CATEGORY_URL_PARAM_KEYS: Readonly<Record<ExpenseCategoryId, string>> = {
  accommodation: 'acc',
  'food-groceries': 'food',
  transport: 'trans',
  education: 'edu',
  'lifestyle-leisure': 'life',
};

export const DEFAULT_CITY_SLUG = 'vijayawada';
export const DEFAULT_PROFILE: EstimatorPurposeProfile = 'student';
export const DEFAULT_LIFESTYLE: EstimatorLifestyle = 'balanced';
export const DEFAULT_ACCOMMODATION_TYPE: AccommodationType = 'pg-hostel';
export const DEFAULT_MONTHLY_BUDGET_INR = 20_000;
export const MAX_MONTHLY_BUDGET_INR = 10_000_000;
export const DONUT_RADIUS = 86;
export const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export const ESTIMATOR_CITY_OPTIONS: readonly EstimatorOption[] = PILOT_CITIES.map((city) => ({
  value: city.slug,
  label: city.name,
}));

export const ESTIMATOR_PROFILE_OPTIONS: readonly EstimatorOption<EstimatorPurposeProfile>[] = [
  { value: 'student', label: 'One person (Student)' },
  { value: 'young-professional', label: 'Working professional' },
  { value: 'family', label: 'Family household' },
  { value: 'visitor', label: 'Short-term visitor' },
];

export const ESTIMATOR_LIFESTYLE_OPTIONS: readonly EstimatorOption<EstimatorLifestyle>[] = [
  { value: 'budget', label: 'Budget-conscious' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'comfortable', label: 'Comfortable' },
];

export const ACCOMMODATION_TYPE_OPTIONS: readonly EstimatorOption<AccommodationType>[] = [
  { value: 'pg-hostel', label: 'PG / Shared hostel' },
  { value: 'shared-flat', label: 'Shared apartment' },
  { value: 'private-1bhk', label: 'Private 1BHK flat' },
  { value: 'family-apartment', label: 'Family 2BHK+ home' },
  { value: 'short-stay', label: 'Short-stay lodge / hotel' },
];

export const DEFAULT_ACCOMMODATION_BY_PROFILE: Readonly<
  Record<EstimatorPurposeProfile, AccommodationType>
> = {
  student: 'pg-hostel',
  'young-professional': 'shared-flat',
  family: 'family-apartment',
  visitor: 'short-stay',
};

const ACCOMMODATION_SUBTITLES: Readonly<Record<AccommodationType, string>> = {
  'pg-hostel': 'Shared apartment or private PG · incl. basic utilities',
  'shared-flat': 'Room in a shared apartment · incl. power, water & Wi-Fi',
  'private-1bhk': 'Private 1BHK rental · incl. utilities & maintenance',
  'family-apartment': '2BHK–3BHK family rental · incl. utilities & society charges',
  'short-stay': 'Short-stay lodge or serviced room · incl. utilities',
};

export const EXPENSE_CATEGORIES: readonly ExpenseCategoryDefinition[] = [
  {
    id: 'accommodation',
    label: 'Accommodation',
    legendLabel: 'Accommodation',
    color: '#245dea',
    stepInr: 500,
    maxInrByProfile: {
      student: 20_000,
      'young-professional': 30_000,
      family: 45_000,
      visitor: 35_000,
    },
    typicalRangeByProfile: {
      student: [3_000, 20_000],
      'young-professional': [5_000, 25_000],
      family: [9_000, 38_000],
      visitor: [4_000, 30_000],
    },
    descriptionsByProfile: {
      student: 'Shared apartment or private PG · incl. basic utilities',
      'young-professional': 'Shared flat or 1BHK rental · incl. utilities',
      family: 'Family residence rent · incl. power, water & Wi-Fi',
      visitor: 'Short-stay accommodation · incl. utilities',
    },
  },
  {
    id: 'food-groceries',
    label: 'Food & groceries',
    legendLabel: 'Food',
    color: '#5d85de',
    stepInr: 250,
    maxInrByProfile: {
      student: 10_000,
      'young-professional': 15_000,
      family: 25_000,
      visitor: 18_000,
    },
    typicalRangeByProfile: {
      student: [1_500, 10_000],
      'young-professional': [2_500, 12_000],
      family: [6_000, 22_000],
      visitor: [2_500, 15_000],
    },
    descriptionsByProfile: {
      student: 'Home-cooked meals + occasional dining',
      'young-professional': 'Groceries, tiffin and weekday dining',
      family: 'Household groceries, staples and weekend meals',
      visitor: 'Local dining, cafés and everyday snacks',
    },
  },
  {
    id: 'transport',
    label: 'Transport',
    legendLabel: 'Transport',
    color: '#8ea8de',
    stepInr: 250,
    maxInrByProfile: {
      student: 6_000,
      'young-professional': 10_000,
      family: 12_000,
      visitor: 10_000,
    },
    typicalRangeByProfile: {
      student: [500, 6_000],
      'young-professional': [1_000, 8_000],
      family: [1_500, 10_000],
      visitor: [1_000, 9_000],
    },
    descriptionsByProfile: {
      student: 'Bus, auto and occasional cabs',
      'young-professional': 'Daily office commute, fuel or cab rides',
      family: 'Local buses, autos and family fuel/commute',
      visitor: 'City autos, buses and local sightseeing cabs',
    },
  },
  {
    id: 'education',
    label: 'Education',
    legendLabel: 'Education',
    color: '#b3c6ea',
    stepInr: 250,
    maxInrByProfile: {
      student: 10_000,
      'young-professional': 10_000,
      family: 18_000,
      visitor: 8_000,
    },
    typicalRangeByProfile: {
      student: [0, 10_000],
      'young-professional': [0, 8_000],
      family: [0, 15_000],
      visitor: [0, 6_000],
    },
    descriptionsByProfile: {
      student: 'Courses, books and learning essentials',
      'young-professional': 'Certifications, coworking and work tools',
      family: 'Schooling supplies, tuition and learning needs',
      visitor: 'Local passes, attraction entries and guides',
    },
  },
  {
    id: 'lifestyle-leisure',
    label: 'Lifestyle & leisure',
    legendLabel: 'Lifestyle',
    color: '#d4e0f5',
    stepInr: 250,
    maxInrByProfile: {
      student: 8_000,
      'young-professional': 12_000,
      family: 16_000,
      visitor: 12_000,
    },
    typicalRangeByProfile: {
      student: [500, 8_000],
      'young-professional': [1_000, 10_000],
      family: [2_000, 14_000],
      visitor: [1_000, 10_000],
    },
    descriptionsByProfile: {
      student: 'Shopping, subscriptions, weekends & miscellaneous',
      'young-professional': 'Fitness, weekends, mobile & miscellaneous',
      family: 'Outings, household extras & miscellaneous',
      visitor: 'Shopping, cultural visits & miscellaneous',
    },
  },
];

/**
 * Baseline illustrative single-person (student, balanced) monthly assumptions aligned
 * with Home budget preview and City Details planning estimates.
 */
const CITY_BALANCED_STUDENT_BASELINES: Readonly<
  Record<string, Readonly<Record<ExpenseCategoryId, number>>>
> = {
  vijayawada: {
    accommodation: 8_000,
    'food-groceries': 3_500,
    transport: 1_500,
    education: 2_000,
    'lifestyle-leisure': 1_500,
  },
  visakhapatnam: {
    accommodation: 8_500,
    'food-groceries': 3_750,
    transport: 1_750,
    education: 2_000,
    'lifestyle-leisure': 1_500,
  },
  guntur: {
    accommodation: 6_500,
    'food-groceries': 3_250,
    transport: 1_250,
    education: 2_000,
    'lifestyle-leisure': 1_500,
  },
  tirupati: {
    accommodation: 7_000,
    'food-groceries': 3_250,
    transport: 1_250,
    education: 2_000,
    'lifestyle-leisure': 1_500,
  },
};

const PROFILE_MULTIPLIERS: Readonly<
  Record<EstimatorPurposeProfile, Readonly<Record<ExpenseCategoryId, number>>>
> = {
  student: {
    accommodation: 1.0,
    'food-groceries': 1.0,
    transport: 1.0,
    education: 1.0,
    'lifestyle-leisure': 1.0,
  },
  'young-professional': {
    accommodation: 1.35,
    'food-groceries': 1.35,
    transport: 1.5,
    education: 0.75,
    'lifestyle-leisure': 1.65,
  },
  family: {
    accommodation: 1.9,
    'food-groceries': 2.6,
    transport: 2.0,
    education: 2.25,
    'lifestyle-leisure': 2.2,
  },
  visitor: {
    accommodation: 1.6,
    'food-groceries': 1.45,
    transport: 1.65,
    education: 0.5,
    'lifestyle-leisure': 1.65,
  },
};

const LIFESTYLE_MULTIPLIERS: Readonly<Record<EstimatorLifestyle, number>> = {
  budget: 0.8,
  balanced: 1.0,
  comfortable: 1.35,
};

const ACCOMMODATION_TYPE_FACTORS: Readonly<Record<AccommodationType, number>> = {
  'pg-hostel': 1.0,
  'shared-flat': 1.15,
  'private-1bhk': 1.5,
  'family-apartment': 1.95,
  'short-stay': 1.75,
};

export const RECOMMENDED_TARGET_BUDGET_BY_PROFILE: Readonly<
  Record<EstimatorPurposeProfile, Readonly<Record<EstimatorLifestyle, number>>>
> = {
  student: { budget: 15_000, balanced: 20_000, comfortable: 26_000 },
  'young-professional': { budget: 22_000, balanced: 28_000, comfortable: 38_000 },
  family: { budget: 35_000, balanced: 46_000, comfortable: 62_000 },
  visitor: { budget: 20_000, balanced: 28_000, comfortable: 38_000 },
};

export const COST_GUIDANCE_CARDS: readonly CostGuidanceCard[] = [
  {
    title: 'Make room for the unexpected',
    body: 'Keep a buffer for deposits, medical needs and one-time purchases.',
  },
  {
    title: 'Locality makes a difference',
    body: 'Rent and commuting costs vary by neighbourhood and distance.',
  },
  {
    title: 'Start with a realistic baseline',
    body: 'Update your plan as you learn your actual monthly spending.',
  },
];

export const ESTIMATOR_EDITOR_DISCLAIMER =
  'Estimates are editable planning assumptions, not live market prices.';
export const ESTIMATOR_SUMMARY_FOOTNOTE =
  'Excludes deposits, one-time moving costs and unexpected expenses.';

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function roundToNearestStep(value: number, step: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  if (step <= 1) {
    return Math.round(value);
  }
  return Math.round(value / step) * step;
}

export function isValidEstimatorCity(slug: string | null | undefined): slug is string {
  return getPilotCityBySlug(slug) !== undefined;
}

export function isValidEstimatorProfile(
  value: string | null | undefined,
): value is EstimatorPurposeProfile {
  return (
    value === 'student' ||
    value === 'young-professional' ||
    value === 'family' ||
    value === 'visitor'
  );
}

export function isValidEstimatorLifestyle(
  value: string | null | undefined,
): value is EstimatorLifestyle {
  return value === 'budget' || value === 'balanced' || value === 'comfortable';
}

export function isValidAccommodationType(
  value: string | null | undefined,
): value is AccommodationType {
  return (
    value === 'pg-hostel' ||
    value === 'shared-flat' ||
    value === 'private-1bhk' ||
    value === 'family-apartment' ||
    value === 'short-stay'
  );
}

export function buildDefaultAllocation(
  citySlug: string,
  profile: EstimatorPurposeProfile,
  lifestyle: EstimatorLifestyle,
  accommodationType: AccommodationType,
): Record<ExpenseCategoryId, number> {
  const resolvedCity = isValidEstimatorCity(citySlug) ? citySlug : DEFAULT_CITY_SLUG;
  const baseline =
    CITY_BALANCED_STUDENT_BASELINES[resolvedCity] ??
    CITY_BALANCED_STUDENT_BASELINES[DEFAULT_CITY_SLUG];
  const profileFactors = PROFILE_MULTIPLIERS[profile];
  const lifestyleFactor = LIFESTYLE_MULTIPLIERS[lifestyle];
  const defaultStayForProfile = DEFAULT_ACCOMMODATION_BY_PROFILE[profile];
  const stayAdjustment =
    accommodationType === defaultStayForProfile
      ? 1
      : ACCOMMODATION_TYPE_FACTORS[accommodationType] /
        ACCOMMODATION_TYPE_FACTORS[defaultStayForProfile];

  const result = {} as Record<ExpenseCategoryId, number>;

  for (const def of EXPENSE_CATEGORIES) {
    const baseAmount = baseline[def.id];
    const isExactFigmaDefault =
      profile === 'student' && lifestyle === 'balanced' && accommodationType === 'pg-hostel';

    if (isExactFigmaDefault) {
      result[def.id] = baseAmount;
      continue;
    }

    const raw =
      def.id === 'accommodation'
        ? baseAmount * profileFactors[def.id] * lifestyleFactor * stayAdjustment
        : baseAmount * profileFactors[def.id] * lifestyleFactor;

    const maxAllowed = def.maxInrByProfile[profile];
    const stepped = roundToNearestStep(raw, def.stepInr);
    result[def.id] = Math.min(maxAllowed, Math.max(0, stepped));
  }

  return result;
}

export function buildAccommodationAmountForSelection(
  citySlug: string,
  profile: EstimatorPurposeProfile,
  lifestyle: EstimatorLifestyle,
  accommodationType: AccommodationType,
): number {
  return buildDefaultAllocation(citySlug, profile, lifestyle, accommodationType).accommodation;
}

export function allocateRoundedPercentages(amounts: readonly number[]): number[] {
  const total = amounts.reduce((sum, n) => sum + (Number.isFinite(n) && n > 0 ? n : 0), 0);
  if (total <= 0) {
    return amounts.map(() => 0);
  }

  const exactShares = amounts.map((amt) => {
    const safe = Number.isFinite(amt) && amt > 0 ? amt : 0;
    return (safe / total) * 100;
  });

  const floored = exactShares.map((val) => Math.floor(val));
  let remainder = 100 - floored.reduce((sum, val) => sum + val, 0);

  const rankedIndices = exactShares
    .map((val, index) => ({ index, frac: val - floored[index], amount: amounts[index] ?? 0 }))
    .filter((entry) => entry.amount > 0)
    .sort((a, b) => b.frac - a.frac || b.amount - a.amount || a.index - b.index);

  let cursor = 0;
  while (remainder > 0 && rankedIndices.length > 0) {
    const target = rankedIndices[cursor % rankedIndices.length];
    floored[target.index] += 1;
    remainder -= 1;
    cursor += 1;
  }

  return floored;
}

export function getSuggestedMonthlyBudget(
  citySlug: string,
  profile: EstimatorPurposeProfile,
  lifestyle: EstimatorLifestyle,
): number {
  if (citySlug === DEFAULT_CITY_SLUG && profile === 'student' && lifestyle === 'balanced') {
    return DEFAULT_MONTHLY_BUDGET_INR;
  }
  return RECOMMENDED_TARGET_BUDGET_BY_PROFILE[profile][lifestyle];
}

export function calculateCostEstimate(params: {
  readonly citySlug: string;
  readonly profile: EstimatorPurposeProfile;
  readonly lifestyle: EstimatorLifestyle;
  readonly accommodationType: AccommodationType;
  readonly monthlyBudgetInr: number;
  readonly amounts: Readonly<Record<ExpenseCategoryId, number>>;
}): CostEstimateSummary {
  const city = getPilotCityBySlug(params.citySlug) ?? getPilotCityBySlug(DEFAULT_CITY_SLUG)!;
  const safeMonthlyBudget = Number.isFinite(params.monthlyBudgetInr)
    ? Math.max(0, Math.min(MAX_MONTHLY_BUDGET_INR, Math.round(params.monthlyBudgetInr)))
    : 0;

  const rawAmounts = EXPENSE_CATEGORIES.map((def) => {
    const raw = params.amounts[def.id] ?? 0;
    const maxAllowed = def.maxInrByProfile[params.profile];
    return Number.isFinite(raw) ? Math.max(0, Math.min(maxAllowed, Math.round(raw))) : 0;
  });

  const totalMonthlyInr = rawAmounts.reduce((sum, val) => sum + val, 0);
  const estimatedYearlyInr = totalMonthlyInr * 12;
  const roundedShares = allocateRoundedPercentages(rawAmounts);

  const items: ExpenseCategoryViewItem[] = EXPENSE_CATEGORIES.map((def, idx) => {
    const amountInr = rawAmounts[idx];
    const [rangeMin, rangeMax] = def.typicalRangeByProfile[params.profile];
    const description =
      def.id === 'accommodation'
        ? ACCOMMODATION_SUBTITLES[params.accommodationType]
        : def.descriptionsByProfile[params.profile];

    return {
      id: def.id,
      label: def.label,
      legendLabel: def.legendLabel,
      description,
      rangeLabel: `${formatInr(rangeMin)} – ${formatInr(rangeMax)}`,
      minInr: 0,
      maxInr: def.maxInrByProfile[params.profile],
      stepInr: def.stepInr,
      amountInr,
      sharePercent: roundedShares[idx],
      exactRatio: totalMonthlyInr > 0 ? amountInr / totalMonthlyInr : 0,
      color: def.color,
    };
  });

  let cumulativeArc = 0;
  const donutSegments: DonutSegment[] = [];
  for (const item of items) {
    if (item.exactRatio <= 0) {
      continue;
    }
    const arcLength = item.exactRatio * DONUT_CIRCUMFERENCE;
    donutSegments.push({
      id: item.id,
      label: item.legendLabel,
      color: item.color,
      sharePercent: item.sharePercent,
      dashArray: `${arcLength.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`,
      dashOffset: -cumulativeArc,
    });
    cumulativeArc += arcLength;
  }

  const activeCategoryCount = items.filter((item) => item.amountInr > 0).length;
  const budgetDeltaInr = safeMonthlyBudget - totalMonthlyInr;
  const rawUtil =
    safeMonthlyBudget > 0 ? Math.round((totalMonthlyInr / safeMonthlyBudget) * 100 * 10) / 10 : 0;
  const clampedUtilizationPercent = Math.min(100, Math.max(0, rawUtil));

  let status: BudgetStatusKind;
  let statusHeading: string;
  let deltaLabel: string;
  let utilizationSummary: string;

  if (safeMonthlyBudget <= 0) {
    status = 'no-budget-set';
    statusHeading = 'Set a monthly budget target';
    deltaLabel = totalMonthlyInr > 0 ? `${formatInr(totalMonthlyInr)} planned` : '₹0 planned';
    utilizationSummary =
      'Enter a monthly target above to compare your planned expenses against your budget.';
  } else if (budgetDeltaInr > 0) {
    status = 'within-budget';
    statusHeading = 'Within your budget';
    deltaLabel = `${formatInr(budgetDeltaInr)} left`;
    utilizationSummary = `${formatUtilizationPercent(rawUtil)}% of your ${formatInr(safeMonthlyBudget)} monthly budget`;
  } else if (budgetDeltaInr === 0) {
    status = 'at-limit';
    statusHeading = 'Matches your budget';
    deltaLabel = '₹0 left';
    utilizationSummary = `100% of your ${formatInr(safeMonthlyBudget)} monthly budget`;
  } else {
    status = 'over-budget';
    statusHeading = 'Over your budget';
    deltaLabel = `${formatInr(Math.abs(budgetDeltaInr))} over`;
    utilizationSummary = `${formatUtilizationPercent(rawUtil)}% of your ${formatInr(safeMonthlyBudget)} monthly budget`;
  }

  const recommendation = buildRecommendation({
    status,
    totalMonthlyInr,
    budgetDeltaInr,
    items,
    cityName: city.name,
  });

  return {
    citySlug: city.slug,
    cityName: city.name,
    profile: params.profile,
    lifestyle: params.lifestyle,
    accommodationType: params.accommodationType,
    monthlyBudgetInr: safeMonthlyBudget,
    totalMonthlyInr,
    estimatedYearlyInr,
    activeCategoryCount,
    budgetDeltaInr,
    utilizationPercent: rawUtil,
    clampedUtilizationPercent,
    status,
    statusHeading,
    deltaLabel,
    utilizationSummary,
    recommendation,
    items,
    donutSegments,
  };
}

function formatUtilizationPercent(value: number): string {
  return Number.isInteger(value) ? `${value}` : value.toFixed(1);
}

function buildRecommendation(params: {
  readonly status: BudgetStatusKind;
  readonly totalMonthlyInr: number;
  readonly budgetDeltaInr: number;
  readonly items: readonly ExpenseCategoryViewItem[];
  readonly cityName: string;
}): string {
  if (params.totalMonthlyInr === 0) {
    return 'All categories are currently ₹0. Use the sliders, steppers or Reset to explore an illustrative plan.';
  }

  const largest = [...params.items].sort((a, b) => b.amountInr - a.amountInr)[0];

  if (params.status === 'over-budget') {
    return `${largest.label} is your largest expense (${largest.sharePercent}%). Trimming ${formatInr(Math.abs(params.budgetDeltaInr))}/month or choosing shared housing brings this within target.`;
  }

  if (params.status === 'at-limit') {
    return `Plan uses 100% of your target (${largest.label} is ${largest.sharePercent}%). Keeping a small monthly reserve helps cover utility spikes.`;
  }

  if (params.status === 'no-budget-set') {
    return `${largest.label} makes up ${largest.sharePercent}% of this ${params.cityName} estimate. Add a monthly target budget above to check headroom.`;
  }

  return `${largest.label} is ${largest.sharePercent}% of your plan, leaving ${formatInr(params.budgetDeltaInr)}/month buffer for savings or deposits in ${params.cityName}.`;
}

export function buildEstimatorQueryParams(state: EstimatorUrlState): Record<string, string | null> {
  const baseline = buildDefaultAllocation(state.city, state.profile, state.lifestyle, state.stay);
  const categoryParams: Record<string, string | null> = {};

  for (const def of EXPENSE_CATEGORIES) {
    const paramKey = CATEGORY_URL_PARAM_KEYS[def.id];
    const currentAmount = state.amounts?.[def.id];
    categoryParams[paramKey] =
      currentAmount !== undefined && currentAmount !== baseline[def.id]
        ? String(currentAmount)
        : null;
  }

  return {
    city: state.city === DEFAULT_CITY_SLUG ? null : state.city,
    profile: state.profile === DEFAULT_PROFILE ? null : state.profile,
    lifestyle: state.lifestyle === DEFAULT_LIFESTYLE ? null : state.lifestyle,
    stay: state.stay === DEFAULT_ACCOMMODATION_BY_PROFILE[state.profile] ? null : state.stay,
    budget:
      state.budget !== undefined &&
      state.budget !== getSuggestedMonthlyBudget(state.city, state.profile, state.lifestyle)
        ? String(state.budget)
        : null,
    ...categoryParams,
  };
}
