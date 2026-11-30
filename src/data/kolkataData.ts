import type {
  AffinityId,
  DepartureId,
  Eatery,
  EmbarkationId,
  FieldMemory,
  MapLandmark,
  RouteTrail,
} from '../types/gazette';

export const ASSETS = {
  howrahBridge: '/src/assets/images/howrah_bridge_sunrise_1796027698949.jpg',
  yellowTaxi: '/src/assets/images/yellow_ambassador_taxi_1796027700497.jpg',
  victoriaMemorial: '/src/assets/images/victoria_memorial_dome_1796027700062.jpg',
  coffeeHouse: '/src/assets/images/indian_coffee_house_1796027702063.jpg',
  paramountSherbet: '/src/assets/images/paramount_daab_sherbet_1796027700774.jpg',
  dilkhushaCutlet: '/src/assets/images/dilkhusha_kabiraji_cutlet_1796027701998.jpg',
} as const;

export const DEPARTURE_OPTIONS: Array<{
  id: DepartureId;
  label: string;
  shortName: string;
  coords: [number, number];
}> = [
  {
    id: 'park-street',
    label: 'Park Street (Flurys Corner)',
    shortName: 'Park Street',
    coords: [420, 540],
  },
  {
    id: 'howrah',
    label: 'Howrah Station (Heritage Platform)',
    shortName: 'Howrah Jetty',
    coords: [145, 315],
  },
  {
    id: 'college-street',
    label: 'College Street (Book District)',
    shortName: 'College Street',
    coords: [470, 330],
  },
  {
    id: 'victoria',
    label: 'Victoria Memorial North Gate',
    shortName: 'Victoria North Gate',
    coords: [340, 600],
  },
  {
    id: 'kumartuli',
    label: 'Kumartuli Ghat (Riverfront)',
    shortName: 'Kumartuli Ghat',
    coords: [270, 100],
  },
];

export const EMBARKATION_OPTIONS: Array<{
  id: EmbarkationId;
  label: string;
  startMinutes: number;
  moodLabel: string;
}> = [
  {
    id: '0930',
    label: '09:30 AM · Morning Golden Hour',
    startMinutes: 9 * 60 + 30,
    moodLabel: 'Morning Golden Hour',
  },
  {
    id: '0630',
    label: '06:30 AM · Dawn River Whispers',
    startMinutes: 6 * 60 + 30,
    moodLabel: 'Dawn River Whispers',
  },
  {
    id: '1400',
    label: '02:00 PM · Post-Meridian Siesta & Tea',
    startMinutes: 14 * 60,
    moodLabel: 'Post-Meridian Tea',
  },
  {
    id: '1730',
    label: '05:30 PM · Twilight Lanterns & Ghats',
    startMinutes: 17 * 60 + 30,
    moodLabel: 'Twilight Lanterns',
  },
];

export const AFFINITY_OPTIONS: Array<{
  id: AffinityId;
  label: string;
  activeClass: string;
}> = [
  {
    id: 'colonial-architecture',
    label: 'Colonial Architecture',
    activeClass: 'bg-[#ac3320] text-white border-[#ac3320]',
  },
  {
    id: 'yellow-taxi',
    label: 'Classic Yellow Taxi',
    activeClass: 'bg-[#f5b014] text-[#271900] border-[#d99b0e] font-semibold',
  },
  {
    id: 'river-sunrise',
    label: 'Hooghly River Sunrise',
    activeClass: 'bg-[#2b6cb0] text-white border-[#2b6cb0]',
  },
  {
    id: 'bohemian-adda',
    label: 'Bohemian Cafes & Adda',
    activeClass: 'bg-[#256a51] text-white border-[#256a51]',
  },
  {
    id: 'literary-bookstalls',
    label: 'Literary Bookstalls',
    activeClass: 'bg-[#7d5700] text-white border-[#7d5700]',
  },
];

