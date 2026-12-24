import { Injectable, signal } from '@angular/core';
import { ComparisonPriorityKey, getCityComparisonProfile } from './city-comparison.data';

export interface SessionSavedComparison {
  readonly id: string;
  readonly sequenceNumber: number;
  readonly citySlugs: readonly string[];
  readonly cityNames: readonly string[];
  readonly priorityFocus: ComparisonPriorityKey;
  readonly savedLabel: string;
}

/**
 * In-memory prototype storage for side-by-side city comparisons saved during the current SPA session.
 *
 * IMPORTANT:
 * - SSR-safe (no browser storage or tokens).
 * - Prototype-only until User Dashboard & Node.js backend persistence are integrated.
 */
@Injectable({ providedIn: 'root' })
export class CityComparisonSessionService {
  readonly isPrototypeOnly = true;

  private readonly savedSignal = signal<readonly SessionSavedComparison[]>([]);
  private nextSequence = 1;

  readonly savedComparisons = this.savedSignal.asReadonly();

  saveComparison(params: {
    readonly citySlugs: readonly string[];
    readonly priorityFocus: ComparisonPriorityKey;
  }): SessionSavedComparison {
    const sequenceNumber = this.nextSequence++;
    const frozenSlugs = Object.freeze([...params.citySlugs]);
    const cityNames = Object.freeze(
      frozenSlugs.map((slug) => getCityComparisonProfile(slug).canonical.name),
    );
    const entry: SessionSavedComparison = {
      id: `preview-comparison-${sequenceNumber}`,
      sequenceNumber,
      citySlugs: frozenSlugs,
      cityNames,
      priorityFocus: params.priorityFocus,
      savedLabel: cityNames.join(' vs '),
    };
    this.savedSignal.update((current) => [entry, ...current.slice(0, 4)]);
    return entry;
  }

  removeComparison(id: string): void {
    this.savedSignal.update((current) => current.filter((item) => item.id !== id));
  }

  clearAll(): void {
    this.savedSignal.set([]);
    this.nextSequence = 1;
  }
}
