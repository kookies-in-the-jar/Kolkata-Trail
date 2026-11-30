// Backend/server.ts
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import express from "express";
import fs2 from "fs";
import path2 from "path";

// src/data/kolkataData.ts
var ASSETS = {
  howrahBridge: "/src/assets/images/howrah_bridge_sunrise_1796027698949.jpg",
  yellowTaxi: "/src/assets/images/yellow_ambassador_taxi_1796027700497.jpg",
  victoriaMemorial: "/src/assets/images/victoria_memorial_dome_1796027700062.jpg",
  coffeeHouse: "/src/assets/images/indian_coffee_house_1796027702063.jpg",
  paramountSherbet: "/src/assets/images/paramount_daab_sherbet_1796027700774.jpg",
  dilkhushaCutlet: "/src/assets/images/dilkhusha_kabiraji_cutlet_1796027701998.jpg"
};
var DEPARTURE_OPTIONS = [
  {
    id: "park-street",
    label: "Park Street (Flurys Corner)",
    shortName: "Park Street",
    coords: [420, 540]
  },
  {
    id: "howrah",
    label: "Howrah Station (Heritage Platform)",
    shortName: "Howrah Jetty",
    coords: [145, 315]
  },
  {
    id: "college-street",
    label: "College Street (Book District)",
    shortName: "College Street",
    coords: [470, 330]
  },
  {
    id: "victoria",
    label: "Victoria Memorial North Gate",
    shortName: "Victoria North Gate",
    coords: [340, 600]
  },
  {
    id: "kumartuli",
    label: "Kumartuli Ghat (Riverfront)",
    shortName: "Kumartuli Ghat",
    coords: [270, 100]
  }
];
var EMBARKATION_OPTIONS = [
  {
    id: "0930",
    label: "09:30 AM \xB7 Morning Golden Hour",
    startMinutes: 9 * 60 + 30,
    moodLabel: "Morning Golden Hour"
  },
  {
    id: "0630",
    label: "06:30 AM \xB7 Dawn River Whispers",
    startMinutes: 6 * 60 + 30,
    moodLabel: "Dawn River Whispers"
  },
  {
    id: "1400",
    label: "02:00 PM \xB7 Post-Meridian Siesta & Tea",
    startMinutes: 14 * 60,
    moodLabel: "Post-Meridian Tea"
  },
  {
    id: "1730",
    label: "05:30 PM \xB7 Twilight Lanterns & Ghats",
    startMinutes: 17 * 60 + 30,
    moodLabel: "Twilight Lanterns"
  }
];
var TRIAD_VIGNETTES = [
  {
    id: "vignette-howrah",
    image: ASSETS.howrahBridge,
    alt: "Howrah Bridge sunrise over Hooghly River",
    kicker: "Dawn Cerulean & River Mist",
    title: "Hooghly River at Sunrise",
    meta: "Howrah Cantilever Span \xB7 Est. 1943",
    targetTrailId: "dawn-river-circuit"
  },
  {
    id: "vignette-taxi",
    image: ASSETS.yellowTaxi,
    alt: "Kolkata Yellow Ambassador Taxi on Central Calcutta avenue",
    kicker: "Chrome Taxi-Yellow",
    title: "Classic Yellow Ambassador",
    meta: "Reg. WB01B1968 \xB7 Red-Brick Facades",
    targetTrailId: "boi-para-ghat"
  },
  {
    id: "vignette-victoria",
    image: ASSETS.victoriaMemorial,
    alt: "Victoria Memorial white Makrana marble dome above Maidan lawns",
    kicker: "Makrana Marble & Maidan",
    title: "Victoria Memorial Dome",
    meta: "Indo-Saracenic Revival \xB7 Queens Way",
    targetTrailId: "victorian-maidan"
  }
];
var CURATED_TRAILS = [
  {
    id: "boi-para-ghat",
    dossierNumber: "Route Dossier No. 04",
    archiveSource: "Verified by Royal Asiatic Society Archives",
    title: "The North Calcutta Boi-Para & River Ghat Passage",
    subtitle: "Heritage Tramways \xB7 Bookstalls \xB7 Kumartuli Clay Studios",
    departureId: "park-street",
    embarkationId: "0930",
    affinities: ["colonial-architecture", "yellow-taxi", "river-sunrise"],
    totalHours: "4.2 Hrs",
    distanceKm: "7.8 km",
    paceIndex: "Leisurely",
    paceSubtext: "Tram & Pedestrian",
    totalBudgetInr: 580,
    usdEstimate: "~$7.00 USD",
    svgRoutePath: "M 420 540 C 440 500, 460 420, 470 330 C 475 280, 440 220, 390 190 C 350 165, 310 130, 270 100",
    recommendedEateryIds: ["indian-coffee-house", "paramount-sherbets", "dilkhusha-cabin"],
    stops: [
      {
        id: "stop-park-street",
        legNumber: 1,
        offsetMinutes: 0,
        roleLabel: "Departure",
        title: "Park Street (Flurys Corner)",
        description: "Board Heritage Tram No. 24 heading northward. Wooden slotted windows, oscillating ceiling fans, and vintage brass bell pull systems.",
        transportMode: "tram",
        transportLabel: "Vintage Tram \xB7 \u20B920",
        durationLabel: "45 min scenic rumble",
        fareInr: 20,
        accentColor: "yellow",
        mapX: 420,
        mapY: 540,
        shortMapName: "1. Park Street",
        mapSubtitle: "Tramway Origin"
      },
      {
        id: "stop-college-street",
        legNumber: 2,
        offsetMinutes: 45,
        roleLabel: "Historic Epicenter",
        title: "College Street \u2018Boi Para\u2019",
        description: "The world\u2019s largest secondhand book market. Browse first editions at Dasgupta & Co. (estd. 1886) followed by an infusion coffee at Indian Coffee House.",
        transportMode: "walk",
        transportLabel: "Walking Promenade \xB7 1.2 km",
        durationLabel: "75 min exploration",
        fareInr: 0,
        accentColor: "terracotta",
        mapX: 470,
        mapY: 330,
        shortMapName: "2. College Street Boi-Para",
        mapSubtitle: "Indian Coffee House"
      },
      {
        id: "stop-marble-palace",
        legNumber: 3,
        offsetMinutes: 135,
        roleLabel: "Ambassador Taxi & Salons",
        title: "Classic Yellow Taxi Ride to Marble Enclaves",
        description: "Hail a vintage Ambassador taxi along Central Avenue. Trace the neoclassical colonnades of Marble Palace and Jorasanko Thakurbari.",
        transportMode: "taxi",
        transportLabel: "Yellow Ambassador Taxi \xB7 \u20B9180",
        durationLabel: "Pass: \u20B9100 / person",
        fareInr: 180,
        passNote: "Entry Pass \u20B9100",
        accentColor: "yellow",
        mapX: 390,
        mapY: 190,
        shortMapName: "3. Marble Palace",
        mapSubtitle: "Ambassador Ride & Thakurbari",
        galleryImages: [
          {
            src: ASSETS.yellowTaxi,
            alt: "Iconic Kolkata Yellow Ambassador Taxi",
            caption: "Iconic Ambassador"
          },
          {
            src: ASSETS.victoriaMemorial,
            alt: "Neoclassical marble dome architecture",
            caption: "Marble Revival Link"
          }
        ]
      },
      {
        id: "stop-kumartuli",
        legNumber: 4,
        offsetMinutes: 225,
        roleLabel: "River Terminus",
        title: "Kumartuli Clay Studios & River Ghat",
        description: "Witness 300-year-old traditional sculptors shaping bamboo, straw, and alluvial Ganga silt along tranquil river breezes facing Howrah Bridge.",
        transportMode: "ferry",
        transportLabel: "Hooghly Wooden Ferry Boat",
        durationLabel: "Terminal Viewpoint",
        fareInr: 100,
        accentColor: "blue",
        mapX: 270,
        mapY: 100,
        shortMapName: "4. Kumartuli River Ghat",
        mapSubtitle: "Howrah Cantilever View",
        bannerImage: {
          src: ASSETS.howrahBridge,
          alt: "Hooghly River and Howrah Bridge sunrise viewpoint",
          title: "Hooghly Riverfront View",
          subtitle: "Howrah Bridge cantilevers & wooden ferry boats"
        }
      }
    ],
    budgetItems: [
      { label: "Vintage Tram Transit (Park St to College St)", amountInr: 20 },
      { label: "Iconic Yellow Ambassador Fare (MG Road to Kumartuli)", amountInr: 180, highlighted: true },
      { label: "Heritage Site & Archival Gallery Admissions", amountInr: 100 },
      { label: "Coffee House Infusion & Kabiraji Cutlet Refreshment", amountInr: 280 }
    ]
  },
  {
    id: "dawn-river-circuit",
    dossierNumber: "Route Dossier No. 01",
    archiveSource: "Calcutta Port Commissioners Survey, 1943",
    title: "Hooghly Dawn Ferry & Mullik Ghat Flower Passage",
    subtitle: "Cantilever Steel \xB7 Clay Artisans \xB7 Riverfront Verandahs",
    departureId: "howrah",
    embarkationId: "0630",
    affinities: ["river-sunrise", "yellow-taxi", "bohemian-adda"],
    totalHours: "3.5 Hrs",
    distanceKm: "6.1 km",
    paceIndex: "Brisk Dawn",
    paceSubtext: "Ferry & Strand Walk",
    totalBudgetInr: 410,
    usdEstimate: "~$4.95 USD",
    svgRoutePath: "M 145 315 C 185 312, 215 305, 240 295 C 255 240, 260 170, 270 100 C 330 140, 390 230, 470 330",
    recommendedEateryIds: ["paramount-sherbets", "indian-coffee-house", "putiram-sweets"],
    stops: [
      {
        id: "stop-howrah-jetty",
        legNumber: 1,
        offsetMinutes: 0,
        roleLabel: "River Embarkation",
        title: "Howrah Heritage Jetty & Cantilever Crossing",
        description: "Cross the misty Hooghly aboard an early wooden ferry beneath the 1943 riveted steel truss of Rabindra Setu as marigold garlands arrive at dawn.",
        transportMode: "ferry",
        transportLabel: "Hooghly River Launch \xB7 \u20B915",
        durationLabel: "25 min river crossing",
        fareInr: 15,
        accentColor: "blue",
        mapX: 145,
        mapY: 315,
        shortMapName: "1. Howrah Jetty",
        mapSubtitle: "Cantilever Dawn Crossing",
        bannerImage: {
          src: ASSETS.howrahBridge,
          alt: "Howrah Bridge spanning misty Hooghly River at sunrise",
          title: "Rabindra Setu Cantilever Span",
          subtitle: "2,150-foot riveted steel span \xB7 Zero river piers"
        }
      },
      {
        id: "stop-strand-flower",
        legNumber: 2,
        offsetMinutes: 35,
        roleLabel: "Botanical Market",
        title: "Mullik Ghat Flower Bazaar & Strand Road",
        description: "Stroll through vibrant waves of marigold, lotus, and tuberose blossoms below the southern approach ramp before walking north along the river promenade.",
        transportMode: "walk",
        transportLabel: "Strand Promenade \xB7 1.6 km",
        durationLabel: "50 min market stroll",
        fareInr: 0,
        accentColor: "terracotta",
        mapX: 240,
        mapY: 295,
        shortMapName: "2. Mullik Ghat",
        mapSubtitle: "Blossom Bazaars & Strand"
      },
      {
        id: "stop-kumartuli-dawn",
        legNumber: 3,
        offsetMinutes: 95,
        roleLabel: "Sculptor Quarter",
        title: "Kumartuli Clay Lanes & Sovabazar Ferry Pier",
        description: "Quiet morning hours inside narrow brick studios where master potters prepare alluvial clay armatures over earthen chai.",
        transportMode: "taxi",
        transportLabel: "Yellow Ambassador Taxi \xB7 \u20B9110",
        durationLabel: "55 min artisan circuit",
        fareInr: 110,
        accentColor: "yellow",
        mapX: 270,
        mapY: 100,
        shortMapName: "3. Kumartuli Lanes",
        mapSubtitle: "Artisan Courtyard Studios"
      },
      {
        id: "stop-boi-para-breakfast",
        legNumber: 4,
        offsetMinutes: 160,
        roleLabel: "Morning Breakfast",
        title: "College Street Morning Adda & Sweetmeat Parlor",
        description: "Conclude your dawn passage with piping hot kachoris, chholar dal, and chilled green coconut sherbet near Presidency University.",
        transportMode: "walk",
        transportLabel: "Book Stall Arcade",
        durationLabel: "50 min repast",
        fareInr: 285,
        accentColor: "emerald",
        mapX: 470,
        mapY: 330,
        shortMapName: "4. College Street",
        mapSubtitle: "Morning Tea & Sherbets"
      }
    ],
    budgetItems: [
      { label: "Hooghly River Ferry Crossing (Howrah to Armenian Ghat)", amountInr: 15 },
      { label: "Strand Road to Kumartuli Yellow Ambassador", amountInr: 110, highlighted: true },
      { label: "Artisan Studio Guild Contribution", amountInr: 60 },
      { label: "Morning Kachori, Chai & Daab Sherbet Tasting", amountInr: 225 }
    ]
  },
  {
    id: "victorian-maidan",
    dossierNumber: "Route Dossier No. 07",
    archiveSource: "Bengal Architectural Trust Monograph, Vol. IX",
    title: "Victorian Maidan, Makrana Domes & Park Street Salons",
    subtitle: "Indo-Saracenic Marble \xB7 Governor\u2019s Row \xB7 Heritage Tramlines",
    departureId: "victoria",
    embarkationId: "1400",
    affinities: ["colonial-architecture", "yellow-taxi", "bohemian-adda"],
    totalHours: "3.8 Hrs",
    distanceKm: "5.9 km",
    paceIndex: "Contemplative",
    paceSubtext: "Maidan & Tram Corridor",
    totalBudgetInr: 640,
    usdEstimate: "~$7.70 USD",
    svgRoutePath: "M 340 600 C 370 570, 395 555, 420 540 C 405 510, 390 490, 380 470 C 340 475, 310 478, 290 480",
    recommendedEateryIds: ["flurys-park-street", "nizams-kathi", "indian-coffee-house"],
    stops: [
      {
        id: "stop-victoria-dome",
        legNumber: 1,
        offsetMinutes: 0,
        roleLabel: "Marble Sanctuary",
        title: "Victoria Memorial & Reflecting Gardens",
        description: "Examine William Emerson\u2019s luminous Makrana marble domes, chhatri cupolas, and the Company School watercolor galleries overlooking the Maidan.",
        transportMode: "walk",
        transportLabel: "Queens Way Gardens \xB7 \u20B950",
        durationLabel: "75 min gallery walk",
        fareInr: 50,
        accentColor: "emerald",
        mapX: 340,
        mapY: 600,
        shortMapName: "1. Victoria Memorial",
        mapSubtitle: "Makrana Marble Galleries",
        bannerImage: {
          src: ASSETS.victoriaMemorial,
          alt: "Victoria Memorial marble dome and reflecting pool",
          title: "Makrana Marble Rotunda",
          subtitle: "Indo-Saracenic Revival \xB7 Dedicated 1921"
        }
      },
      {
        id: "stop-park-street-salon",
        legNumber: 2,
        offsetMinutes: 85,
        roleLabel: "Tea & Confectionery",
        title: "Park Street Heritage Tearooms & Mansions",
        description: "Cross Chowringhee into Park Street\u2019s art-deco apartments and century-old Swiss patisseries for Darjeeling first-flush tea and pastries.",
        transportMode: "taxi",
        transportLabel: "Yellow Ambassador Taxi \xB7 \u20B990",
        durationLabel: "55 min salon stop",
        fareInr: 90,
        accentColor: "yellow",
        mapX: 420,
        mapY: 540,
        shortMapName: "2. Park Street",
        mapSubtitle: "Heritage Tearooms",
        galleryImages: [
          {
            src: ASSETS.yellowTaxi,
            alt: "Yellow Ambassador taxi parked on heritage street",
            caption: "Chowringhee Taxi Loop"
          },
          {
            src: ASSETS.dilkhushaCutlet,
            alt: "Heritage cutlet and mustard kasundi",
            caption: "Tea-Time Savory Plate"
          }
        ]
      },
      {
        id: "stop-raj-bhavan",
        legNumber: 3,
        offsetMinutes: 150,
        roleLabel: "Georgian Facades",
        title: "Esplanade Tram Loop & Raj Bhavan Perimeter",
        description: "Glide past the ionic porticoes of Raj Bhavan (1803) and St. John\u2019s Churchyard along the shaded Esplanade tram loop.",
        transportMode: "tram",
        transportLabel: "Esplanade Heritage Tram \xB7 \u20B920",
        durationLabel: "40 min tram loop",
        fareInr: 20,
        accentColor: "terracotta",
        mapX: 380,
        mapY: 470,
        shortMapName: "3. Raj Bhavan",
        mapSubtitle: "Ionic Portico & Tram Loop"
      },
      {
        id: "stop-babughat-twilight",
        legNumber: 4,
        offsetMinutes: 200,
        roleLabel: "Riverfront Promenade",
        title: "Eden Gardens Walk & Prinsep Ghat Columns",
        description: "End beneath the Palladian Doric columns facing Vidyasagar Setu as ferry lights shimmer across the Hooghly.",
        transportMode: "walk",
        transportLabel: "River Promenade \xB7 1.1 km",
        durationLabel: "45 min twilight walk",
        fareInr: 0,
        accentColor: "blue",
        mapX: 290,
        mapY: 480,
        shortMapName: "4. Eden & Riverfront",
        mapSubtitle: "Vidyasagar Setu Horizon"
      }
    ],
    budgetItems: [
      { label: "Victoria Memorial Garden & Museum Admission", amountInr: 50 },
      { label: "Yellow Ambassador Ride via Chowringhee", amountInr: 90, highlighted: true },
      { label: "Esplanade Heritage Tram Ticket", amountInr: 20 },
      { label: "Park Street First-Flush Tea & Kathi Roll Supper", amountInr: 480 }
    ]
  }
];
var ALL_EATERIES = [
  {
    id: "indian-coffee-house",
    district: "College Street \xB7 Estd. 1876",
    established: "1876",
    priceForTwo: 150,
    proximityLabel: "120m from Tram Stop",
    name: "Indian Coffee House",
    description: "The hallowed cathedral of Bengali adda. Satyajit Ray and Amartya Sen debated cinema and economics here over hot infusion brew and crisp potato cutlets.",
    signaturePairing: "Hot Infusion & Mutton Cutlet",
    hours: "09:00 AM \u2013 09:00 PM",
    imageSrc: ASSETS.coffeeHouse,
    imageAlt: "Interior of historic Indian Coffee House on College Street Kolkata with high ceilings, pendant fans, and dark teak tables",
    accentTheme: "yellow",
    trailIds: ["boi-para-ghat", "dawn-river-circuit", "victorian-maidan"]
  },
  {
    id: "paramount-sherbets",
    district: "Bankim Chatterjee St \xB7 Estd. 1918",
    established: "1918",
    priceForTwo: 180,
    proximityLabel: "Adjacent to Dasgupta & Co.",
    name: "Paramount Sherbets & Syrups",
    description: "Secret botanical syrups patronized by Subhas Chandra Bose. The iconic green tender coconut Daab Sherbet blends shaved malai pulp with chilled nectar.",
    signaturePairing: "Daab Sherbet & Malai Passion",
    hours: "11:00 AM \u2013 09:30 PM",
    imageSrc: ASSETS.paramountSherbet,
    imageAlt: "Two frosted glass goblets of chilled green Daab Sherbet topped with tender coconut malai on an antique marble table",
    accentTheme: "blue",
    trailIds: ["boi-para-ghat", "dawn-river-circuit"]
  },
  {
    id: "dilkhusha-cabin",
    district: "MG Road Crossing \xB7 Estd. 1907",
    established: "1907",
    priceForTwo: 220,
    proximityLabel: "Near MG Road Tram Junction",
    name: "Dilkhusha Cabin",
    description: "Famed for its vintage mahogany privacy booths and the signature Kabiraji cutlet, draped in gossamer fried egg-lace netting and served with sharp kasundi.",
    signaturePairing: "Chicken Kabiraji & Kasundi",
    hours: "12:00 PM \u2013 08:30 PM",
    imageSrc: ASSETS.dilkhushaCutlet,
    imageAlt: "Traditional Bengali Kabiraji cutlet wrapped in crispy golden egg-lace netting with kasundi mustard dip on a marble cafe table",
    accentTheme: "terracotta",
    trailIds: ["boi-para-ghat"]
  },
  {
    id: "flurys-park-street",
    district: "Park Street \xB7 Estd. 1927",
    established: "1927",
    priceForTwo: 650,
    proximityLabel: "Opposite Asiatic Society Lane",
    name: "Flurys Swiss Confectionery",
    description: "Calcutta\u2019s quintessential European tearoom on Park Street. Renowned for rum balls, crisp puff patties, and silver-pot Darjeeling tea since 1927.",
    signaturePairing: "Darjeeling First Flush & Rum Ball",
    hours: "07:30 AM \u2013 10:30 PM",
    specimenQuote: "Archival Plate 04 \xB7 Marble-Counter Salon",
    accentTheme: "yellow",
    trailIds: ["victorian-maidan", "boi-para-ghat"]
  },
  {
    id: "nizams-kathi",
    district: "Hogg Street \xB7 Estd. 1932",
    established: "1932",
    priceForTwo: 320,
    proximityLabel: "Behind New Market Arcade",
    name: "Nizam\u2019s Restaurant",
    description: "Birthplace of the Calcutta Kathi Roll\u2014flaky paratha griddled with egg, skewered spiced kebab, pickled onions, and green chili wrapped in butter paper.",
    signaturePairing: "Double Mutton Egg Kathi Roll",
    hours: "11:30 AM \u2013 11:00 PM",
    specimenQuote: "Archival Plate 05 \xB7 Iron-Skewer Hearth",
    accentTheme: "terracotta",
    trailIds: ["victorian-maidan"]
  },
  {
    id: "putiram-sweets",
    district: "Surya Sen St \xB7 Estd. 1898",
    established: "1898",
    priceForTwo: 140,
    proximityLabel: "70m North of Presidency Gate",
    name: "Putiram Sweetmeat House",
    description: "A century-old morning institution near College Square serving puffed radhaballavi, spiced potato dum, and winter nolen gur sandesh.",
    signaturePairing: "Radhaballavi & Nolen Gur Sandesh",
    hours: "06:30 AM \u2013 09:00 PM",
    specimenQuote: "Archival Plate 06 \xB7 Earthenware Bhnar",
    accentTheme: "blue",
    trailIds: ["dawn-river-circuit"]
  }
];
var INITIAL_FIELD_MEMORIES = [
  {
    id: "mem-1928",
    year: "1928",
    neighborhood: "College Street",
    author: "Nirmalendu Sen, Cartographer",
    title: "Morning Ink & Secondhand Folios Under Banyan Shade",
    excerpt: "Before nine o\u2019clock, the corrugated shutters along Bankim Chatterjee Street roll upward in unison, releasing the scent of foxed rag paper and damp monsoon masonry.",
    landmarkTag: "College Street Boi-Para"
  },
  {
    id: "mem-1954",
    year: "1954",
    neighborhood: "Strand Road & Howrah",
    author: "Arundhati Bose, Architectural Sketcher",
    title: "Steam Launches Beneath the Cantilever Shadow",
    excerpt: "From the wooden benches of the Armenian Ghat ferry, the diagonal steel lattice of Howrah Bridge dissolves into golden river mist every November morning.",
    landmarkTag: "Howrah Bridge"
  },
  {
    id: "mem-1979",
    year: "1979",
    neighborhood: "Esplanade & Park Street",
    author: "Subrata Chatterjee, Urban Chronicler",
    title: "Route 24 Tram Bell Through Monsoon Puddles",
    excerpt: "Seated on slatted Burmese teak inside the second coach, one watches chrome-yellow Ambassadors splash past Chowringhee Mansions toward the Maidan.",
    landmarkTag: "Park Street Tramway"
  },
  {
    id: "mem-2024",
    year: "2024",
    neighborhood: "Kumartuli",
    author: "Meera Ganguly, Heritage Conservator",
    title: "Alluvial Silt & Bamboo Armatures at First Light",
    excerpt: "Three lanes west of Chitpur Road, courtyard workshops dry clay sculptures under louvered skylights while wooden country boats unload Ganga silt at the ghat.",
    landmarkTag: "Kumartuli Ghat"
  }
];
function synthesizeRouteFromInputs(params) {
  const { prompt, departureId, embarkationId, affinities, preferredTrailId } = params;
  const q = prompt.toLowerCase();
  let baseTrail = CURATED_TRAILS[0];
  if (preferredTrailId) {
    baseTrail = CURATED_TRAILS.find((t) => t.id === preferredTrailId) ?? CURATED_TRAILS[0];
  } else if (q.includes("victoria") || q.includes("marble") || q.includes("maidan") || q.includes("park street") || departureId === "victoria") {
    baseTrail = CURATED_TRAILS[2];
  } else if (q.includes("dawn") || q.includes("howrah") || q.includes("flower") || q.includes("kumartuli") || q.includes("\u20B9400") || q.includes("400") || departureId === "howrah" || departureId === "kumartuli" || affinities.includes("river-sunrise") && !affinities.includes("colonial-architecture")) {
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
        description: `Begin your bespoke passage at ${depOption.label}. ${stop.description}`
      };
    }
    return { ...stop };
  });
  const pts = clonedStops.map((s) => [s.mapX, s.mapY]);
  let dynamicPath = baseTrail.svgRoutePath;
  if (pts.length >= 2) {
    dynamicPath = pts.map((pt, i) => {
      if (i === 0) return `M ${pt[0]} ${pt[1]}`;
      const prev = pts[i - 1];
      const cx = Math.round((prev[0] + pt[0]) / 2 + (i % 2 === 0 ? -18 : 18));
      const cy = Math.round((prev[1] + pt[1]) / 2);
      return `Q ${cx} ${cy}, ${pt[0]} ${pt[1]}`;
    }).join(" ");
  }
  return {
    ...baseTrail,
    departureId,
    embarkationId,
    affinities: affinities.length > 0 ? affinities : baseTrail.affinities,
    stops: clonedStops,
    svgRoutePath: dynamicPath
  };
}

