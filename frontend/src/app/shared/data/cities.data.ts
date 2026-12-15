import { CityInterestTag } from '../../core/api/models/city.models';
import { ServiceCategorySlug } from '../../core/api/models/service.models';

export type PilotDistrictKey = 'ntr' | 'visakhapatnam' | 'guntur' | 'tirupati';
export type DestinationVisualKind = 'landmark' | 'beach' | 'heritage' | 'spiritual';

export interface CanonicalServiceCategory {
  readonly slug: ServiceCategorySlug;
  readonly label: string;
  readonly iconPath: string;
}

export const SERVICE_CATEGORY_TILES: readonly CanonicalServiceCategory[] = [
  { slug: 'hospitals', label: 'Hospitals', iconPath: '/assets/icons/category-hospitals.svg' },
  { slug: 'colleges', label: 'Colleges', iconPath: '/assets/icons/category-colleges.svg' },
  { slug: 'schools', label: 'Schools', iconPath: '/assets/icons/category-schools.svg' },
  {
    slug: 'pgs-hostels',
    label: 'PGs & hostels',
    iconPath: '/assets/icons/category-pgs-hostels.svg',
  },
  { slug: 'restaurants', label: 'Restaurants', iconPath: '/assets/icons/category-restaurants.svg' },
  { slug: 'shopping', label: 'Shopping', iconPath: '/assets/icons/category-shopping.svg' },
  { slug: 'transport', label: 'Transport', iconPath: '/assets/icons/category-transport.svg' },
  { slug: 'government', label: 'Government', iconPath: '/assets/icons/category-government.svg' },
];

export interface CanonicalCityRecord {
  readonly slug: string;
  readonly name: string;
  readonly district: string;
  readonly districtKey: PilotDistrictKey;
  readonly description: string;
  readonly tagsLabel: string;
  readonly interests: readonly CityInterestTag[];
  readonly searchAliases: readonly string[];
  readonly imageAlt: string;
  readonly order: number;
}

export interface CanonicalPlaceRecord {
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly tags: string;
  readonly fallbackKind: DestinationVisualKind;
  readonly fallbackKicker: string;
  readonly route: readonly string[];
  readonly searchAliases: readonly string[];
}

export const CITY_INTEREST_LABELS: Readonly<Record<CityInterestTag, string>> = {
  'coastal-escapes': 'Coastal escapes',
  'education-hubs': 'Education hubs',
  'heritage-culture': 'Heritage & culture',
  'spiritual-journeys': 'Spiritual journeys',
};

export const PILOT_CITIES: readonly CanonicalCityRecord[] = [
  {
    slug: 'vijayawada',
    name: 'Vijayawada',
    district: 'NTR district · Andhra Pradesh',
    districtKey: 'ntr',
    description: 'Riverside energy. Everyday opportunity.',
    tagsLabel: 'Riverfront · Culture',
    interests: ['education-hubs', 'heritage-culture'],
    searchAliases: ['vijayawada', 'bezawada'],
    imageAlt: 'Prakasam Barrage across the Krishna River and Indrakeeladri hill in Vijayawada',
    order: 0,
  },
  {
    slug: 'visakhapatnam',
    name: 'Visakhapatnam',
    district: 'Visakhapatnam district · Andhra Pradesh',
    districtKey: 'visakhapatnam',
    description: 'Coastal living, with a world of possibility.',
    tagsLabel: 'Beaches · Nature',
    interests: ['coastal-escapes', 'education-hubs'],
    searchAliases: ['visakhapatnam', 'vizag', 'waltair'],
    imageAlt: 'Visakhapatnam coastline along RK Beach framed by green hills',
    order: 1,
  },
  {
    slug: 'guntur',
    name: 'Guntur',
    district: 'Guntur district · Andhra Pradesh',
    districtKey: 'guntur',
    description: 'A spirited city, rooted in rich heritage.',
    tagsLabel: 'Education · Heritage',
    interests: ['education-hubs', 'heritage-culture'],
    searchAliases: ['guntur'],
    imageAlt: 'Historic Amaravati Maha Stupa near Guntur surrounded by lawns',
    order: 2,
  },
  {
    slug: 'tirupati',
    name: 'Tirupati',
    district: 'Tirupati district · Andhra Pradesh',
    districtKey: 'tirupati',
    description: 'Sacred hills. Inspiring new beginnings.',
    tagsLabel: 'Spirituality · Hills',
    interests: ['spiritual-journeys', 'heritage-culture'],
    searchAliases: ['tirupati', 'tirumala temple town'],
    imageAlt: 'Temple architecture and lush green hills in Tirupati',
    order: 3,
  },
];

