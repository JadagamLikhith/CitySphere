export interface SeedCity {
  readonly slug: string;
  readonly name: string;
  readonly district: string;
  readonly districtKey: string;
  readonly state: string;
  readonly tagline: string;
  readonly description: string;
  readonly tagsLabel: string;
  readonly interests: readonly string[];
  readonly sortOrder: number;
}

export interface SeedLocality {
  readonly slug: string;
  readonly citySlug: string;
  readonly name: string;
  readonly eyebrow: string;
  readonly summary: string;
  readonly isFeatured: boolean;
}

export interface SeedServiceCategory {
  readonly slug: string;
  readonly label: string;
  readonly eyebrow: string;
  readonly sampleNoun: string;
  readonly summary: string;
  readonly features: readonly string[];
  readonly distanceBand: '2km' | '5km';
  readonly sortOrder: number;
}

export interface SeedCostBaseline {
  readonly citySlug: string;
  readonly profile: 'student';
  readonly lifestyle: 'balanced';
  readonly accommodationType: 'pg-hostel';
  readonly accommodationInr: number;
  readonly foodGroceriesInr: number;
  readonly transportInr: number;
  readonly educationInr: number;
  readonly lifestyleLeisureInr: number;
  readonly estimateType: 'illustrative';
  readonly methodology: string;
}

export const SEED_CITIES: readonly SeedCity[] = [
  {
    slug: 'vijayawada',
    name: 'Vijayawada',
    district: 'NTR district',
    districtKey: 'ntr',
    state: 'Andhra Pradesh',
    tagline: 'Riverside energy. Everyday opportunity.',
    description: 'Riverside energy. Everyday opportunity.',
    tagsLabel: 'Riverfront · Culture',
    interests: ['education-hubs', 'heritage-culture'],
    sortOrder: 0,
  },
  {
    slug: 'visakhapatnam',
    name: 'Visakhapatnam',
    district: 'Visakhapatnam district',
    districtKey: 'visakhapatnam',
    state: 'Andhra Pradesh',
    tagline: 'Coastal living, with a world of possibility.',
    description: 'Coastal living, with a world of possibility.',
    tagsLabel: 'Beaches · Nature',
    interests: ['coastal-escapes', 'education-hubs'],
    sortOrder: 1,
  },
  {
    slug: 'guntur',
    name: 'Guntur',
    district: 'Guntur district',
    districtKey: 'guntur',
    state: 'Andhra Pradesh',
    tagline: 'A spirited city, rooted in rich heritage.',
    description: 'A spirited city, rooted in rich heritage.',
    tagsLabel: 'Education · Heritage',
    interests: ['education-hubs', 'heritage-culture'],
    sortOrder: 2,
  },
  {
    slug: 'tirupati',
    name: 'Tirupati',
    district: 'Tirupati district',
    districtKey: 'tirupati',
    state: 'Andhra Pradesh',
    tagline: 'Sacred hills. Inspiring new beginnings.',
    description: 'Sacred hills. Inspiring new beginnings.',
    tagsLabel: 'Spirituality · Hills',
    interests: ['spiritual-journeys', 'heritage-culture'],
    sortOrder: 3,
  },
];