export const TRIAD_VIGNETTES = [
  {
    id: 'vignette-howrah',
    image: ASSETS.howrahBridge,
    alt: 'Howrah Bridge sunrise over Hooghly River',
    kicker: 'Dawn Cerulean & River Mist',
    title: 'Hooghly River at Sunrise',
    meta: 'Howrah Cantilever Span · Est. 1943',
    targetTrailId: 'dawn-river-circuit',
  },
  {
    id: 'vignette-taxi',
    image: ASSETS.yellowTaxi,
    alt: 'Kolkata Yellow Ambassador Taxi on Central Calcutta avenue',
    kicker: 'Chrome Taxi-Yellow',
    title: 'Classic Yellow Ambassador',
    meta: 'Reg. WB01B1968 · Red-Brick Facades',
    targetTrailId: 'boi-para-ghat',
  },
  {
    id: 'vignette-victoria',
    image: ASSETS.victoriaMemorial,
    alt: 'Victoria Memorial white Makrana marble dome above Maidan lawns',
    kicker: 'Makrana Marble & Maidan',
    title: 'Victoria Memorial Dome',
    meta: 'Indo-Saracenic Revival · Queens Way',
    targetTrailId: 'victorian-maidan',
  },
];

export const CURATED_TRAILS: RouteTrail[] = [
  {
    id: 'boi-para-ghat',
    dossierNumber: 'Route Dossier No. 04',
    archiveSource: 'Verified by Royal Asiatic Society Archives',
    title: 'The North Calcutta Boi-Para & River Ghat Passage',
    subtitle: 'Heritage Tramways · Bookstalls · Kumartuli Clay Studios',
    departureId: 'park-street',
    embarkationId: '0930',
    affinities: ['colonial-architecture', 'yellow-taxi', 'river-sunrise'],
    totalHours: '4.2 Hrs',
    distanceKm: '7.8 km',
    paceIndex: 'Leisurely',
    paceSubtext: 'Tram & Pedestrian',
    totalBudgetInr: 580,
    usdEstimate: '~$7.00 USD',
    svgRoutePath:
      'M 420 540 C 440 500, 460 420, 470 330 C 475 280, 440 220, 390 190 C 350 165, 310 130, 270 100',
    recommendedEateryIds: ['indian-coffee-house', 'paramount-sherbets', 'dilkhusha-cabin'],
    stops: [
      {
        id: 'stop-park-street',
        legNumber: 1,
        offsetMinutes: 0,
        roleLabel: 'Departure',
        title: 'Park Street (Flurys Corner)',
        description:
          'Board Heritage Tram No. 24 heading northward. Wooden slotted windows, oscillating ceiling fans, and vintage brass bell pull systems.',
        transportMode: 'tram',
        transportLabel: 'Vintage Tram · ₹20',
        durationLabel: '45 min scenic rumble',
        fareInr: 20,
        accentColor: 'yellow',
        mapX: 420,
        mapY: 540,
        shortMapName: '1. Park Street',
        mapSubtitle: 'Tramway Origin',
      },
      {
        id: 'stop-college-street',
        legNumber: 2,
        offsetMinutes: 45,
        roleLabel: 'Historic Epicenter',
        title: 'College Street ‘Boi Para’',
        description:
          'The world’s largest secondhand book market. Browse first editions at Dasgupta & Co. (estd. 1886) followed by an infusion coffee at Indian Coffee House.',
        transportMode: 'walk',
        transportLabel: 'Walking Promenade · 1.2 km',
        durationLabel: '75 min exploration',
        fareInr: 0,
        accentColor: 'terracotta',
        mapX: 470,
        mapY: 330,
        shortMapName: '2. College Street Boi-Para',
        mapSubtitle: 'Indian Coffee House',
      },
      {
        id: 'stop-marble-palace',
        legNumber: 3,
        offsetMinutes: 135,
        roleLabel: 'Ambassador Taxi & Salons',
        title: 'Classic Yellow Taxi Ride to Marble Enclaves',
        description:
          'Hail a vintage Ambassador taxi along Central Avenue. Trace the neoclassical colonnades of Marble Palace and Jorasanko Thakurbari.',
        transportMode: 'taxi',
        transportLabel: 'Yellow Ambassador Taxi · ₹180',
        durationLabel: 'Pass: ₹100 / person',
        fareInr: 180,
        passNote: 'Entry Pass ₹100',
        accentColor: 'yellow',
        mapX: 390,
        mapY: 190,
        shortMapName: '3. Marble Palace',
        mapSubtitle: 'Ambassador Ride & Thakurbari',
        galleryImages: [
          {
            src: ASSETS.yellowTaxi,
            alt: 'Iconic Kolkata Yellow Ambassador Taxi',
            caption: 'Iconic Ambassador',
          },
          {
            src: ASSETS.victoriaMemorial,
            alt: 'Neoclassical marble dome architecture',
            caption: 'Marble Revival Link',
          },
        ],
      },
      {
        id: 'stop-kumartuli',
        legNumber: 4,
        offsetMinutes: 225,
        roleLabel: 'River Terminus',
        title: 'Kumartuli Clay Studios & River Ghat',
        description:
          'Witness 300-year-old traditional sculptors shaping bamboo, straw, and alluvial Ganga silt along tranquil river breezes facing Howrah Bridge.',
        transportMode: 'ferry',
        transportLabel: 'Hooghly Wooden Ferry Boat',
        durationLabel: 'Terminal Viewpoint',
        fareInr: 100,
        accentColor: 'blue',
        mapX: 270,
        mapY: 100,
        shortMapName: '4. Kumartuli River Ghat',
        mapSubtitle: 'Howrah Cantilever View',
        bannerImage: {
          src: ASSETS.howrahBridge,
          alt: 'Hooghly River and Howrah Bridge sunrise viewpoint',
          title: 'Hooghly Riverfront View',
          subtitle: 'Howrah Bridge cantilevers & wooden ferry boats',
        },
      },
    ],
    budgetItems: [
      { label: 'Vintage Tram Transit (Park St to College St)', amountInr: 20 },
      { label: 'Iconic Yellow Ambassador Fare (MG Road to Kumartuli)', amountInr: 180, highlighted: true },
      { label: 'Heritage Site & Archival Gallery Admissions', amountInr: 100 },
      { label: 'Coffee House Infusion & Kabiraji Cutlet Refreshment', amountInr: 280 },
    ],
  },
  {
    id: 'dawn-river-circuit',
    dossierNumber: 'Route Dossier No. 01',
    archiveSource: 'Calcutta Port Commissioners Survey, 1943',
    title: 'Hooghly Dawn Ferry & Mullik Ghat Flower Passage',
    subtitle: 'Cantilever Steel · Clay Artisans · Riverfront Verandahs',
    departureId: 'howrah',
    embarkationId: '0630',
    affinities: ['river-sunrise', 'yellow-taxi', 'bohemian-adda'],
    totalHours: '3.5 Hrs',
    distanceKm: '6.1 km',
    paceIndex: 'Brisk Dawn',
    paceSubtext: 'Ferry & Strand Walk',
    totalBudgetInr: 410,
    usdEstimate: '~$4.95 USD',
    svgRoutePath:
      'M 145 315 C 185 312, 215 305, 240 295 C 255 240, 260 170, 270 100 C 330 140, 390 230, 470 330',
    recommendedEateryIds: ['paramount-sherbets', 'indian-coffee-house', 'putiram-sweets'],
    stops: [
      {
        id: 'stop-howrah-jetty',
        legNumber: 1,
        offsetMinutes: 0,
        roleLabel: 'River Embarkation',
        title: 'Howrah Heritage Jetty & Cantilever Crossing',
        description:
          'Cross the misty Hooghly aboard an early wooden ferry beneath the 1943 riveted steel truss of Rabindra Setu as marigold garlands arrive at dawn.',
        transportMode: 'ferry',
        transportLabel: 'Hooghly River Launch · ₹15',
        durationLabel: '25 min river crossing',
        fareInr: 15,
        accentColor: 'blue',
        mapX: 145,
        mapY: 315,
        shortMapName: '1. Howrah Jetty',
        mapSubtitle: 'Cantilever Dawn Crossing',
        bannerImage: {
          src: ASSETS.howrahBridge,
          alt: 'Howrah Bridge spanning misty Hooghly River at sunrise',
          title: 'Rabindra Setu Cantilever Span',
          subtitle: '2,150-foot riveted steel span · Zero river piers',
        },
      },
      {
        id: 'stop-strand-flower',
        legNumber: 2,
        offsetMinutes: 35,
        roleLabel: 'Botanical Market',
        title: 'Mullik Ghat Flower Bazaar & Strand Road',
        description:
          'Stroll through vibrant waves of marigold, lotus, and tuberose blossoms below the southern approach ramp before walking north along the river promenade.',
        transportMode: 'walk',
        transportLabel: 'Strand Promenade · 1.6 km',
        durationLabel: '50 min market stroll',
        fareInr: 0,
        accentColor: 'terracotta',
        mapX: 240,
        mapY: 295,
        shortMapName: '2. Mullik Ghat',
        mapSubtitle: 'Blossom Bazaars & Strand',
      },
      {
        id: 'stop-kumartuli-dawn',
        legNumber: 3,
        offsetMinutes: 95,
        roleLabel: 'Sculptor Quarter',
        title: 'Kumartuli Clay Lanes & Sovabazar Ferry Pier',
        description:
          'Quiet morning hours inside narrow brick studios where master potters prepare alluvial clay armatures over earthen chai.',
        transportMode: 'taxi',
        transportLabel: 'Yellow Ambassador Taxi · ₹110',
        durationLabel: '55 min artisan circuit',
        fareInr: 110,
        accentColor: 'yellow',
        mapX: 270,
        mapY: 100,
        shortMapName: '3. Kumartuli Lanes',
        mapSubtitle: 'Artisan Courtyard Studios',
      },
      {
        id: 'stop-boi-para-breakfast',
        legNumber: 4,
        offsetMinutes: 160,
        roleLabel: 'Morning Breakfast',
        title: 'College Street Morning Adda & Sweetmeat Parlor',
        description:
          'Conclude your dawn passage with piping hot kachoris, chholar dal, and chilled green coconut sherbet near Presidency University.',
        transportMode: 'walk',
        transportLabel: 'Book Stall Arcade',
        durationLabel: '50 min repast',
        fareInr: 285,
        accentColor: 'emerald',
        mapX: 470,
        mapY: 330,
        shortMapName: '4. College Street',
        mapSubtitle: 'Morning Tea & Sherbets',
      },
    ],
    budgetItems: [
      { label: 'Hooghly River Ferry Crossing (Howrah to Armenian Ghat)', amountInr: 15 },
      { label: 'Strand Road to Kumartuli Yellow Ambassador', amountInr: 110, highlighted: true },
      { label: 'Artisan Studio Guild Contribution', amountInr: 60 },
      { label: 'Morning Kachori, Chai & Daab Sherbet Tasting', amountInr: 225 },
    ],
  },
  {
    id: 'victorian-maidan',
    dossierNumber: 'Route Dossier No. 07',
    archiveSource: 'Bengal Architectural Trust Monograph, Vol. IX',
    title: 'Victorian Maidan, Makrana Domes & Park Street Salons',
    subtitle: 'Indo-Saracenic Marble · Governor’s Row · Heritage Tramlines',
    departureId: 'victoria',
    embarkationId: '1400',
    affinities: ['colonial-architecture', 'yellow-taxi', 'bohemian-adda'],
    totalHours: '3.8 Hrs',
    distanceKm: '5.9 km',
    paceIndex: 'Contemplative',
    paceSubtext: 'Maidan & Tram Corridor',
    totalBudgetInr: 640,
    usdEstimate: '~$7.70 USD',
    svgRoutePath:
      'M 340 600 C 370 570, 395 555, 420 540 C 405 510, 390 490, 380 470 C 340 475, 310 478, 290 480',
    recommendedEateryIds: ['flurys-park-street', 'nizams-kathi', 'indian-coffee-house'],
    stops: [
      {
        id: 'stop-victoria-dome',
        legNumber: 1,
        offsetMinutes: 0,
        roleLabel: 'Marble Sanctuary',
        title: 'Victoria Memorial & Reflecting Gardens',
        description:
          'Examine William Emerson’s luminous Makrana marble domes, chhatri cupolas, and the Company School watercolor galleries overlooking the Maidan.',
        transportMode: 'walk',
        transportLabel: 'Queens Way Gardens · ₹50',
        durationLabel: '75 min gallery walk',
        fareInr: 50,
        accentColor: 'emerald',
        mapX: 340,
        mapY: 600,
        shortMapName: '1. Victoria Memorial',
        mapSubtitle: 'Makrana Marble Galleries',
        bannerImage: {
          src: ASSETS.victoriaMemorial,
          alt: 'Victoria Memorial marble dome and reflecting pool',
          title: 'Makrana Marble Rotunda',
          subtitle: 'Indo-Saracenic Revival · Dedicated 1921',
        },
      },
      {
        id: 'stop-park-street-salon',
        legNumber: 2,
        offsetMinutes: 85,
        roleLabel: 'Tea & Confectionery',
        title: 'Park Street Heritage Tearooms & Mansions',
        description:
          'Cross Chowringhee into Park Street’s art-deco apartments and century-old Swiss patisseries for Darjeeling first-flush tea and pastries.',
        transportMode: 'taxi',
        transportLabel: 'Yellow Ambassador Taxi · ₹90',
        durationLabel: '55 min salon stop',
        fareInr: 90,
        accentColor: 'yellow',
        mapX: 420,
        mapY: 540,
        shortMapName: '2. Park Street',
        mapSubtitle: 'Heritage Tearooms',
        galleryImages: [
          {
            src: ASSETS.yellowTaxi,
            alt: 'Yellow Ambassador taxi parked on heritage street',
            caption: 'Chowringhee Taxi Loop',
          },
          {
            src: ASSETS.dilkhushaCutlet,
            alt: 'Heritage cutlet and mustard kasundi',
            caption: 'Tea-Time Savory Plate',
          },
        ],
      },
      {
        id: 'stop-raj-bhavan',
        legNumber: 3,
        offsetMinutes: 150,
        roleLabel: 'Georgian Facades',
        title: 'Esplanade Tram Loop & Raj Bhavan Perimeter',
        description:
          'Glide past the ionic porticoes of Raj Bhavan (1803) and St. John’s Churchyard along the shaded Esplanade tram loop.',
        transportMode: 'tram',
        transportLabel: 'Esplanade Heritage Tram · ₹20',
        durationLabel: '40 min tram loop',
        fareInr: 20,
        accentColor: 'terracotta',
        mapX: 380,
        mapY: 470,
        shortMapName: '3. Raj Bhavan',
        mapSubtitle: 'Ionic Portico & Tram Loop',
      },
      {
        id: 'stop-babughat-twilight',
        legNumber: 4,
        offsetMinutes: 200,
        roleLabel: 'Riverfront Promenade',
        title: 'Eden Gardens Walk & Prinsep Ghat Columns',
        description:
          'End beneath the Palladian Doric columns facing Vidyasagar Setu as ferry lights shimmer across the Hooghly.',
        transportMode: 'walk',
        transportLabel: 'River Promenade · 1.1 km',
        durationLabel: '45 min twilight walk',
        fareInr: 0,
        accentColor: 'blue',
        mapX: 290,
        mapY: 480,
        shortMapName: '4. Eden & Riverfront',
        mapSubtitle: 'Vidyasagar Setu Horizon',
      },
    ],
    budgetItems: [
      { label: 'Victoria Memorial Garden & Museum Admission', amountInr: 50 },
      { label: 'Yellow Ambassador Ride via Chowringhee', amountInr: 90, highlighted: true },
      { label: 'Esplanade Heritage Tram Ticket', amountInr: 20 },
      { label: 'Park Street First-Flush Tea & Kathi Roll Supper', amountInr: 480 },
    ],
  },
];

