import {
  ACCOMMODATION_TYPE_OPTIONS,
  DEFAULT_ACCOMMODATION_TYPE,
  DEFAULT_CITY_SLUG,
  DEFAULT_LIFESTYLE,
  DEFAULT_MONTHLY_BUDGET_INR,
  DEFAULT_PROFILE,
  DONUT_CIRCUMFERENCE,
  ESTIMATOR_LIFESTYLE_OPTIONS,
  ESTIMATOR_PROFILE_OPTIONS,
  MAX_MONTHLY_BUDGET_INR,
  allocateRoundedPercentages,
  buildAccommodationAmountForSelection,
  buildDefaultAllocation,
  buildEstimatorQueryParams,
  calculateCostEstimate,
  formatInr,
} from './cost-estimator.data';

describe('cost-estimator.data', () => {
  it('computes the exact Vijayawada student balanced baseline matching Figma & City Details', () => {
    const amounts = buildDefaultAllocation(
      DEFAULT_CITY_SLUG,
      DEFAULT_PROFILE,
      DEFAULT_LIFESTYLE,
      DEFAULT_ACCOMMODATION_TYPE,
    );
    const summary = calculateCostEstimate({
      citySlug: DEFAULT_CITY_SLUG,
      profile: DEFAULT_PROFILE,
      lifestyle: DEFAULT_LIFESTYLE,
      accommodationType: DEFAULT_ACCOMMODATION_TYPE,
      monthlyBudgetInr: DEFAULT_MONTHLY_BUDGET_INR,
      amounts,
    });

    expect(summary.totalMonthlyInr).toBe(16_500);
    expect(summary.estimatedYearlyInr).toBe(198_000);
    expect(summary.budgetDeltaInr).toBe(3_500);
    expect(summary.utilizationPercent).toBe(82.5);
    expect(summary.clampedUtilizationPercent).toBe(82.5);
    expect(summary.status).toBe('within-budget');
    expect(summary.statusHeading).toBe('Within your budget');
    expect(summary.deltaLabel).toBe('₹3,500 left');
    expect(summary.utilizationSummary).toBe('82.5% of your ₹20,000 monthly budget');
    expect(summary.activeCategoryCount).toBe(5);
    expect(summary.items.reduce((sum, item) => sum + item.sharePercent, 0)).toBe(100);
    expect(formatInr(summary.estimatedYearlyInr)).toBe('₹1,98,000');
  });

  it('aligns student balanced baselines across all 4 pilot cities with City Details', () => {
    const expectedTotals: Record<string, number> = {
      vijayawada: 16_500,
      visakhapatnam: 17_500,
      guntur: 14_500,
      tirupati: 15_000,
    };

    for (const [citySlug, expectedTotal] of Object.entries(expectedTotals)) {
      const amounts = buildDefaultAllocation(citySlug, 'student', 'balanced', 'pg-hostel');
      const summary = calculateCostEstimate({
        citySlug,
        profile: 'student',
        lifestyle: 'balanced',
        accommodationType: 'pg-hostel',
        monthlyBudgetInr: 20_000,
        amounts,
      });

      expect(summary.totalMonthlyInr).toBe(expectedTotal);
      expect(summary.estimatedYearlyInr).toBe(expectedTotal * 12);
    }
  });

  it('scales estimates deterministically across profiles, lifestyles, and accommodation types', () => {
    for (const profile of ESTIMATOR_PROFILE_OPTIONS) {
      for (const lifestyle of ESTIMATOR_LIFESTYLE_OPTIONS) {
        const amounts = buildDefaultAllocation(
          'vijayawada',
          profile.value,
          lifestyle.value,
          'pg-hostel',
        );
        const summary = calculateCostEstimate({
          citySlug: 'vijayawada',
          profile: profile.value,
          lifestyle: lifestyle.value,
          accommodationType: 'pg-hostel',
          monthlyBudgetInr: 30_000,
          amounts,
        });

        expect(summary.items.length).toBe(5);
        expect(summary.totalMonthlyInr).toBeGreaterThan(0);
        expect(summary.items.reduce((sum, item) => sum + item.sharePercent, 0)).toBe(100);
      }
    }

    const pgRent = buildAccommodationAmountForSelection(
      'visakhapatnam',
      'student',
      'balanced',
      'pg-hostel',
    );
    const private1BhkRent = buildAccommodationAmountForSelection(
      'visakhapatnam',
      'student',
      'balanced',
      'private-1bhk',
    );
    expect(ACCOMMODATION_TYPE_OPTIONS.length).toBe(5);
    expect(private1BhkRent).toBeGreaterThan(pgRent);
  });

  it('handles zero values, exact matches, over-budget, missing budget, and clamping safely', () => {
    const zeroSummary = calculateCostEstimate({
      citySlug: 'guntur',
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: 15_000,
      amounts: {
        accommodation: 0,
        'food-groceries': 0,
        transport: 0,
        education: 0,
        'lifestyle-leisure': 0,
      },
    });
    expect(zeroSummary.totalMonthlyInr).toBe(0);
    expect(zeroSummary.estimatedYearlyInr).toBe(0);
    expect(zeroSummary.activeCategoryCount).toBe(0);
    expect(zeroSummary.donutSegments).toEqual([]);
    expect(zeroSummary.items.every((item) => item.sharePercent === 0)).toBe(true);

    const exactMatch = calculateCostEstimate({
      citySlug: 'tirupati',
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: 15_000,
      amounts: buildDefaultAllocation('tirupati', 'student', 'balanced', 'pg-hostel'),
    });
    expect(exactMatch.status).toBe('at-limit');
    expect(exactMatch.utilizationPercent).toBe(100);
    expect(exactMatch.deltaLabel).toBe('₹0 left');

    const overBudget = calculateCostEstimate({
      citySlug: 'visakhapatnam',
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: 12_500,
      amounts: buildDefaultAllocation('visakhapatnam', 'student', 'balanced', 'pg-hostel'),
    });
    expect(overBudget.status).toBe('over-budget');
    expect(overBudget.utilizationPercent).toBe(140);
    expect(overBudget.clampedUtilizationPercent).toBe(100);
    expect(overBudget.deltaLabel).toBe('₹5,000 over');

    const noBudget = calculateCostEstimate({
      citySlug: 'vijayawada',
      profile: 'visitor',
      lifestyle: 'balanced',
      accommodationType: 'short-stay',
      monthlyBudgetInr: -500,
      amounts: {
        accommodation: Number.NaN,
        'food-groceries': -200,
        transport: 1_500,
        education: 0,
        'lifestyle-leisure': 999_999,
      },
    });
    expect(noBudget.status).toBe('no-budget-set');
    expect(noBudget.monthlyBudgetInr).toBe(0);
    expect(noBudget.items[0].amountInr).toBe(0);
    expect(noBudget.items[1].amountInr).toBe(0);
    expect(noBudget.items[4].amountInr).toBeLessThanOrEqual(12_000);
    expect(noBudget.totalMonthlyInr).toBeGreaterThan(0);

    const cappedBudget = calculateCostEstimate({
      citySlug: 'vijayawada',
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: MAX_MONTHLY_BUDGET_INR + 50_000,
      amounts: buildDefaultAllocation('vijayawada', 'student', 'balanced', 'pg-hostel'),
    });
    expect(cappedBudget.monthlyBudgetInr).toBe(MAX_MONTHLY_BUDGET_INR);
  });

  it('keeps percentage allocation sum at 100 and SVG donut arc lengths exact', () => {
    expect(allocateRoundedPercentages([8_000, 3_500, 1_500, 2_000, 1_500])).toEqual([
      49, 21, 9, 12, 9,
    ]);
    expect(allocateRoundedPercentages([0, 0, 0, 0, 0])).toEqual([0, 0, 0, 0, 0]);

    const summary = calculateCostEstimate({
      citySlug: 'visakhapatnam',
      profile: 'young-professional',
      lifestyle: 'comfortable',
      accommodationType: 'private-1bhk',
      monthlyBudgetInr: 40_000,
      amounts: buildDefaultAllocation(
        'visakhapatnam',
        'young-professional',
        'comfortable',
        'private-1bhk',
      ),
    });

    const totalArc = summary.donutSegments.reduce(
      (sum, seg) => sum + Number(seg.dashArray.split(' ')[0]),
      0,
    );
    expect(totalArc).toBeCloseTo(DONUT_CIRCUMFERENCE, 1);
  });

  it('omits defaults in query params and preserves explicit non-default selections', () => {
    expect(
      buildEstimatorQueryParams({
        city: DEFAULT_CITY_SLUG,
        profile: DEFAULT_PROFILE,
        lifestyle: DEFAULT_LIFESTYLE,
        stay: DEFAULT_ACCOMMODATION_TYPE,
        budget: DEFAULT_MONTHLY_BUDGET_INR,
      }),
    ).toEqual({
      city: null,
      profile: null,
      lifestyle: null,
      stay: null,
      budget: null,
      acc: null,
      food: null,
      trans: null,
      edu: null,
      life: null,
    });

    expect(
      buildEstimatorQueryParams({
        city: 'guntur',
        profile: 'family',
        lifestyle: 'comfortable',
        stay: 'family-apartment',
        budget: 55_000,
      }),
    ).toEqual({
      city: 'guntur',
      profile: 'family',
      lifestyle: 'comfortable',
      stay: null,
      budget: '55000',
      acc: null,
      food: null,
      trans: null,
      edu: null,
      life: null,
    });

    expect(
      buildEstimatorQueryParams({
        city: 'vijayawada',
        profile: 'student',
        lifestyle: 'balanced',
        stay: 'pg-hostel',
        budget: 20_000,
        amounts: {
          accommodation: 8_123,
          'food-groceries': 3_500,
          transport: 1_500,
          education: 0,
          'lifestyle-leisure': 1_500,
        },
      }),
    ).toEqual({
      city: null,
      profile: null,
      lifestyle: null,
      stay: null,
      budget: null,
      acc: '8123',
      food: null,
      trans: null,
      edu: '0',
      life: null,
    });
  });
});
