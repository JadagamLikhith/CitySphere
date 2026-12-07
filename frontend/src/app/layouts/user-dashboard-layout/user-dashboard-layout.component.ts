import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

interface DashboardNavItem {
  readonly label: string;
  readonly path: string;
}

@Component({
  selector: 'app-user-dashboard-layout',
  imports: [NavbarComponent, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './user-dashboard-layout.component.html',
  styleUrl: './user-dashboard-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDashboardLayoutComponent {
  protected readonly session = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly sidebarToggleBtn = viewChild<ElementRef<HTMLButtonElement>>('sidebarToggleBtn');

  protected readonly sidebarOpen = signal(false);

  protected readonly initials = computed(() => {
    const name = this.session.user()?.fullName?.trim();
    if (!name) {
      return 'CS';
    }
    const parts = name.split(/\s+/).filter(Boolean);
    return parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  });

  protected readonly navItems: readonly DashboardNavItem[] = [
    { label: 'Dashboard', path: '/dashboard/overview' },
    { label: 'Profile information', path: '/dashboard/profile' },
    { label: 'Saved places', path: '/dashboard/saved-places' },
    { label: 'Saved cities', path: '/dashboard/saved-cities' },
    { label: 'My budget plans', path: '/dashboard/budget-plans' },
    { label: 'Recent activity', path: '/dashboard/activity' },
    { label: 'Account settings', path: '/dashboard/settings' },
  ];

  protected toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  protected logout(): void {
    this.session.clearSession();
    this.closeSidebar();
    void this.router.navigateByUrl('/auth/login');
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.sidebarOpen()) {
      this.closeSidebar();
      this.sidebarToggleBtn()?.nativeElement.focus();
    }
  }
}
