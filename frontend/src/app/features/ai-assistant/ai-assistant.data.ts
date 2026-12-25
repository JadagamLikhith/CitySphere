import {
  AssistantConversationSummaryDto,
  AssistantMessageDto,
} from '../../core/api/models/assistant.models';
import { ServiceCategorySlug } from '../../core/api/models/service.models';
import {
  CanonicalLocalityRecord,
  CanonicalPlaceSummary,
  PILOT_CITIES,
  PILOT_PLACE_SUMMARIES,
  SERVICE_CATEGORY_TILES,
  getCityLocalities,
  getPilotCityBySlug,
  isKnownPilotCitySlug,
  matchesWholeSearchTerm,
  resolveCanonicalCitySlug,
  resolveCanonicalPlaceSlug,
} from '../../shared/data/cities.data';
import {
  buildDefaultAllocation,
  calculateCostEstimate,
  formatInr,
} from '../cost-estimator/cost-estimator.data';
import {
  SAMPLE_SERVICE_LISTINGS,
  ServiceDirectoryEntry,
} from '../services-directory/services-directory.data';

export type AssistantThreadGroup = 'today' | 'previous';

export interface AssistantRecommendationCard {
  readonly id: string;
  readonly category: ServiceCategorySlug;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly details: string;
  readonly iconPath: string;
  readonly placeSlug: string;
  readonly citySlug: string;
  readonly mapQueryParams: Readonly<Record<string, string>>;
}

export interface AssistantGuidanceAlert {
  readonly kind: 'medical' | 'illustrative';
  readonly text: string;
}

export interface AssistantActionLink {
  readonly label: string;
  readonly route: readonly string[];
  readonly queryParams: Readonly<Record<string, string>>;
  readonly variant: 'secondary' | 'primary';
}

export interface AssistantRichMessage extends AssistantMessageDto {
  readonly headline?: string;
  readonly intro?: string;
  readonly cards?: readonly AssistantRecommendationCard[];
  readonly alert?: AssistantGuidanceAlert;
  readonly actions?: readonly AssistantActionLink[];
  readonly followUps?: readonly string[];
}

export interface AssistantNearbyItem {
  readonly id: string;
  readonly title: string;
  readonly meta: string;
  readonly iconPath: string;
  readonly placeSlug: string;
}

export interface AssistantBudgetContext {
  readonly eyebrow: string;
  readonly totalCapLabel: string;
  readonly capUnitLabel: string;
  readonly primaryPercent: number;
  readonly secondaryPercent: number;
  readonly primaryLabel: string;
  readonly primaryValue: string;
  readonly secondaryLabel: string;
  readonly secondaryValue: string;
  readonly tip: string;
  readonly disclaimer: string;
}

export interface AssistantThread extends AssistantConversationSummaryDto {
  readonly sequenceNumber: number;
  readonly citySlug: string;
  readonly group: AssistantThreadGroup;
  readonly localitySlug: string;
  readonly localityName: string;
  readonly dividerLabel: string;
  readonly isSeededExample: boolean;
  readonly messages: readonly AssistantRichMessage[];
  readonly nearbyItems: readonly AssistantNearbyItem[];
  readonly budgetContext: AssistantBudgetContext;
}

export interface AssistantSuggestedPrompt {
  readonly id: string;
  readonly text: string;
  readonly citySlug: string;
}

export interface AssistantUrlState {
  readonly city: string;
  readonly chat: string | null;
  readonly q: string | null;
}

export const DEFAULT_ASSISTANT_CITY = 'vijayawada';
export const DEFAULT_ASSISTANT_THREAD_ID = 'hospitals-benz-circle';

export const ASSISTANT_PROMPT_DISCLAIMERS = {
  composer:
    'AI suggestions can be inaccurate. Confirm details, prices and availability with the provider.',
  nearby: (localityName: string) =>
    `Distances are illustrative planning estimates near ${localityName}, not your live location.`,
  previewNotice:
    'Illustrative assistant preview · Sample responses reuse local CitySphere directory and cost baselines until backend AI integration is connected.',
} as const;

export const ASSISTANT_REFINE_CHIPS: readonly {
  readonly id: string;
  readonly label: string;
  readonly promptSuffix: string;
}[] = [
  {
    id: 'budget-1000',
    label: 'Within ₹1,000 cap',
    promptSuffix: 'Keep total visit costs within ₹1,000 including travel.',
  },
  {
    id: 'student-stay',
    label: 'Student-friendly focus',
    promptSuffix: 'Focus on student-friendly PGs, colleges and transit.',
  },
  {
    id: 'walkable',
    label: 'Central & walkable area',
    promptSuffix: 'Prioritize central, well-connected residential localities.',
  },
  {
    id: 'compare-two',
    label: 'Compare monthly cost',
    promptSuffix: 'Compare monthly student cost baselines across cities.',
  },
];

