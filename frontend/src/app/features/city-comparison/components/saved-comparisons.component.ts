import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SessionSavedComparison } from '../city-comparison-session.service';

@Component({
  selector: 'app-saved-comparisons',
  templateUrl: './saved-comparisons.component.html',
  styleUrl: './saved-comparisons.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SavedComparisonsComponent {
  readonly savedComparisons = input.required<readonly SessionSavedComparison[]>();
  readonly applySavedComparison = output<SessionSavedComparison>();
  readonly removeSavedComparison = output<string>();
}