export const ALL_EATERIES: Eatery[] = [
  {
    id: 'indian-coffee-house',
    district: 'College Street · Estd. 1876',
    established: '1876',
    priceForTwo: 150,
    proximityLabel: '120m from Tram Stop',
    name: 'Indian Coffee House',
    description:
      'The hallowed cathedral of Bengali adda. Satyajit Ray and Amartya Sen debated cinema and economics here over hot infusion brew and crisp potato cutlets.',
    signaturePairing: 'Hot Infusion & Mutton Cutlet',
    hours: '09:00 AM – 09:00 PM',
    imageSrc: ASSETS.coffeeHouse,
    imageAlt:
      'Interior of historic Indian Coffee House on College Street Kolkata with high ceilings, pendant fans, and dark teak tables',
    accentTheme: 'yellow',
    trailIds: ['boi-para-ghat', 'dawn-river-circuit', 'victorian-maidan'],
  },
  {
    id: 'paramount-sherbets',
    district: 'Bankim Chatterjee St · Estd. 1918',
    established: '1918',
    priceForTwo: 180,
    proximityLabel: 'Adjacent to Dasgupta & Co.',
    name: 'Paramount Sherbets & Syrups',
    description:
      'Secret botanical syrups patronized by Subhas Chandra Bose. The iconic green tender coconut Daab Sherbet blends shaved malai pulp with chilled nectar.',
    signaturePairing: 'Daab Sherbet & Malai Passion',
    hours: '11:00 AM – 09:30 PM',
    imageSrc: ASSETS.paramountSherbet,
    imageAlt:
      'Two frosted glass goblets of chilled green Daab Sherbet topped with tender coconut malai on an antique marble table',
    accentTheme: 'blue',
    trailIds: ['boi-para-ghat', 'dawn-river-circuit'],
  },
  {
    id: 'dilkhusha-cabin',
    district: 'MG Road Crossing · Estd. 1907',
    established: '1907',
    priceForTwo: 220,
    proximityLabel: 'Near MG Road Tram Junction',
    name: 'Dilkhusha Cabin',
    description:
      'Famed for its vintage mahogany privacy booths and the signature Kabiraji cutlet, draped in gossamer fried egg-lace netting and served with sharp kasundi.',
    signaturePairing: 'Chicken Kabiraji & Kasundi',
    hours: '12:00 PM – 08:30 PM',
    imageSrc: ASSETS.dilkhushaCutlet,
    imageAlt:
      'Traditional Bengali Kabiraji cutlet wrapped in crispy golden egg-lace netting with kasundi mustard dip on a marble cafe table',
    accentTheme: 'terracotta',
    trailIds: ['boi-para-ghat'],
  },
  {
    id: 'flurys-park-street',
    district: 'Park Street · Estd. 1927',
    established: '1927',
    priceForTwo: 650,
    proximityLabel: 'Opposite Asiatic Society Lane',
    name: 'Flurys Swiss Confectionery',
    description:
      'Calcutta’s quintessential European tearoom on Park Street. Renowned for rum balls, crisp puff patties, and silver-pot Darjeeling tea since 1927.',
    signaturePairing: 'Darjeeling First Flush & Rum Ball',
    hours: '07:30 AM – 10:30 PM',
    specimenQuote: 'Archival Plate 04 · Marble-Counter Salon',
    accentTheme: 'yellow',
    trailIds: ['victorian-maidan', 'boi-para-ghat'],
  },
  {
    id: 'nizams-kathi',
    district: 'Hogg Street · Estd. 1932',
    established: '1932',
    priceForTwo: 320,
    proximityLabel: 'Behind New Market Arcade',
    name: 'Nizam’s Restaurant',
    description:
      'Birthplace of the Calcutta Kathi Roll—flaky paratha griddled with egg, skewered spiced kebab, pickled onions, and green chili wrapped in butter paper.',
    signaturePairing: 'Double Mutton Egg Kathi Roll',
    hours: '11:30 AM – 11:00 PM',
    specimenQuote: 'Archival Plate 05 · Iron-Skewer Hearth',
    accentTheme: 'terracotta',
    trailIds: ['victorian-maidan'],
  },
  {
    id: 'putiram-sweets',
    district: 'Surya Sen St · Estd. 1898',
    established: '1898',
    priceForTwo: 140,
    proximityLabel: '70m North of Presidency Gate',
    name: 'Putiram Sweetmeat House',
    description:
      'A century-old morning institution near College Square serving puffed radhaballavi, spiced potato dum, and winter nolen gur sandesh.',
    signaturePairing: 'Radhaballavi & Nolen Gur Sandesh',
    hours: '06:30 AM – 09:00 PM',
    specimenQuote: 'Archival Plate 06 · Earthenware Bhnar',
    accentTheme: 'blue',
    trailIds: ['dawn-river-circuit'],
  },
];

