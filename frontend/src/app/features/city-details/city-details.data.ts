import {
  CanonicalCityRecord,
  CanonicalServiceCategory,
  DestinationVisualKind,
  PILOT_PLACES,
  SERVICE_CATEGORY_TILES,
  getCityImagePaths,
  getPilotCityBySlug,
} from '../../shared/data/cities.data';

export type CityDetailsSectionId =
  'overview' | 'services' | 'popular-places' | 'neighbourhoods' | 'insights';

export interface CitySectionTab {
  readonly id: CityDetailsSectionId;
  readonly label: string;
}

export interface CityFactRow {
  readonly label: string;
  readonly value: string;
}

export interface CityPopularPlaceItem {
  readonly slug: string;
  readonly title: string;
  readonly location: string;
  readonly description: string;
  readonly note: string;
  readonly route: readonly string[];
  readonly imagePath?: string;
  readonly imageSrcset?: string;
  readonly imageSizes?: string;
  readonly imageAlt?: string;
  readonly fallbackKind: DestinationVisualKind;
  readonly fallbackKicker: string;
}

export interface CityLocalityItem {
  readonly slug: string;
  readonly eyebrow: string;
  readonly name: string;
  readonly summary: string;
}

export interface CityInsightItem {
  readonly label: string;
  readonly value: string;
}

export interface CityDetailsGuide {
  readonly canonical: CanonicalCityRecord;
  readonly breadcrumbDistrict: string;
  readonly heroEyebrow: string;
  readonly heroHeadline: string;
  readonly heroImagePath: string;
  readonly heroImageSrcset: string;
  readonly heroImageSizes: string;
  readonly heroImageAlt: string;
  readonly identitySubtitle: string;
  readonly aboutHeading: string;
  readonly aboutParagraphs: readonly string[];
  readonly goodToKnow: readonly CityFactRow[];
  readonly popularPlacesSubtitle: string;
  readonly popularPlaces: readonly CityPopularPlaceItem[];
  readonly localities: readonly CityLocalityItem[];
  readonly insights: readonly CityInsightItem[];
  readonly insightsDisclaimer: string;
}

export const CITY_DETAIL_TABS: readonly CitySectionTab[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'services', label: 'Services' },
  { id: 'popular-places', label: 'Popular places' },
  { id: 'neighbourhoods', label: 'Neighbourhoods' },
  { id: 'insights', label: 'City insights' },
];

export const CITY_SERVICE_CATEGORIES: readonly CanonicalServiceCategory[] = SERVICE_CATEGORY_TILES;

const PLACE_CARD_IMAGE_SIZES =
  '(max-width: 599px) calc(100vw - 48px), (max-width: 899px) calc(50vw - 36px), 282px';
const HERO_BANNER_IMAGE_SIZES = '(max-width: 1248px) calc(100vw - 48px), 1200px';

const INSIGHTS_DISCLAIMER =
  'Budget shown is an illustrative single-person estimate, not an official city average. Confirm local details before travel.';

function getPlaceImagePaths(baseName: string): {
  readonly thumb600: string;
  readonly srcset: string;
} {
  const thumb600 = `/assets/images/${baseName}-600w.webp`;
  const full1080 = `/assets/images/${baseName}-1080w.webp`;
  return {
    thumb600,
    srcset: `${thumb600} 600w, ${full1080} 1080w`,
  };
}

function getCanonicalPlace(slug: string) {
  const found = PILOT_PLACES.find((place) => place.slug === slug);
  if (!found) {
    throw new Error(`Missing canonical pilot place: ${slug}`);
  }
  return found;
}

interface CitySupplementaryCopy {
  readonly heroHeadline: string;
  readonly identityHighlights: string;
  readonly aboutHeading: string;
  readonly aboutParagraphs: readonly string[];
  readonly goodToKnow: readonly CityFactRow[];
  readonly popularPlaces: readonly CityPopularPlaceItem[];
  readonly localities: readonly CityLocalityItem[];
  readonly insights: readonly CityInsightItem[];
}

