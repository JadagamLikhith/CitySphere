import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthSessionService } from '../core/auth/auth-session.service';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { AuthLayoutComponent } from './auth-layout/auth-layout.component';
import { UserDashboardLayoutComponent } from './user-dashboard-layout/user-dashboard-layout.component';

describe('Auth, User Dashboard, and Admin layouts', () => {
  let session: AuthSessionService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthLayoutComponent, UserDashboardLayoutComponent, AdminLayoutComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    session = TestBed.inject(AuthSessionService);
    router = TestBed.inject(Router);
    session.clearSession();
  });

  it('AuthLayoutComponent renders brand, skip link, main landmark, and prototype footer', () => {
    const fixture = TestBed.createComponent(AuthLayoutComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('CitySphere');
    expect(el.textContent).toContain('UI prototype only. No authentication or email delivery.');
    expect(el.querySelector('a.cs-skip-link')?.getAttribute('href')).toBe('#main-content');
    expect(el.querySelectorAll('main').length).toBe(1);
    expect(el.querySelector('router-outlet')).not.toBeNull();
  });

  it('UserDashboardLayoutComponent renders 7 account links, dynamic initials, and supports sidebar toggle + logout', () => {
    session.enterDemoUserSession();
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(UserDashboardLayoutComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('.dashboard-shell__link').length).toBe(7);
    expect(el.textContent).toContain('Ananya Rao');
    expect(el.querySelector('.dashboard-shell__avatar')?.textContent?.trim()).toBe('AR');
    expect(el.querySelector('a.cs-skip-link')?.getAttribute('href')).toBe('#main-content');

    el.querySelector<HTMLButtonElement>('.dashboard-shell__menu-btn')?.click();
    fixture.detectChanges();
    expect(el.querySelector('.dashboard-shell__sidebar--open')).not.toBeNull();

    el.querySelector<HTMLButtonElement>('.dashboard-shell__logout')?.click();
    expect(session.isAuthenticated()).toBe(false);
    expect(navSpy).toHaveBeenCalledWith('/auth/login');
  });

  it('AdminLayoutComponent renders 9 admin links without fabricated metrics and supports sidebar toggle + logout', () => {
    session.enterDemoAdminSession();
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(AdminLayoutComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('.admin-shell__link').length).toBe(9);
    expect(el.textContent).toContain('Verification queue');
    expect(el.textContent).not.toContain('184 pending');
    expect(el.textContent).toContain('Demo Administrator');

    el.querySelector<HTMLButtonElement>('.admin-shell__menu-btn')?.click();
    fixture.detectChanges();
    expect(el.querySelector('.admin-shell__sidebar--open')).not.toBeNull();

    el.querySelector<HTMLButtonElement>('.admin-shell__logout')?.click();
    expect(session.isAuthenticated()).toBe(false);
    expect(navSpy).toHaveBeenCalledWith('/auth/login');
  });
});
