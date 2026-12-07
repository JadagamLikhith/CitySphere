import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthSessionService } from '../../core/auth/auth-session.service';

@Component({
  selector: 'app-login',
  imports: [RouterLink],
  template: `
    <div class="auth-stub">
      <span class="cs-pill">Screen 10 · Authentication (Prototype)</span>
      <h1>Welcome back to CitySphere</h1>
      <p class="cs-lead">
        UI prototype route shell. No real authentication, passwords, or tokens are stored.
      </p>
      <div class="auth-stub__actions">
        <button type="button" class="auth-stub__btn" (click)="enterUserDemo()">
          Preview User Dashboard
        </button>
        <button
          type="button"
          class="auth-stub__btn auth-stub__btn--secondary"
          (click)="enterAdminDemo()"
        >
          Preview Admin Dashboard
        </button>
      </div>
      <p class="auth-stub__links">
        <a routerLink="/auth/register">Create account</a>
        ·
        <a routerLink="/auth/forgot-password">Forgot password?</a>
      </p>
    </div>
  `,
  styles: `
    .auth-stub {
      display: grid;
      gap: var(--cs-space-4);
    }

    .auth-stub__actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--cs-space-3);
    }

    .auth-stub__btn {
      background-color: var(--cs-blue);
      border: 1px solid var(--cs-blue);
      border-radius: var(--cs-radius-btn);
      color: var(--cs-white);
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 600;
      padding: 12px 18px;
    }

    .auth-stub__btn--secondary {
      background-color: var(--cs-white);
      border-color: var(--cs-line);
      color: var(--cs-ink);
    }

    .auth-stub__links {
      color: var(--cs-blue);
      font-size: 0.8125rem;
      font-weight: 600;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly session = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected enterUserDemo(): void {
    this.session.enterDemoUserSession();
    const returnUrl = this.route.snapshot.queryParams['returnUrl'];
    const target =
      typeof returnUrl === 'string' && returnUrl.startsWith('/dashboard')
        ? returnUrl
        : '/dashboard';
    void this.router.navigateByUrl(target);
  }

  protected enterAdminDemo(): void {
    this.session.enterDemoAdminSession();
    const returnUrl = this.route.snapshot.queryParams['returnUrl'];
    const target =
      typeof returnUrl === 'string' && returnUrl.startsWith('/admin') ? returnUrl : '/admin';
    void this.router.navigateByUrl(target);
  }
}