export const MAP_LANDMARKS: MapLandmark[] = [
  {
    id: 'landmark-victoria',
    name: 'Victoria Memorial',
    subtitle: 'Queens Way Maidan',
    era: '1906–1921',
    architecturalStyle: 'Indo-Saracenic Makrana Marble',
    x: 340,
    y: 600,
    category: 'monument',
  },
  {
    id: 'landmark-raj-bhavan',
    name: 'Raj Bhavan',
    subtitle: 'Esplanade Row West',
    era: '1803',
    architecturalStyle: 'Neoclassical Ionic Portico',
    x: 380,
    y: 470,
    category: 'monument',
  },
  {
    id: 'landmark-eden',
    name: 'Eden Gardens & Strand',
    subtitle: 'Babughat Promenade',
    era: '1840',
    architecturalStyle: 'Palladian Riverfront Park',
    x: 290,
    y: 480,
    category: 'ghat',
  },
  {
    id: 'landmark-howrah',
    name: 'Howrah Bridge',
    subtitle: 'Rabindra Setu Span',
    era: '1943',
    architecturalStyle: 'Balanced Steel Cantilever',
    x: 175,
    y: 300,
    category: 'bridge',
  },
  {
    id: 'landmark-writers',
    name: 'Writers’ Building',
    subtitle: 'BBD Bagh Tank Square',
    era: '1777',
    architecturalStyle: 'Greco-Roman Terracotta Brick',
    x: 350,
    y: 390,
    category: 'monument',
  },
  {
    id: 'landmark-national-library',
    name: 'National Library',
    subtitle: 'Belvedere Estate',
    era: '1903',
    architecturalStyle: 'Italianate Villa Archive',
    x: 280,
    y: 640,
    category: 'library',
  },
];

