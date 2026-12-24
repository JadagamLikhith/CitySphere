import { ExpenseCategoryId } from '../../core/api/models/budget.models';
import {
  CanonicalCityRecord,
  CityImagePaths,
  PILOT_CITIES,
  getCityImagePaths,
  getPilotCityBySlug,
  isKnownPilotCitySlug,
} from '../../shared/data/cities.data';
import {
  AccommodationType,
  DEFAULT_MONTHLY_BUDGET_INR,
  EstimatorLifestyle,
  EstimatorPurposeProfile,
  buildDefaultAllocation,
  calculateCostEstimate,
  formatInr,
} from '../cost-estimator/cost-estimator.data';

export type ComparisonPriorityKey =
  'monthly-budget' | 'daily-commute' | 'education' | 'healthcare' | 'lifestyle';

export interface CityComparisonProfile {
  readonly slug: string;
  readonly canonical: CanonicalCityRecord;
  readonly images: CityImagePaths;
  readonly services: {
    readonly healthcare: string;
    readonly education: string;
    readonly pgsHostels: string;
    readonly diningShopping: string;
    readonly publicTransport: string;
    readonly touristAttractions: string;
  };
  readonly lifestyle: {
    readonly students: string;
    readonly families: string;
    readonly professionals: string;
    readonly tourists: string;
    readonly connectivity: string;
  };
}

export interface ComparisonCitySlot {
  readonly index: number;
  readonly slotLabel: string;
  readonly color: string;
  readonly city: CityComparisonProfile;
}

export interface ComparisonCostRow {
  readonly id: ExpenseCategoryId;
  readonly label: string;
  readonly amountsByCity: readonly {
    readonly citySlug: string;
    readonly cityName: string;
    readonly color: string;
    readonly amountInr: number;
    readonly barWidthPercent: number;
  }[];
}

export interface CostComparisonModel {
  readonly assumptionsLabel: string;
  readonly chartScaleMaxInr: number;
  readonly scaleTicks: readonly string[];
  readonly rows: readonly ComparisonCostRow[];
  readonly totalsByCity: readonly {
    readonly citySlug: string;
    readonly cityName: string;
    readonly color: string;
    readonly totalMonthlyInr: number;
  }[];
  readonly gapHeadline: string;
  readonly gapSubtext: string;
  readonly chartAriaLabel: string;
}

export interface ComparisonMatrixRow {
  readonly key: string;
  readonly label: string;
  readonly valuesByCity: readonly string[];
}

export interface ComparisonPriorityOption {
  readonly key: ComparisonPriorityKey;
  readonly label: string;
}

export const DEFAULT_COMPARISON_CITIES: readonly string[] = ['vijayawada', 'visakhapatnam'];
export const MIN_COMPARED_CITIES = 2;
export const MAX_COMPARED_CITIES = 4;

export const COMPARISON_COST_PROFILE: EstimatorPurposeProfile = 'student';
export const COMPARISON_COST_LIFESTYLE: EstimatorLifestyle = 'balanced';
export const COMPARISON_COST_STAY: AccommodationType = 'pg-hostel';
export const COMPARISON_COST_BUDGET_INR = DEFAULT_MONTHLY_BUDGET_INR;
export const COMPARISON_COST_ASSUMPTIONS_LABEL =
  'One person · Shared accommodation · Balanced lifestyle · Monthly INR';
export const COMPARISON_BAR_SCALE_MAX_INR = 10_000;

export const COMPARISON_CITY_COLORS: readonly string[] = [
  '#245dea',
  '#102541',
  '#0f766e',
  '#6d28d9',
];

export const COMPARISON_DATA_NOTICE =
  'Illustrative sample data · Costs, facility profiles and suitability guidance are planning examples until verified. They are not live prices, availability indicators or city ratings.';

export const COMPARISON_COST_FOOTNOTE =
  'Education covers books and courses, not full tuition. Excludes deposits, relocation and unexpected costs.';

export const COMPARISON_SERVICES_FOOTNOTE =
  'Examples are a starting point, not an exhaustive directory. No service counts or quality scores are implied.';

