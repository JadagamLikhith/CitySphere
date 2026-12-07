export interface CityComparisonColumnDto {
  readonly citySlug: string;
  readonly cityName: string;
  readonly monthlyCostInr: number;
  readonly rentAverageInr: number;
  readonly foodAverageInr: number;
  readonly transitScore: number;
  readonly safetyScore: number;
  readonly educationHighlight: string;
  readonly healthcareHighlight: string;
  readonly lifestyleSummary: string;
}

export interface CityComparisonResultDto {
  readonly cities: readonly CityComparisonColumnDto[];
  readonly lowestCostCitySlug: string;
}
