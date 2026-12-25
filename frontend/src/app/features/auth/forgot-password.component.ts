import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformService } from '../../core/platform/platform.service';
import { ButtonComponent, InputComponent } from '../../shared/ui';
import { validateEmailAddress } from './auth-forms.data';

@Component({
  selector: 'app-forgot-password',
  imports: [RouterLink, InputComponent, ButtonComponent],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordComponent {
  private readonly platform = inject(PlatformService);

  private readonly confirmHeading = viewChild<ElementRef<HTMLHeadingElement>>('confirmHeading');

  protected readonly email = signal('');
  protected readonly emailTouched = signal(false);
  protected readonly submitAttempted = signal(false);
  protected readonly submitted = signal(false);
  protected readonly submittedEmail = signal('');
  protected readonly statusAnnouncement = signal('');

  protected readonly emailError = computed(() =>
    this.submitAttempted() || this.emailTouched() ? validateEmailAddress(this.email()) : null,
  );

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitAttempted.set(true);

    const err = validateEmailAddress(this.email());
    if (err) {
      this.statusAnnouncement.set('Please enter a valid email address.');
      return;
    }

    const cleaned = this.email().trim();
    this.submittedEmail.set(cleaned);
    this.submitted.set(true);
    this.statusAnnouncement.set(
      `Check your inbox preview shown for ${cleaned}. No email was sent.`,
    );

    if (this.platform.isBrowser) {
      queueMicrotask(() => this.confirmHeading()?.nativeElement.focus());
    }
  }

  protected onResetForm(): void {
    this.submitted.set(false);
    this.submitAttempted.set(false);
    this.emailTouched.set(false);
    this.statusAnnouncement.set('Returned to reset password request form.');
  }
}
