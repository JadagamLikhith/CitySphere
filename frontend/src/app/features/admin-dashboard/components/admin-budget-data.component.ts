import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExpenseCategoryId } from '../../../core/api/models/budget.models';
import { BadgeComponent, ButtonComponent } from '../../../shared/ui';
import {
  ADMIN_EXPENSE_FIELDS,
  AdminBudgetCityRow,
  AdminBudgetType,
  formatAdminInr,
} from '../admin-dashboard.data';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-budget-data',
  imports: [FormsModule, BadgeComponent, ButtonComponent],
  templateUrl: './admin-budget-data.component.html',
  styleUrl: './admin-budget-data.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminBudgetDataComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);
  protected readonly expenseFields = ADMIN_EXPENSE_FIELDS;
  protected readonly formatInr = formatAdminInr;

  protected readonly selectedSlug = signal<string>('vijayawada');
  protected readonly draftAmounts = signal<Record<ExpenseCategoryId, number>>({
    accommodation: 0,
    'food-groceries': 0,
    transport: 0,
    education: 0,
    'lifestyle-leisure': 0,
  });
  protected readonly draftMethodology = signal('');
  protected readonly draftType = signal<AdminBudgetType>('illustrative');

  protected readonly selectedRow = computed<AdminBudgetCityRow | null>(() => {
    const slug = this.selectedSlug();
    return (
      this.adminSession.budgets().find((row) => row.citySlug === slug) ??
      this.adminSession.budgets()[0] ??
      null
    );
  });

  protected readonly draftTotal = computed(() => {
    const amt = this.draftAmounts();
    return (
      amt.accommodation +
      amt['food-groceries'] +
      amt.transport +
      amt.education +
      amt['lifestyle-leisure']
    );
  });

  constructor() {
    const first = this.selectedRow();
    if (first) {
      this.loadRow(first);
    }
  }

  private loadRow(row: AdminBudgetCityRow): void {
    this.draftAmounts.set({ ...row.amounts });
    this.draftMethodology.set(row.methodology);
    this.draftType.set(row.estimateType);
  }

  protected onSelectRow(row: AdminBudgetCityRow): void {
    this.selectedSlug.set(row.citySlug);
    this.loadRow(row);
  }

  protected onAmountInput(id: ExpenseCategoryId, value: string | number): void {
    const parsed = Number(value);
    const safe = Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : 0;
    this.draftAmounts.update((prev) => ({ ...prev, [id]: safe }));
  }

  protected onTypeChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.draftType.set(val === 'sample-reviewed' ? 'sample-reviewed' : 'illustrative');
  }

  protected onCancelEdit(): void {
    const row = this.selectedRow();
    if (row) {
      this.loadRow(row);
      this.adminSession.announce(`Reverted unsaved budget edits for ${row.cityName}.`);
    }
  }

  protected onSaveEstimates(): void {
    const row = this.selectedRow();
    if (!row) {
      return;
    }
    const amounts = { ...this.draftAmounts() };
    const total = this.draftTotal();
    this.adminSession.openConfirm({
      title: `Save ${row.cityName} budget assumptions?`,
      description: `Update monthly illustrative total to ${formatAdminInr(total)} for this preview session only. Cost Estimator defaults remain unchanged.`,
      confirmLabel: 'Save estimates',
      confirmVariant: 'primary',
      onConfirm: () =>
        this.adminSession.updateBudgetRow(
          row.citySlug,
          amounts,
          this.draftMethodology(),
          this.draftType(),
        ),
    });
  }

  protected onResetBaselines(): void {
    this.adminSession.openConfirm({
      title: 'Reset to Phase 4.7 baselines?',
      description:
        'Restore Vijayawada (₹16,500), Visakhapatnam (₹17,500), Guntur (₹14,500), and Tirupati (₹15,000) illustrative defaults.',
      confirmLabel: 'Reset baselines',
      confirmVariant: 'primary',
      onConfirm: () => {
        this.adminSession.resetBudgetBaselines();
        const refreshed = this.selectedRow();
        if (refreshed) {
          this.loadRow(refreshed);
        }
      },
    });
  }
}