const CATEGORY_ICON_BY_SLUG: Readonly<Record<ServiceCategorySlug, string>> = Object.fromEntries(
  SERVICE_CATEGORY_TILES.map((tile) => [tile.slug, tile.iconPath]),
) as Readonly<Record<ServiceCategorySlug, string>>;

function getSampleListingsForCity(
  citySlug: string,
  categories?: readonly ServiceCategorySlug[],
): readonly ServiceDirectoryEntry[] {
  return SAMPLE_SERVICE_LISTINGS.filter(
    (entry) => entry.citySlug === citySlug && (!categories || categories.includes(entry.category)),
  );
}

function getPlacesForCity(citySlug: string): readonly CanonicalPlaceSummary[] {
  return PILOT_PLACE_SUMMARIES.filter((place) => place.citySlug === citySlug);
}

function getDefaultLocality(citySlug: string): CanonicalLocalityRecord {
  const localities = getCityLocalities(citySlug);
  return localities[0];
}

function toRecommendationCard(
  entry: ServiceDirectoryEntry,
  options?: {
    readonly eyebrow?: string;
    readonly subtitle?: string;
    readonly details?: string;
  },
): AssistantRecommendationCard {
  return {
    id: `rec-${entry.slug}`,
    category: entry.category,
    eyebrow: options?.eyebrow ?? entry.categoryEyebrow,
    title: entry.name,
    subtitle:
      options?.subtitle ?? `${entry.localityName} · ${entry.cityName} (illustrative sample)`,
    details: options?.details ?? entry.summary,
    iconPath: entry.iconPath,
    placeSlug: entry.slug,
    citySlug: entry.citySlug,
    mapQueryParams: {
      city: entry.citySlug,
      service: entry.slug,
    },
  };
}

function toCanonicalPlaceCard(place: CanonicalPlaceSummary): AssistantRecommendationCard {
  return {
    id: `rec-${place.slug}`,
    category: 'transport',
    eyebrow: `${place.categoryLabel.toUpperCase()} · CANONICAL PLACE`,
    title: place.title,
    subtitle: `${place.areaLabel} · Illustrative local preview`,
    details: `${place.summary} ${place.note}`,
    iconPath: '/assets/icons/location-pin.svg',
    placeSlug: place.slug,
    citySlug: place.citySlug,
    mapQueryParams: {
      city: place.citySlug,
      place: place.slug,
    },
  };
}

function buildVisitBudgetContext(totalCapInr: number): AssistantBudgetContext {
  const safeCap = Math.max(250, Math.min(25_000, Math.round(totalCapInr)));
  const primary = Math.round(safeCap * 0.8);
  const secondary = safeCap - primary;
  return {
    eyebrow: 'KEEPING YOUR BUDGET IN MIND',
    totalCapLabel: formatInr(safeCap),
    capUnitLabel: 'total cap',
    primaryPercent: 80,
    secondaryPercent: 20,
    primaryLabel: 'Consultation target',
    primaryValue: `Up to ${formatInr(primary)}`,
    secondaryLabel: 'Travel buffer',
    secondaryValue: formatInr(secondary),
    tip: 'Ask about the consultation fee first. Tests and medicines may cost extra.',
    disclaimer: 'A suggested illustrative allocation, not a provider quote.',
  };
}

export function buildMonthlyBudgetContext(citySlug: string): AssistantBudgetContext {
  const amounts = buildDefaultAllocation(citySlug, 'student', 'balanced', 'pg-hostel');
  const summary = calculateCostEstimate({
    citySlug,
    profile: 'student',
    lifestyle: 'balanced',
    accommodationType: 'pg-hostel',
    monthlyBudgetInr: 18_000,
    amounts,
  });
  const accAmount = amounts.accommodation;
  const remainingAmount = summary.totalMonthlyInr - accAmount;
  const primaryPercent = Math.round((accAmount / summary.totalMonthlyInr) * 100);
  const secondaryPercent = 100 - primaryPercent;

  return {
    eyebrow: `MONTHLY BASELINE · ${summary.cityName.toUpperCase()}`,
    totalCapLabel: formatInr(summary.totalMonthlyInr),
    capUnitLabel: 'illustrative / month',
    primaryPercent,
    secondaryPercent,
    primaryLabel: 'Shared PG / accommodation',
    primaryValue: formatInr(accAmount),
    secondaryLabel: 'Food, transit & basics',
    secondaryValue: formatInr(remainingAmount),
    tip: `Based on shared accommodation and a balanced student lifestyle in ${summary.cityName}.`,
    disclaimer: 'Illustrative Phase 4.7 baseline, not a verified rental or vendor quote.',
  };
}

