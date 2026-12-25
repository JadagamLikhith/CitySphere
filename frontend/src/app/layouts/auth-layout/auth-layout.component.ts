import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  ActivationEnd,
  NavigationEnd,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { AUTH_SHOWCASE_LOGIN, AuthShowcaseConfig } from '../../features/auth/auth-forms.data';

function isAuthShowcaseConfig(value: unknown): value is AuthShowcaseConfig {
  return (
    typeof value === 'object' &&
    value !== null &&
    'eyebrow' in value &&
    'titleLine1' in value &&
    'images' in value
  );
}

@Component({
  selector: 'app-auth-layout',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayoutComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly showcase = signal<AuthShowcaseConfig>(this.readDeepestAuthShowcase());

  constructor() {
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd | ActivationEnd =>
            event instanceof NavigationEnd || event instanceof ActivationEnd,
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.showcase.set(this.readDeepestAuthShowcase());
      });
  }

  private readDeepestAuthShowcase(): AuthShowcaseConfig {
    let current: ActivatedRoute | null = this.activatedRoute;
    while (current?.firstChild) {
      current = current.firstChild;
    }

    const candidate = current?.snapshot?.data?.['authShowcase'];
    return isAuthShowcaseConfig(candidate) ? candidate : AUTH_SHOWCASE_LOGIN;
  }
}
