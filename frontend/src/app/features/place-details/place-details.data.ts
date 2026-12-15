import {
  CanonicalLocalityRecord,
  PILOT_PLACE_SUMMARIES,
  getCanonicalPlaceSummary,
  getCityImagePaths,
  getCityLocalities,
  getPilotCityBySlug,
} from '../../shared/data/cities.data';
import {
  SAMPLE_SERVICE_LISTINGS,
  ServiceDirectoryEntry,
} from '../services-directory/services-directory.data';

export type PlaceRecordKind = 'canonical-place' | 'sample-service-preview';
export type PlaceSectionId = 'overview' | 'facilities' | 'location' | 'reviews';

export interface PlaceSectionTab {
  readonly id: PlaceSectionId;
  readonly label: string;
}

export interface PlaceFacilityTile {
  readonly title: string;
  readonly description: string;
}

export interface PlaceNearbyLink {
  readonly title: string;
  readonly meta: string;
  readonly iconPath: string;
  readonly route: readonly string[];
  readonly queryParams?: Readonly<Record<string, string>>;
}

export interface PlaceAtAGlanceItem {
  readonly label: string;
  readonly value: string;
}

export interface PlaceGallerySlide {
  readonly id: string;
  readonly title: string;
  readonly caption: string;
  readonly imagePath?: string;
  readonly imageSrcset?: string;
  readonly imageAlt?: string;
}

export interface PlaceDetailsRecord {
  readonly slug: string;
  readonly recordKind: PlaceRecordKind;
  readonly citySlug: string;
  readonly cityName: string;
  readonly categorySlug: string;
  readonly categoryBreadcrumbLabel: string;
  readonly eyebrow: string;
  readonly name: string;
  readonly locationSubtitle: string;
  readonly verificationBadge: string;
  readonly lastVerifiedLabel: string;
  readonly statusContextLabel: string;
  readonly galleryCaption: string;
  readonly heroSlide: PlaceGallerySlide;
  readonly secondarySlides: readonly [PlaceGallerySlide, PlaceGallerySlide];
  readonly overviewParagraphs: readonly string[];
  readonly guidanceTitle: string;
  readonly guidanceBody: string;
  readonly facilitiesSubtitle: string;
  readonly facilities: readonly PlaceFacilityTile[];
  readonly addressSummary: string;
  readonly localities: readonly CanonicalLocalityRecord[];
  readonly mapFootnote: string;
  readonly nearbyItems: readonly PlaceNearbyLink[];
  readonly reviewsDisclosure: string;
  readonly reviewsSafetyNote: string;
  readonly atAGlanceRows: readonly PlaceAtAGlanceItem[];
  readonly primaryServicesRoute: readonly string[];
  readonly primaryServicesQueryParams: Readonly<Record<string, string>>;
  readonly mapRouteQueryParams: Readonly<Record<string, string>>;
  readonly compareQueryParams: Readonly<Record<string, string>>;
  readonly sidebarDetailsFootnote: string;
  readonly scheduleRows: readonly PlaceAtAGlanceItem[];
  readonly scheduleFootnote: string;
  readonly sourceName: string;
  readonly sourceNote: string;
}

export const PLACE_SECTION_TABS: readonly PlaceSectionTab[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'location', label: 'Location' },
  { id: 'reviews', label: 'Reviews' },
];

function getHeroImagesForBase(baseName: string): {
  readonly full1080: string;
  readonly thumb600: string;
  readonly srcset: string;
} {
  const thumb600 = `/assets/images/${baseName}-600w.webp`;
  const full1080 = `/assets/images/${baseName}-1080w.webp`;
  return {
    full1080,
    thumb600,
    srcset: `${thumb600} 600w, ${full1080} 1080w`,
  };
}