export function buildNearbyItemsForCity(
  citySlug: string,
  localitySlug?: string,
): {
  readonly locality: CanonicalLocalityRecord;
  readonly items: readonly AssistantNearbyItem[];
} {
  const localities = getCityLocalities(citySlug);
  const locality = localities.find((loc) => loc.slug === localitySlug) ?? localities[0];
  const samples = getSampleListingsForCity(citySlug, [
    'hospitals',
    'shopping',
    'colleges',
    'pgs-hostels',
  ]);
  const sampleDistanceHints = ['Approx. 2 km band', 'Approx. 1.2 km band', 'Approx. 2.5 km band'];

  const items: AssistantNearbyItem[] = samples.slice(0, 3).map((entry, idx) => ({
    id: `nearby-${entry.slug}`,
    title: entry.name,
    meta: `${entry.categoryLabel} · ${sampleDistanceHints[idx] ?? 'Illustrative band'}`,
    iconPath: entry.iconPath,
    placeSlug: entry.slug,
  }));

  return { locality, items };
}

export function buildSuggestedPromptsForCity(
  citySlug: string,
): readonly AssistantSuggestedPrompt[] {
  const city = getPilotCityBySlug(citySlug) ?? getPilotCityBySlug(DEFAULT_ASSISTANT_CITY)!;
  const locality = getDefaultLocality(city.slug);
  const comparePartner =
    PILOT_CITIES.find((item) => item.slug !== city.slug)?.name ?? 'Visakhapatnam';
  const studentCity = city.slug === 'guntur' ? 'Vijayawada' : 'Guntur';

  return [
    {
      id: 'prompt-pg',
      citySlug: city.slug,
      text: `Find affordable PGs near colleges in ${city.name}.`,
    },
    {
      id: 'prompt-compare',
      citySlug: city.slug,
      text: `Compare living costs in ${city.name} and ${comparePartner}.`,
    },
    {
      id: 'prompt-hospitals',
      citySlug: city.slug,
      text: `Find hospitals near ${locality.name}.`,
    },
    {
      id: 'prompt-student',
      citySlug: city.slug,
      text: `Plan a student-friendly lifestyle in ${studentCity}.`,
    },
  ];
}

export function normalizeAssistantQuery(raw: string | null | undefined): string {
  return (raw ?? '').trim().replace(/\s+/g, ' ').slice(0, 200);
}

export function resolveAssistantUrlState(params: {
  readonly city: string | null;
  readonly chat: string | null;
  readonly q: string | null;
}): AssistantUrlState {
  const normalizedCity = params.city?.trim().toLowerCase() ?? '';
  const city = isKnownPilotCitySlug(normalizedCity) ? normalizedCity : DEFAULT_ASSISTANT_CITY;
  const rawChat = params.chat?.trim() ?? '';
  const chat = SEEDED_THREAD_IDS.has(rawChat) ? rawChat : null;
  const qNorm = normalizeAssistantQuery(params.q);
  return {
    city,
    chat,
    q: qNorm.length > 0 ? qNorm : null,
  };
}

export function buildAssistantQueryParams(state: AssistantUrlState): {
  readonly city: string | null;
  readonly chat: string | null;
  readonly q: string | null;
} {
  return {
    city: state.city !== DEFAULT_ASSISTANT_CITY ? state.city : null,
    chat: state.chat && state.chat !== DEFAULT_ASSISTANT_THREAD_ID ? state.chat : null,
    q: state.q && state.q.length > 0 ? state.q : null,
  };
}

function parseBudgetCapInr(prompt: string): number | null {
  const match = prompt.match(/(?:₹|rs\.?|inr)\s*([\d,]+)/i) ?? prompt.match(/\b(\d{3,6})\b/);
  if (!match) {
    return null;
  }
  const numeric = Number(match[1].replace(/,/g, ''));
  if (!Number.isFinite(numeric) || numeric < 100 || numeric > 100_000) {
    return null;
  }
  return Math.round(numeric);
}