export const COMPARISON_PRIORITY_OPTIONS: readonly ComparisonPriorityOption[] = [
  { key: 'monthly-budget', label: 'Monthly budget' },
  { key: 'daily-commute', label: 'Daily commute' },
  { key: 'education', label: 'Education' },
  { key: 'healthcare', label: 'Healthcare' },
  { key: 'lifestyle', label: 'Lifestyle' },
];

const EXPENSE_ROW_LABELS: Readonly<Record<ExpenseCategoryId, string>> = {
  accommodation: 'Accommodation',
  'food-groceries': 'Food and groceries',
  transport: 'Transportation',
  education: 'Education',
  'lifestyle-leisure': 'Lifestyle and leisure',
};

const EXPENSE_ROW_ORDER: readonly ExpenseCategoryId[] = [
  'accommodation',
  'food-groceries',
  'transport',
  'education',
  'lifestyle-leisure',
];

const CITY_COMPARISON_PROFILES: Readonly<
  Record<string, Omit<CityComparisonProfile, 'slug' | 'canonical' | 'images'>>
> = {
  vijayawada: {
    services: {
      healthcare:
        'Multi-speciality and teaching hospitals across Benz Circle, Governorpet and Gunadala; check specialities and appointments.',
      education:
        'Examples: P. B. Siddhartha College and Andhra Loyola College. Verify courses, campuses and admissions.',
      pgsHostels:
        'Explore Patamata, Benz Circle and Labbipet; confirm rent, meals and vacancy directly with operators.',
      diningShopping:
        'Benz Circle, Labbipet and Governorpet retail corridors; compare everyday dining options near your locality.',
      publicTransport:
        'City buses, autos and cabs; rail connections through Vijayawada Junction. Check specific routes.',
      touristAttractions:
        'Prakasam Barrage, Kanaka Durga Temple, Bhavani Island and Undavalli Caves. Confirm visiting hours.',
    },
    lifestyle: {
      students:
        'Start with your campus location; compare PGs and bus routes around Patamata, Benz Circle and Labbipet.',
      families:
        'Shortlist schools, clinics and daily essentials around residential streets in Patamata or Benz Circle; assess in person.',
      professionals:
        'Weigh central office access in Labbipet or Tadepalli against rent and travel time; test peak-hour commutes.',
      tourists:
        'Build a stay around Krishna riverfront landmarks, hilltop temples and river islands; confirm visiting hours.',
      connectivity:
        'Major rail junction and road hub linking Krishna and Guntur corridors; verify airport and last-mile access.',
    },
  },
  visakhapatnam: {
    services: {
      healthcare:
        'KGH and private multispeciality hospitals near Dwaraka Nagar and Beach Road; check specialities and access.',
      education:
        'Examples: Andhra University and GITAM. Verify courses, campuses and admission requirements directly.',
      pgsHostels:
        'Explore MVP Colony and Madhurawada; confirm rent, meals and vacancy directly with operators.',
      diningShopping:
        'Dwaraka Nagar, MVP Colony and coastal promenade dining; compare everyday options near your locality.',
      publicTransport:
        'City buses, autos and cabs; rail connections through Visakhapatnam Junction. Check corridor timings.',
      touristAttractions:
        'RK Beach, Kailasagiri Hilltop, Rushikonda Beach and Simhachalam Temple. Confirm visiting details.',
    },
    lifestyle: {
      students:
        'Start with your campus corridor; compare PGs and commute routes around MVP Colony or Madhurawada.',
      families:
        'Shortlist schools, healthcare and parks near residential blocks in MVP Colony or central avenues; visit in person.',
      professionals:
        'Weigh office hubs along Madhurawada or central blocks against housing cost and travel time; test daily routes.',
      tourists:
        'Build a stay around coastal promenades, Eastern Ghats viewpoints and hill shrines; confirm travel time.',
      connectivity:
        'Rail, coastal highway and air connectivity; check last-mile buses or autos along northern corridors.',
    },
  },
  guntur: {
    services: {
      healthcare:
        'Government General Hospital and private clinics around Lakshmipuram and Arundelpet; confirm specialities locally.',
      education:
        'University and coaching clusters along Brodipet and nearby highway corridors; verify programmes directly.',
      pgsHostels:
        'Explore Brodipet and Lakshmipuram for student stays; confirm rent, meals and terms with operators.',
      diningShopping:
        'Brodipet, Arundelpet and Lakshmipuram markets and dining lanes; compare options near your stay.',
      publicTransport:
        'City buses, shared autos and cabs; rail access via Guntur Junction and highway bus links.',
      touristAttractions:
        'Amaravati Stupa, Uppalapadu Bird Sanctuary, Kondaveedu Fort and Gandhi Park. Confirm seasonal timings.',
    },
    lifestyle: {
      students:
        'Focus on coaching and college lanes around Brodipet; compare walkability to libraries and mess options.',
      families:
        'Consider quieter residential avenues in Lakshmipuram with schools and groceries nearby; visit streets firsthand.',
      professionals:
        'Compare central Guntur access against Amaravati–Tadepalli corridor commutes during working hours.',
      tourists:
        'Plan daylight visits to Buddhist heritage at Amaravati, hill forts and seasonal wetland sanctuaries.',
      connectivity:
        'Rail and highway links to Vijayawada and Amaravati; verify last-mile autos for outer heritage sites.',
    },
  },
  tirupati: {
    services: {
      healthcare:
        'SVIMS, Ruia and private hospitals serving Balaji Colony and Tiruchanur Road; verify appointments directly.',
      education:
        'University campuses and colleges around Alipiri and Balaji Colony corridors; confirm admissions locally.',
      pgsHostels:
        'Explore Balaji Colony and Alipiri corridor stays; confirm rent, deposits and rules with operators.',
      diningShopping:
        'Tiruchanur Road and Balaji Colony markets and vegetarian dining spots; check local hours.',
      publicTransport:
        'APS RTC buses, autos and pilgrim transit corridors linking Tirupati Railway Station and Alipiri.',
      touristAttractions:
        'Tirumala Hills, Kapila Theertham, Chandragiri Fort and SV Zoological Park. Plan schedules in advance.',
    },
    lifestyle: {
      students:
        'Check proximity to university corridors near Alipiri and quieter residential stays around Balaji Colony.',
      families:
        'Look at established residential blocks in Balaji Colony with daily stores and clinics; verify water and commute.',
      professionals:
        'Evaluate transit convenience along Tiruchanur Road against peak-season pilgrim traffic patterns.',
      tourists:
        'Coordinate temple queue passes, hill travel timings and foothill heritage visits well ahead of arrival.',
      connectivity:
        'Rail, highway and airport access serving temple and foothill corridors; allow buffer during peak seasons.',
    },
  },
};

