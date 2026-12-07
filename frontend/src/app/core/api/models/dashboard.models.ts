export interface DashboardStatDto {
  readonly label: string;
  readonly value: string | number;
  readonly hint?: string;
}

export interface SavedBudgetPlanDto {
  readonly id: string;
  readonly name: string;
  readonly cityName: string;
  readonly monthlyTotalInr: number;
  readonly updatedAt: string;
}

export interface UserActivityItemDto {
  readonly id: string;
  readonly action: string;
  readonly targetLabel: string;
  readonly occurredAt: string;
}

export interface UserDashboardOverviewDto {
  readonly stats: readonly DashboardStatDto[];
  readonly savedPlans: readonly SavedBudgetPlanDto[];
  readonly recentActivity: readonly UserActivityItemDto[];
}
