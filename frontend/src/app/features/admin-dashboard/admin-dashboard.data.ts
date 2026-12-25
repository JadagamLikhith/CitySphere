import { ExpenseCategoryId } from '../../core/api/models/budget.models';
import { VerificationQueueItemDto } from '../../core/api/models/admin.models';
import { ServiceCategorySlug } from '../../core/api/models/service.models';
import {
  CityImagePaths,
  PILOT_CITIES,
  SERVICE_CATEGORY_TILES,
  getCityImagePaths,
  getCityLocalities,
} from '../../shared/data/cities.data';
import {
  buildDefaultAllocation,
  calculateCostEstimate,
  formatInr,
} from '../cost-estimator/cost-estimator.data';
import { SAMPLE_SERVICE_LISTINGS } from '../services-directory/services-directory.data';

export type AdminSectionKey =
  | 'overview'
  | 'cities'
  | 'services'
  | 'verification'
  | 'users'
  | 'reports'
  | 'budget-data'
  | 'analytics'
  | 'settings';

export type AdminCityStatus = 'published' | 'draft';
export type AdminListingStatus = 'verified' | 'pending' | 'draft';
export type AdminVerificationStatus =
  'pending' | 'in-review' | 'awaiting-info' | 'approved' | 'rejected';
export type AdminUserStatus = 'active' | 'flagged' | 'suspended';
export type AdminReportStatus = 'open' | 'in-review' | 'resolved';
export type AdminBudgetType = 'illustrative' | 'sample-reviewed';
export type AdminAnalyticsPeriod = 'jan-2026' | 'q4-2025' | 'last-6m';

export interface AdminCityRecord {
  readonly slug: string;
  readonly name: string;
  readonly district: string;
  readonly districtKey: string;
  readonly localityCount: number;
  readonly localityNames: string;
  readonly sampleListingCount: number;
  readonly tagsLabel: string;
  readonly description: string;
  readonly status: AdminCityStatus;
  readonly images: CityImagePaths;
  readonly lastEdited: string;
}

export interface AdminServiceRecord {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly category: ServiceCategorySlug;
  readonly categoryLabel: string;
  readonly citySlug: string;
  readonly cityName: string;
  readonly localityName: string;
  readonly status: AdminListingStatus;
  readonly lastVerified: string;
  readonly summary: string;
}

export interface AdminVerificationDocument {
  readonly label: string;
  readonly sizeLabel: string;
}

export interface AdminVerificationHistoryEntry {
  readonly timestamp: string;
  readonly note: string;
}

export interface AdminVerificationRecord extends VerificationQueueItemDto {
  readonly listingCode: string;
  readonly localityName: string;
  readonly submittedBy: string;
  readonly assignedTo: string;
  readonly queueStatus: AdminVerificationStatus;
  readonly documents: readonly AdminVerificationDocument[];
  readonly checklistNameMatch: boolean;
  readonly checklistAddressMatch: boolean;
  readonly adminNote: string;
  readonly history: readonly AdminVerificationHistoryEntry[];
}

export interface AdminUserRecord {
  readonly id: string;
  readonly fullName: string;
  readonly email: string;
  readonly cityName: string;
  readonly joinedLabel: string;
  readonly status: AdminUserStatus;
  readonly note: string;
}

export interface AdminReportRecord {
  readonly id: string;
  readonly listingName: string;
  readonly listingSlug: string;
  readonly issueType: string;
  readonly cityName: string;
  readonly receivedLabel: string;
  readonly reporterId: string;
  readonly statement: string;
  readonly status: AdminReportStatus;
  readonly adminNote: string;
}

export interface AdminBudgetCityRow {
  readonly citySlug: string;
  readonly cityName: string;
  readonly amounts: Readonly<Record<ExpenseCategoryId, number>>;
  readonly totalMonthlyInr: number;
  readonly totalFormatted: string;
  readonly updatedLabel: string;
  readonly estimateType: AdminBudgetType;
  readonly methodology: string;
}

export interface AdminBarChartRow {
  readonly label: string;
  readonly value: number;
  readonly valueLabel: string;
  readonly percent: number;
}

export interface AdminAuditEntry {
  readonly id: string;
  readonly action: string;
  readonly actor: string;
  readonly area: string;
  readonly detail: string;
  readonly timestamp: string;
  readonly route: readonly string[];
}

