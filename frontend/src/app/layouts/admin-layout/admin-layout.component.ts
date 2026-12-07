import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

interface AdminNavItem {
  readonly code: string;
  readonly label: string;
  readonly path: string;
}

@Component({
  selector: 'app-admin-layout',
  imports: [NavbarComponent, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayoutComponent {
  protected readonly session = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly sidebarToggleBtn = viewChild<ElementRef<HTMLButtonElement>>('sidebarToggleBtn');

  protected readonly sidebarOpen = signal(false);

  protected readonly navItems: readonly AdminNavItem[] = [
    { code: '01', label: 'Overview', path: '/admin/overview' },
    { code: '02', label: 'City management', path: '/admin/cities' },
    { code: '03', label: 'Service listings', path: '/admin/services' },
    { code: '04', label: 'Verification', path: '/admin/verification' },
    { code: '05', label: 'User management', path: '/admin/users' },
    { code: '06', label: 'User reports', path: '/admin/reports' },
    { code: '07', label: 'Budget data', path: '/admin/budget-data' },
    { code: '08', label: 'Analytics', path: '/admin/analytics' },
    { code: '09', label: 'Admin settings', path: '/admin/settings' },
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