export const PILOT_PLACES: readonly CanonicalPlaceRecord[] = [
  {
    slug: 'prakasam-barrage',
    title: 'Prakasam Barrage',
    subtitle: 'Vijayawada · Andhra Pradesh',
    description: 'A golden-hour walk along the Krishna.',
    tags: 'LANDMARK',
    fallbackKind: 'landmark',
    fallbackKicker: 'RIVERFRONT LANDMARK',
    route: ['/places', 'prakasam-barrage'],
    searchAliases: ['prakasam', 'barrage', 'krishna'],
  },
  {
    slug: 'rk-beach',
    title: 'RK Beach',
    subtitle: 'Visakhapatnam · Andhra Pradesh',
    description: 'Sea breeze, slow walks and coastal views.',
    tags: 'BEACH',
    fallbackKind: 'beach',
    fallbackKicker: 'COASTAL PROMENADE',
    route: ['/places', 'rk-beach'],
    searchAliases: ['rk beach', 'ramakrishna beach', 'beach'],
  },
  {
    slug: 'amaravati-stupa',
    title: 'Amaravati Stupa',
    subtitle: 'Near Guntur · Andhra Pradesh',
    description: 'Discover Andhra’s Buddhist heritage.',
    tags: 'HERITAGE',
    fallbackKind: 'heritage',
    fallbackKicker: 'ANCIENT HERITAGE',
    route: ['/places', 'amaravati-stupa'],
    searchAliases: ['amaravati', 'stupa'],
  },
  {
    slug: 'tirumala-hills',
    title: 'Tirumala Hills',
    subtitle: 'Tirupati · Andhra Pradesh',
    description: 'A peaceful escape above the city.',
    tags: 'SPIRITUAL',
    fallbackKind: 'spiritual',
    fallbackKicker: 'SACRED HILLS',
    route: ['/places', 'tirumala-hills'],
    searchAliases: ['tirumala', 'hills'],
  },
];

export interface CityImagePaths {
  readonly thumb600: string;
  readonly full1080: string;
  readonly srcset: string;
}

export function getCityImagePaths(slug: string): CityImagePaths {
  const thumb600 = `/assets/images/city-${slug}-600w.webp`;
  const full1080 = `/assets/images/city-${slug}-1080w.webp`;
  return {
    thumb600,
    full1080,
    srcset: `${thumb600} 600w, ${full1080} 1080w`,
  };
}