export interface AdminRolePermissionRow {
  readonly id: string;
  readonly label: string;
  readonly adminCountLabel: string;
  readonly citiesAndListings: boolean;
  readonly verifyListings: boolean;
  readonly usersAndReports: boolean;
  readonly platformAndRoles: boolean;
}

export interface AdminPlatformSettings {
  readonly defaultRegion: string;
  readonly reviewInterval: string;
  readonly supportEmail: string;
  readonly requireEvidence: boolean;
  readonly dailyDigest: boolean;
  readonly labelIllustrativeCosts: boolean;
  readonly maintenanceMode: boolean;
}

export interface AdminConfirmRequest {
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly confirmVariant: 'primary' | 'danger';
  readonly onConfirm: () => void;
}

export const ADMIN_DEMO_BANNER_TEXT =
  'All operational records, queues, user accounts, analytics, and actions are fictional sample data for this UI prototype. Cost baselines match Phase 4.7 illustrative estimates. No backend writes occur.';

export const ADMIN_EXPENSE_FIELDS: readonly {
  readonly id: ExpenseCategoryId;
  readonly label: string;
}[] = [
  { id: 'accommodation', label: 'Accommodation' },
  { id: 'food-groceries', label: 'Food' },
  { id: 'transport', label: 'Transport' },
  { id: 'education', label: 'Education' },
  { id: 'lifestyle-leisure', label: 'Lifestyle' },
];

export const ADMIN_CATEGORY_FILTER_OPTIONS: readonly {
  readonly slug: 'all' | ServiceCategorySlug;
  readonly label: string;
}[] = [
  { slug: 'all', label: 'All services' },
  ...SERVICE_CATEGORY_TILES.map((cat) => ({
    slug: cat.slug,
    label: cat.slug === 'government' ? 'Government' : cat.label,
  })),
];

export const ADMIN_ANALYTICS_PERIOD_OPTIONS: readonly {
  readonly value: AdminAnalyticsPeriod;
  readonly label: string;
}[] = [
  { value: 'jan-2026', label: 'Sample · Jan 2026' },
  { value: 'q4-2025', label: 'Sample · Q4 2025' },
  { value: 'last-6m', label: 'Sample · Last 6 months' },
];

export const ADMIN_REGISTRATION_TREND: readonly AdminBarChartRow[] = [
  { label: 'Aug', value: 620, valueLabel: '620', percent: 45 },
  { label: 'Sep', value: 740, valueLabel: '740', percent: 53 },
  { label: 'Oct', value: 890, valueLabel: '890', percent: 64 },
  { label: 'Nov', value: 1030, valueLabel: '1,030', percent: 74 },
  { label: 'Dec', value: 1210, valueLabel: '1,210', percent: 87 },
  { label: 'Jan', value: 1390, valueLabel: '1,390', percent: 100 },
];

export const ADMIN_POPULAR_SEARCHES: readonly {
  readonly term: string;
  readonly searches: number;
  readonly share: string;
  readonly trend: string;
}[] = [
  { term: 'PGs near Benz Circle', searches: 1460, share: '5.9%', trend: '+18.2%' },
  { term: 'Hospitals in Vijayawada', searches: 1280, share: '5.2%', trend: '+12.7%' },
  { term: 'Colleges in Guntur', searches: 960, share: '3.9%', trend: '+9.4%' },
  { term: 'Student housing Tirupati', searches: 740, share: '3.0%', trend: '+6.1%' },
];

export function buildSeededAdminCities(): readonly AdminCityRecord[] {
  return PILOT_CITIES.map((city) => {
    const localities = getCityLocalities(city.slug);
    const listingCount = SAMPLE_SERVICE_LISTINGS.filter(
      (item) => item.citySlug === city.slug,
    ).length;
    return {
      slug: city.slug,
      name: city.name,
      district: city.district.replace(' · Andhra Pradesh', ''),
      districtKey: city.districtKey,
      localityCount: localities.length,
      localityNames: localities.map((loc) => loc.name).join(', '),
      sampleListingCount: listingCount,
      tagsLabel: city.tagsLabel,
      description: city.description,
      status: 'published',
      images: getCityImagePaths(city.slug),
      lastEdited: 'Canonical pilot baseline',
    };
  });
}