export const INITIAL_FIELD_MEMORIES: FieldMemory[] = [
  {
    id: 'mem-1928',
    year: '1928',
    neighborhood: 'College Street',
    author: 'Nirmalendu Sen, Cartographer',
    title: 'Morning Ink & Secondhand Folios Under Banyan Shade',
    excerpt:
      'Before nine o’clock, the corrugated shutters along Bankim Chatterjee Street roll upward in unison, releasing the scent of foxed rag paper and damp monsoon masonry.',
    landmarkTag: 'College Street Boi-Para',
  },
  {
    id: 'mem-1954',
    year: '1954',
    neighborhood: 'Strand Road & Howrah',
    author: 'Arundhati Bose, Architectural Sketcher',
    title: 'Steam Launches Beneath the Cantilever Shadow',
    excerpt:
      'From the wooden benches of the Armenian Ghat ferry, the diagonal steel lattice of Howrah Bridge dissolves into golden river mist every November morning.',
    landmarkTag: 'Howrah Bridge',
  },
  {
    id: 'mem-1979',
    year: '1979',
    neighborhood: 'Esplanade & Park Street',
    author: 'Subrata Chatterjee, Urban Chronicler',
    title: 'Route 24 Tram Bell Through Monsoon Puddles',
    excerpt:
      'Seated on slatted Burmese teak inside the second coach, one watches chrome-yellow Ambassadors splash past Chowringhee Mansions toward the Maidan.',
    landmarkTag: 'Park Street Tramway',
  },
  {
    id: 'mem-2024',
    year: '2024',
    neighborhood: 'Kumartuli',
    author: 'Meera Ganguly, Heritage Conservator',
    title: 'Alluvial Silt & Bamboo Armatures at First Light',
    excerpt:
      'Three lanes west of Chitpur Road, courtyard workshops dry clay sculptures under louvered skylights while wooden country boats unload Ganga silt at the ghat.',
    landmarkTag: 'Kumartuli Ghat',
  },
];