// Backend/store.ts
import fs from "fs/promises";
import path from "path";
var DATA_DIR = path.resolve(process.cwd(), "Backend", "data");
var STORE_PATH = path.join(DATA_DIR, "gazette-store.json");
function createSeedStore() {
  return {
    trails: structuredClone(CURATED_TRAILS),
    eateries: structuredClone(ALL_EATERIES),
    memories: structuredClone(INITIAL_FIELD_MEMORIES),
    savedTrails: [],
    savedDishIds: [],
    conciergeRequests: []
  };
}
var writeQueue = Promise.resolve();
async function ensureStoreFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    const seed = createSeedStore();
    return {
      trails: Array.isArray(parsed.trails) && parsed.trails.length > 0 ? parsed.trails : seed.trails,
      eateries: Array.isArray(parsed.eateries) && parsed.eateries.length > 0 ? parsed.eateries : seed.eateries,
      memories: Array.isArray(parsed.memories) && parsed.memories.length > 0 ? parsed.memories : seed.memories,
      savedTrails: Array.isArray(parsed.savedTrails) ? parsed.savedTrails : [],
      savedDishIds: Array.isArray(parsed.savedDishIds) ? parsed.savedDishIds : [],
      conciergeRequests: Array.isArray(parsed.conciergeRequests) ? parsed.conciergeRequests : []
    };
  } catch {
    const seed = createSeedStore();
    await fs.writeFile(STORE_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}
async function readStore() {
  await writeQueue;
  return ensureStoreFile();
}
async function mutateStore(mutator) {
  let result;
  const run = writeQueue.then(async () => {
    const draft = await ensureStoreFile();
    result = await mutator(draft);
    const tmpPath = `${STORE_PATH}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(draft, null, 2), "utf8");
    await fs.rename(tmpPath, STORE_PATH);
  });
  writeQueue = run.catch(() => void 0);
  await run;
  return result;
}
function addMemoryToStore(memory) {
  return mutateStore((draft) => {
    draft.memories = [memory, ...draft.memories];
    return memory;
  });
}
function addTrailToStore(trail) {
  return mutateStore((draft) => {
    draft.trails = [...draft.trails, trail];
    return trail;
  });
}
function addEateryToStore(eatery) {
  return mutateStore((draft) => {
    draft.eateries = [...draft.eateries, eatery];
    return eatery;
  });
}
function addConciergeRequestToStore(request) {
  return mutateStore((draft) => {
    draft.conciergeRequests = [request, ...draft.conciergeRequests];
    return request;
  });
}
function saveTrailToStore(trail) {
  return mutateStore((draft) => {
    draft.savedTrails = [trail, ...draft.savedTrails.filter((t) => t.id !== trail.id)];
    return draft.savedTrails;
  });
}
function removeSavedTrailFromStore(trailId) {
  return mutateStore((draft) => {
    draft.savedTrails = draft.savedTrails.filter((t) => t.id !== trailId);
    return draft.savedTrails;
  });
}
function toggleSavedDishInStore(eateryId) {
  return mutateStore((draft) => {
    if (draft.savedDishIds.includes(eateryId)) {
      draft.savedDishIds = draft.savedDishIds.filter((id) => id !== eateryId);
    } else {
      draft.savedDishIds = [...draft.savedDishIds, eateryId];
    }
    return draft.savedDishIds;
  });
}

// Backend/server.ts
var PORT = Number(process.env.PORT || process.env.BACKEND_PORT || 3002);
var VALID_DEPARTURES = new Set(DEPARTURE_OPTIONS.map((d) => d.id));
var VALID_EMBARKATIONS = new Set(EMBARKATION_OPTIONS.map((e) => e.id));
var VALID_AFFINITIES = /* @__PURE__ */ new Set([
  "colonial-architecture",
  "yellow-taxi",
  "river-sunrise",
  "bohemian-adda",
  "literary-bookstalls"
]);
var VALID_TRANSPORT = /* @__PURE__ */ new Set(["tram", "walk", "taxi", "ferry"]);
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") return null;
  return new GoogleGenAI({ apiKey });
}
function cleanText(value, maxLen = 500) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}
function cleanNumber(value, fallback, min, max) {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function buildSvgPathFromStops(stops) {
  if (stops.length < 2) return "M 340 540 L 470 330";
  return stops.map((pt, idx) => {
    if (idx === 0) return `M ${pt.mapX} ${pt.mapY}`;
    const prev = stops[idx - 1];
    const cx = Math.round((prev.mapX + pt.mapX) / 2 + (idx % 2 === 0 ? -18 : 18));
    const cy = Math.round((prev.mapY + pt.mapY) / 2);
    return `Q ${cx} ${cy}, ${pt.mapX} ${pt.mapY}`;
  }).join(" ");
}
function matchVisionFallback(fileName, trails) {
  const lower = fileName.toLowerCase();
  if (lower.includes("howrah") || lower.includes("bridge") || lower.includes("river") || lower.includes("ghat") || lower.includes("kumartuli") || lower.includes("ferry")) {
    return {
      matchedTone: "Hooghly Riverfront & Cantilever Steel",
      summary: "Detected waterfront lattice and morning river mist cues\u2014matched with Howrah Jetty, Mullik Ghat flower stalls, and Kumartuli studios.",
      recommendedPrompt: "Dawn ferry across Hooghly River beneath Howrah Bridge to Mullik Ghat and Kumartuli",
      recommendedTrailId: trails.find((t) => t.id === "dawn-river-circuit")?.id ?? trails[0]?.id ?? "boi-para-ghat",
      source: "archival-matcher"
    };
  }
  if (lower.includes("victoria") || lower.includes("marble") || lower.includes("maidan") || lower.includes("park") || lower.includes("dome") || lower.includes("palace")) {
    return {
      matchedTone: "Indo-Saracenic Makrana Marble & Maidan",
      summary: "Detected classical colonnade and marble dome geometry\u2014matched with Victoria Memorial gardens, Park Street salons, and Esplanade.",
      recommendedPrompt: "Victoria Memorial Makrana marble domes, Park Street heritage tearooms, and Raj Bhavan tram loop",
      recommendedTrailId: trails.find((t) => t.id === "victorian-maidan")?.id ?? trails[0]?.id ?? "boi-para-ghat",
      source: "archival-matcher"
    };
  }
  return {
    matchedTone: "Central Calcutta Heritage & Tram Corridor",
    summary: "Matched warm ochre plasterwork and arterial streetscape with Park Street tramlines, College Street Boi-Para, and Kumartuli.",
    recommendedPrompt: "Heritage facades matched from uploaded landmark photograph via Park Street and College Street",
    recommendedTrailId: trails.find((t) => t.id === "boi-para-ghat")?.id ?? trails[0]?.id ?? "boi-para-ghat",
    source: "archival-matcher"
  };
}
var app = express();
app.use(express.json({ limit: "10mb" }));
app.get("/api/health", async (_req, res) => {
  try {
    const store = await readStore();
    res.json({
      ok: true,
      service: "kolkata-trail-backend",
      geminiEnabled: Boolean(getGeminiClient()),
      counts: {
        trails: store.trails.length,
        eateries: store.eateries.length,
        memories: store.memories.length,
        savedTrails: store.savedTrails.length,
        savedDishes: store.savedDishIds.length,
        conciergeRequests: store.conciergeRequests.length
      }
    });
  } catch (err) {
    console.error("Health check error:", err);
    res.status(500).json({ error: "Unable to read backend store." });
  }
});
app.get("/api/gazette", async (_req, res) => {
  try {
    const store = await readStore();
    res.json(store);
  } catch (err) {
    console.error("Bootstrap error:", err);
    res.status(500).json({ error: "Unable to load gazette records." });
  }
});
app.post("/api/routes/orchestrate", async (req, res) => {
  try {
    const store = await readStore();
    const prompt = cleanText(req.body?.prompt, 400);
    const rawDep = cleanText(req.body?.departureId, 40);
    const rawEmb = cleanText(req.body?.embarkationId, 20);
    const preferredTrailId = cleanText(req.body?.preferredTrailId, 80) || void 0;
    const departureId = VALID_DEPARTURES.has(rawDep) ? rawDep : "park-street";
    const embarkationId = VALID_EMBARKATIONS.has(rawEmb) ? rawEmb : "0930";
    const affinities = Array.isArray(req.body?.affinities) ? req.body.affinities.filter(
      (a) => typeof a === "string" && VALID_AFFINITIES.has(a)
    ) : [];
    const customMatch = preferredTrailId ? store.trails.find((t) => t.id === preferredTrailId) : void 0;
    let synthesized = customMatch ? {
      ...customMatch,
      departureId,
      embarkationId,
      affinities: affinities.length > 0 ? affinities : customMatch.affinities
    } : synthesizeRouteFromInputs({
      prompt,
      departureId,
      embarkationId,
      affinities,
      preferredTrailId
    });
    const ai = getGeminiClient();
    if (ai && prompt.length >= 4) {
      try {
        const aiResponse = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            "You are the editorial cartographer for Kolkata Trail (Calcutta Architectural Gazette).",
            `User request: "${prompt}"`,
            `Departure: ${departureId}, Embarkation: ${embarkationId}, Affinities: ${affinities.join(", ") || "none"}.`,
            `Base trail title: "${synthesized.title}".`,
            'Return strict JSON with keys: "title" (concise literary Calcutta route title under 70 chars), "subtitle" (3 short middle-dot phrases), and "note" (1 concise editorial tip under 120 chars).'
          ].join("\n"),
          config: {
            responseMimeType: "application/json"
          }
        });
        const parsed = JSON.parse(aiResponse.text ?? "{}");
        if (typeof parsed.title === "string" && parsed.title.trim()) {
          synthesized = {
            ...synthesized,
            title: parsed.title.trim().slice(0, 90),
            subtitle: typeof parsed.subtitle === "string" && parsed.subtitle.trim() ? parsed.subtitle.trim().slice(0, 120) : synthesized.subtitle
          };
          return res.json({
            trail: synthesized,
            source: "gemini",
            note: typeof parsed.note === "string" ? parsed.note.trim() : void 0
          });
        }
      } catch (aiErr) {
        console.warn("Gemini orchestration fallback triggered:", aiErr);
      }
    }
    res.json({
      trail: synthesized,
      source: "gazette-engine"
    });
  } catch (err) {
    console.error("Orchestrate error:", err);
    res.status(500).json({ error: "Unable to synthesize route." });
  }
});
app.post("/api/vision/match", async (req, res) => {
  try {
    const store = await readStore();
    const fileName = cleanText(req.body?.fileName, 160);
    const imageDataUrl = typeof req.body?.imageDataUrl === "string" ? req.body.imageDataUrl : "";
    const ai = getGeminiClient();
    const dataUrlMatch = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (ai && dataUrlMatch) {
      try {
        const mimeType = dataUrlMatch[1];
        const base64Data = dataUrlMatch[2];
        const trailOptions = store.trails.map((t) => `${t.id}: ${t.title}`).join("; ");
        const aiResponse = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            {
              inlineData: {
                mimeType,
                data: base64Data
              }
            },
            {
              text: `Identify Kolkata architectural or street cues in this image and pick the best matching trail ID from: [${trailOptions}]. Return strict JSON with keys: matchedTone (string), summary (1 sentence under 140 chars), recommendedPrompt (string), recommendedTrailId (string).`
            }
          ],
          config: {
            responseMimeType: "application/json"
          }
        });
        const parsed = JSON.parse(aiResponse.text ?? "{}");
        if (parsed.matchedTone && parsed.recommendedPrompt) {
          const validTrailId = store.trails.find((t) => t.id === parsed.recommendedTrailId)?.id ?? store.trails[0]?.id ?? "boi-para-ghat";
          return res.json({
            matchedTone: parsed.matchedTone.slice(0, 90),
            summary: (parsed.summary || "Matched from architectural composition.").slice(0, 180),
            recommendedPrompt: parsed.recommendedPrompt.slice(0, 200),
            recommendedTrailId: validTrailId,
            source: "gemini"
          });
        }
      } catch (aiErr) {
        console.warn("Gemini vision fallback triggered:", aiErr);
      }
    }
    res.json(matchVisionFallback(fileName, store.trails));
  } catch (err) {
    console.error("Vision match error:", err);
    res.status(500).json({ error: "Unable to analyze landmark plate." });
  }
});
app.get("/api/memories", async (_req, res) => {
  const store = await readStore();
  res.json(store.memories);
});
app.post("/api/memories", async (req, res) => {
  try {
    const title = cleanText(req.body?.title, 120);
    const neighborhood = cleanText(req.body?.neighborhood, 80);
    const excerpt = cleanText(req.body?.excerpt, 600);
    const author = cleanText(req.body?.author, 80) || "Visiting Chronicler";
    const landmarkTag = cleanText(req.body?.landmarkTag, 80) || "Heritage Walk";
    const year = cleanText(req.body?.year, 12) || String((/* @__PURE__ */ new Date()).getFullYear());
    if (title.length < 3 || neighborhood.length < 2 || excerpt.length < 10) {
      return res.status(400).json({
        error: "Please provide a headline (3+ chars), neighborhood, and field note (10+ chars)."
      });
    }
    const created = {
      id: `mem-${Date.now()}`,
      year,
      neighborhood,
      author,
      title,
      excerpt,
      landmarkTag,
      isUserSubmitted: true
    };
    await addMemoryToStore(created);
    res.status(201).json(created);
  } catch (err) {
    console.error("Create memory error:", err);
    res.status(500).json({ error: "Unable to archive field memory." });
  }
});
app.get("/api/trails", async (_req, res) => {
  const store = await readStore();
  res.json(store.trails);
});
app.post("/api/trails", async (req, res) => {
  try {
    const store = await readStore();
    const title = cleanText(req.body?.title, 110);
    const subtitle = cleanText(req.body?.subtitle, 140) || "Custom Curated Calcutta Passage";
    const archiveSource = cleanText(req.body?.archiveSource, 120) || "Kolkata Trail Editorial Submission";
    const rawDep = cleanText(req.body?.departureId, 40);
    const rawEmb = cleanText(req.body?.embarkationId, 20);
    const departureId = VALID_DEPARTURES.has(rawDep) ? rawDep : "park-street";
    const embarkationId = VALID_EMBARKATIONS.has(rawEmb) ? rawEmb : "0930";
    const affinities = Array.isArray(req.body?.affinities) ? req.body.affinities.filter(
      (a) => typeof a === "string" && VALID_AFFINITIES.has(a)
    ) : ["colonial-architecture"];
    const rawStops = Array.isArray(req.body?.stops) ? req.body.stops : [];
    if (title.length < 4 || rawStops.length < 2) {
      return res.status(400).json({
        error: "A trail dossier requires a title (4+ chars) and at least 2 route stops."
      });
    }
    const depOption = DEPARTURE_OPTIONS.find((d) => d.id === departureId) ?? DEPARTURE_OPTIONS[0];
    const accents = ["yellow", "terracotta", "blue", "emerald"];
    const stops = rawStops.slice(0, 6).map((rawStop, idx) => {
      const stopTitle = cleanText(rawStop?.title, 90) || `Stop ${idx + 1}`;
      const description = cleanText(rawStop?.description, 320) || "Curated architectural waypoint along the trail.";
      const rawMode = cleanText(rawStop?.transportMode, 20);
      const transportMode = VALID_TRANSPORT.has(rawMode) ? rawMode : "walk";
      const fareInr = cleanNumber(rawStop?.fareInr, 0, 0, 1e4);
      const durationLabel = cleanText(rawStop?.durationLabel, 40) || "40 min leg";
      const baseX = depOption.coords[0];
      const baseY = depOption.coords[1];
      const mapX = Math.max(150, Math.min(620, Math.round(baseX + (idx % 2 === 0 ? idx * 28 : -idx * 24))));
      const mapY = Math.max(95, Math.min(625, Math.round(baseY - idx * 78)));
      const modePrefix = transportMode === "tram" ? "Vintage Tram" : transportMode === "taxi" ? "Yellow Ambassador" : transportMode === "ferry" ? "Hooghly Ferry" : "Walking Promenade";
      return {
        id: `stop-${Date.now()}-${idx + 1}`,
        legNumber: idx + 1,
        offsetMinutes: idx * 55,
        roleLabel: idx === 0 ? "Departure" : idx === rawStops.length - 1 ? "Terminus" : `Waypoint ${idx + 1}`,
        title: stopTitle,
        description,
        transportMode,
        transportLabel: fareInr > 0 ? `${modePrefix} \xB7 \u20B9${fareInr}` : modePrefix,
        durationLabel,
        fareInr,
        accentColor: accents[idx % accents.length],
        mapX,
        mapY,
        shortMapName: `${idx + 1}. ${stopTitle.slice(0, 22)}`,
        mapSubtitle: modePrefix
      };
    });
    const stopsFareTotal = stops.reduce((sum, s) => sum + s.fareInr, 0);
    const requestedBudget = cleanNumber(req.body?.totalBudgetInr, stopsFareTotal + 180, 50, 5e4);
    const totalBudgetInr = Math.max(requestedBudget, stopsFareTotal);
    const refreshmentAllowance = Math.max(0, totalBudgetInr - stopsFareTotal);
    const nextIndex = store.trails.length + 1;
    const dossierNumber = cleanText(req.body?.dossierNumber, 40) || `Route Dossier No. ${String(nextIndex).padStart(2, "0")}`;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
    const newTrail = {
      id: `${slug || "custom-trail"}-${Date.now()}`,
      dossierNumber,
      archiveSource,
      title,
      subtitle,
      departureId,
      embarkationId,
      affinities: affinities.length > 0 ? affinities : ["colonial-architecture"],
      totalHours: cleanText(req.body?.totalHours, 24) || `${(stops.length * 0.9).toFixed(1)} Hrs`,
      distanceKm: cleanText(req.body?.distanceKm, 24) || `${(stops.length * 1.6).toFixed(1)} km`,
      paceIndex: cleanText(req.body?.paceIndex, 32) || "Curated",
      paceSubtext: "Editorial Submission",
      totalBudgetInr,
      usdEstimate: `~$${(totalBudgetInr / 83).toFixed(2)} USD`,
      svgRoutePath: buildSvgPathFromStops(stops),
      stops,
      budgetItems: [
        ...stops.filter((s) => s.fareInr > 0).map((s) => ({
          label: `${s.title} (${s.transportLabel.split("\xB7")[0].trim()})`,
          amountInr: s.fareInr,
          highlighted: s.transportMode === "taxi"
        })),
        ...refreshmentAllowance > 0 ? [{ label: "Tea Salon & Heritage Admission Allowance", amountInr: refreshmentAllowance }] : []
      ],
      recommendedEateryIds: store.eateries.slice(0, 3).map((e) => e.id)
    };
    await addTrailToStore(newTrail);
    res.status(201).json(newTrail);
  } catch (err) {
    console.error("Create trail error:", err);
    res.status(500).json({ error: "Unable to publish new trail dossier." });
  }
});
app.get("/api/eateries", async (_req, res) => {
  const store = await readStore();
  res.json(store.eateries);
});
app.post("/api/eateries", async (req, res) => {
  try {
    const name = cleanText(req.body?.name, 90);
    const district = cleanText(req.body?.district, 80);
    const established = cleanText(req.body?.established, 16) || "1935";
    const priceForTwo = cleanNumber(req.body?.priceForTwo, 240, 40, 1e4);
    const proximityLabel = cleanText(req.body?.proximityLabel, 80) || "Along Heritage Tram Corridor";
    const description = cleanText(req.body?.description, 400);
    const signaturePairing = cleanText(req.body?.signaturePairing, 100);
    const hours = cleanText(req.body?.hours, 60) || "08:00 AM \u2013 09:00 PM";
    const rawTheme = cleanText(req.body?.accentTheme, 20);
    const accentTheme = rawTheme === "blue" || rawTheme === "terracotta" ? rawTheme : "yellow";
    const trailId = cleanText(req.body?.trailId, 80) || "boi-para-ghat";
    if (name.length < 2 || district.length < 2 || description.length < 10 || signaturePairing.length < 3) {
      return res.status(400).json({
        error: "Eatery requires name, district, signature pairing, and description (10+ chars)."
      });
    }
    const created = {
      id: `eatery-${Date.now()}`,
      district: `${district} \xB7 Estd. ${established}`,
      established,
      priceForTwo,
      proximityLabel,
      name,
      description,
      signaturePairing,
      hours,
      specimenQuote: `Guild Ledger \xB7 Estd. ${established}`,
      accentTheme,
      trailIds: [trailId]
    };
    await addEateryToStore(created);
    res.status(201).json(created);
  } catch (err) {
    console.error("Create eatery error:", err);
    res.status(500).json({ error: "Unable to register heritage eatery." });
  }
});
app.get("/api/concierge", async (_req, res) => {
  const store = await readStore();
  res.json(store.conciergeRequests);
});
app.post("/api/concierge", async (req, res) => {
  try {
    const store = await readStore();
    const travelerName = cleanText(req.body?.travelerName, 100);
    const email = cleanText(req.body?.email, 120);
    const rawDep = cleanText(req.body?.departureId, 40);
    const rawEmb = cleanText(req.body?.embarkationId, 20);
    const departureId = VALID_DEPARTURES.has(rawDep) ? rawDep : "park-street";
    const embarkationId = VALID_EMBARKATIONS.has(rawEmb) ? rawEmb : "0930";
    const partySize = cleanNumber(req.body?.partySize, 2, 1, 20);
    const budgetInr = cleanNumber(req.body?.budgetInr, 750, 100, 5e4);
    const notes = cleanText(req.body?.notes, 600);
    const affinities = Array.isArray(req.body?.affinities) ? req.body.affinities.filter(
      (a) => typeof a === "string" && VALID_AFFINITIES.has(a)
    ) : [];
    if (travelerName.length < 2 || !isValidEmail(email) || notes.length < 12) {
      return res.status(400).json({
        error: "Please enter your name, a valid email address, and journey notes (12+ characters)."
      });
    }
    const seq = String(store.conciergeRequests.length + 1).padStart(3, "0");
    const created = {
      id: `conc-${Date.now()}`,
      dossierRef: `KT-${(/* @__PURE__ */ new Date()).getFullYear()}-${seq}`,
      travelerName,
      email,
      departureId,
      embarkationId,
      partySize,
      budgetInr,
      affinities,
      notes,
      status: "queued-for-guild",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    await addConciergeRequestToStore(created);
    res.status(201).json(created);
  } catch (err) {
    console.error("Create concierge request error:", err);
    res.status(500).json({ error: "Unable to record concierge dispatch." });
  }
});
app.get("/api/saved-trails", async (_req, res) => {
  const store = await readStore();
  res.json(store.savedTrails);
});
app.post("/api/saved-trails", async (req, res) => {
  try {
    const trail = req.body?.trail;
    if (!trail || typeof trail.id !== "string" || typeof trail.title !== "string") {
      return res.status(400).json({ error: "Invalid trail payload." });
    }
    const updated = await saveTrailToStore(trail);
    res.status(201).json(updated);
  } catch (err) {
    console.error("Save trail error:", err);
    res.status(500).json({ error: "Unable to save trail." });
  }
});
app.delete("/api/saved-trails/:id", async (req, res) => {
  try {
    const updated = await removeSavedTrailFromStore(req.params.id);
    res.json(updated);
  } catch (err) {
    console.error("Delete saved trail error:", err);
    res.status(500).json({ error: "Unable to remove saved trail." });
  }
});
app.post("/api/saved-dishes/toggle", async (req, res) => {
  try {
    const eateryId = cleanText(req.body?.eateryId, 80);
    if (!eateryId) {
      return res.status(400).json({ error: "eateryId is required." });
    }
    const updated = await toggleSavedDishInStore(eateryId);
    res.json(updated);
  } catch (err) {
    console.error("Toggle dish error:", err);
    res.status(500).json({ error: "Unable to toggle eatery reservation." });
  }
});
var distDir = path2.resolve(process.cwd(), "dist");
if (fs2.existsSync(path2.join(distDir, "index.html"))) {
  app.use(express.static(distDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(path2.join(distDir, "index.html"));
  });
}
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Kolkata Trail Gazette Backend listening on http://localhost:${PORT}`);
});