const CITY_SUPPLEMENTARY_COPY: Readonly<Record<string, CitySupplementaryCopy>> = {
  vijayawada: {
    heroHeadline: 'The heart of the Krishna.',
    identityHighlights: 'Riverfront  /  Culture  /  Education',
    aboutHeading: 'A city that moves with you.',
    aboutParagraphs: [
      'Set on the banks of the Krishna River, Vijayawada brings together cultural heritage, thriving commerce and the energy of a growing urban centre. From the iconic Prakasam Barrage to bustling MG Road, everyday life here is always connected.',
      'Whether you’re arriving for college, starting a new role or visiting for a weekend, find the essentials and experiences that make settling in easier.',
    ],
    goodToKnow: [
      { label: 'Best time to visit', value: 'November – February' },
      { label: 'Languages', value: 'Telugu, English' },
      { label: 'Getting around', value: 'City buses, autos, cabs' },
      { label: 'Main rail hub', value: 'Vijayawada Junction' },
    ],
    popularPlaces: [
      (() => {
        const place = getCanonicalPlace('prakasam-barrage');
        const images = getCityImagePaths('vijayawada');
        return {
          slug: place.slug,
          title: place.title,
          location: 'Krishna riverfront',
          description: 'Landmark · Best at sunset',
          note: 'Free entry · Outdoor',
          route: place.route,
          imagePath: images.thumb600,
          imageSrcset: images.srcset,
          imageSizes: PLACE_CARD_IMAGE_SIZES,
          imageAlt: 'Prakasam Barrage spanning the Krishna River at golden hour in Vijayawada',
          fallbackKind: 'landmark',
          fallbackKicker: 'RIVERFRONT LANDMARK',
        };
      })(),
      (() => {
        const images = getPlaceImagePaths('place-kanaka-durga-temple');
        return {
          slug: 'kanaka-durga-temple',
          title: 'Kanaka Durga Temple',
          location: 'Indrakeeladri Hill',
          description: 'Spiritual · City views',
          note: 'Check visiting hours',
          route: ['/places', 'kanaka-durga-temple'],
          imagePath: images.thumb600,
          imageSrcset: images.srcset,
          imageSizes: PLACE_CARD_IMAGE_SIZES,
          imageAlt: 'Sri Kanaka Durga Temple perched on Indrakeeladri Hill overlooking Vijayawada',
          fallbackKind: 'spiritual',
          fallbackKicker: 'HILLTOP SHRINE',
        };
      })(),
      (() => {
        const images = getPlaceImagePaths('place-bhavani-island');
        return {
          slug: 'bhavani-island',
          title: 'Bhavani Island',
          location: 'Krishna River',
          description: 'Nature · A slower afternoon',
          note: 'Check ferry availability',
          route: ['/places', 'bhavani-island'],
          imagePath: images.thumb600,
          imageSrcset: images.srcset,
          imageSizes: PLACE_CARD_IMAGE_SIZES,
          imageAlt: 'Green shoreline and boat approach toward Bhavani Island on the Krishna River',
          fallbackKind: 'beach',
          fallbackKicker: 'RIVER ISLAND',
        };
      })(),
      (() => {
        const images = getPlaceImagePaths('place-undavalli-caves');
        return {
          slug: 'undavalli-caves',
          title: 'Undavalli Caves',
          location: 'Near Vijayawada',
          description: 'Heritage · Rock-cut architecture',
          note: 'Check visiting hours',
          route: ['/places', 'undavalli-caves'],
          imagePath: images.thumb600,
          imageSrcset: images.srcset,
          imageSizes: PLACE_CARD_IMAGE_SIZES,
          imageAlt: 'Multi-storey rock-cut Undavalli Caves facade surrounded by lawns',
          fallbackKind: 'heritage',
          fallbackKicker: 'ROCK-CUT HERITAGE',
        };
      })(),
    ],
    localities: [
      {
        slug: 'benz-circle',
        eyebrow: 'WELL CONNECTED',
        name: 'Benz Circle',
        summary: 'Shopping, dining and easy city access.',
      },
      {
        slug: 'patamata',
        eyebrow: 'EVERYDAY CONVENIENCE',
        name: 'Patamata',
        summary: 'Residential streets, schools and essentials.',
      },
      {
        slug: 'governorpet',
        eyebrow: 'CITY CENTRE',
        name: 'Governorpet',
        summary: 'Markets, transport and established commerce.',
      },
    ],
    insights: [
      { label: 'Connected by', value: 'Rail, road & air' },
      { label: 'City character', value: 'Riverside & urban' },
      { label: 'Ideal for', value: 'Study, work & culture' },
      { label: 'Planning estimate', value: '₹16.5k / month' },
    ],
  },
  visakhapatnam: {
    heroHeadline: 'Where hills meet the sea.',
    identityHighlights: 'Coastline  /  Universities  /  Industry',
    aboutHeading: 'A coastal city with room to grow.',
    aboutParagraphs: [
      'Framed between the Eastern Ghats and the Bay of Bengal, Visakhapatnam pairs scenic coastal promenades with major educational campuses, healthcare hubs and port-led industry.',
      'Whether relocating for university, coastal work opportunities or an extended stay, neighbourhoods stretch smoothly from established central blocks to emerging northern corridors.',
    ],
    goodToKnow: [
      { label: 'Best time to visit', value: 'October – March' },
      { label: 'Languages', value: 'Telugu, English' },
      { label: 'Getting around', value: 'City buses, autos, cabs' },
      { label: 'Main rail hub', value: 'Visakhapatnam Junction' },
    ],
    popularPlaces: [
      (() => {
        const place = getCanonicalPlace('rk-beach');
        const images = getCityImagePaths('visakhapatnam');
        return {
          slug: place.slug,
          title: place.title,
          location: 'Beach Road',
          description: 'Coastal · Morning walks and sea breeze',
          note: 'Free entry · Outdoor',
          route: place.route,
          imagePath: images.thumb600,
          imageSrcset: images.srcset,
          imageSizes: PLACE_CARD_IMAGE_SIZES,
          imageAlt: 'Visakhapatnam coastline along RK Beach overlooking the Bay of Bengal',
          fallbackKind: 'beach',
          fallbackKicker: 'COASTAL PROMENADE',
        };
      })(),
      {
        slug: 'kailasagiri',
        title: 'Kailasagiri Hilltop',
        location: 'Eastern Ghats',
        description: 'Scenic · Panoramic bay outlook',
        note: 'Check ropeway & hours',
        route: ['/places', 'kailasagiri'],
        fallbackKind: 'landmark',
        fallbackKicker: 'HILLTOP VIEWPOINT',
      },
      {
        slug: 'rushikonda-beach',
        title: 'Rushikonda Beach',
        location: 'Northern coast',
        description: 'Coastline · Quiet shoreline and palms',
        note: 'Public beach access',
        route: ['/places', 'rushikonda-beach'],
        fallbackKind: 'beach',
        fallbackKicker: 'BAY SHORELINE',
      },
      {
        slug: 'simhachalam-temple',
        title: 'Simhachalam Temple',
        location: 'Simhachalam Hills',
        description: 'Heritage · Hilltop stone shrine',
        note: 'Check visiting hours',
        route: ['/places', 'simhachalam-temple'],
        fallbackKind: 'spiritual',
        fallbackKicker: 'HILL SHRINE',
      },
    ],
    localities: [
      {
        slug: 'mvp-colony',
        eyebrow: 'COASTAL RESIDENTIAL',
        name: 'MVP Colony',
        summary: 'Walkable blocks near Beach Road, parks and daily stores.',
      },
      {
        slug: 'madhurawada',
        eyebrow: 'CAMPUS CORRIDOR',
        name: 'Madhurawada',
        summary: 'Growing residential pockets near tech hubs and colleges.',
      },
      {
        slug: 'dwaraka-nagar',
        eyebrow: 'TRANSIT HUB',
        name: 'Dwaraka Nagar',
        summary: 'Central access to main bus corridors, clinics and markets.',
      },
    ],
    insights: [
      { label: 'Connected by', value: 'Rail, highway & port' },
      { label: 'City character', value: 'Coastal & hillside' },
      { label: 'Ideal for', value: 'Coastal life & tech study' },
      { label: 'Planning estimate', value: '₹17.5k / month' },
    ],
  },
  guntur: {
    heroHeadline: 'Grounded in learning and craft.',
    identityHighlights: 'Universities  /  Heritage  /  Commerce',
    aboutHeading: 'Steeped in heritage, built for study.',
    aboutParagraphs: [
      'Positioned close to historic Amaravati and the Vijayawada urban corridor, Guntur combines long-standing educational institutions with vibrant agricultural trade and approachable neighbourhoods.',
      'From tree-lined academic zones to busy commercial streets, the city offers practical day-to-day living for students, families and researchers.',
    ],
    goodToKnow: [
      { label: 'Best time to visit', value: 'November – February' },
      { label: 'Languages', value: 'Telugu, English' },
      { label: 'Getting around', value: 'City buses, autos, rail' },
      { label: 'Main rail hub', value: 'Guntur Junction' },
    ],
    popularPlaces: [
      (() => {
        const place = getCanonicalPlace('amaravati-stupa');
        const images = getCityImagePaths('guntur');
        return {
          slug: place.slug,
          title: place.title,
          location: 'Amaravati',
          description: 'Heritage · Ancient Buddhist monument',
          note: 'Check museum hours',
          route: place.route,
          imagePath: images.thumb600,
          imageSrcset: images.srcset,
          imageSizes: PLACE_CARD_IMAGE_SIZES,
          imageAlt: 'Historic Amaravati Maha Stupa surrounded by open green lawns near Guntur',
          fallbackKind: 'heritage',
          fallbackKicker: 'ANCIENT HERITAGE',
        };
      })(),
      {
        slug: 'uppalapadu-sanctuary',
        title: 'Uppalapadu Bird Sanctuary',
        location: 'Near Guntur',
        description: 'Nature · Seasonal waterbird habitat',
        note: 'Seasonal mornings',
        route: ['/places', 'uppalapadu-sanctuary'],
        fallbackKind: 'beach',
        fallbackKicker: 'WETLAND HABITAT',
      },
      {
        slug: 'kondaveedu-fort',
        title: 'Kondaveedu Fort',
        location: 'Kondaveedu Hills',
        description: 'Heritage · Hilltop fort trails',
        note: 'Daylight visits',
        route: ['/places', 'kondaveedu-fort'],
        fallbackKind: 'landmark',
        fallbackKicker: 'HILLTOP FORT',
      },
      {
        slug: 'gandhi-park-guntur',
        title: 'Gandhi Park',
        location: 'Central Guntur',
        description: 'Community · Evening walkways & greenery',
        note: 'Public park hours',
        route: ['/places', 'gandhi-park-guntur'],
        fallbackKind: 'landmark',
        fallbackKicker: 'CITY GARDEN',
      },
    ],
    localities: [
      {
        slug: 'brodipet',
        eyebrow: 'STUDENT & RETAIL',
        name: 'Brodipet',
        summary: 'Bookshops, coaching centres, cafés and bus connectivity.',
      },
      {
        slug: 'lakshmipuram',
        eyebrow: 'RESIDENTIAL HUB',
        name: 'Lakshmipuram',
        summary: 'Quiet avenues, clinics, grocery stores and dining spots.',
      },
      {
        slug: 'arundelpet',
        eyebrow: 'CENTRAL ACCESS',
        name: 'Arundelpet',
        summary: 'Established commercial lanes close to station roads.',
      },
    ],
    insights: [
      { label: 'Connected by', value: 'Rail & national highways' },
      { label: 'City character', value: 'Academic & heritage' },
      { label: 'Ideal for', value: 'Students & quiet living' },
      { label: 'Planning estimate', value: '₹14.5k / month' },
    ],
  },
  tirupati: {
    heroHeadline: 'Sacred hills and calm beginnings.',
    identityHighlights: 'Spirituality  /  Hills  /  Education',
    aboutHeading: 'Where devotion meets steady growth.',
    aboutParagraphs: [
      'Nestled along the foothills of the Seshachalam range, Tirupati welcomes millions of pilgrims alongside a thriving community of university campuses and residential layouts.',
      'Beyond the temple corridors, students and residents benefit from clean foothill neighbourhoods, healthcare facilities and convenient rail connections across southern India.',
    ],
    goodToKnow: [
      { label: 'Best time to visit', value: 'September – February' },
      { label: 'Languages', value: 'Telugu, Tamil, English' },
      { label: 'Getting around', value: 'Buses, autos, cabs' },
      { label: 'Main rail hub', value: 'Tirupati Railway Station' },
    ],
    popularPlaces: [
      (() => {
        const place = getCanonicalPlace('tirumala-hills');
        const images = getCityImagePaths('tirupati');
        return {
          slug: place.slug,
          title: place.title,
          location: 'Seshachalam Range',
          description: 'Spiritual · Foremost hillside pilgrimage town',
          note: 'Plan queue schedule',
          route: place.route,
          imagePath: images.thumb600,
          imageSrcset: images.srcset,
          imageSizes: PLACE_CARD_IMAGE_SIZES,
          imageAlt: 'Tirupati temple gateway framed by green Tirumala hills',
          fallbackKind: 'spiritual',
          fallbackKicker: 'SACRED HILLS',
        };
      })(),
      {
        slug: 'kapila-theertham',
        title: 'Kapila Theertham',
        location: 'Tirumala foothills',
        description: 'Spiritual · Foothill shrine & seasonal falls',
        note: 'Check visiting hours',
        route: ['/places', 'kapila-theertham'],
        fallbackKind: 'spiritual',
        fallbackKicker: 'FOOTHILL SHRINE',
      },
      {
        slug: 'chandragiri-fort',
        title: 'Chandragiri Fort',
        location: 'Near Tirupati',
        description: 'Heritage · Vijayanagara-era palace complex',
        note: 'Check visiting hours',
        route: ['/places', 'chandragiri-fort'],
        fallbackKind: 'heritage',
        fallbackKicker: 'HISTORIC FORT',
      },
      {
        slug: 'sv-zoological-park',
        title: 'SV Zoological Park',
        location: 'Foothill corridor',
        description: 'Nature · Forested parklands & trails',
        note: 'Check park schedule',
        route: ['/places', 'sv-zoological-park'],
        fallbackKind: 'landmark',
        fallbackKicker: 'NATURE PARK',
      },
    ],
    localities: [
      {
        slug: 'tiruchanur-road',
        eyebrow: 'TRANSIT CORRIDOR',
        name: 'Tiruchanur Road',
        summary: 'Direct access to pilgrim stays, transit links and dining.',
      },
      {
        slug: 'alipiri',
        eyebrow: 'FOOTHILL ACCESS',
        name: 'Alipiri',
        summary: 'Gateway to Tirumala steps, serene lanes and nearby colleges.',
      },
      {
        slug: 'balaji-colony',
        eyebrow: 'STUDENT & FAMILY',
        name: 'Balaji Colony',
        summary: 'Established residential blocks with markets and clinics.',
      },
    ],
    insights: [
      { label: 'Connected by', value: 'Rail, road & regional air' },
      { label: 'City character', value: 'Foothill & devotional' },
      { label: 'Ideal for', value: 'Pilgrimage & campuses' },
      { label: 'Planning estimate', value: '₹15k / month' },
    ],
  },
};