export function resolveComparedCitySlugs(
  rawCities: string | readonly string[] | null | undefined,
): string[] {
  const tokens: string[] = [];
  if (typeof rawCities === 'string') {
    tokens.push(...rawCities.split(','));
  } else if (Array.isArray(rawCities)) {
    for (const item of rawCities) {
      if (typeof item === 'string') {
        tokens.push(...item.split(','));
      }
    }
  }

  const uniqueValid: string[] = [];
  for (const raw of tokens) {
    const normalized = raw.trim().toLowerCase();
    if (normalized && isKnownPilotCitySlug(normalized) && !uniqueValid.includes(normalized)) {
      uniqueValid.push(normalized);
      if (uniqueValid.length >= MAX_COMPARED_CITIES) {
        break;
      }
    }
  }

  if (uniqueValid.length === 0) {
    return [...DEFAULT_COMPARISON_CITIES];
  }

  if (uniqueValid.length === 1) {
    const first = uniqueValid[0];
    const fallbackSecond =
      PILOT_CITIES.find((city) => city.slug !== first)?.slug ?? DEFAULT_COMPARISON_CITIES[1];
    return [first, fallbackSecond];
  }

  return uniqueValid;
}

export function buildCompareQueryParams(citySlugs: readonly string[]): {
  readonly cities: string | null;
} {
  const isDefault =
    citySlugs.length === DEFAULT_COMPARISON_CITIES.length &&
    citySlugs.every((slug, idx) => slug === DEFAULT_COMPARISON_CITIES[idx]);

  return {
    cities: isDefault ? null : citySlugs.join(','),
  };
}

