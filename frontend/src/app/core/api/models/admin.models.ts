export interface AdminMetricDto {
  readonly label: string;
  readonly value: string | number;
  readonly trend?: string;
}

export interface VerificationQueueItemDto {
  readonly id: string;
  readonly placeName: string;
  readonly cityName: string;
  readonly category: string;
  readonly submittedAt: string;
  readonly status: 'pending' | 'approved' | 'rejected';
}

export interface AdminOverviewDto {
  readonly metrics: readonly AdminMetricDto[];
  readonly pendingVerificationCount: number;
  readonly recentQueue: readonly VerificationQueueItemDto[];
}
