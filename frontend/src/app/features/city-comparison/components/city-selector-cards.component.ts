import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PILOT_CITIES } from '../../../shared/data/cities.data';
import {
  COMPARISON_DATA_NOTICE,
  ComparisonCitySlot,
  MAX_COMPARED_CITIES,
  MIN_COMPARED_CITIES,
} from '../city-comparison.data';
import { SessionSavedComparison } from '../city-comparison-session.service';
import { SavedComparisonsComponent } from './saved-comparisons.component';

@Component({
  selector: 'app-city-selector-cards',
  imports: [RouterLink, SavedComparisonsComponent],
  templateUrl: './city-selector-cards.component.html',
  styleUrl: './city-selector-cards.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CitySelectorCardsComponent {
  readonly slots = input.required<readonly ComparisonCitySlot[]>();
  readonly canReset = input<boolean>(false);
  readonly actionStatusMessage = input<string>('');
  readonly savedComparisons = input<readonly SessionSavedComparison[]>([]);

  readonly slotCityChange = output<{ readonly index: number; readonly slug: string }>();
  readonly addCity = output<void>();
  readonly removeSlot = output<number>();
  readonly resetComparison = output<void>();
  readonly applySavedComparison = output<SessionSavedComparison>();
  readonly removeSavedComparison = output<string>();

  protected readonly allCities = PILOT_CITIES;
  protected readonly minCities = MIN_COMPARED_CITIES;
  protected readonly maxCities = MAX_COMPARED_CITIES;
  protected readonly dataNotice = COMPARISON_DATA_NOTICE;

  protected isCityTakenElsewhere(citySlug: string, currentIndex: number): boolean {
    return this.slots().some((s) => s.index !== currentIndex && s.city.slug === citySlug);
  }

  protected onCitySelect(index: number, event: Event): void {
    const slug = (event.target as HTMLSelectElement).value;
    this.slotCityChange.emit({ index, slug });
  }
}
