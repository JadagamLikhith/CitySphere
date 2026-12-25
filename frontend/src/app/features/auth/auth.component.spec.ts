import { Component, destroyPlatform, getPlatform } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import {
  resolveSafeAuthReturnUrl,
  validateConfirmPassword,
  validateEmailAddress,
  validateNewPassword,
  validateOptionalMobile,
} from './auth-forms.data';

@Component({
  selector: 'app-auth-ssr-outlet',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class AuthSsrOutletRootComponent {}

describe('Phase 4.10 Authentication (/auth/*)', () => {
  let router: Router;
  let session: AuthSessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
    router = TestBed.inject(Router);
    session = TestBed.inject(AuthSessionService);
    session.clearSession();
  });

  it('validates emails, passwords, optional mobile numbers, and safe returnUrl targets', () => {
    expect(validateEmailAddress('')).toBe('This field is required.');
    expect(validateEmailAddress('not-an-email')).toBe('Enter a valid email address.');
    expect(validateEmailAddress('ananya@example.com')).toBeNull();

    expect(validateOptionalMobile('')).toBeNull();
    expect(validateOptionalMobile('+91 9876543210')).toBeNull();
    expect(validateOptionalMobile('12345')).toContain('10-digit Indian mobile');

    expect(validateNewPassword('abcdefg')).toBe('Use at least 8 characters, including a number.');
    expect(validateNewPassword('abcdefgh')).toBe('Use at least 8 characters, including a number.');
    expect(validateNewPassword('CitySphere2026')).toBeNull();

    expect(validateConfirmPassword('CitySphere2026', 'Mismatch1')).toBe('Passwords do not match.');
    expect(validateConfirmPassword('CitySphere2026', 'CitySphere2026')).toBeNull();

    expect(resolveSafeAuthReturnUrl('/dashboard/saved-places', 'user')).toBe(
      '/dashboard/saved-places',
    );
    expect(resolveSafeAuthReturnUrl('/dashboard/saved-places?category=hospitals', 'user')).toBe(
      '/dashboard/saved-places?category=hospitals',
    );
    expect(resolveSafeAuthReturnUrl('/dashboard/profile#security', 'user')).toBe(
      '/dashboard/profile#security',
    );
    expect(resolveSafeAuthReturnUrl('/admin/verification?status=pending', 'admin')).toBe(
      '/admin/verification?status=pending',
    );
    expect(resolveSafeAuthReturnUrl('https://evil.example/steal', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('javascript:alert(1)', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('data:text/html,<script>alert(1)</script>', 'admin')).toBe(
      '/admin',
    );
    expect(resolveSafeAuthReturnUrl('//evil.example', 'admin')).toBe('/admin');
    expect(resolveSafeAuthReturnUrl('/\\evil.example', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard\\@evil.example', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard/../admin', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard/../dashboard/overview', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/admin/../../auth/login', 'admin')).toBe('/admin');
    expect(resolveSafeAuthReturnUrl('/dashboard/%2e%2e/admin', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard/%2E%2E/admin', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard/%252e%252e/admin', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard/%25252e%25252e/admin', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard/..%2fadmin', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard/..%5cadmin', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard/%00admin', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/%2f%2fevil.example', 'admin')).toBe('/admin');
    expect(resolveSafeAuthReturnUrl('/dashboard/%E0%A4%A', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/dashboard-phish', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/admin-fake', 'admin')).toBe('/admin');
    expect(resolveSafeAuthReturnUrl('/dashboard/ok\r\nX-Injected: 1', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/admin/cities', 'user')).toBe('/dashboard');
    expect(resolveSafeAuthReturnUrl('/admin/verification', 'admin')).toBe('/admin/verification');
  });

  it('renders Login screen inside AuthLayout, validates errors, toggles password visibility, and supports returnUrl demo login', async () => {
    const harness = await RouterTestingHarness.create(
      '/auth/login?returnUrl=%2Fdashboard%2Fsaved-places',
    );
    const rootEl = harness.fixture.nativeElement as HTMLElement;
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Welcome back to CitySphere');
    expect(rootEl.textContent).toContain('Your city.');
    expect(rootEl.textContent).toContain('VIJAYAWADA / ANDHRA PRADESH');
    expect(rootEl.querySelector('.auth-layout__photo')?.getAttribute('src')).toContain(
      'city-vijayawada',
    );

    const passwordInput = el.querySelector('#login-password') as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    const toggleBtn = el.querySelector('.cs-input__toggle') as HTMLButtonElement;
    toggleBtn.click();
    harness.detectChanges();
    expect(passwordInput.type).toBe('text');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    // Empty submit surfaces Figma inline alerts
    const form = el.querySelector('.auth-form__form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    harness.detectChanges();
    expect(el.querySelectorAll('[role="alert"]').length).toBe(2);

    // Valid submit clears password and navigates safely to returnUrl in demo mode
    const emailInput = el.querySelector('#login-email') as HTMLInputElement;
    emailInput.value = 'ananya@example.com';
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'CitySphere2026';
    passwordInput.dispatchEvent(new Event('input'));
    harness.detectChanges();

    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    form.dispatchEvent(new Event('submit'));
    harness.detectChanges();
    expect(passwordInput.value).toBe('');
    expect(session.isAuthenticated()).toBe(true);
    expect(session.isAdmin()).toBe(false);
    expect(navSpy).toHaveBeenCalledWith('/dashboard/saved-places');
  });

  it('supports Register form validation, Visakhapatnam showcase, password rules, and prototype preview confirmation', async () => {
    const harness = await RouterTestingHarness.create('/auth/register');
    const rootEl = harness.fixture.nativeElement as HTMLElement;
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Create your CitySphere account');
    expect(rootEl.textContent).toContain('VISAKHAPATNAM / ANDHRA PRADESH');
    expect(rootEl.querySelector('.auth-layout__photo')?.getAttribute('src')).toContain(
      'city-visakhapatnam',
    );

    // Submit empty -> validates required fields + terms consent
    const form = el.querySelector('.auth-reg__form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    harness.detectChanges();
    expect(el.querySelectorAll('[role="alert"]').length).toBe(5);

    const fill = (selector: string, value: string): void => {
      const input = el.querySelector(selector) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };

    fill('#register-name', 'Ananya Rao');
    fill('#register-email', 'ananya@example.com');
    fill('#register-mobile', '+91 9876543210');
    fill('#register-password', 'CitySphere2026');
    fill('#register-confirm-password', 'CitySphere2026');
    const termsBox = el.querySelector('#register-terms') as HTMLInputElement;
    termsBox.click();
    harness.detectChanges();

    form.dispatchEvent(new Event('submit'));
    harness.detectChanges();

    expect(el.textContent).toContain('Prototype preview validated for Ananya Rao');
    expect(el.textContent).toContain('No account has been created and no credentials were stored.');
    expect(session.isAuthenticated()).toBe(false);
  });

  it('supports Forgot Password request -> Check your inbox confirmation -> reset cycle', async () => {
    const harness = await RouterTestingHarness.create('/auth/forgot-password');
    const rootEl = harness.fixture.nativeElement as HTMLElement;
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Reset your password');
    expect(rootEl.textContent).toContain('A simpler way back');

    const form = el.querySelector('.auth-forgot__form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    harness.detectChanges();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('This field is required.');

    const emailInput = el.querySelector('#forgot-email') as HTMLInputElement;
    emailInput.value = 'ananya@example.com';
    emailInput.dispatchEvent(new Event('input'));
    harness.detectChanges();

    form.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Check your inbox');
    expect(el.textContent).toContain(
      'If an account exists for ananya@example.com, a password-reset link will be sent.',
    );
    expect(el.textContent).toContain('This is a UI prototype. No email has been sent.');

    const retryBtn = el.querySelector('.auth-forgot__retry-btn') as HTMLButtonElement;
    retryBtn.click();
    harness.detectChanges();
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Reset your password');
  });

  it('renders Login, Register, and Forgot Password cleanly during SSR via @angular/platform-server', async () => {
    for (const check of [
      {
        url: '/auth/login',
        heading: 'Welcome back to CitySphere',
        city: 'city-vijayawada',
      },
      {
        url: '/auth/register',
        heading: 'Create your CitySphere account',
        city: 'city-visakhapatnam',
      },
      {
        url: '/auth/forgot-password',
        heading: 'Reset your password',
        city: 'city-vijayawada',
      },
    ]) {
      if (getPlatform()) {
        destroyPlatform();
      }
      const html = await renderApplication(
        (context: BootstrapContext) =>
          bootstrapApplication(
            AuthSsrOutletRootComponent,
            { providers: [provideServerRendering(), provideRouter(routes)] },
            context,
          ),
        {
          document:
            '<!doctype html><html><head></head><body><app-auth-ssr-outlet></app-auth-ssr-outlet></body></html>',
          url: check.url,
        },
      );
      expect(html).toContain(check.heading);
      expect(html).toContain(check.city);
      expect(html).toContain('UI prototype only. No authentication or email delivery.');
    }
  });
});