function buildCanonicalPlaceRecord(slug: string): PlaceDetailsRecord | null {
  const place = getCanonicalPlaceSummary(slug);
  if (!place) {
    return null;
  }

  const city = getPilotCityBySlug(place.citySlug);
  const cityName = city?.name ?? place.citySlug;
  const districtText = city?.district ?? `${cityName} district · Andhra Pradesh`;
  const localities = getCityLocalities(place.citySlug);
  const primaryImages = place.imageBaseName ? getHeroImagesForBase(place.imageBaseName) : null;
  const cityFallbackImages = getCityImagePaths(place.citySlug);

  const otherCityPlaces = PILOT_PLACE_SUMMARIES.filter(
    (other) => other.citySlug === place.citySlug && other.slug !== place.slug,
  ).slice(0, 2);

  const nearbyItems: PlaceNearbyLink[] = [
    ...otherCityPlaces.map((other) => ({
      title: other.title,
      meta: `${other.categoryLabel} · ${other.areaLabel} (${cityName})`,
      iconPath: '/assets/icons/location-pin.svg',
      route: ['/places', other.slug] as const,
    })),
    {
      title: `Explore ${cityName} transport & hubs`,
      meta: 'Services directory · Local transit category sample',
      iconPath: '/assets/icons/category-transport.svg',
      route: ['/services'],
      queryParams: { city: place.citySlug, category: 'transport' },
    },
  ];

  const heroSlide: PlaceGallerySlide = primaryImages
    ? {
        id: 'primary',
        title: place.title,
        caption: place.imageAlt ?? `${place.title} in ${cityName}`,
        imagePath: primaryImages.full1080,
        imageSrcset: primaryImages.srcset,
        imageAlt: place.imageAlt ?? `${place.title} view in ${cityName}`,
      }
    : {
        id: 'primary',
        title: place.title,
        caption: `${place.categoryLabel} highlight in ${cityName}. Dedicated place photography will load once verified media is connected.`,
      };

  const secondarySlides: readonly [PlaceGallerySlide, PlaceGallerySlide] = [
    {
      id: 'city-context',
      title: `${cityName} context`,
      caption: `${cityName} · ${place.areaLabel}`,
      imagePath: cityFallbackImages.thumb600,
      imageSrcset: cityFallbackImages.srcset,
      imageAlt: city?.imageAlt ?? `${cityName} overview landscape`,
    },
    {
      id: 'planning-summary',
      title: 'Visitor planning context',
      caption: `${place.categoryLabel} · ${place.note}`,
    },
  ];

  return {
    slug: place.slug,
    recordKind: 'canonical-place',
    citySlug: place.citySlug,
    cityName,
    categorySlug: 'government',
    categoryBreadcrumbLabel: 'Places',
    eyebrow: `${place.categoryLabel.toUpperCase()} · ${cityName.toUpperCase()}`,
    name: place.title,
    locationSubtitle: `${place.areaLabel} · ${districtText}`,
    verificationBadge: 'CitySphere verification pending',
    lastVerifiedLabel: 'Last verified: — Not yet verified',
    statusContextLabel: 'Pilot place guide · Sample planning info',
    galleryCaption: primaryImages
      ? `Pilot visual gallery · Supplementary preview tiles represent regional context around ${cityName}.`
      : `Illustrative preview composition · Dedicated photographs for ${place.title} are not yet connected.`,
    heroSlide,
    secondarySlides,
    overviewParagraphs: [
      `${place.summary} Located around the ${place.areaLabel} zone of ${cityName}, it serves as an anchor destination highlighted on CitySphere's pilot city guide.`,
      `Use this guide to review area context, nearby neighbourhoods, and connected city services. Confirm official access, entry timings, and travel routes directly before planning your visit.`,
    ],
    guidanceTitle: 'Plan your visit with confidence',
    guidanceBody:
      'Confirm opening schedules, seasonal conditions, and entry permissions directly with local authorities. CitySphere does not display live crowd or booking status.',
    facilitiesSubtitle:
      'Illustrative visitor checklist examples — confirm on-site amenities and accessibility directly.',
    facilities: [
      {
        title: 'Public access & approach',
        description: `Reachable via ${cityName} urban corridors; verify local approach signage.`,
      },
      {
        title: 'Accessibility check',
        description: 'Confirm step-free paths, ramps, or seating directly before arrival.',
      },
      {
        title: 'Seasonal planning',
        description: place.note,
      },
      {
        title: 'Transit connections',
        description: 'Check nearby city bus stops, auto stands, or regional rail links.',
      },
      {
        title: 'Visitor amenities',
        description: 'Confirm drinking water, restrooms, and shade availability on site.',
      },
      {
        title: 'Nearby city services',
        description: `Browse hospitals, dining, and stays across ${cityName} in the Services Directory.`,
      },
    ],
    addressSummary: `${place.areaLabel}, ${cityName}, Andhra Pradesh (confirm exact entrance route directly before travelling).`,
    localities,
    mapFootnote:
      'Illustrative schematic location preview for interface planning only — not live GPS routing.',
    nearbyItems,
    reviewsDisclosure:
      'No verified reviews yet. CitySphere does not invent star scores or fabricated testimonials during preview.',
    reviewsSafetyNote:
      'Always verify local travel advisories, seasonal weather, and official venue notices before your trip.',
    atAGlanceRows: [
      { label: 'Area & city', value: `${place.areaLabel}, ${cityName}, Andhra Pradesh` },
      { label: 'Category', value: `${place.categoryLabel} · Pilot place` },
      { label: 'Contact & website', value: 'Confirm official source · Not listed in preview' },
      { label: 'Verification status', value: 'Pending CitySphere verification' },
      { label: 'Last verified date', value: '— Not yet verified' },
    ],
    primaryServicesRoute: ['/services'],
    primaryServicesQueryParams: { city: place.citySlug },
    mapRouteQueryParams: { city: place.citySlug, place: place.slug },
    compareQueryParams: { cities: place.citySlug },
    sidebarDetailsFootnote:
      'Place metadata shown is illustrative pilot information and is not independently verified by CitySphere.',
    scheduleRows: [
      { label: 'Visiting schedule', value: 'Confirm directly' },
      {
        label: 'Seasonal guidance',
        value: city?.slug === 'visakhapatnam' ? 'Oct – Mar' : 'Nov – Feb',
      },
      { label: 'Live availability', value: 'Not connected' },
    ],
    scheduleFootnote:
      'Schedules, entry passes, and seasonal closures vary; verify officially before travel.',
    sourceName: `CitySphere Pilot Guide · ${cityName}`,
    sourceNote: 'Static pilot dataset — pending verified backend integration',
  };
}