export function matchesWholeSearchTerm(normalizedQuery: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\b)${escaped}(?:\\b|$)`, 'i').test(normalizedQuery);
}

export function resolveCanonicalCitySlug(rawQuery: string): string | null {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  for (const city of PILOT_CITIES) {
    if (city.searchAliases.some((alias) => matchesWholeSearchTerm(normalized, alias))) {
      return city.slug;
    }
  }
  return null;
}

export function resolveCanonicalPlaceSlug(rawQuery: string): string | null {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  for (const place of PILOT_PLACES) {
    if (place.searchAliases.some((alias) => matchesWholeSearchTerm(normalized, alias))) {
      return place.slug;
    }
  }
  return null;
}

export function getPilotCityBySlug(
  slug: string | null | undefined,
): CanonicalCityRecord | undefined {
  if (!slug) {
    return undefined;
  }
  return PILOT_CITIES.find((city) => city.slug === slug);
}

export function isKnownPilotCitySlug(slug: string | null | undefined): boolean {
  return getPilotCityBySlug(slug) !== undefined;
}

export interface CanonicalLocalityRecord {
  readonly slug: string;
  readonly citySlug: string;
  readonly name: string;
  readonly eyebrow: string;
  readonly summary: string;
  readonly featuredInCityDetails: boolean;
}

export const PILOT_CITY_LOCALITIES: readonly CanonicalLocalityRecord[] = [
  {
    slug: 'benz-circle',
    citySlug: 'vijayawada',
    name: 'Benz Circle',
    eyebrow: 'WELL CONNECTED',
    summary: 'Shopping, dining and easy city access.',
    featuredInCityDetails: true,
  },
  {
    slug: 'patamata',
    citySlug: 'vijayawada',
    name: 'Patamata',
    eyebrow: 'EVERYDAY CONVENIENCE',
    summary: 'Residential streets, schools and essentials.',
    featuredInCityDetails: true,
  },
  {
    slug: 'governorpet',
    citySlug: 'vijayawada',
    name: 'Governorpet',
    eyebrow: 'CITY CENTRE',
    summary: 'Markets, transport and established commerce.',
    featuredInCityDetails: true,
  },
  {
    slug: 'labbipet',
    citySlug: 'vijayawada',
    name: 'Labbipet',
    eyebrow: 'RETAIL & OFFICES',
    summary: 'Commercial lanes, coaching centres and daily errands.',
    featuredInCityDetails: false,
  },
  {
    slug: 'tadepalli',
    citySlug: 'vijayawada',
    name: 'Tadepalli',
    eyebrow: 'RIVER CORRIDOR',
    summary: 'Growing residential corridor linking Vijayawada and Amaravati.',
    featuredInCityDetails: false,
  },
  {
    slug: 'mvp-colony',
    citySlug: 'visakhapatnam',
    name: 'MVP Colony',
    eyebrow: 'COASTAL RESIDENTIAL',
    summary: 'Walkable blocks near Beach Road, parks and daily stores.',
    featuredInCityDetails: true,
  },
  {
    slug: 'madhurawada',
    citySlug: 'visakhapatnam',
    name: 'Madhurawada',
    eyebrow: 'CAMPUS CORRIDOR',
    summary: 'Growing residential pockets near tech hubs and colleges.',
    featuredInCityDetails: true,
  },
  {
    slug: 'dwaraka-nagar',
    citySlug: 'visakhapatnam',
    name: 'Dwaraka Nagar',
    eyebrow: 'TRANSIT HUB',
    summary: 'Central access to main bus corridors, clinics and markets.',
    featuredInCityDetails: true,
  },
  {
    slug: 'brodipet',
    citySlug: 'guntur',
    name: 'Brodipet',
    eyebrow: 'STUDENT & RETAIL',
    summary: 'Bookshops, coaching centres, cafés and bus connectivity.',
    featuredInCityDetails: true,
  },
  {
    slug: 'lakshmipuram',
    citySlug: 'guntur',
    name: 'Lakshmipuram',
    eyebrow: 'RESIDENTIAL HUB',
    summary: 'Quiet avenues, clinics, grocery stores and dining spots.',
    featuredInCityDetails: true,
  },
  {
    slug: 'arundelpet',
    citySlug: 'guntur',
    name: 'Arundelpet',
    eyebrow: 'CENTRAL ACCESS',
    summary: 'Established commercial lanes close to station roads.',
    featuredInCityDetails: true,
  },
  {
    slug: 'tiruchanur-road',
    citySlug: 'tirupati',
    name: 'Tiruchanur Road',
    eyebrow: 'TRANSIT CORRIDOR',
    summary: 'Direct access to pilgrim stays, transit links and dining.',
    featuredInCityDetails: true,
  },
  {
    slug: 'alipiri',
    citySlug: 'tirupati',
    name: 'Alipiri',
    eyebrow: 'FOOTHILL ACCESS',
    summary: 'Gateway to Tirumala steps, serene lanes and nearby colleges.',
    featuredInCityDetails: true,
  },
  {
    slug: 'balaji-colony',
    citySlug: 'tirupati',
    name: 'Balaji Colony',
    eyebrow: 'STUDENT & FAMILY',
    summary: 'Established residential blocks with markets and clinics.',
    featuredInCityDetails: true,
  },
];

export function getCityLocalities(
  citySlug: string | null | undefined,
): readonly CanonicalLocalityRecord[] {
  if (!citySlug || citySlug === 'all') {
    return PILOT_CITY_LOCALITIES;
  }
  return PILOT_CITY_LOCALITIES.filter((loc) => loc.citySlug === citySlug);
}

export function getFeaturedCityLocalities(citySlug: string): readonly CanonicalLocalityRecord[] {
  return getCityLocalities(citySlug).filter((loc) => loc.featuredInCityDetails);
}

export function getLocalityBySlug(
  localitySlug: string | null | undefined,
  citySlug?: string | null,
): CanonicalLocalityRecord | undefined {
  if (!localitySlug) {
    return undefined;
  }
  return PILOT_CITY_LOCALITIES.find(
    (loc) =>
      loc.slug === localitySlug && (!citySlug || citySlug === 'all' || loc.citySlug === citySlug),
  );
}

export interface CanonicalPlaceSummary {
  readonly slug: string;
  readonly citySlug: Exclude<PilotDistrictKey, 'ntr'> | 'vijayawada';
  readonly title: string;
  readonly areaLabel: string;
  readonly categoryLabel: string;
  readonly summary: string;
  readonly note: string;
  readonly fallbackKind: DestinationVisualKind;
  readonly imageBaseName?: string;
  readonly imageAlt?: string;
}

export const PILOT_PLACE_SUMMARIES: readonly CanonicalPlaceSummary[] = [
  {
    slug: 'prakasam-barrage',
    citySlug: 'vijayawada',
    title: 'Prakasam Barrage',
    areaLabel: 'Krishna riverfront',
    categoryLabel: 'Riverfront Landmark',
    summary: 'Iconic barrage structure connecting Vijayawada across the Krishna River.',
    note: 'Open public walkway · Confirm access around peak traffic hours',
    fallbackKind: 'landmark',
    imageBaseName: 'city-vijayawada',
    imageAlt: 'Prakasam Barrage spanning the Krishna River at golden hour in Vijayawada',
  },
  {
    slug: 'kanaka-durga-temple',
    citySlug: 'vijayawada',
    title: 'Kanaka Durga Temple',
    areaLabel: 'Indrakeeladri Hill',
    categoryLabel: 'Spiritual & Heritage',
    summary: 'Hilltop temple complex overlooking the Krishna River and central Vijayawada.',
    note: 'Confirm darshan and hill-road timings directly',
    fallbackKind: 'spiritual',
    imageBaseName: 'place-kanaka-durga-temple',
    imageAlt: 'Sri Kanaka Durga Temple perched on Indrakeeladri Hill overlooking Vijayawada',
  },
  {
    slug: 'bhavani-island',
    citySlug: 'vijayawada',
    title: 'Bhavani Island',
    areaLabel: 'Krishna River',
    categoryLabel: 'River Island & Nature',
    summary: 'Green river island upstream of Prakasam Barrage known for calm outdoor spaces.',
    note: 'Check boat / ferry availability before planning',
    fallbackKind: 'beach',
    imageBaseName: 'place-bhavani-island',
    imageAlt: 'Green shoreline and boat approach toward Bhavani Island on the Krishna River',
  },
  {
    slug: 'undavalli-caves',
    citySlug: 'vijayawada',
    title: 'Undavalli Caves',
    areaLabel: 'Near Vijayawada',
    categoryLabel: 'Rock-Cut Heritage',
    summary: 'Multi-storey rock-cut sandstone cave monument overlooking surrounding greenery.',
    note: 'Check official visiting hours before travelling',
    fallbackKind: 'heritage',
    imageBaseName: 'place-undavalli-caves',
    imageAlt: 'Multi-storey rock-cut Undavalli Caves facade surrounded by lawns',
  },
  {
    slug: 'rk-beach',
    citySlug: 'visakhapatnam',
    title: 'RK Beach',
    areaLabel: 'Beach Road',
    categoryLabel: 'Coastal Promenade',
    summary: 'Central coastal promenade along the Bay of Bengal for morning walks and sea breeze.',
    note: 'Open public beachfront · Follow local coastal safety advisories',
    fallbackKind: 'beach',
    imageBaseName: 'city-visakhapatnam',
    imageAlt: 'Visakhapatnam coastline along RK Beach overlooking the Bay of Bengal',
  },
  {
    slug: 'kailasagiri',
    citySlug: 'visakhapatnam',
    title: 'Kailasagiri Hilltop',
    areaLabel: 'Eastern Ghats',
    categoryLabel: 'Hilltop Viewpoint',
    summary: 'Hilltop park offering broad views of Visakhapatnam and the Bay of Bengal shoreline.',
    note: 'Confirm park & ropeway schedule before visiting',
    fallbackKind: 'landmark',
  },
  {
    slug: 'rushikonda-beach',
    citySlug: 'visakhapatnam',
    title: 'Rushikonda Beach',
    areaLabel: 'Northern coast',
    categoryLabel: 'Bay Shoreline',
    summary: 'Scenic bay shoreline along the northern coastal corridor near Madhurawada.',
    note: 'Public coastline · Check local swimming & water advisories',
    fallbackKind: 'beach',
  },
  {
    slug: 'simhachalam-temple',
    citySlug: 'visakhapatnam',
    title: 'Simhachalam Temple',
    areaLabel: 'Simhachalam Hills',
    categoryLabel: 'Hill Shrine',
    summary: 'Historic hilltop stone temple complex nestled in forested hills of Visakhapatnam.',
    note: 'Confirm darshan queue and hill transport schedules',
    fallbackKind: 'spiritual',
  },
  {
    slug: 'amaravati-stupa',
    citySlug: 'guntur',
    title: 'Amaravati Stupa',
    areaLabel: 'Amaravati',
    categoryLabel: 'Ancient Heritage',
    summary: 'Historic Buddhist stupa site and archaeological grounds near Guntur.',
    note: 'Check official site and museum hours before travelling',
    fallbackKind: 'heritage',
    imageBaseName: 'city-guntur',
    imageAlt: 'Historic Amaravati Maha Stupa surrounded by open green lawns near Guntur',
  },
  {
    slug: 'uppalapadu-sanctuary',
    citySlug: 'guntur',
    title: 'Uppalapadu Bird Sanctuary',
    areaLabel: 'Near Guntur',
    categoryLabel: 'Wetland Habitat',
    summary: 'Seasonal wetland sanctuary known for migratory and resident waterbirds.',
    note: 'Best planned during morning seasonal visiting months',
    fallbackKind: 'beach',
  },
  {
    slug: 'kondaveedu-fort',
    citySlug: 'guntur',
    title: 'Kondaveedu Fort',
    areaLabel: 'Kondaveedu Hills',
    categoryLabel: 'Hilltop Fort',
    summary: 'Historic hill fort ruins and ridge trails overlooking the Guntur plains.',
    note: 'Plan daylight visits and carry water for hill trails',
    fallbackKind: 'landmark',
  },
  {
    slug: 'gandhi-park-guntur',
    citySlug: 'guntur',
    title: 'Gandhi Park',
    areaLabel: 'Central Guntur',
    categoryLabel: 'City Garden',
    summary: 'Central urban green space for evening walks and community recreation in Guntur.',
    note: 'Check local municipal park timings',
    fallbackKind: 'landmark',
  },
  {
    slug: 'tirumala-hills',
    citySlug: 'tirupati',
    title: 'Tirumala Hills',
    areaLabel: 'Seshachalam Range',
    categoryLabel: 'Sacred Hills',
    summary: 'Forested hill range hosting major pilgrimage corridors above Tirupati.',
    note: 'Plan official travel passes and queue schedules in advance',
    fallbackKind: 'spiritual',
    imageBaseName: 'city-tirupati',
    imageAlt: 'Tirupati temple gateway framed by green Tirumala hills',
  },
  {
    slug: 'kapila-theertham',
    citySlug: 'tirupati',
    title: 'Kapila Theertham',
    areaLabel: 'Tirupati foothills',
    categoryLabel: 'Foothill Shrine',
    summary: 'Historic Shiva temple located beside seasonal waterfalls at the Tirumala foothills.',
    note: 'Check temple visiting timings and seasonal water flow',
    fallbackKind: 'spiritual',
  },
  {
    slug: 'chandragiri-fort',
    citySlug: 'tirupati',
    title: 'Chandragiri Fort',
    areaLabel: 'Near Tirupati',
    categoryLabel: 'Historic Fort',
    summary: 'Vijayanagara-era fort and palace complex located southwest of central Tirupati.',
    note: 'Verify museum & monument opening days before travelling',
    fallbackKind: 'heritage',
  },
  {
    slug: 'sv-zoological-park',
    citySlug: 'tirupati',
    title: 'SV Zoological Park',
    areaLabel: 'Foothill corridor',
    categoryLabel: 'Nature Park',
    summary: 'Expansive foothill zoological and forested parkland serving Tirupati.',
    note: 'Confirm park opening days and entry schedule directly',
    fallbackKind: 'landmark',
  },
];

export function getCanonicalPlaceSummary(
  slug: string | null | undefined,
): CanonicalPlaceSummary | undefined {
  if (!slug) {
    return undefined;
  }
  return PILOT_PLACE_SUMMARIES.find((item) => item.slug === slug);
}

export function isKnownServiceSampleSlug(slug: string | null | undefined): boolean {
  if (!slug || !slug.endsWith('-sample')) {
    return false;
  }
  return PILOT_CITIES.some((city) =>
    SERVICE_CATEGORY_TILES.some((cat) => `${city.slug}-${cat.slug}-sample` === slug),
  );
}

export function isKnownPlaceRouteSlug(slug: string | null | undefined): boolean {
  return getCanonicalPlaceSummary(slug) !== undefined || isKnownServiceSampleSlug(slug);
}
