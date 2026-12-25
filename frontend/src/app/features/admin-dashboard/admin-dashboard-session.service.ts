import { Injectable, computed, inject, signal } from '@angular/core';
import { ExpenseCategoryId } from '../../core/api/models/budget.models';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { calculateCostEstimate, formatInr } from '../cost-estimator/cost-estimator.data';
import {
  AdminAuditEntry,
  AdminBudgetCityRow,
  AdminBudgetType,
  AdminCityRecord,
  AdminCityStatus,
  AdminConfirmRequest,
  AdminListingStatus,
  AdminPlatformSettings,
  AdminReportRecord,
  AdminReportStatus,
  AdminRolePermissionRow,
  AdminServiceRecord,
  AdminUserRecord,
  AdminUserStatus,
  AdminVerificationRecord,
  AdminVerificationStatus,
  buildCanonicalAdminBudgetRows,
  buildSeededAdminCities,
  buildSeededAdminReports,
  buildSeededAdminServices,
  buildSeededAdminUsers,
  buildSeededAuditLog,
  buildSeededRolePermissions,
  buildSeededVerificationQueue,
} from './admin-dashboard.data';

/**
 * In-memory, SSR-safe session store for Phase 4.12 Admin Dashboard UI prototype.
 * Zero localStorage, sessionStorage, cookies, or backend persistence.
 */
@Injectable({ providedIn: 'root' })
export class AdminDashboardSessionService {
  private readonly authSession = inject(AuthSessionService);
  private auditSeq = 1;

  private readonly citiesSignal = signal<readonly AdminCityRecord[]>(buildSeededAdminCities());
  private readonly servicesSignal = signal<readonly AdminServiceRecord[]>(
    buildSeededAdminServices(),
  );
  private readonly verificationSignal = signal<readonly AdminVerificationRecord[]>(
    buildSeededVerificationQueue(),
  );
  private readonly usersSignal = signal<readonly AdminUserRecord[]>(buildSeededAdminUsers());
  private readonly reportsSignal = signal<readonly AdminReportRecord[]>(buildSeededAdminReports());
  private readonly budgetsSignal = signal<readonly AdminBudgetCityRow[]>(
    buildCanonicalAdminBudgetRows(),
  );
  private readonly roleMatrixSignal = signal<readonly AdminRolePermissionRow[]>(
    buildSeededRolePermissions(),
  );
  private readonly auditLogSignal = signal<readonly AdminAuditEntry[]>(buildSeededAuditLog());
  private readonly platformSettingsSignal = signal<AdminPlatformSettings>({
    defaultRegion: 'Andhra Pradesh',
    reviewInterval: '90 days',
    supportEmail: 'support@citysphere.example',
    requireEvidence: true,
    dailyDigest: true,
    labelIllustrativeCosts: true,
    maintenanceMode: false,
  });
  private readonly statusBannerSignal = signal<string | null>(null);
  private readonly confirmRequestSignal = signal<AdminConfirmRequest | null>(null);

  readonly cities = this.citiesSignal.asReadonly();
  readonly services = this.servicesSignal.asReadonly();
  readonly verificationQueue = this.verificationSignal.asReadonly();
  readonly users = this.usersSignal.asReadonly();
  readonly reports = this.reportsSignal.asReadonly();
  readonly budgets = this.budgetsSignal.asReadonly();
  readonly roleMatrix = this.roleMatrixSignal.asReadonly();
  readonly auditLog = this.auditLogSignal.asReadonly();
  readonly platformSettings = this.platformSettingsSignal.asReadonly();
  readonly statusBanner = this.statusBannerSignal.asReadonly();
  readonly confirmRequest = this.confirmRequestSignal.asReadonly();

  readonly pendingVerificationCount = computed(
    () =>
      this.verificationSignal().filter(
        (item) => item.queueStatus !== 'approved' && item.queueStatus !== 'rejected',
      ).length,
  );
  readonly openReportCount = computed(
    () => this.reportsSignal().filter((item) => item.status !== 'resolved').length,
  );
  readonly verifiedServiceCount = computed(
    () => this.servicesSignal().filter((item) => item.status === 'verified').length,
  );

