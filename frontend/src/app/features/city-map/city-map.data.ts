import { ServiceCategorySlug } from '../../core/api/models/service.models';
import {
  CanonicalLocalityRecord,
  CanonicalPlaceSummary,
  PILOT_CITIES,
  PILOT_PLACE_SUMMARIES,
  SERVICE_CATEGORY_TILES,
  getCityLocalities,
  getLocalityBySlug,
  getPilotCityBySlug,
  isKnownPilotCitySlug,
  matchesWholeSearchTerm,
} from '../../shared/data/cities.data';
import {
  SAMPLE_SERVICE_LISTINGS,
  ServiceDirectoryEntry,
} from '../services-directory/services-directory.data';

export type CityMapCitySlug = 'vijayawada' | 'visakhapatnam' | 'guntur' | 'tirupati';
export type CityMapItemKind = 'canonical-place' | 'sample-service';
export type CityMapDistanceFilter = '1km' | '3km' | '5km' | 'any';
export type CityMapLayerKey = 'arterials' | 'labels' | 'landmarks' | 'samples';

export interface CityMapLayerState {
  readonly arterials: boolean;
  readonly labels: boolean;
  readonly landmarks: boolean;
  readonly samples: boolean;
}

export interface CityMapPoint {
  readonly x: number;
  readonly y: number;
}

export interface CityMapRoadPath {
  readonly path: string;
  readonly kind: 'arterial' | 'local';
  readonly label?: string;
  readonly labelPos?: CityMapPoint;
}

export interface CityMapDistrictLabel {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly accent?: boolean;
}

export interface CityMapLocalityAnchor extends CityMapLocalityRecordCoords {
  readonly slug: string;
  readonly name: string;
}

interface CityMapLocalityRecordCoords {
  readonly x: number;
  readonly y: number;
}

export interface CityMapCityTopology {
  readonly citySlug: CityMapCitySlug;
  readonly cityName: string;
  readonly subtitleLabel: string;
  readonly waterPaths: readonly string[];
  readonly waterLabel: { readonly text: string; readonly x: number; readonly y: number };
  readonly parkRects: readonly {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  }[];
  readonly roads: readonly CityMapRoadPath[];
  readonly districtLabels: readonly CityMapDistrictLabel[];
  readonly defaultReferenceLocalitySlug: string;
  readonly localityAnchors: readonly CityMapLocalityAnchor[];
}

export interface CityMapMarkerItem {
  readonly id: string;
  readonly slug: string;
  readonly kind: CityMapItemKind;
  readonly citySlug: CityMapCitySlug;
  readonly cityName: string;
  readonly localitySlug: string;
  readonly localityName: string;
  readonly category: ServiceCategorySlug | 'landmark';
  readonly categoryLabel: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly areaSummary: string;
  readonly summary: string;
  readonly iconPath: string;
  readonly tags: readonly string[];
  readonly disclaimer: string;
  readonly x: number;
  readonly y: number;
  readonly showDefaultLabel: boolean;
  readonly searchKeywords: readonly string[];
  readonly servicesLinkQuery: Readonly<Record<string, string>>;
}

export interface CityMapFilterCriteria {
  readonly city: CityMapCitySlug;
  readonly query: string;
  readonly categories: readonly ServiceCategorySlug[];
  readonly locality: string;
  readonly distance: CityMapDistanceFilter;
  readonly layers: CityMapLayerState;
}

export interface CityMapUrlQueryParams {
  readonly city: string | null;
  readonly q: string | null;
  readonly category: string | null;
  readonly locality: string | null;
  readonly distance: string | null;
  readonly place: string | null;
  readonly service: string | null;
}

export const DEFAULT_CITY_MAP_CITY: CityMapCitySlug = 'vijayawada';

export const DEFAULT_MAP_LAYERS: CityMapLayerState = {
  arterials: true,
  labels: true,
  landmarks: true,
  samples: true,
};

