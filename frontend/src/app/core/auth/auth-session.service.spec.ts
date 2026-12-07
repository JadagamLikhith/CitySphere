import { TestBed } from '@angular/core/testing';
import { AuthSessionService } from './auth-session.service';

describe('AuthSessionService', () => {
  let service: AuthSessionService;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthSessionService);
    service.clearSession();
  });

  it('starts unauthenticated and marks itself as prototype-only', () => {
    expect(service.isPrototypeOnly).toBe(true);
    expect(service.user()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isAdmin()).toBe(false);
    expect(service.role()).toBeNull();
  });

  it('sets standard demo user state with valid city/state and no stored tokens or passwords', () => {
    const localSetSpy = vi.spyOn(Storage.prototype, 'setItem');

    service.enterDemoUserSession();
    const user = service.user();

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(false);
    expect(service.role()).toBe('user');
    expect(user?.preferredCityName).toBe('Vijayawada');
    expect(user?.preferredState).toBe('Andhra Pradesh');
    expect(user).not.toHaveProperty('password');
    expect(user).not.toHaveProperty('token');
    expect(localSetSpy).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);

    localSetSpy.mockRestore();
  });

  it('sets demo admin state with accurate city/state fields and admin role', () => {
    service.enterDemoAdminSession();
    const admin = service.user();

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.role()).toBe('admin');
    expect(admin?.preferredCityName).toBe('Vijayawada');
    expect(admin?.preferredState).toBe('Andhra Pradesh');
    expect(admin).not.toHaveProperty('password');
    expect(admin).not.toHaveProperty('token');
  });

  it('clears session back to unauthenticated state', () => {
    service.enterDemoAdminSession();
    expect(service.isAuthenticated()).toBe(true);

    service.clearSession();

    expect(service.user()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isAdmin()).toBe(false);
    expect(service.role()).toBeNull();
  });
});