export function getCityComparisonProfile(slug: string): CityComparisonProfile {
  const canonical = getPilotCityBySlug(slug) ?? getPilotCityBySlug(DEFAULT_COMPARISON_CITIES[0])!;
  const detail = CITY_COMPARISON_PROFILES[canonical.slug] ?? CITY_COMPARISON_PROFILES['vijayawada'];
  return {
    slug: canonical.slug,
    canonical,
    images: getCityImagePaths(canonical.slug),
    ...detail,
  };
}

export function buildComparisonSlots(citySlugs: readonly string[]): readonly ComparisonCitySlot[] {
  const resolved = resolveComparedCitySlugs(citySlugs);
  const letters = ['A', 'B', 'C', 'D'];
  return resolved.map((slug, index) => ({
    index,
    slotLabel: `CITY ${letters[index] ?? index + 1}`,
    color: COMPARISON_CITY_COLORS[index % COMPARISON_CITY_COLORS.length],
    city: getCityComparisonProfile(slug),
  }));
}

export function buildCostComparisonModel(
  slots: readonly ComparisonCitySlot[],
): CostComparisonModel {
  const estimates = slots.map((slot) => {
    const amounts = buildDefaultAllocation(
      slot.city.slug,
      COMPARISON_COST_PROFILE,
      COMPARISON_COST_LIFESTYLE,
      COMPARISON_COST_STAY,
    );
    const summary = calculateCostEstimate({
      citySlug: slot.city.slug,
      profile: COMPARISON_COST_PROFILE,
      lifestyle: COMPARISON_COST_LIFESTYLE,
      accommodationType: COMPARISON_COST_STAY,
      monthlyBudgetInr: COMPARISON_COST_BUDGET_INR,
      amounts,
    });
    return { slot, summary };
  });

  const highestCategoryAmount = estimates.reduce(
    (max, entry) => Math.max(max, ...entry.summary.items.map((i) => i.amountInr)),
    0,
  );
  const chartScaleMaxInr = Math.max(COMPARISON_BAR_SCALE_MAX_INR, highestCategoryAmount);
  const midTick = Math.round(chartScaleMaxInr / 2);
  const scaleTicks = [formatInr(0), formatInr(midTick), formatInr(chartScaleMaxInr)];

  const rows: ComparisonCostRow[] = EXPENSE_ROW_ORDER.map((categoryId) => ({
    id: categoryId,
    label: EXPENSE_ROW_LABELS[categoryId],
    amountsByCity: estimates.map(({ slot, summary }) => {
      const found = summary.items.find((item) => item.id === categoryId);
      const amountInr = found?.amountInr ?? 0;
      const barWidthPercent = Math.min(
        100,
        Math.max(0, Math.round((amountInr / chartScaleMaxInr) * 1000) / 10),
      );
      return {
        citySlug: slot.city.slug,
        cityName: slot.city.canonical.name,
        color: slot.color,
        amountInr,
        barWidthPercent,
      };
    }),
  }));

  const totalsByCity = estimates.map(({ slot, summary }) => ({
    citySlug: slot.city.slug,
    cityName: slot.city.canonical.name,
    color: slot.color,
    totalMonthlyInr: summary.totalMonthlyInr,
  }));

  const totals = totalsByCity.map((t) => t.totalMonthlyInr);
  const minTotal = Math.min(...totals);
  const maxTotal = Math.max(...totals);
  const gap = maxTotal - minTotal;

  let gapHeadline: string;
  if (gap === 0) {
    gapHeadline = `Same ${formatInr(minTotal)} illustrative monthly total`;
  } else if (totalsByCity.length === 2) {
    gapHeadline = `${formatInr(gap)} monthly gap in this sample`;
  } else {
    gapHeadline = `${formatInr(gap)} monthly spread across ${totalsByCity.length} cities (${formatInr(minTotal)}–${formatInr(maxTotal)})`;
  }

  const chartSummaryParts = totalsByCity.map(
    (t) => `${t.cityName}: ${formatInr(t.totalMonthlyInr)}/month`,
  );
  const chartAriaLabel = `Illustrative monthly expense breakdown bar chart scaled from ₹0 to ${formatInr(chartScaleMaxInr)}. ${chartSummaryParts.join('; ')}.`;

  return {
    assumptionsLabel: COMPARISON_COST_ASSUMPTIONS_LABEL,
    chartScaleMaxInr,
    scaleTicks,
    rows,
    totalsByCity,
    gapHeadline,
    gapSubtext: 'Actual spending depends on locality, accommodation and personal choices.',
    chartAriaLabel,
  };
}