export const CITY_MAP_DISTANCE_OPTIONS: readonly {
  readonly value: CityMapDistanceFilter;
  readonly label: string;
  readonly maxSchematicPx: number;
}[] = [
  { value: '1km', label: '1 km', maxSchematicPx: 230 },
  { value: '3km', label: '3 km', maxSchematicPx: 410 },
  { value: '5km', label: '5 km', maxSchematicPx: 610 },
  { value: 'any', label: 'Any', maxSchematicPx: Number.POSITIVE_INFINITY },
];

export const CITY_MAP_CITY_OPTIONS: readonly {
  readonly slug: CityMapCitySlug;
  readonly name: string;
  readonly displayLabel: string;
}[] = PILOT_CITIES.map((c) => ({
  slug: c.slug as CityMapCitySlug,
  name: c.name,
  displayLabel: `${c.name}, Andhra Pradesh`,
}));

export const CITY_MAP_CATEGORY_FILTERS = SERVICE_CATEGORY_TILES;

const CATEGORY_TO_PLACE_ICON: Readonly<Record<string, string>> = {
  landmark: '/assets/icons/location-pin.svg',
  ...Object.fromEntries(SERVICE_CATEGORY_TILES.map((t) => [t.slug, t.iconPath])),
};

export const CITY_MAP_TOPOLOGIES: Readonly<Record<CityMapCitySlug, CityMapCityTopology>> = {
  vijayawada: {
    citySlug: 'vijayawada',
    cityName: 'Vijayawada',
    subtitleLabel: 'Vijayawada preview',
    waterPaths: [
      'M 0 850 Q 170 870 315 1100 L 0 1100 Z',
      'M 155 0 C 175 260 275 560 220 920 L 290 920 C 335 560 235 260 212 0 Z',
    ],
    waterLabel: { text: 'Krishna River', x: 48, y: 992 },
    parkRects: [
      { x: 38, y: 46, width: 140, height: 180 },
      { x: 405, y: 120, width: 120, height: 110 },
      { x: 690, y: 340, width: 130, height: 150 },
    ],
    roads: [
      {
        path: 'M -10 295 Q 320 265 930 220',
        kind: 'arterial',
        label: 'Eluru Road',
        labelPos: { x: 412, y: 256 },
      },
      {
        path: 'M 335 710 L 930 980',
        kind: 'arterial',
        label: 'MG Road',
        labelPos: { x: 454, y: 782 },
      },
      {
        path: 'M 636 -10 L 664 1110',
        kind: 'arterial',
        label: 'NH 16',
        labelPos: { x: 668, y: 904 },
      },
      { path: 'M 218 -10 C 260 360 320 710 385 1110', kind: 'arterial' },
      { path: 'M 20 650 L 340 620', kind: 'local' },
      {
        path: 'M 310 380 L 645 360 M 340 520 L 650 500 M 440 280 L 470 720 M 140 430 L 315 410 M 700 620 L 890 600 M 170 770 L 385 750',
        kind: 'local',
      },
    ],
    districtLabels: [
      { text: 'GUNADALA', x: 742, y: 118 },
      { text: 'MACHAVARAM', x: 446, y: 230 },
      { text: 'MOGHALRAJPURAM', x: 300, y: 404 },
      { text: 'GOVERNORPET', x: 138, y: 492 },
      { text: 'PATAMATA', x: 744, y: 786 },
      { text: 'LABBIPET', x: 346, y: 848 },
    ],
    defaultReferenceLocalitySlug: 'benz-circle',
    localityAnchors: [
      { slug: 'benz-circle', name: 'Benz Circle', x: 644, y: 722 },
      { slug: 'patamata', name: 'Patamata', x: 762, y: 690 },
      { slug: 'moghalrajpuram', name: 'Moghalrajpuram', x: 422, y: 432 },
      { slug: 'governorpet', name: 'Governorpet', x: 205, y: 515 },
      { slug: 'labbipet', name: 'Labbipet', x: 392, y: 765 },
      { slug: 'tadepalli', name: 'Tadepalli', x: 195, y: 745 },
    ],
  },
  visakhapatnam: {
    citySlug: 'visakhapatnam',
    cityName: 'Visakhapatnam',
    subtitleLabel: 'Visakhapatnam preview',
    waterPaths: ['M 685 0 C 725 320 675 720 615 1100 L 920 1100 L 920 0 Z'],
    waterLabel: { text: 'Bay of Bengal', x: 742, y: 690 },
    parkRects: [
      { x: 48, y: 70, width: 210, height: 190 },
      { x: 240, y: 290, width: 170, height: 140 },
    ],
    roads: [
      {
        path: 'M 655 0 C 690 320 645 720 585 1100',
        kind: 'arterial',
        label: 'Beach Road',
        labelPos: { x: 560, y: 760 },
      },
      {
        path: 'M 250 -10 L 340 1110',
        kind: 'arterial',
        label: 'NH 16',
        labelPos: { x: 282, y: 645 },
      },
      {
        path: 'M 20 500 L 660 470',
        kind: 'arterial',
        label: 'Waltair Main',
        labelPos: { x: 420, y: 452 },
      },
      { path: 'M 95 260 L 580 230 M 140 720 L 560 700 M 430 160 L 450 860', kind: 'local' },
    ],
    districtLabels: [
      { text: 'MADHURAWADA', x: 392, y: 142 },
      { text: 'KAILASAGIRI', x: 470, y: 316 },
      { text: 'MVP COLONY', x: 468, y: 525 },
      { text: 'DWARAKA NAGAR', x: 210, y: 615 },
      { text: 'SIRIPURAM', x: 430, y: 682 },
    ],
    defaultReferenceLocalitySlug: 'dwaraka-nagar',
    localityAnchors: [
      { slug: 'mvp-colony', name: 'MVP Colony', x: 515, y: 545 },
      { slug: 'madhurawada', name: 'Madhurawada', x: 440, y: 240 },
      { slug: 'dwaraka-nagar', name: 'Dwaraka Nagar', x: 325, y: 605 },
    ],
  },
  guntur: {
    citySlug: 'guntur',
    cityName: 'Guntur',
    subtitleLabel: 'Guntur preview',
    waterPaths: ['M 0 110 Q 340 165 690 80 L 690 0 L 0 0 Z'],
    waterLabel: { text: 'Amaravati Corridor', x: 96, y: 76 },
    parkRects: [
      { x: 365, y: 530, width: 135, height: 115 },
      { x: 115, y: 740, width: 140, height: 130 },
    ],
    roads: [
      {
        path: 'M 475 -10 L 460 1110',
        kind: 'arterial',
        label: 'Amaravati Rd',
        labelPos: { x: 484, y: 245 },
      },
      {
        path: 'M -10 555 L 930 530',
        kind: 'arterial',
        label: 'Lakshmipuram Main',
        labelPos: { x: 560, y: 515 },
      },
      {
        path: 'M 210 150 L 790 960',
        kind: 'arterial',
        label: 'Grand Trunk Rd',
        labelPos: { x: 642, y: 790 },
      },
      { path: 'M 140 370 L 720 355 M 190 735 L 700 715 M 310 310 L 330 820', kind: 'local' },
    ],
    districtLabels: [
      { text: 'AMARAVATI CORRIDOR', x: 356, y: 195 },
      { text: 'LAKSHMIPURAM', x: 245, y: 458 },
      { text: 'BRODIPET', x: 432, y: 605 },
      { text: 'ARUNDELPET', x: 585, y: 660 },
      { text: 'KONDAVEEDU HILLS', x: 118, y: 842 },
    ],
    defaultReferenceLocalitySlug: 'brodipet',
    localityAnchors: [
      { slug: 'brodipet', name: 'Brodipet', x: 465, y: 590 },
      { slug: 'lakshmipuram', name: 'Lakshmipuram', x: 310, y: 480 },
      { slug: 'arundelpet', name: 'Arundelpet', x: 615, y: 635 },
    ],
  },
  tirupati: {
    citySlug: 'tirupati',
    cityName: 'Tirupati',
    subtitleLabel: 'Tirupati preview',
    waterPaths: ['M 0 0 L 920 0 L 920 180 Q 450 235 0 175 Z'],
    waterLabel: { text: 'Seshachalam Range', x: 365, y: 112 },
    parkRects: [
      { x: 64, y: 215, width: 185, height: 150 },
      { x: 640, y: 240, width: 190, height: 145 },
    ],
    roads: [
      {
        path: 'M 245 145 C 295 360 365 560 440 1110',
        kind: 'arterial',
        label: 'Alipiri Ghat',
        labelPos: { x: 295, y: 382 },
      },
      {
        path: 'M -10 615 L 930 595',
        kind: 'arterial',
        label: 'Tiruchanur Rd',
        labelPos: { x: 610, y: 580 },
      },
      {
        path: 'M 540 240 L 660 1050',
        kind: 'arterial',
        label: 'Renigunta Bypass',
        labelPos: { x: 625, y: 830 },
      },
      { path: 'M 170 480 L 760 470 M 220 770 L 720 755 M 415 390 L 430 880', kind: 'local' },
    ],
    districtLabels: [
      { text: 'TIRUMALA HILLS', x: 185, y: 265 },
      { text: 'ALIPIRI', x: 315, y: 425 },
      { text: 'BALAJI COLONY', x: 432, y: 552 },
      { text: 'TIRUCHANUR ROAD', x: 620, y: 675 },
      { text: 'CHANDRAGIRI ROUTE', x: 118, y: 840 },
    ],
    defaultReferenceLocalitySlug: 'alipiri',
    localityAnchors: [
      { slug: 'tiruchanur-road', name: 'Tiruchanur Road', x: 645, y: 640 },
      { slug: 'alipiri', name: 'Alipiri', x: 345, y: 410 },
      { slug: 'balaji-colony', name: 'Balaji Colony', x: 465, y: 575 },
    ],
  },
};