function detectCategoryFromPrompt(prompt: string): ServiceCategorySlug | null {
  const q = prompt.toLowerCase();
  if (
    matchesWholeSearchTerm(q, 'hospital') ||
    matchesWholeSearchTerm(q, 'hospitals') ||
    matchesWholeSearchTerm(q, 'clinic') ||
    matchesWholeSearchTerm(q, 'medical') ||
    matchesWholeSearchTerm(q, 'doctor')
  ) {
    return 'hospitals';
  }
  if (
    matchesWholeSearchTerm(q, 'pg') ||
    matchesWholeSearchTerm(q, 'pgs') ||
    matchesWholeSearchTerm(q, 'hostel') ||
    matchesWholeSearchTerm(q, 'hostels') ||
    matchesWholeSearchTerm(q, 'stay') ||
    matchesWholeSearchTerm(q, 'accommodation')
  ) {
    return 'pgs-hostels';
  }
  if (
    matchesWholeSearchTerm(q, 'college') ||
    matchesWholeSearchTerm(q, 'colleges') ||
    matchesWholeSearchTerm(q, 'campus') ||
    matchesWholeSearchTerm(q, 'university')
  ) {
    return 'colleges';
  }
  if (matchesWholeSearchTerm(q, 'school') || matchesWholeSearchTerm(q, 'schools')) {
    return 'schools';
  }
  if (
    matchesWholeSearchTerm(q, 'restaurant') ||
    matchesWholeSearchTerm(q, 'restaurants') ||
    matchesWholeSearchTerm(q, 'food') ||
    matchesWholeSearchTerm(q, 'dining') ||
    matchesWholeSearchTerm(q, 'tiffin')
  ) {
    return 'restaurants';
  }
  if (
    matchesWholeSearchTerm(q, 'shopping') ||
    matchesWholeSearchTerm(q, 'market') ||
    matchesWholeSearchTerm(q, 'mall')
  ) {
    return 'shopping';
  }
  if (
    matchesWholeSearchTerm(q, 'transport') ||
    matchesWholeSearchTerm(q, 'bus') ||
    matchesWholeSearchTerm(q, 'train') ||
    matchesWholeSearchTerm(q, 'commute')
  ) {
    return 'transport';
  }
  if (matchesWholeSearchTerm(q, 'government') || matchesWholeSearchTerm(q, 'civic')) {
    return 'government';
  }
  return null;
}

function detectLocalityFromPrompt(
  prompt: string,
  fallbackCitySlug: string,
): CanonicalLocalityRecord | null {
  const q = prompt.toLowerCase();
  const candidates = getCityLocalities('all');
  for (const loc of candidates) {
    if (q.includes(loc.name.toLowerCase()) || q.includes(loc.slug.toLowerCase())) {
      return loc;
    }
  }
  return getDefaultLocality(fallbackCitySlug);
}