export function getCityDetailsGuide(slug: string | null | undefined): CityDetailsGuide | null {
  const canonical = getPilotCityBySlug(slug);
  if (!canonical) {
    return null;
  }

  const copy = CITY_SUPPLEMENTARY_COPY[canonical.slug];
  if (!copy) {
    return null;
  }

  const heroImages = getCityImagePaths(canonical.slug);

  return {
    canonical,
    breadcrumbDistrict: 'Andhra Pradesh',
    heroEyebrow: `${canonical.name.toUpperCase()} · ANDHRA PRADESH`,
    heroHeadline: copy.heroHeadline,
    heroImagePath: heroImages.full1080,
    heroImageSrcset: heroImages.srcset,
    heroImageSizes: HERO_BANNER_IMAGE_SIZES,
    heroImageAlt: canonical.imageAlt,
    identitySubtitle: `${canonical.district.replace(' · Andhra Pradesh', ', Andhra Pradesh')}   ·   ${copy.identityHighlights}`,
    aboutHeading: copy.aboutHeading,
    aboutParagraphs: copy.aboutParagraphs,
    goodToKnow: copy.goodToKnow,
    popularPlacesSubtitle: `A few places to begin your ${canonical.name} story.`,
    popularPlaces: copy.popularPlaces,
    localities: copy.localities,
    insights: copy.insights,
    insightsDisclaimer: INSIGHTS_DISCLAIMER,
  };
}