const SAMPLE_MARKER_COORDS: Readonly<Record<string, CityMapPoint>> = {
  // Vijayawada (kept safely inside stage bounds across desktop, tablet, and mobile)
  'vijayawada-hospitals-sample': { x: 705, y: 540 },
  'vijayawada-colleges-sample': { x: 520, y: 562 },
  'vijayawada-schools-sample': { x: 705, y: 735 },
  'vijayawada-pgs-hostels-sample': { x: 386, y: 514 },
  'vijayawada-restaurants-sample': { x: 225, y: 372 },
  'vijayawada-shopping-sample': { x: 425, y: 725 },
  'vijayawada-transport-sample': { x: 215, y: 715 },
  'vijayawada-government-sample': { x: 210, y: 585 },

  // Visakhapatnam
  'visakhapatnam-hospitals-sample': { x: 368, y: 560 },
  'visakhapatnam-colleges-sample': { x: 432, y: 280 },
  'visakhapatnam-schools-sample': { x: 545, y: 482 },
  'visakhapatnam-pgs-hostels-sample': { x: 385, y: 345 },
  'visakhapatnam-restaurants-sample': { x: 572, y: 635 },
  'visakhapatnam-shopping-sample': { x: 465, y: 655 },
  'visakhapatnam-transport-sample': { x: 255, y: 640 },
  'visakhapatnam-government-sample': { x: 240, y: 505 },

  // Guntur
  'guntur-hospitals-sample': { x: 342, y: 515 },
  'guntur-colleges-sample': { x: 438, y: 648 },
  'guntur-schools-sample': { x: 580, y: 565 },
  'guntur-pgs-hostels-sample': { x: 485, y: 495 },
  'guntur-restaurants-sample': { x: 642, y: 682 },
  'guntur-shopping-sample': { x: 525, y: 695 },
  'guntur-transport-sample': { x: 668, y: 590 },
  'guntur-government-sample': { x: 385, y: 695 },

  // Tirupati
  'tirupati-hospitals-sample': { x: 495, y: 615 },
  'tirupati-colleges-sample': { x: 388, y: 472 },
  'tirupati-schools-sample': { x: 565, y: 548 },
  'tirupati-pgs-hostels-sample': { x: 430, y: 675 },
  'tirupati-restaurants-sample': { x: 678, y: 688 },
  'tirupati-shopping-sample': { x: 585, y: 715 },
  'tirupati-transport-sample': { x: 690, y: 605 },
  'tirupati-government-sample': { x: 345, y: 585 },
};