export function buildSeededAdminServices(): readonly AdminServiceRecord[] {
  return SAMPLE_SERVICE_LISTINGS.slice(0, 12).map((entry, idx) => ({
    id: `LST-${1040 + idx}`,
    slug: entry.slug,
    name: entry.name,
    category: entry.category,
    categoryLabel: entry.categoryLabel,
    citySlug: entry.citySlug,
    cityName: entry.cityName,
    localityName: entry.localityName,
    status: idx % 4 === 2 ? 'pending' : idx % 5 === 4 ? 'draft' : 'verified',
    lastVerified: idx % 4 === 2 ? 'Pending sample review' : 'Sample baseline',
    summary: entry.summary,
  }));
}

export function buildSeededVerificationQueue(): readonly AdminVerificationRecord[] {
  return [
    {
      id: 'VER-2084',
      listingCode: 'LST-1041',
      placeName: 'Coastal Care Clinic (Sample)',
      cityName: 'Visakhapatnam',
      localityName: 'MVP Colony',
      category: 'Hospitals',
      submittedBy: 'Sample Provider A',
      submittedAt: '23 Jan 2026',
      assignedTo: 'Demo Administrator',
      status: 'pending',
      queueStatus: 'pending',
      documents: [
        { label: 'Sample registration record.pdf', sizeLabel: '1.2 MB · Fictional placeholder' },
        { label: 'Sample address evidence.pdf', sizeLabel: '840 KB · Fictional placeholder' },
      ],
      checklistNameMatch: true,
      checklistAddressMatch: true,
      adminNote: '',
      history: [
        { timestamp: '23 Jan 2026 · 16:12', note: 'Assigned to Demo Administrator for review.' },
        { timestamp: '23 Jan 2026 · 15:50', note: 'Fictional sample documents received.' },
      ],
    },
    {
      id: 'VER-2081',
      listingCode: 'LST-1045',
      placeName: 'Lotus Student Stay (Sample)',
      cityName: 'Tirupati',
      localityName: 'Alipiri',
      category: 'PGs & hostels',
      submittedBy: 'Sample Provider B',
      submittedAt: '22 Jan 2026',
      assignedTo: 'Review Moderator (Demo)',
      status: 'pending',
      queueStatus: 'in-review',
      documents: [
        { label: 'Sample hostel permit.pdf', sizeLabel: '620 KB · Fictional placeholder' },
      ],
      checklistNameMatch: true,
      checklistAddressMatch: false,
      adminNote: 'Waiting to confirm street landmark with sample submitter.',
      history: [{ timestamp: '22 Jan 2026 · 11:30', note: 'Marked In review in demo queue.' }],
    },
    {
      id: 'VER-2078',
      listingCode: 'LST-1048',
      placeName: 'Riverfront Public School (Sample)',
      cityName: 'Vijayawada',
      localityName: 'Benz Circle',
      category: 'Schools',
      submittedBy: 'Sample Provider C',
      submittedAt: '22 Jan 2026',
      assignedTo: 'Demo Administrator',
      status: 'pending',
      queueStatus: 'awaiting-info',
      documents: [
        { label: 'Sample affiliation sheet.pdf', sizeLabel: '910 KB · Fictional placeholder' },
      ],
      checklistNameMatch: false,
      checklistAddressMatch: true,
      adminNote: 'Requested updated naming confirmation (demo note).',
      history: [
        { timestamp: '22 Jan 2026 · 09:15', note: 'Requested additional sample information.' },
      ],
    },
    {
      id: 'VER-2074',
      listingCode: 'LST-1050',
      placeName: 'Amaravati Study Hub (Sample)',
      cityName: 'Guntur',
      localityName: 'Brodipet',
      category: 'Colleges',
      submittedBy: 'Sample Provider D',
      submittedAt: '21 Jan 2026',
      assignedTo: 'Review Moderator (Demo)',
      status: 'approved',
      queueStatus: 'approved',
      documents: [
        { label: 'Sample academic charter.pdf', sizeLabel: '1.0 MB · Fictional placeholder' },
      ],
      checklistNameMatch: true,
      checklistAddressMatch: true,
      adminNote: 'Approved in demo workflow preview.',
      history: [{ timestamp: '21 Jan 2026 · 17:04', note: 'Approved sample verification record.' }],
    },
  ];
}

