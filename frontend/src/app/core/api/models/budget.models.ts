export type LivingProfile = 'student' | 'young-professional' | 'family';

export type ExpenseCategoryId =
  'accommodation' | 'food-groceries' | 'transport' | 'education' | 'lifestyle-leisure';

export interface ExpenseLineItemDto {
  readonly category: ExpenseCategoryId;
  readonly label: string;
  readonly monthlyInr: number;
  readonly sharePercent: number;
}

export interface CostEstimateRequestDto {
  readonly citySlug: string;
  readonly profile: LivingProfile;
  readonly overrides?: Partial<Record<ExpenseCategoryId, number>>;
}

export interface CostEstimateDto {
  readonly citySlug: string;
  readonly cityName: string;
  readonly profile: LivingProfile;
  readonly totalMonthlyInr: number;
  readonly breakdown: readonly ExpenseLineItemDto[];
}