const CANONICAL_PLACE_COORDS: Readonly<Record<string, CityMapPoint>> = {
  // Vijayawada
  'prakasam-barrage': { x: 280, y: 665 },
  'kanaka-durga-temple': { x: 268, y: 455 },
  'bhavani-island': { x: 210, y: 315 },
  'undavalli-caves': { x: 215, y: 745 },
  // Visakhapatnam
  'rk-beach': { x: 635, y: 745 },
  kailasagiri: { x: 575, y: 355 },
  'rushikonda-beach': { x: 635, y: 275 },
  'simhachalam-temple': { x: 210, y: 335 },
  // Guntur
  'amaravati-stupa': { x: 485, y: 275 },
  'uppalapadu-sanctuary': { x: 685, y: 735 },
  'kondaveedu-fort': { x: 220, y: 740 },
  'gandhi-park-guntur': { x: 425, y: 565 },
  // Tirupati
  'tirumala-hills': { x: 225, y: 280 },
  'kapila-theertham': { x: 395, y: 350 },
  'chandragiri-fort': { x: 220, y: 735 },
  'sv-zoological-park': { x: 205, y: 470 },
};

const PLACE_LOCALITY_MAP: Readonly<Record<string, string>> = {
  'prakasam-barrage': 'governorpet',
  'kanaka-durga-temple': 'governorpet',
  'bhavani-island': 'governorpet',
  'undavalli-caves': 'tadepalli',
  'rk-beach': 'mvp-colony',
  kailasagiri: 'mvp-colony',
  'rushikonda-beach': 'madhurawada',
  'simhachalam-temple': 'dwaraka-nagar',
  'amaravati-stupa': 'lakshmipuram',
  'uppalapadu-sanctuary': 'arundelpet',
  'kondaveedu-fort': 'lakshmipuram',
  'gandhi-park-guntur': 'brodipet',
  'tirumala-hills': 'alipiri',
  'kapila-theertham': 'alipiri',
  'chandragiri-fort': 'balaji-colony',
  'sv-zoological-park': 'alipiri',
};

