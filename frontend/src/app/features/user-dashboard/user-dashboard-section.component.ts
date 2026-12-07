import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-user-dashboard-section',
  template: `
    <section class="cs-card" style="padding: var(--cs-space-8)">
      <span class="cs-pill">Screen 11 · User Dashboard</span>
      <h1 style="margin-top: var(--cs-space-3)">{{ sectionTitle() }}</h1>
      <p class="cs-lead" style="margin-top: var(--cs-space-2)">
        User workspace route shell ready for Phase 5 implementation.
      </p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDashboardSectionComponent {
  readonly sectionTitle = input<string>('Dashboard');
}