export function buildSeededAdminUsers(): readonly AdminUserRecord[] {
  return [
    {
      id: 'USR-8419',
      fullName: 'Sai Teja (Sample)',
      email: 'sai.teja@example.invalid',
      cityName: 'Vijayawada',
      joinedLabel: '19 Jan 2026',
      status: 'flagged',
      note: 'Flagged for preview review · 3 duplicate sample submissions.',
    },
    {
      id: 'USR-8412',
      fullName: 'Meera Nair (Sample)',
      email: 'meera.nair@example.invalid',
      cityName: 'Visakhapatnam',
      joinedLabel: '14 Jan 2026',
      status: 'active',
      note: 'Standard demo account with no open flags.',
    },
    {
      id: 'USR-8405',
      fullName: 'Karthik Reddy (Sample)',
      email: 'karthik.r@example.invalid',
      cityName: 'Guntur',
      joinedLabel: '08 Jan 2026',
      status: 'active',
      note: 'Standard demo account with no open flags.',
    },
    {
      id: 'USR-8398',
      fullName: 'Divya Lakshmi (Sample)',
      email: 'divya.l@example.invalid',
      cityName: 'Tirupati',
      joinedLabel: '03 Jan 2026',
      status: 'suspended',
      note: 'Suspended in demo state pending manual review.',
    },
  ];
}

export function buildSeededAdminReports(): readonly AdminReportRecord[] {
  const firstPlace = SAMPLE_SERVICE_LISTINGS[0]?.slug ?? 'prakasam-barrage';
  const secondPlace = SAMPLE_SERVICE_LISTINGS[3]?.slug ?? 'rk-beach';
  return [
    {
      id: 'RPT-1044',
      listingName: 'Coastal Care Clinic (Sample)',
      listingSlug: secondPlace,
      issueType: 'Incorrect address',
      cityName: 'Visakhapatnam',
      receivedLabel: '24 Jan 2026',
      reporterId: 'USR-8387',
      statement:
        'The illustrative map marker points to the older block rather than the main street.',
      status: 'open',
      adminNote: '',
    },
    {
      id: 'RPT-1043',
      listingName: 'Krishna View PG (Sample)',
      listingSlug: firstPlace,
      issueType: 'Outdated fee range',
      cityName: 'Vijayawada',
      receivedLabel: '23 Jan 2026',
      reporterId: 'USR-8412',
      statement: 'Illustrative rent notes should be updated to reflect the shared-room baseline.',
      status: 'in-review',
      adminNote: 'Cross-checking with Phase 4.7 illustrative baseline.',
    },
    {
      id: 'RPT-1042',
      listingName: 'Brodipet Transit Stop (Sample)',
      listingSlug: firstPlace,
      issueType: 'Missing timings note',
      cityName: 'Guntur',
      receivedLabel: '22 Jan 2026',
      reporterId: 'USR-8405',
      statement: 'Please add a reminder to confirm live bus schedules directly with operators.',
      status: 'open',
      adminNote: '',
    },
    {
      id: 'RPT-1041',
      listingName: 'Duplicate entry (Sample)',
      listingSlug: secondPlace,
      issueType: 'Duplicate listing',
      cityName: 'Visakhapatnam',
      receivedLabel: '21 Jan 2026',
      reporterId: 'USR-8398',
      statement: 'Duplicate sample entry merged in preview moderation log.',
      status: 'resolved',
      adminNote: 'Merged duplicate sample record.',
    },
  ];
}

export function buildCanonicalAdminBudgetRows(): readonly AdminBudgetCityRow[] {
  return PILOT_CITIES.map((city) => {
    const amounts = buildDefaultAllocation(city.slug, 'student', 'balanced', 'pg-hostel');
    const summary = calculateCostEstimate({
      citySlug: city.slug,
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: 20000,
      amounts,
    });
    return {
      citySlug: city.slug,
      cityName: city.name,
      amounts,
      totalMonthlyInr: summary.totalMonthlyInr,
      totalFormatted: formatInr(summary.totalMonthlyInr),
      updatedLabel: 'Phase 4.7 baseline',
      estimateType: 'illustrative',
      methodology: 'Illustrative balanced student · PG / hostel baseline (not live market rates).',
    };
  });
}