function mapSampleServiceMarker(
  entry: ServiceDirectoryEntry,
  indexInCity: number,
): CityMapMarkerItem {
  const coords = SAMPLE_MARKER_COORDS[entry.slug] ?? { x: 460, y: 550 };
  const tags: string[] = [];
  if (entry.features.includes('accessible')) {
    tags.push('Accessible entrance');
  }
  if (entry.features.includes('appointment')) {
    tags.push('Online appointment');
  }
  if (entry.features.includes('parking')) {
    tags.push('Parking');
  }

  return {
    id: entry.id,
    slug: entry.slug,
    kind: 'sample-service',
    citySlug: entry.citySlug,
    cityName: entry.cityName,
    localitySlug: entry.localitySlug,
    localityName: entry.localityName,
    category: entry.category,
    categoryLabel: entry.categoryLabel,
    eyebrow: entry.categoryEyebrow,
    title: entry.name,
    areaSummary: `${entry.localityName} area, ${entry.cityName}, Andhra Pradesh · Sample placeholder`,
    summary: entry.summary,
    iconPath: entry.iconPath,
    tags: tags.length > 0 ? tags : ['Sample category attribute'],
    disclaimer:
      'Sample listing only — not a verified business. Confirm real providers before visiting.',
    x: coords.x,
    y: coords.y,
    showDefaultLabel: indexInCity < 4,
    searchKeywords: [...entry.searchKeywords, 'sample', entry.name.toLowerCase()],
    servicesLinkQuery: { city: entry.citySlug, category: entry.category },
  };
}