export const SEED_LOCALITIES: readonly SeedLocality[] = [
  {
    slug: 'benz-circle',
    citySlug: 'vijayawada',
    name: 'Benz Circle',
    eyebrow: 'WELL CONNECTED',
    summary: 'Shopping, dining and easy city access.',
    isFeatured: true,
  },
  {
    slug: 'patamata',
    citySlug: 'vijayawada',
    name: 'Patamata',
    eyebrow: 'EVERYDAY CONVENIENCE',
    summary: 'Residential streets, schools and essentials.',
    isFeatured: true,
  },
  {
    slug: 'governorpet',
    citySlug: 'vijayawada',
    name: 'Governorpet',
    eyebrow: 'CITY CENTRE',
    summary: 'Markets, transport and established commerce.',
    isFeatured: true,
  },
  {
    slug: 'labbipet',
    citySlug: 'vijayawada',
    name: 'Labbipet',
    eyebrow: 'RETAIL & OFFICES',
    summary: 'Commercial lanes, coaching centres and daily errands.',
    isFeatured: false,
  },
  {
    slug: 'tadepalli',
    citySlug: 'vijayawada',
    name: 'Tadepalli',
    eyebrow: 'RIVER CORRIDOR',
    summary: 'Growing residential corridor linking Vijayawada and Amaravati.',
    isFeatured: false,
  },
  {
    slug: 'mvp-colony',
    citySlug: 'visakhapatnam',
    name: 'MVP Colony',
    eyebrow: 'COASTAL RESIDENTIAL',
    summary: 'Walkable blocks near Beach Road, parks and daily stores.',
    isFeatured: true,
  },
  {
    slug: 'madhurawada',
    citySlug: 'visakhapatnam',
    name: 'Madhurawada',
    eyebrow: 'CAMPUS CORRIDOR',
    summary: 'Growing residential pockets near tech hubs and colleges.',
    isFeatured: true,
  },
  {
    slug: 'dwaraka-nagar',
    citySlug: 'visakhapatnam',
    name: 'Dwaraka Nagar',
    eyebrow: 'TRANSIT HUB',
    summary: 'Central access to main bus corridors, clinics and markets.',
    isFeatured: true,
  },
  {
    slug: 'brodipet',
    citySlug: 'guntur',
    name: 'Brodipet',
    eyebrow: 'STUDENT & RETAIL',
    summary: 'Bookshops, coaching centres, cafés and bus connectivity.',
    isFeatured: true,
  },
  {
    slug: 'lakshmipuram',
    citySlug: 'guntur',
    name: 'Lakshmipuram',
    eyebrow: 'RESIDENTIAL HUB',
    summary: 'Quiet avenues, clinics, grocery stores and dining spots.',
    isFeatured: true,
  },
  {
    slug: 'arundelpet',
    citySlug: 'guntur',
    name: 'Arundelpet',
    eyebrow: 'CENTRAL ACCESS',
    summary: 'Established commercial lanes close to station roads.',
    isFeatured: true,
  },
  {
    slug: 'tiruchanur-road',
    citySlug: 'tirupati',
    name: 'Tiruchanur Road',
    eyebrow: 'TRANSIT CORRIDOR',
    summary: 'Direct access to pilgrim stays, transit links and dining.',
    isFeatured: true,
  },
  {
    slug: 'alipiri',
    citySlug: 'tirupati',
    name: 'Alipiri',
    eyebrow: 'FOOTHILL ACCESS',
    summary: 'Gateway to Tirumala steps, serene lanes and nearby colleges.',
    isFeatured: true,
  },
  {
    slug: 'balaji-colony',
    citySlug: 'tirupati',
    name: 'Balaji Colony',
    eyebrow: 'STUDENT & FAMILY',
    summary: 'Established residential blocks with markets and clinics.',
    isFeatured: true,
  },
];

export const SEED_SERVICE_CATEGORIES: readonly SeedServiceCategory[] = [
  {
    slug: 'hospitals',
    label: 'Hospitals',
    eyebrow: 'HEALTHCARE · SAMPLE GUIDE',
    sampleNoun: 'Multi-Care Clinic Guide',
    summary:
      'Illustrative medical & outpatient clinic placeholder for directory exploration and filter testing.',
    features: ['accessible', 'appointment', 'parking'],
    distanceBand: '2km',
    sortOrder: 0,
  },
  {
    slug: 'colleges',
    label: 'Colleges',
    eyebrow: 'EDUCATION · SAMPLE GUIDE',
    sampleNoun: 'Higher Studies Campus Guide',
    summary:
      'Illustrative degree & technical institute placeholder highlighting campus access corridors.',
    features: ['accessible', 'parking'],
    distanceBand: '5km',
    sortOrder: 1,
  },
  {
    slug: 'schools',
    label: 'Schools',
    eyebrow: 'SCHOOLS · SAMPLE GUIDE',
    sampleNoun: 'K–12 School Directory Sample',
    summary:
      'Illustrative primary and secondary school placeholder in an established residential block.',
    features: ['accessible', 'parking'],
    distanceBand: '2km',
    sortOrder: 2,
  },
  {
    slug: 'pgs-hostels',
    label: 'PGs & hostels',
    eyebrow: 'STAYS · SAMPLE GUIDE',
    sampleNoun: 'Student Stay & PG Sample',
    summary:
      'Illustrative student accommodation and working-professional hostel placeholder near transit.',
    features: ['appointment'],
    distanceBand: '2km',
    sortOrder: 3,
  },
  {
    slug: 'restaurants',
    label: 'Restaurants',
    eyebrow: 'FOOD & DINING · SAMPLE GUIDE',
    sampleNoun: 'Neighborhood Dining Sample',
    summary:
      'Illustrative regional meal & tiffin dining placeholder along everyday high-street routes.',
    features: ['accessible', 'parking'],
    distanceBand: '2km',
    sortOrder: 4,
  },
  {
    slug: 'shopping',
    label: 'Shopping',
    eyebrow: 'SHOPPING · SAMPLE GUIDE',
    sampleNoun: 'Daily Retail & Market Sample',
    summary:
      'Illustrative retail centre & essential supplies placeholder with central neighbourhood access.',
    features: ['accessible', 'parking'],
    distanceBand: '5km',
    sortOrder: 5,
  },
  {
    slug: 'transport',
    label: 'Transport',
    eyebrow: 'TRANSPORT · SAMPLE GUIDE',
    sampleNoun: 'Commute & Transit Hub Sample',
    summary:
      'Illustrative local bus corridor & station access placeholder for day-to-day commuting.',
    features: ['accessible'],
    distanceBand: '2km',
    sortOrder: 6,
  },
  {
    slug: 'government',
    label: 'Government services',
    eyebrow: 'CIVIC SERVICES · SAMPLE GUIDE',
    sampleNoun: 'Civic Desk & Facilitation Sample',
    summary:
      'Illustrative municipal & citizen service counter placeholder — confirm official portals directly.',
    features: ['accessible', 'appointment'],
    distanceBand: '5km',
    sortOrder: 7,
  },
];