export function buildAssistantReply(params: {
  readonly prompt: string;
  readonly activeCitySlug: string;
}): {
  readonly resolvedCitySlug: string;
  readonly locality: CanonicalLocalityRecord;
  readonly assistantMessage: AssistantRichMessage;
  readonly nearbyItems: readonly AssistantNearbyItem[];
  readonly budgetContext: AssistantBudgetContext;
} {
  const normalizedPrompt = normalizeAssistantQuery(params.prompt);
  const lower = normalizedPrompt.toLowerCase();

  const mentionedLocality = getCityLocalities('all').find(
    (loc) => lower.includes(loc.name.toLowerCase()) || lower.includes(loc.slug.toLowerCase()),
  );
  const explicitCity = resolveCanonicalCitySlug(normalizedPrompt);
  const resolvedCitySlug =
    explicitCity ??
    mentionedLocality?.citySlug ??
    (isKnownPilotCitySlug(params.activeCitySlug) ? params.activeCitySlug : DEFAULT_ASSISTANT_CITY);

  const city = getPilotCityBySlug(resolvedCitySlug) ?? getPilotCityBySlug(DEFAULT_ASSISTANT_CITY)!;
  const locality =
    mentionedLocality && mentionedLocality.citySlug === city.slug
      ? mentionedLocality
      : (detectLocalityFromPrompt(normalizedPrompt, city.slug) ?? getDefaultLocality(city.slug));
  const nearby = buildNearbyItemsForCity(city.slug, locality.slug);

  // Check if comparing multiple cities or asking about living costs
  const mentionedCities = PILOT_CITIES.filter((c) =>
    c.searchAliases.some((alias) => matchesWholeSearchTerm(lower, alias)),
  );
  const explicitPlaceSlug = resolveCanonicalPlaceSlug(normalizedPrompt);
  const detectedCategory = detectCategoryFromPrompt(normalizedPrompt);
  const parsedCap = parseBudgetCapInr(normalizedPrompt);

  const isCompareIntent =
    lower.includes('compare') || lower.includes('vs') || mentionedCities.length >= 2;
  const hasExplicitMonthlyCostPhrasing =
    lower.includes('living cost') ||
    lower.includes('cost of living') ||
    lower.includes('monthly') ||
    lower.includes('student budget');
  const isCostIntent =
    hasExplicitMonthlyCostPhrasing ||
    ((lower.includes('cost') || lower.includes('budget') || lower.includes('living')) &&
      (detectedCategory === null || detectedCategory === 'pgs-hostels') &&
      parsedCap === null);
  const isBookingChecklist =
    lower.includes('what should i ask') ||
    lower.includes('checklist') ||
    lower.includes('before booking');

  if (isBookingChecklist) {
    return {
      resolvedCitySlug: city.slug,
      locality: nearby.locality,
      nearbyItems: nearby.items,
      budgetContext: parsedCap
        ? buildVisitBudgetContext(parsedCap)
        : buildMonthlyBudgetContext(city.slug),
      assistantMessage: {
        id: 'msg-reply',
        role: 'assistant',
        createdAt: 'Just now',
        content: `Quick verification checklist before visiting or booking in ${city.name}.`,
        headline: `Quick checklist before booking or visiting in ${city.name}`,
        intro:
          'Confirm fees, schedules and inclusions directly with the provider so there are no surprises:',
        cards: getSampleListingsForCity(city.slug, ['pgs-hostels', 'hospitals'])
          .slice(0, 2)
          .map((entry) =>
            toRecommendationCard(entry, {
              subtitle: `${entry.localityName}, ${city.name} · Confirm availability & terms directly`,
            }),
          ),
        alert: {
          kind: 'illustrative',
          text: 'Illustrative planning checklist only — verify deposits, notice periods, or consultation fees directly on official channels.',
        },
        actions: [
          {
            label: `Explore ${city.name} services`,
            route: ['/services'],
            queryParams: { city: city.slug },
            variant: 'primary',
          },
          {
            label: 'Estimate monthly budget',
            route: ['/cost-estimator'],
            queryParams: { city: city.slug },
            variant: 'secondary',
          },
        ],
        followUps: [
          `Find PGs near ${nearby.locality.name}`,
          `Compare living costs in ${city.name}`,
        ],
      },
    };
  }

  if (isCompareIntent || isCostIntent) {
    const cityA = mentionedCities[0] ?? city;
    const cityB =
      mentionedCities[1] ?? PILOT_CITIES.find((c) => c.slug !== cityA.slug) ?? PILOT_CITIES[1];
    const costA = buildMonthlyBudgetContext(cityA.slug);
    const costB = buildMonthlyBudgetContext(cityB.slug);
    const cards = [
      ...getSampleListingsForCity(cityA.slug, ['pgs-hostels']).slice(0, 1),
      ...getSampleListingsForCity(cityB.slug, ['pgs-hostels']).slice(0, 1),
    ].map((entry) =>
      toRecommendationCard(entry, {
        subtitle: `${entry.localityName}, ${entry.cityName} · Illustrative sample`,
      }),
    );

    return {
      resolvedCitySlug: cityA.slug,
      locality: nearby.locality,
      nearbyItems: nearby.items,
      budgetContext: costA,
      assistantMessage: {
        id: 'msg-reply',
        role: 'assistant',
        createdAt: 'Just now',
        content: `Comparing illustrative monthly baselines for ${cityA.name} and ${cityB.name}.`,
        headline: `Illustrative monthly baseline: ${cityA.name} (${costA.totalCapLabel}) vs ${cityB.name} (${costB.totalCapLabel})`,
        intro:
          'Calculated from shared Phase 4.7 student-balanced PG assumptions. Actual costs depend on your locality, stay type and routine.',
        cards,
        alert: {
          kind: 'illustrative',
          text: 'Illustrative sample baselines only — not live rent quotes or verified market averages.',
        },
        actions: [
          {
            label: `Compare ${cityA.name} vs ${cityB.name}`,
            route: ['/compare'],
            queryParams: { cities: `${cityA.slug},${cityB.slug}` },
            variant: 'secondary',
          },
          {
            label: 'Open cost estimator',
            route: ['/cost-estimator'],
            queryParams: { city: cityA.slug },
            variant: 'primary',
          },
        ],
        followUps: [`Find PGs in ${cityA.name}`, `What should I ask before booking?`],
      },
    };
  }

  if (explicitPlaceSlug && !detectedCategory) {
    const placeMatch = PILOT_PLACE_SUMMARIES.find((p) => p.slug === explicitPlaceSlug);
    if (placeMatch) {
      const placeNearby = buildNearbyItemsForCity(placeMatch.citySlug);
      return {
        resolvedCitySlug: placeMatch.citySlug,
        locality: placeNearby.locality,
        nearbyItems: placeNearby.items,
        budgetContext: buildMonthlyBudgetContext(placeMatch.citySlug),
        assistantMessage: {
          id: 'msg-reply',
          role: 'assistant',
          createdAt: 'Just now',
          content: `Local overview around ${placeMatch.title}.`,
          headline: `${placeMatch.title} & nearby essentials`,
          intro: `${placeMatch.summary} ${placeMatch.note}.`,
          cards: [
            toCanonicalPlaceCard(placeMatch),
            ...getSampleListingsForCity(placeMatch.citySlug, ['transport', 'restaurants'])
              .slice(0, 1)
              .map((entry) => toRecommendationCard(entry)),
          ],
          alert: {
            kind: 'illustrative',
            text: 'Confirm visiting hours, local transit timings and seasonal conditions directly before travelling.',
          },
          actions: [
            {
              label: `View ${placeMatch.title} on map`,
              route: ['/map'],
              queryParams: { city: placeMatch.citySlug, place: placeMatch.slug },
              variant: 'secondary',
            },
            {
              label: 'Explore city details',
              route: ['/cities', placeMatch.citySlug],
              queryParams: {},
              variant: 'primary',
            },
          ],
          followUps: [`Plan a weekend around ${placeMatch.title}`, `Compare living costs`],
        },
      };
    }
  }

  // Category or general city exploration query
  const targetCategory: ServiceCategorySlug = detectedCategory ?? 'pgs-hostels';
  const categoryTile =
    SERVICE_CATEGORY_TILES.find((t) => t.slug === targetCategory) ?? SERVICE_CATEGORY_TILES[0];
  const primaryMatches = getSampleListingsForCity(city.slug, [targetCategory]);
  const secondaryMatches = getSampleListingsForCity(city.slug, [
    targetCategory === 'hospitals' ? 'transport' : 'colleges',
  ]);
  const cards = [...primaryMatches, ...secondaryMatches].slice(0, 2).map((entry) =>
    toRecommendationCard(entry, {
      subtitle: `${entry.localityName}, ${city.name} · Illustrative sample (${entry.distanceBand} band)`,
    }),
  );

  const isHospitalQuery = targetCategory === 'hospitals';
  const budgetContext =
    parsedCap !== null
      ? buildVisitBudgetContext(parsedCap)
      : isHospitalQuery
        ? buildVisitBudgetContext(1_000)
        : buildMonthlyBudgetContext(city.slug);

  return {
    resolvedCitySlug: city.slug,
    locality: nearby.locality,
    nearbyItems: nearby.items,
    budgetContext,
    assistantMessage: {
      id: 'msg-reply',
      role: 'assistant',
      createdAt: 'Just now',
      content: `Illustrative ${categoryTile.label.toLowerCase()} suggestions near ${nearby.locality.name}, ${city.name}.`,
      headline: `Illustrative ${categoryTile.label.toLowerCase()} options near ${nearby.locality.name}, ${city.name}`,
      intro:
        'Here are sample CitySphere directory entries and transit context for this area. Confirm exact timings, fees and availability directly before visiting.',
      cards,
      alert: {
        kind: isHospitalQuery ? 'medical' : 'illustrative',
        text: isHospitalQuery
          ? 'Illustrative distances, not live availability. For urgent medical needs, seek emergency care instead of waiting for a chat response.'
          : 'Illustrative CitySphere directory previews — verify pricing, schedules and provider availability directly.',
      },
      actions: [
        {
          label: `View ${categoryTile.label.toLowerCase()} on map`,
          route: ['/map'],
          queryParams: { city: city.slug, category: categoryTile.slug },
          variant: 'secondary',
        },
        {
          label: `Explore more ${categoryTile.label.toLowerCase()}`,
          route: ['/services'],
          queryParams: { city: city.slug, category: categoryTile.slug },
          variant: 'primary',
        },
      ],
      followUps: ['What should I ask before booking?', `Compare monthly cost in ${city.name}`],
    },
  };
}