function mapCanonicalPlaceMarker(place: CanonicalPlaceSummary): CityMapMarkerItem {
  const city = getPilotCityBySlug(place.citySlug);
  const cityName = city?.name ?? place.citySlug;
  const localitySlug = PLACE_LOCALITY_MAP[place.slug] ?? '';
  const localityName = getLocalityBySlug(localitySlug, place.citySlug)?.name ?? place.areaLabel;
  const coords = CANONICAL_PLACE_COORDS[place.slug] ?? { x: 350, y: 450 };

  return {
    id: `place-${place.slug}`,
    slug: place.slug,
    kind: 'canonical-place',
    citySlug: place.citySlug as CityMapCitySlug,
    cityName,
    localitySlug,
    localityName,
    category: 'landmark',
    categoryLabel: place.categoryLabel,
    eyebrow: `${place.categoryLabel.toUpperCase()} · ${cityName.toUpperCase()}`,
    title: place.title,
    areaSummary: `${place.areaLabel}, ${cityName}, Andhra Pradesh`,
    summary: place.summary,
    iconPath: CATEGORY_TO_PLACE_ICON['landmark'],
    tags: [place.categoryLabel, cityName, 'Public landmark guide'],
    disclaimer: 'Illustrative map position · Confirm visiting hours and entry details directly.',
    x: coords.x,
    y: coords.y,
    showDefaultLabel: place.imageBaseName !== undefined,
    searchKeywords: [
      place.title.toLowerCase(),
      place.slug,
      place.areaLabel.toLowerCase(),
      place.categoryLabel.toLowerCase(),
      localityName.toLowerCase(),
      cityName.toLowerCase(),
      ...(city?.searchAliases ?? []),
    ],
    servicesLinkQuery: { city: place.citySlug },
  };
}

export const ALL_CITY_MAP_MARKERS: readonly CityMapMarkerItem[] = (() => {
  const markers: CityMapMarkerItem[] = [];
  for (const city of PILOT_CITIES) {
    const citySamples = SAMPLE_SERVICE_LISTINGS.filter((s) => s.citySlug === city.slug);
    citySamples.forEach((entry, idx) => markers.push(mapSampleServiceMarker(entry, idx)));

    const cityPlaces = PILOT_PLACE_SUMMARIES.filter((p) => p.citySlug === city.slug);
    cityPlaces.forEach((place) => markers.push(mapCanonicalPlaceMarker(place)));
  }
  return markers;
})();

export function resolveMapCityFromParams(params: {
  readonly cityParam: string | null;
  readonly placeParam: string | null;
  readonly serviceParam: string | null;
}): CityMapCitySlug {
  if (params.cityParam && isKnownPilotCitySlug(params.cityParam)) {
    return params.cityParam as CityMapCitySlug;
  }

  const targetSlug = params.placeParam || params.serviceParam;
  if (targetSlug) {
    const match = ALL_CITY_MAP_MARKERS.find((m) => m.slug === targetSlug);
    if (match) {
      return match.citySlug;
    }
  }

  return DEFAULT_CITY_MAP_CITY;
}

export function resolveMarkerBySlugForCity(
  slug: string | null | undefined,
  citySlug: CityMapCitySlug,
): CityMapMarkerItem | undefined {
  if (!slug) {
    return undefined;
  }
  return ALL_CITY_MAP_MARKERS.find((m) => m.slug === slug && m.citySlug === citySlug);
}

export function parseMapCategoriesParam(raw: string | null): readonly ServiceCategorySlug[] {
  if (!raw) {
    return [];
  }
  const validSlugs = new Set<ServiceCategorySlug>(SERVICE_CATEGORY_TILES.map((t) => t.slug));
  const parsed: ServiceCategorySlug[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim() as ServiceCategorySlug;
    if (validSlugs.has(trimmed) && !parsed.includes(trimmed)) {
      parsed.push(trimmed);
    }
  }
  return parsed;
}

export function isValidMapDistance(value: string | null): value is CityMapDistanceFilter {
  return CITY_MAP_DISTANCE_OPTIONS.some((o) => o.value === value);
}

export function resolveMapLocalityForCity(
  rawLocality: string | null,
  citySlug: CityMapCitySlug,
): string {
  if (!rawLocality || rawLocality === 'all') {
    return 'all';
  }
  const match = getLocalityBySlug(rawLocality, citySlug);
  return match ? match.slug : 'all';
}