export function buildServiceComparisonRows(
  slots: readonly ComparisonCitySlot[],
): readonly ComparisonMatrixRow[] {
  return [
    {
      key: 'healthcare',
      label: 'Healthcare availability',
      valuesByCity: slots.map((s) => s.city.services.healthcare),
    },
    {
      key: 'education',
      label: 'Educational institutions',
      valuesByCity: slots.map((s) => s.city.services.education),
    },
    {
      key: 'pgs-hostels',
      label: 'PGs and hostels',
      valuesByCity: slots.map((s) => s.city.services.pgsHostels),
    },
    {
      key: 'dining-shopping',
      label: 'Restaurants and shopping',
      valuesByCity: slots.map((s) => s.city.services.diningShopping),
    },
    {
      key: 'public-transport',
      label: 'Public transportation',
      valuesByCity: slots.map((s) => s.city.services.publicTransport),
    },
    {
      key: 'tourist-attractions',
      label: 'Tourist attractions',
      valuesByCity: slots.map((s) => s.city.services.touristAttractions),
    },
  ];
}

export function buildLifestyleComparisonRows(
  slots: readonly ComparisonCitySlot[],
): readonly ComparisonMatrixRow[] {
  return [
    {
      key: 'students',
      label: 'Students',
      valuesByCity: slots.map((s) => s.city.lifestyle.students),
    },
    {
      key: 'families',
      label: 'Families',
      valuesByCity: slots.map((s) => s.city.lifestyle.families),
    },
    {
      key: 'professionals',
      label: 'Working professionals',
      valuesByCity: slots.map((s) => s.city.lifestyle.professionals),
    },
    {
      key: 'tourists',
      label: 'Tourists',
      valuesByCity: slots.map((s) => s.city.lifestyle.tourists),
    },
    {
      key: 'connectivity',
      label: 'Connectivity & accessibility',
      valuesByCity: slots.map((s) => s.city.lifestyle.connectivity),
    },
  ];
}

export function buildPriorityHighlightText(
  priority: ComparisonPriorityKey,
  slots: readonly ComparisonCitySlot[],
  costModel: CostComparisonModel,
): string {
  switch (priority) {
    case 'monthly-budget': {
      const sorted = [...costModel.totalsByCity].sort(
        (a, b) => a.totalMonthlyInr - b.totalMonthlyInr,
      );
      const lowest = sorted[0];
      const highest = sorted[sorted.length - 1];
      if (lowest.totalMonthlyInr === highest.totalMonthlyInr) {
        return `Budget focus: All selected cities share an illustrative baseline of ${formatInr(lowest.totalMonthlyInr)}/month. Fine-tune individual categories in the Cost Estimator.`;
      }
      return `Budget focus: Among the compared baselines, ${lowest.cityName} starts lowest at ${formatInr(lowest.totalMonthlyInr)}/month vs ${highest.cityName} at ${formatInr(highest.totalMonthlyInr)}/month (illustrative assumptions).`;
    }
    case 'daily-commute': {
      const names = slots.map((s) => s.city.canonical.name).join(' and ');
      return `Daily commute focus: Review bus, auto and locality corridor distances across ${names} in the Interactive City Map before choosing housing.`;
    }
    case 'education': {
      const names = slots.map((s) => s.city.canonical.name).join(' vs ');
      return `Education focus: ${names} both cluster colleges and coaching lanes in distinct neighbourhoods—compare campus proximity alongside PG estimates.`;
    }
    case 'healthcare':
      return 'Healthcare focus: Verify specialist departments and proximity to hospitals around residential blocks using the Services Directory before relocating.';
    case 'lifestyle': {
      const tags = slots
        .map((s) => `${s.city.canonical.name} (${s.city.canonical.tagsLabel})`)
        .join(' · ');
      return `Lifestyle focus: ${tags}. Explore each city guide for everyday neighbourhood context.`;
    }
  }
}