function createSeededThreads(): readonly AssistantThread[] {
  // 1. Default active thread matching Figma 8:459 ("Hospitals near Benz Circle", ₹1,000 visit budget)
  const benzNearby = buildNearbyItemsForCity('vijayawada', 'benz-circle');
  const vijayawadaHospitals = getSampleListingsForCity('vijayawada', ['hospitals', 'transport']);

  const gunturStudentBudget = buildMonthlyBudgetContext('guntur');
  const gunturNearby = buildNearbyItemsForCity('guntur', 'brodipet');
  const gunturSamples = getSampleListingsForCity('guntur', ['pgs-hostels', 'colleges']);

  const compareNearby = buildNearbyItemsForCity('vijayawada', 'benz-circle');
  const vijayawadaCost = buildMonthlyBudgetContext('vijayawada');
  const vizagCost = buildMonthlyBudgetContext('visakhapatnam');

  const tirupatiNearby = buildNearbyItemsForCity('tirupati', 'tiruchanur-road');
  const tirupatiPlaces = getPlacesForCity('tirupati').slice(0, 2);

  const pgNearby = buildNearbyItemsForCity('vijayawada', 'patamata');
  const vijayawadaPgSamples = getSampleListingsForCity('vijayawada', ['pgs-hostels', 'colleges']);

  return [
    {
      id: 'hospitals-benz-circle',
      sequenceNumber: 1,
      title: 'Hospitals near Benz Circle',
      citySlug: 'vijayawada',
      updatedAt: 'Today · Example conversation',
      group: 'today',
      localitySlug: benzNearby.locality.slug,
      localityName: benzNearby.locality.name,
      dividerLabel: 'TODAY · EXAMPLE CONVERSATION',
      isSeededExample: true,
      nearbyItems: benzNearby.items,
      budgetContext: buildVisitBudgetContext(1_000),
      messages: [
        {
          id: 'seed-1-user',
          role: 'user',
          createdAt: 'Today',
          content:
            'Find hospitals near Benz Circle. I have ₹1,000 for the visit, including travel.',
        },
        {
          id: 'seed-1-assistant',
          role: 'assistant',
          createdAt: 'Today',
          content: 'Illustrative healthcare & commute previews near Benz Circle, Vijayawada.',
          headline: 'Here are two illustrative healthcare & transit guides near Benz Circle.',
          intro:
            'Built from sample CitySphere directory previews with an illustrative ₹1,000 visit split. Confirm consultation fees and availability directly before travelling.',
          cards: vijayawadaHospitals.slice(0, 2).map((entry, idx) =>
            toRecommendationCard(entry, {
              eyebrow:
                idx === 0 ? 'HEALTHCARE · ILLUSTRATIVE SAMPLE' : 'COMMUTE · ILLUSTRATIVE SAMPLE',
              subtitle:
                idx === 0
                  ? `${entry.localityName} · Approx. 2 km illustrative band`
                  : `${entry.localityName} · Local bus & auto corridor`,
              details:
                idx === 0
                  ? 'Sample clinic & outpatient directory placeholder · Consultation fee: confirm directly'
                  : 'Sample last-mile transit preview linking Benz Circle & Governorpet',
            }),
          ),
          alert: {
            kind: 'medical',
            text: 'Illustrative distances, not live availability. For urgent medical needs, seek emergency care instead of waiting for a chat response.',
          },
          actions: [
            {
              label: 'View hospitals on map',
              route: ['/map'],
              queryParams: { city: 'vijayawada', category: 'hospitals' },
              variant: 'secondary',
            },
            {
              label: 'Explore more hospitals',
              route: ['/services'],
              queryParams: { city: 'vijayawada', category: 'hospitals' },
              variant: 'primary',
            },
          ],
          followUps: ['What should I ask before booking?'],
        },
      ],
    },
    {
      id: 'student-budget-guntur',
      sequenceNumber: 2,
      title: 'A student budget in Guntur',
      citySlug: 'guntur',
      updatedAt: 'Today · Example conversation',
      group: 'today',
      localitySlug: gunturNearby.locality.slug,
      localityName: gunturNearby.locality.name,
      dividerLabel: 'TODAY · EXAMPLE CONVERSATION',
      isSeededExample: true,
      nearbyItems: gunturNearby.items,
      budgetContext: gunturStudentBudget,
      messages: [
        {
          id: 'seed-2-user',
          role: 'user',
          createdAt: 'Today',
          content: 'What does a monthly student budget look like in Guntur near Brodipet?',
        },
        {
          id: 'seed-2-assistant',
          role: 'assistant',
          createdAt: 'Today',
          content: `Illustrative student baseline in Guntur is ${gunturStudentBudget.totalCapLabel}/month.`,
          headline: `Illustrative student baseline in Guntur: ${gunturStudentBudget.totalCapLabel}/month`,
          intro:
            'Reuses CitySphere’s shared Phase 4.7 balanced PG student baseline. Check hostel meal plans and utility inclusions directly.',
          cards: gunturSamples.map((entry) =>
            toRecommendationCard(entry, {
              subtitle: `${entry.localityName}, Guntur · Illustrative sample`,
            }),
          ),
          alert: {
            kind: 'illustrative',
            text: 'Illustrative sample estimate only — verify PG deposits, mess charges and transit passes locally.',
          },
          actions: [
            {
              label: 'View Guntur on map',
              route: ['/map'],
              queryParams: { city: 'guntur' },
              variant: 'secondary',
            },
            {
              label: 'Customize in cost estimator',
              route: ['/cost-estimator'],
              queryParams: { city: 'guntur', profile: 'student' },
              variant: 'primary',
            },
          ],
          followUps: ['Compare living costs in Guntur and Vijayawada.'],
        },
      ],
    },
    {
      id: 'vijayawada-vs-visakhapatnam',
      sequenceNumber: 3,
      title: 'Vijayawada vs Visakhapatnam',
      citySlug: 'vijayawada',
      updatedAt: 'Previous 7 days',
      group: 'previous',
      localitySlug: compareNearby.locality.slug,
      localityName: compareNearby.locality.name,
      dividerLabel: 'PREVIOUS 7 DAYS · EXAMPLE CONVERSATION',
      isSeededExample: true,
      nearbyItems: compareNearby.items,
      budgetContext: vijayawadaCost,
      messages: [
        {
          id: 'seed-3-user',
          role: 'user',
          createdAt: 'Previous 7 days',
          content: 'Compare living costs and student PGs in Vijayawada and Visakhapatnam.',
        },
        {
          id: 'seed-3-assistant',
          role: 'assistant',
          createdAt: 'Previous 7 days',
          content: 'Side-by-side illustrative monthly baselines.',
          headline: `${vijayawadaCost.totalCapLabel} in Vijayawada vs ${vizagCost.totalCapLabel} in Visakhapatnam`,
          intro:
            'Under balanced single-person PG assumptions, Vijayawada starts roughly ₹1,000 lower per month in our sample model. Both cities have active college and transit corridors.',
          cards: [
            ...getSampleListingsForCity('vijayawada', ['pgs-hostels']),
            ...getSampleListingsForCity('visakhapatnam', ['pgs-hostels']),
          ].map((entry) => toRecommendationCard(entry)),
          alert: {
            kind: 'illustrative',
            text: 'No city rating or universal winner is implied — open City Comparison to weigh commute and essentials side by side.',
          },
          actions: [
            {
              label: 'Compare cities side by side',
              route: ['/compare'],
              queryParams: { cities: 'vijayawada,visakhapatnam' },
              variant: 'primary',
            },
            {
              label: 'Explore cost estimator',
              route: ['/cost-estimator'],
              queryParams: { city: 'vijayawada' },
              variant: 'secondary',
            },
          ],
          followUps: ['What should I ask before booking?'],
        },
      ],
    },
    {
      id: 'weekend-around-tirupati',
      sequenceNumber: 4,
      title: 'Weekend around Tirupati',
      citySlug: 'tirupati',
      updatedAt: 'Previous 7 days',
      group: 'previous',
      localitySlug: tirupatiNearby.locality.slug,
      localityName: tirupatiNearby.locality.name,
      dividerLabel: 'PREVIOUS 7 DAYS · EXAMPLE CONVERSATION',
      isSeededExample: true,
      nearbyItems: tirupatiNearby.items,
      budgetContext: buildMonthlyBudgetContext('tirupati'),
      messages: [
        {
          id: 'seed-4-user',
          role: 'user',
          createdAt: 'Previous 7 days',
          content: 'Suggest a calm weekend itinerary around Tirupati.',
        },
        {
          id: 'seed-4-assistant',
          role: 'assistant',
          createdAt: 'Previous 7 days',
          content: 'Canonical landmarks around Tirupati and Alipiri foothills.',
          headline: 'Canonical places to plan a weekend around Tirupati',
          intro:
            'Combine hilltop pilgrimage schedules at Tirumala Hills with foothill stops like Kapila Theertham. Check official pass and darshan timings well ahead of arrival.',
          cards: tirupatiPlaces.map((place) => toCanonicalPlaceCard(place)),
          alert: {
            kind: 'illustrative',
            text: 'Check official temple queue slots, ghat timings and transport schedules before travel.',
          },
          actions: [
            {
              label: 'View Tirupati map',
              route: ['/map'],
              queryParams: { city: 'tirupati' },
              variant: 'secondary',
            },
            {
              label: 'Explore Tirupati city guide',
              route: ['/cities', 'tirupati'],
              queryParams: {},
              variant: 'primary',
            },
          ],
          followUps: ['Find hospitals near Tiruchanur Road.'],
        },
      ],
    },
    {
      id: 'pg-search-college',
      sequenceNumber: 5,
      title: 'PG search near my college',
      citySlug: 'vijayawada',
      updatedAt: 'Previous 7 days',
      group: 'previous',
      localitySlug: pgNearby.locality.slug,
      localityName: pgNearby.locality.name,
      dividerLabel: 'PREVIOUS 7 DAYS · EXAMPLE CONVERSATION',
      isSeededExample: true,
      nearbyItems: pgNearby.items,
      budgetContext: vijayawadaCost,
      messages: [
        {
          id: 'seed-5-user',
          role: 'user',
          createdAt: 'Previous 7 days',
          content: 'Find affordable PGs near colleges in Vijayawada.',
        },
        {
          id: 'seed-5-assistant',
          role: 'assistant',
          createdAt: 'Previous 7 days',
          content: 'Sample student stay & campus previews in Vijayawada.',
          headline: 'Illustrative student PG & campus corridors in Vijayawada',
          intro:
            'Start around Patamata, Benz Circle and Labbipet to balance bus access with campus proximity. Inspect rooms and confirm meal rules directly.',
          cards: vijayawadaPgSamples.map((entry) => toRecommendationCard(entry)),
          alert: {
            kind: 'illustrative',
            text: 'Illustrative sample directory listings — confirm rent, security deposit and curfew terms in person.',
          },
          actions: [
            {
              label: 'View PGs on map',
              route: ['/map'],
              queryParams: { city: 'vijayawada', category: 'pgs-hostels' },
              variant: 'secondary',
            },
            {
              label: 'Browse PGs & hostels',
              route: ['/services'],
              queryParams: { city: 'vijayawada', category: 'pgs-hostels' },
              variant: 'primary',
            },
          ],
          followUps: ['What should I ask before booking?'],
        },
      ],
    },
  ];
}

export const INITIAL_SEEDED_THREADS: readonly AssistantThread[] = createSeededThreads();
export const SEEDED_THREAD_IDS: ReadonlySet<string> = new Set(
  INITIAL_SEEDED_THREADS.map((thread) => thread.id),
);

export function getCategoryIconPath(category: ServiceCategorySlug): string {
  return CATEGORY_ICON_BY_SLUG[category] ?? '/assets/icons/location-pin.svg';
}