export function buildSeededRolePermissions(): readonly AdminRolePermissionRow[] {
  return [
    {
      id: 'super-admin',
      label: 'Super administrator',
      adminCountLabel: '2 sample admins',
      citiesAndListings: true,
      verifyListings: true,
      usersAndReports: true,
      platformAndRoles: true,
    },
    {
      id: 'city-editor',
      label: 'City editor',
      adminCountLabel: '4 sample admins',
      citiesAndListings: true,
      verifyListings: false,
      usersAndReports: false,
      platformAndRoles: false,
    },
    {
      id: 'verifier',
      label: 'Verification reviewer',
      adminCountLabel: '3 sample admins',
      citiesAndListings: false,
      verifyListings: true,
      usersAndReports: false,
      platformAndRoles: false,
    },
    {
      id: 'moderator',
      label: 'Support moderator',
      adminCountLabel: '2 sample admins',
      citiesAndListings: false,
      verifyListings: false,
      usersAndReports: true,
      platformAndRoles: false,
    },
  ];
}

export function buildSeededAuditLog(): readonly AdminAuditEntry[] {
  return [
    {
      id: 'aud-seed-1',
      action: 'Approved Amaravati Study Hub · VER-2074',
      actor: 'Demo Administrator',
      area: 'Verification',
      detail: 'Sample evidence checklist reviewed',
      timestamp: 'Sample · 10:42',
      route: ['/admin/verification'],
    },
    {
      id: 'aud-seed-2',
      action: 'Reviewed Tirupati pilot baseline',
      actor: 'City Editor (Demo)',
      area: 'City management',
      detail: 'Synced canonical locality summary',
      timestamp: 'Sample · 10:18',
      route: ['/admin/cities'],
    },
    {
      id: 'aud-seed-3',
      action: 'Resolved duplicate report · RPT-1041',
      actor: 'Demo Administrator',
      area: 'User reports',
      detail: 'Sample duplicate record closed',
      timestamp: 'Sample · 09:54',
      route: ['/admin/reports'],
    },
  ];
}

export function computeCityListingChart(
  services: readonly AdminServiceRecord[],
): readonly AdminBarChartRow[] {
  const counts = PILOT_CITIES.map((city) => ({
    label: city.name,
    value: services.filter((item) => item.citySlug === city.slug).length,
  }));
  const max = Math.max(1, ...counts.map((c) => c.value));
  return counts.map((c) => ({
    label: c.label,
    value: c.value,
    valueLabel: String(c.value),
    percent: Math.round((c.value / max) * 100),
  }));
}

export function computeAnalyticsData(period: AdminAnalyticsPeriod): {
  readonly newRegistrations: string;
  readonly explorations: string;
  readonly searches: string;
  readonly cityRows: readonly AdminBarChartRow[];
  readonly categoryRows: readonly AdminBarChartRow[];
} {
  const multiplier = period === 'last-6m' ? 3 : period === 'q4-2025' ? 1.8 : 1;
  const scale = (n: number) => Math.round(n * multiplier);
  const cityBase = [
    { label: 'Vijayawada', value: scale(5200) },
    { label: 'Visakhapatnam', value: scale(4800) },
    { label: 'Guntur', value: scale(3200) },
    { label: 'Tirupati', value: scale(2400) },
  ];
  const maxCity = Math.max(1, ...cityBase.map((r) => r.value));
  const categoryBase = [
    { label: 'Hospitals', value: scale(3120) },
    { label: 'PGs & hostels', value: scale(2460) },
    { label: 'Colleges', value: scale(1980) },
    { label: 'Restaurants', value: scale(1680) },
    { label: 'Shopping', value: scale(1260) },
    { label: 'Transport', value: scale(1020) },
    { label: 'Schools', value: scale(840) },
    { label: 'Government', value: scale(640) },
  ];
  const maxCat = Math.max(1, ...categoryBase.map((r) => r.value));

  return {
    newRegistrations: scale(1390).toLocaleString('en-IN'),
    explorations: scale(15600).toLocaleString('en-IN'),
    searches: scale(24600).toLocaleString('en-IN'),
    cityRows: cityBase.map((r) => ({
      ...r,
      valueLabel: r.value.toLocaleString('en-IN'),
      percent: Math.round((r.value / maxCity) * 100),
    })),
    categoryRows: categoryBase.map((r) => ({
      ...r,
      valueLabel: r.value.toLocaleString('en-IN'),
      percent: Math.round((r.value / maxCat) * 100),
    })),
  };
}

export function formatAdminInr(amount: number): string {
  return formatInr(amount);
}
