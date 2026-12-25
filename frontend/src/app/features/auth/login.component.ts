import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { ButtonComponent, CheckboxComponent, InputComponent } from '../../shared/ui';
import {
  resolveSafeAuthReturnUrl,
  validateEmailAddress,
  validateLoginPassword,
} from './auth-forms.data';

@Component({
  selector: 'app-login',
  imports: [RouterLink, InputComponent, CheckboxComponent, ButtonComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly session = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly rememberMe = signal(false);
  protected readonly emailTouched = signal(false);
  protected readonly passwordTouched = signal(false);
  protected readonly submitAttempted = signal(false);
  protected readonly statusAnnouncement = signal('');

  protected readonly emailError = computed(() =>
    this.submitAttempted() || this.emailTouched() ? validateEmailAddress(this.email()) : null,
  );
  protected readonly passwordError = computed(() =>
    this.submitAttempted() || this.passwordTouched()
      ? validateLoginPassword(this.password())
      : null,
  );

  protected onEmailChange(value: string): void {
    this.email.set(value);
  }

  protected onPasswordChange(value: string): void {
    this.password.set(value);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitAttempted.set(true);

    const emailErr = validateEmailAddress(this.email());
    const passwordErr = validateLoginPassword(this.password());
    if (emailErr || passwordErr) {
      this.statusAnnouncement.set('Please fix the highlighted login fields.');
      return;
    }

    // Prototype UI only: clear password input immediately; never store credentials or tokens.
    this.password.set('');
    this.enterUserDemo();
  }

  protected enterUserDemo(): void {
    this.password.set('');
    this.session.enterDemoUserSession();
    const target = resolveSafeAuthReturnUrl(this.route.snapshot.queryParams['returnUrl'], 'user');
    void this.router.navigateByUrl(target);
  }

  protected enterAdminDemo(): void {
    this.password.set('');
    this.session.enterDemoAdminSession();
    const target = resolveSafeAuthReturnUrl(this.route.snapshot.queryParams['returnUrl'], 'admin');
    void this.router.navigateByUrl(target);
  }
}
