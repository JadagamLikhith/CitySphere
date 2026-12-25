import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { ButtonComponent, CheckboxComponent } from '../../../shared/ui';
import { DashboardPreferencesState } from '../user-dashboard.data';
import { UserDashboardSessionService } from '../user-dashboard-session.service';

@Component({
  selector: 'app-dashboard-settings-panel',
  imports: [ButtonComponent, CheckboxComponent],
  templateUrl: './dashboard-settings-panel.component.html',
  styleUrl: './dashboard-settings-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardSettingsPanelComponent {
  protected readonly authSession = inject(AuthSessionService);
  private readonly dashboardSession = inject(UserDashboardSessionService);
  private readonly router = inject(Router);

  readonly headingLevel = input<'h1' | 'h2'>('h2');

  protected readonly draft = signal<DashboardPreferencesState>({
    ...this.dashboardSession.preferences(),
  });
  protected readonly saveFeedback = signal('');
  protected readonly securityNotice = signal<'password' | 'sessions' | null>(null);

  protected setField(key: keyof DashboardPreferencesState, value: boolean): void {
    this.draft.update((current) => ({ ...current, [key]: value }));
    this.saveFeedback.set('');
  }

  protected onSavePreferences(): void {
    this.dashboardSession.updatePreferences(this.draft());
    this.saveFeedback.set(
      'Preferences updated for this preview session only. Nothing is saved to a server.',
    );
  }

  protected toggleSecurityNotice(kind: 'password' | 'sessions'): void {
    this.securityNotice.update((current) => (current === kind ? null : kind));
  }

  protected onLogout(): void {
    this.authSession.clearSession();
    void this.router.navigateByUrl('/auth/login');
  }
}
