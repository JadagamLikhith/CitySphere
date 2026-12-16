import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ExpenseCategoryId } from '../../../core/api/models/budget.models';
import {
  ACCOMMODATION_TYPE_OPTIONS,
  AccommodationType,
  ExpenseCategoryViewItem,
  formatInr,
  isValidAccommodationType,
} from '../cost-estimator.data';

@Component({
  selector: 'app-expense-row',
  templateUrl: './expense-row.component.html',
  styleUrl: './expense-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseRowComponent {
  readonly item = input.required<ExpenseCategoryViewItem>();
  readonly selectedAccommodationType = input.required<AccommodationType>();
  readonly amountInputOverride = input<string | null>(null);
  readonly error = input<string | null>(null);

  readonly accommodationTypeChange = output<AccommodationType>();
  readonly amountInputChange = output<string>();
  readonly amountInputBlur = output<void>();
  readonly sliderChange = output<number>();
  readonly stepChange = output<number>();

  protected readonly accommodationOptions = ACCOMMODATION_TYPE_OPTIONS;
  protected readonly formatInr = formatInr;

  protected readonly inputValue = computed(
    () => this.amountInputOverride() ?? this.item().amountInr.toLocaleString('en-IN'),
  );

  protected readonly sliderPercent = computed(() => {
    const current = this.item();
    if (current.maxInr <= current.minInr) {
      return 0;
    }
    const ratio = ((current.amountInr - current.minInr) / (current.maxInr - current.minInr)) * 100;
    return Math.min(100, Math.max(0, Math.round(ratio * 10) / 10));
  });

  protected onAccommodationSelect(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isValidAccommodationType(value)) {
      this.accommodationTypeChange.emit(value);
    }
  }

  protected onAmountInput(event: Event): void {
    this.amountInputChange.emit((event.target as HTMLInputElement).value);
  }

  protected onSliderInput(event: Event): void {
    const numeric = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(numeric)) {
      this.sliderChange.emit(numeric);
    }
  }

  protected onSliderKeydown(event: KeyboardEvent): void {
    const current = this.item();
    const step = event.shiftKey ? 1 : current.stepInr;
    let targetValue: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        targetValue = Math.min(current.maxInr, current.amountInr + step);
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        targetValue = Math.max(current.minInr, current.amountInr - step);
        break;
      case 'PageUp':
        targetValue = Math.min(current.maxInr, current.amountInr + current.stepInr * 4);
        break;
      case 'PageDown':
        targetValue = Math.max(current.minInr, current.amountInr - current.stepInr * 4);
        break;
      case 'Home':
        targetValue = current.minInr;
        break;
      case 'End':
        targetValue = current.maxInr;
        break;
    }

    if (targetValue !== null) {
      event.preventDefault();
      this.sliderChange.emit(targetValue);
    }
  }
}
