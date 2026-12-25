import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { ButtonComponent, CheckboxComponent, InputComponent } from '../../shared/ui';
import {
  validateConfirmPassword,
  validateEmailAddress,
  validateNewPassword,
  validateOptionalMobile,
  validateRequiredName,
} from './auth-forms.data';

@Component({
  selector: 'app-register',
  imports: [RouterLink, InputComponent, CheckboxComponent, ButtonComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly session = inject(AuthSessionService);
  private readonly router = inject(Router);

  protected readonly fullName = signal('');
  protected readonly email = signal('');
  protected readonly mobile = signal('');
  protected readonly password = signal('');
  protected readonly confirmPassword = signal('');
  protected readonly acceptedTerms = signal(false);

  protected readonly nameTouched = signal(false);
  protected readonly emailTouched = signal(false);
  protected readonly mobileTouched = signal(false);
  protected readonly passwordTouched = signal(false);
  protected readonly confirmTouched = signal(false);
  protected readonly submitAttempted = signal(false);
  protected readonly previewSubmitted = signal(false);
  protected readonly previewName = signal('');
  protected readonly statusAnnouncement = signal('');

  protected readonly nameError = computed(() =>
    this.submitAttempted() || this.nameTouched() ? validateRequiredName(this.fullName()) : null,
  );
  protected readonly emailError = computed(() =>
    this.submitAttempted() || this.emailTouched() ? validateEmailAddress(this.email()) : null,
  );
  protected readonly mobileError = computed(() =>
    this.submitAttempted() || this.mobileTouched() ? validateOptionalMobile(this.mobile()) : null,
  );
  protected readonly passwordError = computed(() =>
    this.submitAttempted() || this.passwordTouched() ? validateNewPassword(this.password()) : null,
  );
  protected readonly confirmError = computed(() =>
    this.submitAttempted() || this.confirmTouched()
      ? validateConfirmPassword(this.password(), this.confirmPassword())
      : null,
  );
  protected readonly termsError = computed(() =>
    this.submitAttempted() && !this.acceptedTerms()
      ? 'Please accept the Terms of Service and Privacy Policy to preview registration.'
      : null,
  );

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitAttempted.set(true);

    const hasError =
      validateRequiredName(this.fullName()) !== null ||
      validateEmailAddress(this.email()) !== null ||
      validateOptionalMobile(this.mobile()) !== null ||
      validateNewPassword(this.password()) !== null ||
      validateConfirmPassword(this.password(), this.confirmPassword()) !== null ||
      !this.acceptedTerms();

    if (hasError) {
      this.statusAnnouncement.set('Please fix the highlighted registration fields.');
      return;
    }

    // Prototype UI only: clear sensitive fields immediately and show non-persisted preview notice.
    this.previewName.set(this.fullName().trim());
    this.password.set('');
    this.confirmPassword.set('');
    this.previewSubmitted.set(true);
    this.statusAnnouncement.set('Registration form validated in UI prototype preview mode.');
  }

  protected onEditDetails(): void {
    this.previewSubmitted.set(false);
    this.submitAttempted.set(false);
    this.statusAnnouncement.set('Returned to registration form.');
  }

  protected enterUserPreview(): void {
    this.session.enterDemoUserSession();
    void this.router.navigateByUrl('/dashboard');
  }
}