export function normalizeMapSearchQuery(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function getActiveReferenceAnchor(
  citySlug: CityMapCitySlug,
  localityFilter: string,
): CityMapLocalityAnchor {
  const topology = CITY_MAP_TOPOLOGIES[citySlug];
  if (localityFilter !== 'all') {
    const match = topology.localityAnchors.find((a) => a.slug === localityFilter);
    if (match) {
      return match;
    }
  }
  return (
    topology.localityAnchors.find((a) => a.slug === topology.defaultReferenceLocalitySlug) ??
    topology.localityAnchors[0]
  );
}

export function getSchematicDistancePx(
  marker: CityMapMarkerItem,
  anchor: CityMapLocalityAnchor,
): number {
  const dx = marker.x - anchor.x;
  const dy = marker.y - anchor.y;
  return Math.hypot(dx, dy);
}

export function getIllustrativeDistanceLabel(
  marker: CityMapMarkerItem,
  anchor: CityMapLocalityAnchor,
): string {
  const dist = getSchematicDistancePx(marker, anchor);
  if (dist <= 230) {
    return `Sample corridor · ~1 km band from ${anchor.name}`;
  }
  if (dist <= 410) {
    return `Sample corridor · ~3 km band from ${anchor.name}`;
  }
  return `Sample corridor · ~5 km+ band from ${anchor.name}`;
}

export function filterMapMarkers(
  markers: readonly CityMapMarkerItem[],
  criteria: CityMapFilterCriteria,
): readonly CityMapMarkerItem[] {
  const city = criteria.city;
  const normalizedQuery = normalizeMapSearchQuery(criteria.query).toLowerCase();
  const anchor = getActiveReferenceAnchor(city, criteria.locality);
  const distanceCfg =
    CITY_MAP_DISTANCE_OPTIONS.find((o) => o.value === criteria.distance) ??
    CITY_MAP_DISTANCE_OPTIONS[3];

  return markers.filter((marker) => {
    if (marker.citySlug !== city) {
      return false;
    }

    if (marker.kind === 'canonical-place' && !criteria.layers.landmarks) {
      return false;
    }

    if (marker.kind === 'sample-service' && !criteria.layers.samples) {
      return false;
    }

    if (criteria.categories.length > 0) {
      if (marker.category === 'landmark') {
        return false;
      }
      if (!criteria.categories.includes(marker.category)) {
        return false;
      }
    }

    if (criteria.locality !== 'all' && marker.localitySlug !== criteria.locality) {
      return false;
    }

    if (
      distanceCfg.value !== 'any' &&
      getSchematicDistancePx(marker, anchor) > distanceCfg.maxSchematicPx
    ) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const haystack = [
        marker.title,
        marker.cityName,
        marker.localityName,
        marker.categoryLabel,
        marker.areaSummary,
        marker.summary,
        ...marker.searchKeywords,
      ]
        .join(' ')
        .toLowerCase();
      if (!matchesWholeSearchTerm(haystack, normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function buildMapQueryParams(params: {
  readonly city: CityMapCitySlug;
  readonly query: string;
  readonly categories: readonly ServiceCategorySlug[];
  readonly locality: string;
  readonly distance: CityMapDistanceFilter;
  readonly selectedSlug: string | null;
  readonly selectedKind: CityMapItemKind | null;
}): CityMapUrlQueryParams {
  const cleanQ = normalizeMapSearchQuery(params.query);
  const isDefaultCity = params.city === DEFAULT_CITY_MAP_CITY;

  return {
    city:
      isDefaultCity &&
      !cleanQ &&
      params.categories.length === 0 &&
      params.locality === 'all' &&
      params.distance === 'any' &&
      !params.selectedSlug
        ? null
        : params.city,
    q: cleanQ.length > 0 ? cleanQ : null,
    category: params.categories.length > 0 ? params.categories.join(',') : null,
    locality: params.locality !== 'all' ? params.locality : null,
    distance: params.distance !== 'any' ? params.distance : null,
    place:
      params.selectedSlug && params.selectedKind === 'canonical-place' ? params.selectedSlug : null,
    service:
      params.selectedSlug && params.selectedKind === 'sample-service' ? params.selectedSlug : null,
  };
}

export function getLocalitiesForMapCity(
  citySlug: CityMapCitySlug,
): readonly CanonicalLocalityRecord[] {
  return getCityLocalities(citySlug);
}