function buildSampleServicePreviewRecord(entry: ServiceDirectoryEntry): PlaceDetailsRecord {
  const city = getPilotCityBySlug(entry.citySlug);
  const localities = getCityLocalities(entry.citySlug);
  const cityFallbackImages = getCityImagePaths(entry.citySlug);

  return {
    slug: entry.slug,
    recordKind: 'sample-service-preview',
    citySlug: entry.citySlug,
    cityName: entry.cityName,
    categorySlug: entry.category,
    categoryBreadcrumbLabel: entry.categoryLabel,
    eyebrow: `SAMPLE SERVICE PREVIEW · ${entry.categoryLabel.toUpperCase()}`,
    name: entry.name,
    locationSubtitle: `${entry.localityName} · ${entry.cityName}, Andhra Pradesh · Sample directory entry`,
    verificationBadge: 'Sample service preview · Not a verified business',
    lastVerifiedLabel: 'Last verified: — Placeholder directory entry',
    statusContextLabel: 'Illustrative category record · Confirm real providers locally',
    galleryCaption:
      'Illustrative visual preview · Category sample entries do not include business photographs.',
    heroSlide: {
      id: 'primary',
      title: entry.name,
      caption: `Sample placeholder for ${entry.categoryLabel} services around ${entry.localityName}, ${entry.cityName}.`,
    },
    secondarySlides: [
      {
        id: 'city-context',
        title: `${entry.cityName} context`,
        caption: `${entry.localityName} · ${entry.cityName}`,
        imagePath: cityFallbackImages.thumb600,
        imageSrcset: cityFallbackImages.srcset,
        imageAlt: city?.imageAlt ?? `${entry.cityName} context image`,
      },
      {
        id: 'directory-category',
        title: `${entry.categoryLabel} category`,
        caption: entry.summary,
      },
    ],
    overviewParagraphs: [
      `${entry.name} is an illustrative sample entry representing the ${entry.categoryLabel} category around ${entry.localityName} in ${entry.cityName}. It is provided solely to demonstrate CitySphere's directory-to-detail flow.`,
      `This placeholder record is not an official business listing. Once the CitySphere directory API connects verified provider data, confirmed addresses, helplines, and service details will appear here.`,
    ],
    guidanceTitle: 'Sample directory entry — confirm real providers directly',
    guidanceBody:
      'CitySphere does not fabricate business names, addresses, phone numbers, fees, or ratings. Verify real service providers, timings, and eligibility directly before visiting.',
    facilitiesSubtitle:
      'Illustrative directory attributes matched in preview filters — confirm directly with real providers.',
    facilities: [
      {
        title: 'Category scope',
        description: `${entry.categoryLabel} directory category in ${entry.cityName}.`,
      },
      {
        title: 'Locality focus',
        description: `Represents sample listings around ${entry.localityName}.`,
      },
      {
        title: 'Accessible entrance (sample filter)',
        description: entry.features.includes('accessible')
          ? 'Included in sample accessible filter set; verify real premises directly.'
          : 'Not tagged in this sample filter preview.',
      },
      {
        title: 'Online appointment (sample filter)',
        description: entry.features.includes('appointment')
          ? 'Included in sample appointment filter set; verify booking steps directly.'
          : 'Not tagged in this sample filter preview.',
      },
      {
        title: 'Parking (sample filter)',
        description: entry.features.includes('parking')
          ? 'Included in sample parking filter set; verify on-site parking directly.'
          : 'Not tagged in this sample filter preview.',
      },
      {
        title: 'Provider confirmation',
        description:
          'Contact an official local provider for schedules, fees, and current capacity.',
      },
    ],
    addressSummary: `${entry.localityName}, ${entry.cityName}, Andhra Pradesh · Sample placeholder area only (no street address fabricated).`,
    localities,
    mapFootnote:
      'Illustrative schematic area preview — represents the locality corridor, not a specific verified building.',
    nearbyItems: [
      {
        title: `Browse all ${entry.categoryLabel} in ${entry.cityName}`,
        meta: `Services directory · Filtered to ${entry.cityName}`,
        iconPath: entry.iconPath,
        route: ['/services'],
        queryParams: { city: entry.citySlug, category: entry.category },
      },
      {
        title: `Browse ${entry.localityName} services`,
        meta: `Locality filter · ${entry.localityName}, ${entry.cityName}`,
        iconPath: '/assets/icons/location-pin.svg',
        route: ['/services'],
        queryParams: { city: entry.citySlug, locality: entry.localitySlug },
      },
      {
        title: `Open ${entry.cityName} city guide`,
        meta: 'City details · Overview, places & neighbourhoods',
        iconPath: '/assets/icons/category-transport.svg',
        route: ['/cities', entry.citySlug],
      },
    ],
    reviewsDisclosure:
      'Reviews and star ratings are disabled for illustrative sample directory records.',
    reviewsSafetyNote:
      'For urgent medical, educational, housing, or civic needs, verify directly with an accredited local provider.',
    atAGlanceRows: [
      { label: 'Record type', value: 'Illustrative service category sample' },
      { label: 'Area & city', value: `${entry.localityName}, ${entry.cityName}` },
      { label: 'Category', value: entry.categoryLabel },
      { label: 'Verification status', value: 'Sample entry — not a verified provider' },
      { label: 'Contact & website', value: 'Not listed on prototype placeholders' },
    ],
    primaryServicesRoute: ['/services'],
    primaryServicesQueryParams: { city: entry.citySlug, category: entry.category },
    mapRouteQueryParams: { city: entry.citySlug, service: entry.slug },
    compareQueryParams: { cities: entry.citySlug },
    sidebarDetailsFootnote:
      'Sample preview metadata generated from the Phase 4.4 Services Directory catalogue.',
    scheduleRows: [
      { label: 'Schedule data', value: 'Not fabricated in preview' },
      { label: 'Confirmation', value: 'Contact real provider directly' },
      { label: 'Live status', value: 'Backend integration pending' },
    ],
    scheduleFootnote: 'Provider hours vary by facility; verify directly before travelling.',
    sourceName: 'CitySphere Sample Directory Catalogue',
    sourceNote: 'Non-fabricated prototype category preview — no external provider feed connected',
  };
}

export function getPlaceDetailsRecord(slug: string | null | undefined): PlaceDetailsRecord | null {
  if (!slug) {
    return null;
  }

  const canonical = buildCanonicalPlaceRecord(slug);
  if (canonical) {
    return canonical;
  }

  const sampleService = SAMPLE_SERVICE_LISTINGS.find((entry) => entry.slug === slug);
  if (sampleService) {
    return buildSampleServicePreviewRecord(sampleService);
  }

  return null;
}