  private currentActor(): string {
    return this.authSession.user()?.fullName ?? 'Demo Administrator';
  }

  private prependAudit(
    action: string,
    area: string,
    detail: string,
    route: readonly string[],
  ): void {
    const entry: AdminAuditEntry = {
      id: `aud-live-${this.auditSeq++}`,
      action,
      actor: this.currentActor(),
      area,
      detail,
      timestamp: 'This session',
      route,
    };
    this.auditLogSignal.update((existing) => [entry, ...existing]);
  }

  announce(message: string): void {
    this.statusBannerSignal.set(message);
  }

  clearBanner(): void {
    this.statusBannerSignal.set(null);
  }

  openConfirm(request: AdminConfirmRequest): void {
    this.confirmRequestSignal.set(request);
  }

  closeConfirm(): void {
    this.confirmRequestSignal.set(null);
  }

  updateCity(
    slug: string,
    patch: {
      readonly name: string;
      readonly district: string;
      readonly tagsLabel: string;
      readonly description: string;
      readonly status: AdminCityStatus;
    },
  ): void {
    this.citiesSignal.update((items) =>
      items.map((city) =>
        city.slug === slug
          ? {
              ...city,
              name: patch.name.trim() || city.name,
              district: patch.district.trim() || city.district,
              tagsLabel: patch.tagsLabel.trim() || city.tagsLabel,
              description: patch.description.trim() || city.description,
              status: patch.status,
              lastEdited: 'Edited this session',
            }
          : city,
      ),
    );
    this.prependAudit(
      `Updated city profile · ${patch.name.trim() || slug}`,
      'City management',
      `Status: ${patch.status}`,
      ['/admin/cities'],
    );
    this.announce(`Saved ${patch.name.trim() || slug} city changes for this preview session only.`);
  }

