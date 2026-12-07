import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-admin-dashboard-section',
  template: `
    <section class="cs-card" style="padding: var(--cs-space-8)">
      <span class="cs-pill">Screen 12 · Admin Dashboard · {{ sectionCode() }}</span>
      <h1 style="margin-top: var(--cs-space-3)">{{ sectionTitle() }}</h1>
      <p class="cs-lead" style="margin-top: var(--cs-space-2)">
        Admin management route shell ready for Phase 5 implementation.
      </p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardSectionComponent {
  readonly sectionCode = input<string>('01');
  readonly sectionTitle = input<string>('Overview');
}
