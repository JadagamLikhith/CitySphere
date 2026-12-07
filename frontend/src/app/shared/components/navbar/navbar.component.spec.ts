import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let session: AuthSessionService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    session = TestBed.inject(AuthSessionService);
    session.clearSession();
  });

  it('renders primary navigation links and guest auth actions', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const linkTexts = Array.from(el.querySelectorAll('.navbar__link')).map((a) =>
      a.textContent?.trim(),
    );
    expect(linkTexts).toEqual(['Explore cities', 'Services', 'Cost estimator', 'AI assistant']);
    expect(el.textContent).toContain('Log in');
    expect(el.textContent).toContain('Get started');
  });

  it('switches header actions when a demo session is active', () => {
    session.enterDemoUserSession();
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('My dashboard');
    expect(el.textContent).toContain('Logout');
  });

  it('toggles mobile drawer menu state', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('#mobile-primary-nav')).toBeNull();
    el.querySelector<HTMLButtonElement>('.navbar__menu-btn')?.click();
    fixture.detectChanges();
    expect(el.querySelector('#mobile-primary-nav')).not.toBeNull();
  });
});