  updateServiceStatus(id: string, status: AdminListingStatus): void {
    const target = this.servicesSignal().find((item) => item.id === id);
    if (!target) {
      return;
    }
    this.servicesSignal.update((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              lastVerified: status === 'verified' ? 'Reviewed this session' : item.lastVerified,
            }
          : item,
      ),
    );
    this.prependAudit(
      `Updated listing status · ${id}`,
      'Service listings',
      `${target.name} marked ${status}`,
      ['/admin/services'],
    );
    this.announce(`Updated ${target.name} to ${status} (preview session only).`);
  }

  decideVerification(
    id: string,
    decision: AdminVerificationStatus,
    note: string,
    checklistNameMatch: boolean,
    checklistAddressMatch: boolean,
  ): void {
    const target = this.verificationSignal().find((item) => item.id === id);
    if (!target) {
      return;
    }
    const cleanNote = note.trim() || `Marked ${decision} in UI prototype preview.`;
    const mappedStatus =
      decision === 'approved' ? 'approved' : decision === 'rejected' ? 'rejected' : 'pending';
    this.verificationSignal.update((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status: mappedStatus,
              queueStatus: decision,
              checklistNameMatch,
              checklistAddressMatch,
              adminNote: cleanNote,
              history: [
                { timestamp: 'This session', note: `${this.currentActor()}: ${cleanNote}` },
                ...item.history,
              ],
            }
          : item,
      ),
    );
    this.prependAudit(`Verification ${decision} · ${id}`, 'Verification', target.placeName, [
      '/admin/verification',
    ]);
    this.announce(`Recorded ${decision} for ${id} (${target.placeName}) in preview session only.`);
  }

  updateUserStatus(id: string, status: AdminUserStatus): void {
    const target = this.usersSignal().find((item) => item.id === id);
    if (!target) {
      return;
    }
    this.usersSignal.update((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              note:
                status === 'suspended'
                  ? 'Suspended in preview session only.'
                  : 'Active in preview session only.',
            }
          : item,
      ),
    );
    this.prependAudit(
      `Updated user status · ${id}`,
      'User management',
      `${target.fullName} marked ${status}`,
      ['/admin/users'],
    );
    this.announce(`Updated ${target.fullName} to ${status} (preview session only).`);
  }

  updateReport(id: string, status: AdminReportStatus, note: string): void {
    const target = this.reportsSignal().find((item) => item.id === id);
    if (!target) {
      return;
    }
    const cleanNote = note.trim() || `Status updated to ${status} in preview session.`;
    this.reportsSignal.update((items) =>
      items.map((item) => (item.id === id ? { ...item, status, adminNote: cleanNote } : item)),
    );
    this.prependAudit(
      `Updated report · ${id}`,
      'User reports',
      `${target.issueType} marked ${status}`,
      ['/admin/reports'],
    );
    this.announce(`Saved report update for ${id} (${status}) in preview session only.`);
  }

  updateBudgetRow(
    citySlug: string,
    amounts: Readonly<Record<ExpenseCategoryId, number>>,
    methodology: string,
    estimateType: AdminBudgetType,
  ): void {
    const target = this.budgetsSignal().find((row) => row.citySlug === citySlug);
    if (!target) {
      return;
    }
    const safeAmounts: Record<ExpenseCategoryId, number> = {
      accommodation: Math.max(0, Math.round(amounts.accommodation)),
      'food-groceries': Math.max(0, Math.round(amounts['food-groceries'])),
      transport: Math.max(0, Math.round(amounts.transport)),
      education: Math.max(0, Math.round(amounts.education)),
      'lifestyle-leisure': Math.max(0, Math.round(amounts['lifestyle-leisure'])),
    };
    const summary = calculateCostEstimate({
      citySlug,
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: 20000,
      amounts: safeAmounts,
    });
    this.budgetsSignal.update((rows) =>
      rows.map((row) =>
        row.citySlug === citySlug
          ? {
              ...row,
              amounts: safeAmounts,
              totalMonthlyInr: summary.totalMonthlyInr,
              totalFormatted: formatInr(summary.totalMonthlyInr),
              updatedLabel: 'Edited this session',
              estimateType,
              methodology: methodology.trim() || row.methodology,
            }
          : row,
      ),
    );
    this.prependAudit(
      `Updated budget assumptions · ${target.cityName}`,
      'Budget data',
      `Monthly total ${formatInr(summary.totalMonthlyInr)}`,
      ['/admin/budget-data'],
    );
    this.announce(
      `Saved ${target.cityName} budget assumptions (${formatInr(summary.totalMonthlyInr)}/mo) for this session only.`,
    );
  }

  resetBudgetBaselines(): void {
    this.budgetsSignal.set(buildCanonicalAdminBudgetRows());
    this.prependAudit(
      'Reset budget baselines',
      'Budget data',
      'Restored Phase 4.7 illustrative defaults',
      ['/admin/budget-data'],
    );
    this.announce('Restored canonical Phase 4.7 illustrative budget baselines.');
  }

  toggleRolePermission(
    roleId: string,
    column: 'citiesAndListings' | 'verifyListings' | 'usersAndReports' | 'platformAndRoles',
  ): void {
    this.roleMatrixSignal.update((rows) =>
      rows.map((row) => (row.id === roleId ? { ...row, [column]: !row[column] } : row)),
    );
  }

  saveSettings(fullName: string, settings: AdminPlatformSettings): void {
    const cleanName = fullName.trim();
    if (cleanName) {
      this.authSession.updateDemoUserDetails({
        fullName: cleanName,
        preferredState: settings.defaultRegion.trim() || 'Andhra Pradesh',
      });
    }
    this.platformSettingsSignal.set(settings);
    this.prependAudit(
      'Saved admin settings',
      'Admin settings',
      'Updated preview profile and platform flags',
      ['/admin/settings'],
    );
    this.announce(
      'Admin settings updated for this preview session only. Nothing is saved to a server.',
    );
  }
}