export function formatMinutesAsClock(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const hStr = hours12.toString().padStart(2, '0');
  const mStr = mins.toString().padStart(2, '0');
  return `${hStr}:${mStr} ${period}`;
}

export function synthesizeRouteFromInputs(params: {
  prompt: string;
  departureId: DepartureId;
  embarkationId: EmbarkationId;
  affinities: AffinityId[];
  preferredTrailId?: string;
}): RouteTrail {
  const { prompt, departureId, embarkationId, affinities, preferredTrailId } = params;
  const q = prompt.toLowerCase();

  let baseTrail = CURATED_TRAILS[0];
  if (preferredTrailId) {
    baseTrail = CURATED_TRAILS.find((t) => t.id === preferredTrailId) ?? CURATED_TRAILS[0];
  } else if (
    q.includes('victoria') ||
    q.includes('marble') ||
    q.includes('maidan') ||
    q.includes('park street') ||
    departureId === 'victoria'
  ) {
    baseTrail = CURATED_TRAILS[2];
  } else if (
    q.includes('dawn') ||
    q.includes('howrah') ||
    q.includes('flower') ||
    q.includes('kumartuli') ||
    q.includes('₹400') ||
    q.includes('400') ||
    departureId === 'howrah' ||
    departureId === 'kumartuli' ||
    (affinities.includes('river-sunrise') && !affinities.includes('colonial-architecture'))
  ) {
    baseTrail = CURATED_TRAILS[1];
  } else {
    baseTrail = CURATED_TRAILS[0];
  }

  const depOption = DEPARTURE_OPTIONS.find((d) => d.id === departureId);
  const clonedStops = baseTrail.stops.map((stop, idx) => {
    if (idx === 0 && depOption && depOption.id !== baseTrail.departureId) {
      return {
        ...stop,
        title: depOption.label,
        shortMapName: `1. ${depOption.shortName}`,
        mapX: depOption.coords[0],
        mapY: depOption.coords[1],
        description: `Begin your bespoke passage at ${depOption.label}. ${stop.description}`,
      };
    }
    return { ...stop };
  });

  // Recompute SVG route curve cleanly through the stop coordinates
  const pts = clonedStops.map((s) => [s.mapX, s.mapY] as [number, number]);
  let dynamicPath = baseTrail.svgRoutePath;
  if (pts.length >= 2) {
    dynamicPath = pts
      .map((pt, i) => {
        if (i === 0) return `M ${pt[0]} ${pt[1]}`;
        const prev = pts[i - 1];
        const cx = Math.round((prev[0] + pt[0]) / 2 + (i % 2 === 0 ? -18 : 18));
        const cy = Math.round((prev[1] + pt[1]) / 2);
        return `Q ${cx} ${cy}, ${pt[0]} ${pt[1]}`;
      })
      .join(' ');
  }

  return {
    ...baseTrail,
    departureId,
    embarkationId,
    affinities: affinities.length > 0 ? affinities : baseTrail.affinities,
    stops: clonedStops,
    svgRoutePath: dynamicPath,
  };
}
