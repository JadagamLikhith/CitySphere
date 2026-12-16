import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ExpenseCategoryId } from '../../../core/api/models/budget.models';
import { ButtonComponent, CardComponent } from '../../../shared/ui';
import {
  AccommodationType,
  ESTIMATOR_EDITOR_DISCLAIMER,
  ExpenseCategoryViewItem,
  formatInr,
} from '../cost-estimator.data';
import { SessionSavedBudgetPlan } from '../cost-estimator-session.service';
import { ExpenseRowComponent } from './expense-row.component';

@Component({
  selector: 'app-expense-editor',
  imports: [RouterLink, ButtonComponent, CardComponent, ExpenseRowComponent],
  templateUrl: './expense-editor.component.html',
  styleUrl: './expense-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseEditorComponent {
  readonly items = input.required<readonly ExpenseCategoryViewItem[]>();
  readonly selectedCity = input.required<string>();
  readonly selectedAccommodationType = input.required<AccommodationType>();
  readonly amountInputs = input.required<Readonly<Partial<Record<ExpenseCategoryId, string>>>>();
  readonly categoryErrors = input.required<Readonly<Partial<Record<ExpenseCategoryId, string>>>>();
  readonly hasCustomOverrides = input<boolean>(false);
  readonly actionStatusMessage = input<string>('');
  readonly savedPlans = input<readonly SessionSavedBudgetPlan[]>([]);

  readonly accommodationTypeChange = output<AccommodationType>();
  readonly categoryInputChange = output<{
    readonly id: ExpenseCategoryId;
    readonly rawValue: string;
  }>();
  readonly categoryInputBlur = output<ExpenseCategoryId>();
  readonly categorySliderChange = output<{
    readonly id: ExpenseCategoryId;
    readonly value: number;
  }>();
  readonly categoryStep = output<{ readonly id: ExpenseCategoryId; readonly delta: number }>();
  readonly resetAll = output<void>();
  readonly savePlan = output<void>();
  readonly applySavedPlan = output<SessionSavedBudgetPlan>();
  readonly removeSavedPlan = output<string>();

  protected readonly disclaimer = ESTIMATOR_EDITOR_DISCLAIMER;
  protected readonly formatInr = formatInr;
}
