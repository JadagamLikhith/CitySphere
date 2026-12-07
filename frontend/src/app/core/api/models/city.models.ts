export type CityInterestTag =
  'coastal-escapes' | 'education-hubs' | 'heritage-culture' | 'spiritual-journeys';

export interface CitySummaryDto {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly state: string;
  readonly tagline: string;
  readonly imageUrl: string;
  readonly monthlyStudentBudgetInr: number;
  readonly serviceCount: number;
  readonly tags: readonly CityInterestTag[];
}

export interface CityLocalityDto {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly averageRentInr: number;
  readonly highlights: readonly string[];
}

export interface CityDetailDto extends CitySummaryDto {
  readonly overview: string;
  readonly populationLabel: string;
  readonly climateLabel: string;
  readonly transitSummary: string;
  readonly localities: readonly CityLocalityDto[];
}
