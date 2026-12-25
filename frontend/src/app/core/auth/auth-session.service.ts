import { Injectable, computed, signal } from '@angular/core';
import { AuthUserDto } from '../api/models/auth.models';

/**
 * Demo-only UI session state for prototyping authenticated and admin navigation.
 *
 * IMPORTANT:
 * - Does NOT store passwords, tokens, or browser storage state.
 * - Does NOT provide real authentication or authorization security.
 * - Safe under SSR because state lives purely in-memory per application instance.
 */
@Injectable({ providedIn: 'root' })
export class AuthSessionService {
  readonly isPrototypeOnly = true;

  private readonly currentUserSignal = signal<AuthUserDto | null>(null);

  readonly user = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  readonly role = computed(() => this.currentUserSignal()?.role ?? null);
  readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');

  enterDemoUserSession(): void {
    this.currentUserSignal.set({
      id: 'demo-user-1',
      fullName: 'Ananya Rao',
      email: 'ananya@citysphere.example',
      role: 'user',
      preferredCityName: 'Vijayawada',
      preferredState: 'Andhra Pradesh',
    });
  }

  enterDemoAdminSession(): void {
    this.currentUserSignal.set({
      id: 'demo-admin-1',
      fullName: 'Demo Administrator',
      email: 'admin-demo@citysphere.example',
      role: 'admin',
      preferredCityName: 'Vijayawada',
      preferredState: 'Andhra Pradesh',
    });
  }

  updateDemoUserDetails(partial: {
    readonly fullName?: string;
    readonly preferredCityName?: string;
    readonly preferredState?: string;
  }): void {
    this.currentUserSignal.update((current) => {
      if (!current) {
        return null;
      }
      return {
        ...current,
        ...(partial.fullName !== undefined ? { fullName: partial.fullName } : {}),
        ...(partial.preferredCityName !== undefined
          ? { preferredCityName: partial.preferredCityName }
          : {}),
        ...(partial.preferredState !== undefined ? { preferredState: partial.preferredState } : {}),
      };
    });
  }

  clearSession(): void {
    this.currentUserSignal.set(null);
  }
}
