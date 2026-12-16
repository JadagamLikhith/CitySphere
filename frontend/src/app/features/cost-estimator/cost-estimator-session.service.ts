import { Injectable, signal } from '@angular/core';
import { ExpenseCategoryId } from '../../core/api/models/budget.models';
import {
  AccommodationType,
  EstimatorLifestyle,
  EstimatorPurposeProfile,
} from './cost-estimator.data';

export interface SessionSavedBudgetPlan {
  readonly id: string;
  readonly sequenceNumber: number;
  readonly citySlug: string;
  readonly cityName: string;
  readonly profile: EstimatorPurposeProfile;
  readonly lifestyle: EstimatorLifestyle;
  readonly accommodationType: AccommodationType;
  readonly monthlyBudgetInr: number;
  readonly totalMonthlyInr: number;
  readonly estimatedYearlyInr: number;
  readonly amounts: Readonly<Record<ExpenseCategoryId, number>>;
  readonly savedLabel: string;
}

/**
 * In-memory prototype storage for budget plans saved during the current SPA session.
 *
 * IMPORTANT:
 * - SSR-safe (no browser storage or tokens).
 * - Prototype-only until User Dashboard & Node.js backend persistence are integrated.
 */
@Injectable({ providedIn: 'root' })
export class CostEstimatorSessionService {
  readonly isPrototypeOnly = true;

  private readonly plansSignal = signal<readonly SessionSavedBudgetPlan[]>([]);
  private nextSequence = 1;

  readonly savedPlans = this.plansSignal.asReadonly();

  savePlan(
    plan: Omit<SessionSavedBudgetPlan, 'id' | 'sequenceNumber' | 'savedLabel'>,
  ): SessionSavedBudgetPlan {
    const sequenceNumber = this.nextSequence++;
    const entry: SessionSavedBudgetPlan = {
      ...plan,
      amounts: Object.freeze({ ...plan.amounts }),
      id: `preview-plan-${sequenceNumber}`,
      sequenceNumber,
      savedLabel: `${plan.cityName} · ${formatProfileTag(plan.profile)}`,
    };
    this.plansSignal.update((current) => [entry, ...current.slice(0, 4)]);
    return entry;
  }

  removePlan(id: string): void {
    this.plansSignal.update((current) => current.filter((item) => item.id !== id));
  }

  clearAll(): void {
    this.plansSignal.set([]);
    this.nextSequence = 1;
  }
}

function formatProfileTag(profile: EstimatorPurposeProfile): string {
  switch (profile) {
    case 'student':
      return 'Student';
    case 'young-professional':
      return 'Professional';
    case 'family':
      return 'Family';
    case 'visitor':
      return 'Visitor';
  }
}