/**
 * Exact Phase 4.7 balanced student / PG-hostel illustrative monthly baselines:
 * Vijayawada: ₹16,500 | Visakhapatnam: ₹17,500 | Guntur: ₹14,500 | Tirupati: ₹15,000
 */
export const SEED_COST_BASELINES: readonly SeedCostBaseline[] = [
  {
    citySlug: 'vijayawada',
    profile: 'student',
    lifestyle: 'balanced',
    accommodationType: 'pg-hostel',
    accommodationInr: 8000,
    foodGroceriesInr: 3500,
    transportInr: 1500,
    educationInr: 2000,
    lifestyleLeisureInr: 1500,
    estimateType: 'illustrative',
    methodology:
      'Phase 4.7 illustrative balanced student · PG / hostel baseline (not live market rates).',
  },
  {
    citySlug: 'visakhapatnam',
    profile: 'student',
    lifestyle: 'balanced',
    accommodationType: 'pg-hostel',
    accommodationInr: 8500,
    foodGroceriesInr: 3750,
    transportInr: 1750,
    educationInr: 2000,
    lifestyleLeisureInr: 1500,
    estimateType: 'illustrative',
    methodology:
      'Phase 4.7 illustrative balanced student · PG / hostel baseline (not live market rates).',
  },
  {
    citySlug: 'guntur',
    profile: 'student',
    lifestyle: 'balanced',
    accommodationType: 'pg-hostel',
    accommodationInr: 6500,
    foodGroceriesInr: 3250,
    transportInr: 1250,
    educationInr: 2000,
    lifestyleLeisureInr: 1500,
    estimateType: 'illustrative',
    methodology:
      'Phase 4.7 illustrative balanced student · PG / hostel baseline (not live market rates).',
  },
  {
    citySlug: 'tirupati',
    profile: 'student',
    lifestyle: 'balanced',
    accommodationType: 'pg-hostel',
    accommodationInr: 7000,
    foodGroceriesInr: 3250,
    transportInr: 1250,
    educationInr: 2000,
    lifestyleLeisureInr: 1500,
    estimateType: 'illustrative',
    methodology:
      'Phase 4.7 illustrative balanced student · PG / hostel baseline (not live market rates).',
  },
];

export const SEED_ROLE_PERMISSIONS = [
  {
    roleKey: 'super-admin',
    label: 'Super administrator',
    citiesAndListings: true,
    verifyListings: true,
    usersAndReports: true,
    platformAndRoles: true,
  },
  {
    roleKey: 'city-editor',
    label: 'City editor',
    citiesAndListings: true,
    verifyListings: false,
    usersAndReports: false,
    platformAndRoles: false,
  },
  {
    roleKey: 'verifier',
    label: 'Verification reviewer',
    citiesAndListings: false,
    verifyListings: true,
    usersAndReports: false,
    platformAndRoles: false,
  },
  {
    roleKey: 'moderator',
    label: 'Support moderator',
    citiesAndListings: false,
    verifyListings: false,
    usersAndReports: true,
    platformAndRoles: false,
  },
] as const;

export function totalMonthlyBaselineInr(row: SeedCostBaseline): number {
  return (
    row.accommodationInr +
    row.foodGroceriesInr +
    row.transportInr +
    row.educationInr +
    row.lifestyleLeisureInr
  );
}
