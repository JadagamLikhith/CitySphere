import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { ButtonComponent, CheckboxComponent } from '../../../shared/ui';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-settings',
  imports: [FormsModule, RouterLink, ButtonComponent, CheckboxComponent],
  templateUrl: './admin-settings.component.html',
  styleUrl: './admin-settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSettingsComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);
  protected readonly authSession = inject(AuthSessionService);
  private readonly router = inject(Router);

  protected readonly draftName = signal(this.authSession.user()?.fullName ?? 'Demo Administrator');
  protected readonly draftRegion = signal(this.adminSession.platformSettings().defaultRegion);
  protected readonly draftInterval = signal(this.adminSession.platformSettings().reviewInterval);
  protected readonly draftSupportEmail = signal(this.adminSession.platformSettings().supportEmail);
  protected readonly draftRequireEvidence = signal(
    this.adminSession.platformSettings().requireEvidence,
  );
  protected readonly draftDailyDigest = signal(this.adminSession.platformSettings().dailyDigest);
  protected readonly draftLabelIllustrative = signal(
    this.adminSession.platformSettings().labelIllustrativeCosts,
  );
  protected readonly draftMaintenance = signal(
    this.adminSession.platformSettings().maintenanceMode,
  );

  protected readonly passwordNotice = signal<string | null>(null);
  protected readonly inviteNotice = signal<string | null>(null);

  protected onSaveSettings(): void {
    this.adminSession.saveSettings(this.draftName(), {
      defaultRegion: this.draftRegion(),
      reviewInterval: this.draftInterval(),
      supportEmail: this.draftSupportEmail(),
      requireEvidence: this.draftRequireEvidence(),
      dailyDigest: this.draftDailyDigest(),
      labelIllustrativeCosts: this.draftLabelIllustrative(),
      maintenanceMode: this.draftMaintenance(),
    });
  }

  protected onPasswordNotice(): void {
    this.passwordNotice.set(
      'Password changes are disabled in this UI prototype. Real credential updates will connect to the Node.js backend later.',
    );
  }

  protected onInviteNotice(): void {
    this.inviteNotice.set(
      'Inviting administrators is disabled in this UI prototype. Role changes apply in memory only.',
    );
  }

  protected onExportAudit(): void {
    this.adminSession.announce(
      'Audit log export is simulated in this UI prototype. No file was downloaded.',
    );
  }

  protected onToggleRole(
    roleId: string,
    column: 'citiesAndListings' | 'verifyListings' | 'usersAndReports' | 'platformAndRoles',
  ): void {
    this.adminSession.toggleRolePermission(roleId, column);
  }

  protected onLogout(): void {
    this.authSession.clearSession();
    void this.router.navigateByUrl('/auth/login');
  }
}
