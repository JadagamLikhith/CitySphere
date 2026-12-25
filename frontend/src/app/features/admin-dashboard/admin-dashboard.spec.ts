import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { AdminDashboardSessionService } from './admin-dashboard-session.service';

describe('Phase 4.12 Admin Dashboard (/admin/*)', () => {
  let authSession: AuthSessionService;
  let adminSession: AdminDashboardSessionService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });

    authSession = TestBed.inject(AuthSessionService);
    adminSession = TestBed.inject(AdminDashboardSessionService);
    router = TestBed.inject(Router);
    authSession.clearSession();
  });

  it('redirects guests to /auth/login and demo users to /dashboard', async () => {
    const harness = await RouterTestingHarness.create('/admin/verification');
    expect(router.url).toBe('/auth/login?returnUrl=%2Fadmin%2Fverification');

    authSession.enterDemoUserSession();
    await harness.navigateByUrl('/admin/cities');
    expect(router.url).toBe('/dashboard/overview');
  });

  it('renders exactly one h1 on all 9 admin sub-routes and keeps zero forgot-password links', async () => {
    authSession.enterDemoAdminSession();
    const paths = [
      '/admin/overview',
      '/admin/cities',
      '/admin/services',
      '/admin/verification',
      '/admin/users',
      '/admin/reports',
      '/admin/budget-data',
      '/admin/analytics',
      '/admin/settings',
    ];

    const harness = await RouterTestingHarness.create('/admin/overview');
    for (const path of paths) {
      await harness.navigateByUrl(path);
      const el = harness.routeNativeElement as HTMLElement;
      expect(el.querySelectorAll('h1').length).toBe(1);
      expect(el.querySelector('a[href*="/auth/forgot-password"]')).toBeNull();
      expect(el.textContent).toContain('DEMO DATA');
    }
  });

  it('keeps /admin/budget-data aligned with Phase 4.7 canonical baselines', async () => {
    authSession.enterDemoAdminSession();
    const harness = await RouterTestingHarness.create('/admin/budget-data');
    harness.detectChanges();
    const text = (harness.routeNativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('₹16,500');
    expect(text).toContain('₹17,500');
    expect(text).toContain('₹14,500');
    expect(text).toContain('₹15,000');
  });

  it('opens confirm dialog on verification decision, supports Escape cancel, and prepends live audit log on confirm', async () => {
    authSession.enterDemoAdminSession();
    const harness = await RouterTestingHarness.create('/admin/verification');
    harness.detectChanges();
    const el = harness.routeNativeElement as HTMLElement;
    const beforePending = adminSession.pendingVerificationCount();

    const approveBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Approve',
    );
    approveBtn?.click();
    harness.detectChanges();

    const dialog = el.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute('aria-modal')).toBe('true');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    harness.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(adminSession.pendingVerificationCount()).toBe(beforePending);

    approveBtn?.click();
    harness.detectChanges();
    const confirmBtn = Array.from(
      el.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'),
    ).find((b) => b.textContent?.trim() === 'Approve');
    confirmBtn?.click();
    harness.detectChanges();

    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(adminSession.pendingVerificationCount()).toBe(beforePending - 1);
    expect(adminSession.auditLog()[0]?.action).toContain('Verification approved');
  });

  it('syncs admin profile edits to AuthSessionService and uses inline password notice', async () => {
    authSession.enterDemoAdminSession();
    const harness = await RouterTestingHarness.create('/admin/settings');
    harness.detectChanges();
    const el = harness.routeNativeElement as HTMLElement;

    const nameInput = el.querySelector<HTMLInputElement>('input[type="text"]');
    expect(nameInput).not.toBeNull();
    if (nameInput) {
      nameInput.value = 'Kavya Admin Preview';
      nameInput.dispatchEvent(new Event('input'));
    }
    const saveBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Save settings',
    );
    saveBtn?.click();
    harness.detectChanges();

    expect(authSession.user()?.fullName).toBe('Kavya Admin Preview');

    const pwBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Change password',
    );
    pwBtn?.click();
    harness.detectChanges();
    expect(el.textContent).toContain('Password changes are disabled in this UI prototype');
  });
});
