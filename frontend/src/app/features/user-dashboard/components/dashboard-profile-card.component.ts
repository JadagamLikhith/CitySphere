import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { AvatarComponent, ButtonComponent, InputComponent } from '../../../shared/ui';
import { UserDashboardSessionService } from '../user-dashboard-session.service';

@Component({
  selector: 'app-dashboard-profile-card',
  imports: [AvatarComponent, ButtonComponent, InputComponent],
  templateUrl: './dashboard-profile-card.component.html',
  styleUrl: './dashboard-profile-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardProfileCardComponent {
  protected readonly authSession = inject(AuthSessionService);
  protected readonly dashboardSession = inject(UserDashboardSessionService);

  readonly headingLevel = input<'h1' | 'h2'>('h2');

  protected readonly editing = signal(false);
  protected readonly showPasswordNotice = signal(false);
  protected readonly draftName = signal('');
  protected readonly draftMobile = signal('');
  protected readonly nameError = signal<string | null>(null);
  protected readonly feedbackMessage = signal('');

  protected startEdit(): void {
    this.draftName.set(this.authSession.user()?.fullName ?? 'Ananya Rao');
    this.draftMobile.set(this.dashboardSession.maskedMobile());
    this.nameError.set(null);
    this.feedbackMessage.set('');
    this.editing.set(true);
  }

  protected cancelEdit(): void {
    this.editing.set(false);
    this.nameError.set(null);
  }

  protected saveProfile(event: Event): void {
    event.preventDefault();
    const cleaned = this.draftName().trim();
    if (cleaned.length < 2) {
      this.nameError.set('Enter at least 2 characters for display name.');
      return;
    }

    this.dashboardSession.updateProfile({
      fullName: cleaned,
      maskedMobile: this.draftMobile(),
    });
    this.editing.set(false);
    this.nameError.set(null);
    this.feedbackMessage.set('Updated preview profile details in this session only.');
  }

  protected togglePasswordNotice(): void {
    this.showPasswordNotice.update((open) => !open);
  }
}
