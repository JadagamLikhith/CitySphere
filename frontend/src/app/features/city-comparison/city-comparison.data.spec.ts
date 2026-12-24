import {
  COMPARISON_BAR_SCALE_MAX_INR,
  COMPARISON_COST_ASSUMPTIONS_LABEL,
  DEFAULT_COMPARISON_CITIES,
  buildCompareQueryParams,
  buildComparisonSlots,
  buildCostComparisonModel,
  buildLifestyleComparisonRows,
  buildPriorityHighlightText,
  buildServiceComparisonRows,
  resolveComparedCitySlugs,
} from './city-comparison.data';

describe('city-comparison.data', () => {
  it('resolves default, single-city, deduplicated, invalid, and 4-city capped lists cleanly', () => {
    expect(resolveComparedCitySlugs(null)).toEqual(['vijayawada', 'visakhapatnam']);
    expect(resolveComparedCitySlugs('unknown,invalid')).toEqual(['vijayawada', 'visakhapatnam']);
    expect(resolveComparedCitySlugs('guntur')).toEqual(['guntur', 'vijayawada']);
    expect(resolveComparedCitySlugs('vijayawada')).toEqual(['vijayawada', 'visakhapatnam']);
    expect(
      resolveComparedCitySlugs('tirupati,tirupati,guntur,unknown,visakhapatnam,vijayawada'),
    ).toEqual(['tirupati', 'guntur', 'visakhapatnam', 'vijayawada']);
  });

  it('reuses Phase 4.7 baselines identically for all 4 pilot cities and computes chart scale & gap', () => {
    const fourSlots = buildComparisonSlots(['vijayawada', 'visakhapatnam', 'guntur', 'tirupati']);
    const costModel = buildCostComparisonModel(fourSlots);

    expect(costModel.assumptionsLabel).toBe(COMPARISON_COST_ASSUMPTIONS_LABEL);
    expect(costModel.chartScaleMaxInr).toBe(COMPARISON_BAR_SCALE_MAX_INR);
    expect(costModel.rows.length).toBe(5);
    expect(costModel.totalsByCity.map((t) => [t.citySlug, t.totalMonthlyInr])).toEqual([
      ['vijayawada', 16_500],
      ['visakhapatnam', 17_500],
      ['guntur', 14_500],
      ['tirupati', 15_000],
    ]);
    expect(costModel.gapHeadline).toBe('₹3,000 monthly spread across 4 cities (₹14,500–₹17,500)');
    expect(costModel.chartAriaLabel).toContain('Vijayawada: ₹16,500/month');

    const defaultCostModel = buildCostComparisonModel(
      buildComparisonSlots(DEFAULT_COMPARISON_CITIES),
    );
    expect(defaultCostModel.gapHeadline).toBe('₹1,000 monthly gap in this sample');
  });

  it('builds complete 6-row service matrix, 5-row lifestyle matrix, query params, and priority highlights', () => {
    const slots = buildComparisonSlots(['vijayawada', 'guntur', 'tirupati']);
    const services = buildServiceComparisonRows(slots);
    const lifestyle = buildLifestyleComparisonRows(slots);
    const costModel = buildCostComparisonModel(slots);

    expect(services.length).toBe(6);
    expect(lifestyle.length).toBe(5);
    expect(services.every((row) => row.valuesByCity.every((val) => val.trim().length > 10))).toBe(
      true,
    );
    expect(lifestyle.every((row) => row.valuesByCity.every((val) => val.trim().length > 10))).toBe(
      true,
    );

    expect(buildCompareQueryParams(['vijayawada', 'visakhapatnam'])).toEqual({ cities: null });
    expect(buildCompareQueryParams(['vijayawada', 'guntur'])).toEqual({
      cities: 'vijayawada,guntur',
    });

    expect(buildPriorityHighlightText('monthly-budget', slots, costModel)).toContain('Guntur');
    expect(buildPriorityHighlightText('daily-commute', slots, costModel)).toContain('Tirupati');
    expect(buildPriorityHighlightText('education', slots, costModel)).toContain('Vijayawada');
    expect(buildPriorityHighlightText('healthcare', slots, costModel)).toContain(
      'Services Directory',
    );
    expect(buildPriorityHighlightText('lifestyle', slots, costModel)).toContain('Guntur');
  });
});
