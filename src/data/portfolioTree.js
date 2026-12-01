import {
  DEFAULT_PORTFOLIO_CONFIG,
  getProjectsForCategory as getLegacyProjects,
  getStoredPortfolioConfig,
  resolveProjectListKey,
  setStoredPortfolioConfig,
} from './portfolioConfig'
import { architecturalProjects } from './architecturalProjects'
import { commercialProjects } from './commercialProjects'
import { interiorProjects } from './interiorProjects'
import { emptyPage, isJunkText, slugify, validateServiceTree } from './serviceTree'

/** Encode website-assets path segments (spaces / unicode safe). */
function websiteAsset(...parts) {
  return `/website-assets/${parts.map((part) => encodeURIComponent(String(part || ''))).join('/')}`
}

/**
 * Build an Office-style collection subcategory:
 * /<category>/<slug> with room cards (highlights) from asset folders.
 * Admin can edit titles/images/sections freely after save.
 * def.assetPrefix: 'commercial interior' | 'INTERIOR'
 */
export function buildCommercialCollectionSubcategory(def = {}) {
  const id = String(def.id || def.slug || 'collection')
  const slug = String(def.slug || id)
  const name = String(def.name || slug)
  const assetRoot = String(def.assetRoot || '')
  const assetPrefix = String(def.assetPrefix || 'commercial interior')
  const label = String(def.label || 'COMMERCIAL INTERIORS')
  const rooms = Array.isArray(def.rooms) ? def.rooms : []
  const zoneBlurb =
    def.zoneBlurb ||
    'Every zone is planned for brand expression, guest comfort, and day-to-day operational clarity.'
  const defaultRoomText =
    def.defaultRoomText ||
    ((roomTitle) =>
      `${roomTitle} interiors designed for guest flow, brand atmosphere, and lasting material quality.`)

  const highlights = rooms.map((room) => {
    const roomId = room.id || `${id}-${room.slug || slugify(room.title || room.folder)}`
    const roomSlug = room.slug || slugify(room.title || room.folder || roomId)
    const roomTitle = room.title || room.folder || roomSlug
    const roomText = room.text || defaultRoomText(roomTitle)
    const images = (room.files || []).map((file) =>
      websiteAsset(assetPrefix, assetRoot, room.folder, file)
    )
    const cover = images[0] || ''
    const below = images.slice(1)
    const sectionSources = below.length ? below : images.slice(0, 1)
    return {
      id: roomId,
      slug: roomSlug,
      title: roomTitle,
      text: roomText,
      image: cover,
      published: true,
      detail: {
        banner: {
          show: true,
          label,
          title: roomTitle,
          accent: 'by Unique Graphics®',
          subtitle: roomText,
          images: cover ? [cover] : [],
        },
        intro: {
          show: true,
          heading: `${roomTitle} — ${name}`,
          paragraph1: roomText,
          paragraph2: zoneBlurb,
        },
        sections: sectionSources.map((src, i) => ({
          id: `${roomId}-sec-${i + 1}`,
          title: i === 0 ? `${roomTitle} atmosphere` : `${roomTitle} detailing`,
          text:
            i === 0
              ? 'Spatial mood, lighting layers, and material palette composed for this zone.'
              : 'Joinery, finishes, and furniture coordination tuned to daily use.',
          media: src,
          mediaType: 'image',
        })),
        gallery: below.map((src, i) => ({
          id: `${roomId}-gal-${i + 1}`,
          image: src,
          caption: `${roomTitle} ${i + 2}`,
        })),
        closing: {
          show: true,
          heading: `Plan ${name} interiors with Unique Graphics.`,
          paragraph:
            def.roomClosingParagraph ||
            'Share your brief, seating count, and brand direction — we will shape each zone around how the space performs.',
          buttonLabel: def.closingButton || 'Request Consultation',
          buttonLink: '/contacts',
        },
      },
    }
  })

  const cover = highlights[0]?.image || ''
  const bannerImages = [
    cover,
    highlights[1]?.image || cover,
    highlights[2]?.image || cover,
  ].filter(Boolean)

  return {
    id,
    name,
    slug,
    menuDescription: def.menuDescription || `${name} — category-wise interiors.`,
    menuImage: cover,
    menuVideo: def.menuVideo || '',
    published: true,
    showInMenu: true,
    order: Number.isFinite(def.order) ? def.order : 0,
    projects: [],
    page: emptyPage({
      banner: {
        show: true,
        label: def.bannerLabel || label,
        title: name,
        accent: 'by Unique Graphics®',
        subtitle:
          def.bannerSubtitle ||
          `Category-wise interiors for ${name} — explore each zone below. Editable anytime from admin.`,
        images: bannerImages,
      },
      intro: {
        show: true,
        heading: def.introHeading || `${name} organised by zone.`,
        paragraph1:
          def.introParagraph1 ||
          'Explore each category card below. Titles, images, and copy can be updated from the admin portfolio panel.',
        paragraph2:
          def.introParagraph2 ||
          'From arrival to dining and celebration spaces, every zone is designed as a complete guest experience.',
      },
      highlights: {
        show: true,
        items: highlights,
      },
      steps: { show: false, items: [] },
      gallery: { show: false, items: [] },
      closing: {
        show: true,
        heading: def.closingHeading || `Build the next ${name} flagship.`,
        paragraph:
          def.closingParagraph ||
          'Talk with our commercial interiors team about zoning, branding, and turnkey fit-out.',
        buttonLabel: def.closingButton || 'Enquire About This Project',
        buttonLink: '/contacts',
      },
    }),
    subcategories: [],
  }
}

/** Seed definitions for commercial collections (Office-style cards). */
export const COMMERCIAL_COLLECTION_DEFS = [
  {
    id: 'office',
    slug: 'office',
    name: 'Office',
    order: 0,
    assetRoot: 'OFFICE',
    label: 'OFFICE INTERIORS',
    bannerLabel: 'COMMERCIAL WORKPLACE',
    menuDescription: 'Conference rooms, eco rooms, cabins, reception, and workstation suites.',
    bannerSubtitle:
      'Category-wise office interiors — conference, eco room, private cabins, reception, and workstations — crafted for modern brands.',
    introHeading: 'Workplace interiors organised by zone.',
    closingButton: 'Enquire About Office Design',
    rooms: [
      {
        id: 'office-conference-room',
        slug: 'conference-room',
        title: 'Conference Room',
        text: 'Boardroom layouts with acoustic comfort, AV-ready walls, and executive presence.',
        folder: 'conference room',
        files: [
          'b5c31808-2d28-4bde-b35d-bd123ce5d967.png',
          'c91cb6e3-c733-4b93-ba46-56ffbecaa636.png',
          'e55501a9-7215-455b-bcfa-21f814f0b0a5.png',
        ],
      },
      {
        id: 'office-eco-room',
        slug: 'eco-room',
        title: 'Eco Room',
        text: 'Biophilic meeting spaces with natural materials, soft daylight, and calm focus zones.',
        folder: 'ECO ROOM',
        files: [
          '38e6ee64-9a48-470f-b9f7-ab4aa3dce498.png',
          '5a42c406-a5e2-481a-a97b-586cc1a17af9.png',
        ],
      },
      {
        id: 'office-office-room',
        slug: 'office-room',
        title: 'Office Room',
        text: 'Private cabins tailored for leadership work — refined joinery and quiet concentration.',
        folder: 'OFFICE ROOM',
        files: ['7905351f-544e-48bd-a79a-b4291c34f878.png'],
      },
      {
        id: 'office-reception',
        slug: 'reception',
        title: 'Reception',
        text: 'Arrival experiences that set the brand tone — statement desks, lighting, and guest flow.',
        folder: 'RECEPTION',
        files: [
          '0a78021d-169f-433b-a10b-a06a0e09559f.png',
          'a5087548-41d1-42f6-9a05-a3e8f240e8ee.png',
        ],
      },
      {
        id: 'office-workstation',
        slug: 'workstation',
        title: 'Workstation',
        text: 'Collaborative benches and task zones engineered for density without losing comfort.',
        folder: 'WORKSTATION',
        files: [
          '83274867-6d66-45ae-967f-b341d4a41b13.png',
          '9f73b1d1-7f94-4347-8abd-ff26bd79793a.png',
          'c213f0bd-bb3b-427e-ae3e-fd58ed83b44e.png',
        ],
      },
    ],
  },
  {
    id: 'alpha-slg-market',
    slug: 'alpha-slg-market',
    name: 'Alpha SLG Market Hotel',
    order: 1,
    assetRoot: 'ALPHA SLG MARKET HOTEL & REATURANT BANQUET HALL HANUMANGARH',
    label: 'ALPHA SLG MARKET',
    bannerLabel: 'HOSPITALITY FLAGSHIP',
    menuDescription: 'Banquet, reception lounge, and restaurant interiors for Alpha SLG Market Hotel.',
    bannerSubtitle:
      'Category-wise hospitality interiors — banquet, reception lounge, and restaurant — for Alpha SLG Market Hotel, Hanumangarh.',
    introHeading: 'Alpha SLG Market organised by guest zone.',
    closingButton: 'Enquire About Alpha SLG',
    rooms: [
      {
        id: 'alpha-banquet',
        slug: 'banquet',
        title: 'Banquet',
        text: 'Grand banquet volumes with ceremonial lighting, seating density, and celebration flow.',
        folder: 'BANQUET',
        files: [
          '47ae580f-bc8c-4a17-91c8-99aacde5243a.png',
          '1656fd9f-0fcf-4643-a531-71e16def934f.png',
          '13575879-3102-4c3e-b2fc-5a963960f51e.png',
          '7190c186-f233-4ce6-9250-9ad59b22b10e.png',
          'dc9d5d9a-e7d2-42b9-a439-7adfc02671c7.png',
        ],
      },
      {
        id: 'alpha-reception-lounge',
        slug: 'reception-lounge',
        title: 'Reception Lounge',
        text: 'Arrival lounge atmospheres that set the hotel tone — seating, materials, and guest welcome.',
        folder: 'RECEPTION LOUNGE',
        files: [
          'c1a1bc6b-f2a3-437d-92aa-318f766880c0.png',
          'ccd1675d-0187-4eb5-9e5b-62356b0acff6.png',
          'e9fda6f4-2786-4d0c-ae64-f7a66b331a2c.png',
        ],
      },
      {
        id: 'alpha-restaurant',
        slug: 'restaurant',
        title: 'Restaurant',
        text: 'Dining interiors tuned for service flow, intimate seating, and lasting material performance.',
        folder: 'RESTAURANT',
        files: [
          '22c5add6-3bb4-49db-bf72-cafdc93fdfa7.png',
          'd7679063-09d2-4d16-b208-6ac790eca7b7.png',
        ],
      },
    ],
  },
  {
    id: 'metro-banquet-hall',
    slug: 'metro-banquet-hall',
    name: 'Metro Banquet Hall',
    order: 2,
    assetRoot: 'METRO BANQUET HALL & BAR RESTAURANT KOLKATA',
    label: 'METRO BANQUET HALL',
    bannerLabel: 'KOLKATA HOSPITALITY',
    menuDescription: 'Banquet hall and bar & restaurant interiors for Metro Banquet Hall, Kolkata.',
    bannerSubtitle:
      'Category-wise interiors — banquet hall and bar & restaurant — for Metro Banquet Hall & Bar Restaurant, Kolkata.',
    introHeading: 'Metro Banquet Hall organised by zone.',
    closingButton: 'Enquire About Metro Banquet',
    rooms: [
      {
        id: 'metro-banquet-hall',
        slug: 'banquet-hall',
        title: 'Banquet Hall',
        text: 'Monumental banquet architecture for weddings and celebrations with dramatic lighting.',
        folder: 'BANQUET HALL',
        files: [
          '80c6d483-1ab4-4ec7-900d-92ba263df15d.png',
          'cae6b678-0c95-4146-b6cd-5b46c49f9b81.png',
          'd1fecc41-3606-4634-8917-9394620e826b.png',
          'da10b446-0722-45b9-9d76-df4fa2105e05.png',
        ],
      },
      {
        id: 'metro-bar-restaurant',
        slug: 'bar-restaurant',
        title: 'Bar & Restaurant',
        text: 'Bar and restaurant interiors balancing nightlife energy with refined dining comfort.',
        folder: 'BAR & RESTAURANT',
        files: [
          '3eb0fcde-8e1e-4135-9a52-1bcfc989605f.png',
          '6b0b66aa-67a2-4151-8aaa-098775005f9e.png',
          'b4896fe6-cabd-4414-a116-dc1b9f158e61.png',
          'd5fb9fb2-4b51-4af4-a643-1f37f4a74ee4.png',
        ],
      },
    ],
  },
  {
    id: 'rydhum-hotel',
    slug: 'rydhum-hotel',
    name: 'Rydhum Hotel & Banquet',
    order: 3,
    assetRoot: 'RYDHUM HOTEL & BANQUET HALL FIROZEPURE PUNJAB',
    label: 'RYDHUM HOTEL',
    bannerLabel: 'PUNJAB HOSPITALITY',
    menuVideo: '/project-videos/rydhum-hotel.mp4',
    menuDescription: 'Banquet hall, mini restaurant, and outdoor tent interiors for Rydhum Hotel, Firozepur.',
    bannerSubtitle:
      'Category-wise interiors — banquet hall, mini restaurant hall, and outdoor tent — for Rydhum Hotel & Banquet, Firozepur.',
    introHeading: 'Rydhum Hotel organised by celebration zone.',
    closingButton: 'Enquire About Rydhum Hotel',
    rooms: [
      {
        id: 'rydhum-banquet-hall',
        slug: 'banquet-hall',
        title: 'Banquet Hall',
        text: 'Primary banquet hall crafted for large celebrations with luminous finishes.',
        folder: 'BANQUET HALL',
        files: ['2e5bdd4a-8ef9-4ec8-9ddf-4715a6dea97f.png'],
      },
      {
        id: 'rydhum-mini-restaurant',
        slug: 'mini-restaurant-hall',
        title: 'Mini Restaurant Hall',
        text: 'Intimate restaurant hall for everyday dining and smaller gatherings.',
        folder: 'MINI RESTURANT HALL',
        files: [
          '06d3fbc1-9d55-4f07-900d-ae1664f818a4.png',
          '7b8b0912-d2e5-4fef-a398-4f7bbc248fca.png',
          'edf8edef-a078-4818-878f-dac2483f644b.png',
        ],
      },
      {
        id: 'rydhum-outdoor-tent',
        slug: 'outdoor-tent',
        title: 'Outdoor Tent',
        text: 'Outdoor tent venues for seasonal celebrations with open-air atmosphere.',
        folder: 'OUTDOOR TENT',
        files: ['V1.jpg', 'V2.jpg', 'V3.jpg', 'V4.jpg'],
      },
    ],
  },
]

export function buildOfficeSubcategory() {
  return buildCommercialCollectionSubcategory(COMMERCIAL_COLLECTION_DEFS[0])
}

export function buildAllCommercialCollectionSubcategories() {
  return COMMERCIAL_COLLECTION_DEFS.map((def) => buildCommercialCollectionSubcategory(def))
}

/** Seed definitions for residential interior collections (Modern House–style room cards). */
export const INTERIOR_COLLECTION_DEFS = [
  {
    id: 'modern-house-4bhk',
    slug: 'modern-house-4bhk',
    name: 'Modern House 4BHK',
    order: 0,
    assetPrefix: 'INTERIOR',
    assetRoot: 'MODERN HOUSE 4BHK NOORPUR BIJNOR',
    label: 'RESIDENTIAL INTERIORS',
    bannerLabel: 'PRIVATE RESIDENCE',
    menuDescription: 'Bedroom, drawing room, kitchen, and lobby interiors for a 4BHK in Noorpur, Bijnor.',
    bannerSubtitle:
      'Category-wise residential interiors — bedroom, drawing room, kitchen, and lobby — for Modern House 4BHK, Noorpur Bijnor.',
    introHeading: 'Modern House 4BHK organised by room.',
    introParagraph2:
      'From private bedrooms to the drawing room and kitchen, every zone is designed as a complete living experience.',
    zoneBlurb:
      'Every room is planned for daily living comfort, tactile materials, and calm residential atmosphere.',
    defaultRoomText: (roomTitle) =>
      `${roomTitle} interiors crafted for spatial harmony, custom ergonomics, and refined residential lighting.`,
    roomClosingParagraph:
      'Share your room brief, finishes preference, and lifestyle needs — we will shape each zone around how you live.',
    closingHeading: 'Plan your Modern House interiors.',
    closingParagraph:
      'Talk with our interior design team about room-wise planning, materials, and turnkey residential fit-out.',
    closingButton: 'Enquire About Modern House',
    rooms: [
      {
        id: 'modern-house-bedroom',
        slug: 'bedroom',
        title: 'Bedroom',
        text: 'Restful bedroom suites with layered lighting, soft finishes, and calm proportions.',
        folder: 'BEDROOM',
        files: ['v.jpg', 'v2 (2).jpg'],
      },
      {
        id: 'modern-house-drawing-room',
        slug: 'drawing-room',
        title: 'Drawing Room',
        text: 'Drawing room atmospheres for gathering — seating flow, feature walls, and warm illumination.',
        folder: 'DRAWING ROOM',
        files: ['drg 01.jpg', 'drg 02.jpg'],
      },
      {
        id: 'modern-house-kitchen',
        slug: 'kitchen',
        title: 'Kitchen',
        text: 'Kitchen architecture balancing work zones, storage clarity, and durable luxury finishes.',
        folder: 'KITCHEN',
        files: ['A4.jpg'],
      },
      {
        id: 'modern-house-lobby',
        slug: 'lobby',
        title: 'Lobby',
        text: 'Arrival lobby moments that set the home tone — light, materials, and welcoming flow.',
        folder: 'LOBBY',
        files: ['A5.jpg', 'v1.jpg', 'v2.jpg', 'v3.jpg'],
      },
    ],
  },
  {
    id: 'interior-modern',
    slug: 'interior-modern',
    name: 'Interior Modern',
    order: 1,
    assetPrefix: 'INTERIOR',
    assetRoot: 'INTERIOR MODERN',
    label: 'MODERN RESIDENTIAL',
    bannerLabel: 'CONTEMPORARY LIVING',
    menuDescription:
      'Bar & theater, bedrooms, drawing room, living room, and lobby interiors in a modern residential suite.',
    bannerSubtitle:
      'Category-wise modern interiors — bar & theater, bedrooms, drawing room, living room, lobby, and master suite.',
    introHeading: 'Interior Modern organised by room.',
    introParagraph2:
      'From living and drawing rooms to private suites and entertainment zones, every space reads as one continuous home.',
    zoneBlurb:
      'Every room is composed for contemporary comfort, precise lighting, and lasting material quality.',
    defaultRoomText: (roomTitle) =>
      `${roomTitle} interiors designed for modern living — proportion, light, and tactile finish.`,
    roomClosingParagraph:
      'Share your lifestyle brief and room priorities — we will refine each zone for how the home performs day to day.',
    closingHeading: 'Build your modern residence with Unique Graphics.',
    closingParagraph:
      'Talk with our interior architects about room-wise planning, joinery, and turnkey residential installation.',
    closingButton: 'Enquire About Interior Modern',
    rooms: [
      {
        id: 'interior-modern-bar-theater',
        slug: 'bar-theater-room',
        title: 'Bar & Theater Room',
        text: 'Entertainment rooms tuned for cinema, bar service, and immersive evening atmosphere.',
        folder: 'BAR & THEATER ROOM',
        files: [
          '0d436eb8-9536-4516-99bd-6e19f6b891ae.png',
          '639b8d17-3a1d-475d-a759-fa9c0c9e2c53.png',
          'a07ce0ca-b73e-4d6e-b6cc-6ab2f00900de.png',
        ],
      },
      {
        id: 'interior-modern-bedroom',
        slug: 'bedroom',
        title: 'Bedroom',
        text: 'Bedroom suites with soft lighting layers, tailored storage, and restful material palettes.',
        folder: 'BEDROOM',
        files: [
          '4a5b1f90-21c6-42cc-9106-8164256f8b8f.png',
          'be8d822f-a45b-4972-becd-4968d07b1878.png',
          'cfa8cd38-f9ea-46f9-9138-00e2dba246db.png',
        ],
      },
      {
        id: 'interior-modern-drawing-room',
        slug: 'drawing-room',
        title: 'Drawing Room',
        text: 'Drawing rooms composed for conversation, feature lighting, and elegant seating flow.',
        folder: 'DRAWING ROOM',
        files: ['v.jpg', 'v2.jpg', 'v3.jpg'],
      },
      {
        id: 'interior-modern-living-room',
        slug: 'living-room',
        title: 'Living Room',
        text: 'Living rooms with low-slung seating, calm surfaces, and continuous sightlines.',
        folder: 'LIVING ROOM',
        files: ['A1.jpg', 'A2.jpg'],
      },
      {
        id: 'interior-modern-lobby',
        slug: 'lobby',
        title: 'Lobby',
        text: 'Lobby and arrival sequences that introduce the home with light and material clarity.',
        folder: 'LOBBY',
        files: [
          'ee8911f9-8038-4585-88a1-c69da915da8b.png',
          'f2a93f93-f9c7-450d-afe2-8276d99cda80.png',
        ],
      },
      {
        id: 'interior-modern-master-bedroom',
        slug: 'master-bed-room',
        title: 'Master Bed Room',
        text: 'Master suites with spa-like calm, wardrobe volume, and curated lighting scenes.',
        folder: 'MASTER BED ROOM',
        files: ['v.jpg', 'v2.jpg', 'v3.jpg', 'v4.jpg', 'v5.jpg', 'v6.jpg'],
      },
    ],
  },
]

export function buildAllInteriorCollectionSubcategories() {
  return INTERIOR_COLLECTION_DEFS.map((def) => buildCommercialCollectionSubcategory(def))
}

function injectCollectionSubcategories(categories, categorySlug, defs, legacyConfig) {
  return (Array.isArray(categories) ? categories : []).map((cat) => {
    if (String(cat?.slug || cat?.id || '') !== categorySlug) return cat
    const subs = Array.isArray(cat.subcategories) ? [...cat.subcategories] : []
    const have = new Set(subs.map((sub) => String(sub?.slug || sub?.id || '').toLowerCase()))
    const missing = defs.filter((def) => !have.has(String(def.slug).toLowerCase()))

    // Fill room cards when a matching collection exists but has no Story Cards yet
    const enriched = subs.map((sub) => {
      const slug = String(sub?.slug || sub?.id || '').toLowerCase()
      const def = defs.find((item) => String(item.slug).toLowerCase() === slug)
      if (!def) return sub
      const items = sub?.page?.highlights?.items || []
      if (items.length) return sub
      const built = buildCommercialCollectionSubcategory(def)
      return {
        ...sub,
        menuImage: sub.menuImage || built.menuImage,
        menuDescription: sub.menuDescription || built.menuDescription,
        page: {
          ...(built.page || {}),
          ...(sub.page || {}),
          banner:
            Array.isArray(sub.page?.banner?.images) && sub.page.banner.images.some(Boolean)
              ? sub.page.banner
              : built.page.banner,
          intro: sub.page?.intro?.heading ? sub.page.intro : built.page.intro,
          highlights: built.page.highlights,
          closing: sub.page?.closing?.heading ? sub.page.closing : built.page.closing,
        },
      }
    })

    if (!missing.length && enriched.every((sub, index) => sub === subs[index])) return cat
    const injected = missing.map((def, index) =>
      normalizeNode(buildCommercialCollectionSubcategory(def), index, legacyConfig, categorySlug)
    )
    return {
      ...cat,
      subcategories: [...injected, ...enriched].sort(
        (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)
      ),
    }
  })
}

/** Inject missing commercial collections under commercial-design (keeps admin edits intact). */
export function ensureCommercialOfficeSubcategory(categories = [], legacyConfig) {
  return ensureCommercialCollectionSubcategories(categories, legacyConfig)
}

export function ensureCommercialCollectionSubcategories(categories = [], legacyConfig) {
  return injectCollectionSubcategories(categories, 'commercial-design', COMMERCIAL_COLLECTION_DEFS, legacyConfig)
}

/** Inject missing interior collections under interior-design (keeps admin edits intact). */
export function ensureInteriorCollectionSubcategories(categories = [], legacyConfig) {
  return injectCollectionSubcategories(categories, 'interior-design', INTERIOR_COLLECTION_DEFS, legacyConfig)
}

export function buildDefaultPortfolioTree() {
  const cards = DEFAULT_PORTFOLIO_CONFIG.navCards

  const allProjectsPage = emptyPage({
    banner: {
      show: true,
      label: 'ATELIER PORTFOLIO',
      title: 'All Projects & Masterpieces',
      accent: 'by Unique Graphics®',
      subtitle: 'The complete archive of bespoke architectural villas, signature residences, and landmark commercial destinations crafted worldwide.',
      images: [
        '/project-videos/rydhum-hotel.mp4',
        '/project-videos/pushpa-the-fire.mp4',
        '/project-videos/smart-city-banur.mp4',
      ],
    },
    intro: {
      show: true,
      heading: 'Architectural excellence and bespoke interior luxury engineered to transcend generations.',
      paragraph1: 'Unique Graphics® delivers an integrated design and construction paradigm where spatial emotion, structural mastery, and material elegance converge into living art.',
      paragraph2: 'From monumental banquet halls and luxury high-energy nightclubs to private neoclassical residences, every commission is tailored around singular lifestyle scenarios.',
    },
    highlights: {
      show: true,
      items: [
        {
          id: 'all-hl-1',
          title: 'Curated Material Mastery',
          text: 'Handpicked Italian Statuario marbles, brushed champagne brass, and acoustically decoupled joinery.',
          image: '/website-assets/INTERIOR/NEO%20CLASSIC%20VILLA%20INTERIOR%20BIJNOR/V.png',
        },
        {
          id: 'all-hl-2',
          title: 'Precision BIM LOD 400 Engineering',
          text: 'Clash-free MEP integration, parametric structural modeling, and intelligent circadian lighting matrices.',
          image: '/website-assets/architecture/The%20Romania%20-%20Luxury%20Wedding%20Spaces%20BANQUET%20HALL/Sunlit%20Luxury%20Banquet%20Hall-1.png',
        },
        {
          id: 'all-hl-3',
          title: 'Complete Turnkey Realization',
          text: 'Direct factory procurement, meticulous craftsmanship supervision, and guaranteed milestone delivery.',
          image: '/website-assets/commercial%20interior/TEETRO%20BAR%20&%20RESTURANT%20MOHALI%2079%20CHANDIGARH/2a52ad1e-4050-4783-b269-36dcd2bb72b0.png',
        },
      ],
    },
    steps: {
      show: true,
      items: [
        {
          id: 'all-step-1',
          number: '01',
          title: 'Architectural Vision & Spatial Narrative',
          text: 'Translating client lifestyle aspirations into bespoke structural schematics, sightline studies, and mood boards.',
        },
        {
          id: 'all-step-2',
          number: '02',
          title: 'Photorealistic 3D Cinematics & VR Walkthrough',
          text: 'Experiencing each room, facade, and lighting scene in photorealistic real-time detail prior to ground break.',
        },
        {
          id: 'all-step-3',
          number: '03',
          title: 'Global Procurement & Fine Craftsmanship',
          text: 'Direct sourcing of rare natural stones, exotic timbers, and European luminaires with strict quality control.',
        },
        {
          id: 'all-step-4',
          number: '04',
          title: 'White-Glove Commissioning & Turnkey Handover',
          text: 'Acoustic tuning, scene programming, and flawless white-glove site delivery ready for immediate occupancy.',
        },
      ],
    },
    gallery: {
      show: true,
      items: [
        {
          id: 'all-gal-1',
          image: '/website-assets/commercial%20interior/PUSHPA%20THE%20FIRE%20DANCE%20BAR%20KOLKATA/129a7d57-c895-4ecc-a079-cbc6aa3c7308.png',
          caption: 'Pushpa Fire Dance Bar - Grand Lounge & VIP Stage',
        },
        {
          id: 'all-gal-2',
          image: '/website-assets/architecture/AL%20REHMAN%20TOWER%20KOLKATA/7e4f4312-846d-4e35-9f2b-af632b7dfc0a.png',
          caption: 'Al Rehman Commercial Tower - Glass Facade & Atrium',
        },
        {
          id: 'all-gal-3',
          image: '/website-assets/INTERIOR/NEO%20CLASSIC%20VILLA%20INTERIOR%20BIJNOR/V.png',
          caption: 'Neoclassical Private Villa - Grand Double-Height Salon',
        },
        {
          id: 'all-gal-4',
          image: '/website-assets/architecture/The%20Romania%20-%20Luxury%20Wedding%20Spaces%20BANQUET%20HALL/Sunlit%20Luxury%20Banquet%20Hall-1.png',
          caption: 'The Romania Luxury Banquet Hall - Sunlit Palace Architecture',
        },
      ],
    },
    closing: {
      show: true,
      heading: 'Ready to bring your architectural vision into reality?',
      paragraph: 'Consult directly with our principal architects and luxury interior directors to initiate your custom commission.',
      buttonLabel: 'Request Private Consultation',
      buttonLink: '/contacts',
    },
  })

  const archPage = emptyPage({
    banner: {
      show: true,
      label: 'ARCHITECTURAL MASTERWORKS',
      title: 'Landmark Architecture & Estates',
      accent: 'by Unique Graphics®',
      subtitle: 'Monumental architectural forms created in harmony with natural landscapes — private villas, cliffside residences, and modern estates engineered to transcend generations.',
      images: [
        '/project-videos/rydhum-hotel.mp4',
        '/project-videos/smart-city-banur.mp4',
        '/project-videos/victerrace-kolkata.mp4',
      ],
    },
    intro: {
      show: true,
      heading: 'Sculptural facades, climatic intelligence, and harmonious structural engineering.',
      paragraph1: 'Our architectural philosophy merges sculptural geometry with structural integrity. We design residences and commercial landmarks that frame surrounding panoramas, optimize passive solar comfort, and evoke timeless grandeur.',
      paragraph2: 'Every elevation, cantilever, and entry portal is crafted using advanced structural BIM modeling and resilient premium stone cladding.',
    },
    highlights: {
      show: true,
      items: [
        {
          id: 'arch-hl-1',
          title: 'Bespoke Facade Engineering',
          text: 'Double-curved curtain walls, thermal-break aluminium extrusions, and stone masonry.',
          image: '/website-assets/architecture/AL%20REHMAN%20TOWER%20KOLKATA/7e4f4312-846d-4e35-9f2b-af632b7dfc0a.png',
        },
        {
          id: 'arch-hl-2',
          title: 'Landscape Integration & Water Pavilions',
          text: 'Infinity lap pools, sunken reflection courtyards, and seamless indoor-outdoor transitions.',
          image: '/website-assets/architecture/SOUTH%20GOA%20RESORTS%20EXTERIOR/243e4630-d2b6-4e95-931a-03302219585b.png',
        },
        {
          id: 'arch-hl-3',
          title: 'Vastu & Micro-Climate Planning',
          text: 'Harmonizing planetary directional axes, cross-ventilation breezes, and natural daylight penetration.',
          image: '/website-assets/architecture/Greenwood%20Avenue%20Ferozepur%20Road%20Mullanpur/v1.jpg',
        },
      ],
    },
    steps: {
      show: true,
      items: [
        {
          id: 'arch-step-1',
          number: '01',
          title: 'Topographical & Solar Analysis',
          text: 'Conducting 3D drone mapping, solar angle studies, and municipal zoning audits.',
        },
        {
          id: 'arch-step-2',
          number: '02',
          title: 'Conceptual Massing & Facade Styling',
          text: 'Iterating bold architectural volumes and choosing natural stone and timber cladding palettes.',
        },
        {
          id: 'arch-step-3',
          number: '03',
          title: 'Detailed Engineering & BIM Coordination',
          text: 'Producing LOD 400 structural steel and reinforced concrete working drawings.',
        },
        {
          id: 'arch-step-4',
          number: '04',
          title: 'On-Site Architectural Supervision',
          text: 'Rigorous quality inspections during foundation, structural pouring, and envelope installation.',
        },
      ],
    },
    gallery: {
      show: true,
      items: [
        {
          id: 'arch-gal-1',
          image: '/website-assets/architecture/AUTOMOTIVE%20GALLERY/9ea0e852-0904-49c5-b948-f8504d0ea7fb.png',
          caption: 'Automotive Luxury Gallery - Minimalist Steel & Glass Showcase',
        },
        {
          id: 'arch-gal-2',
          image: '/website-assets/architecture/NEO%20CLASSIC%20EXTERIOR%20DESIGN%20BIJNOR/Sunlit%20Classical%20Villa%20with%20Palm%20Gardens-11.png',
          caption: 'Neoclassical Classical Villa - Symmetrical Facade & Palm Gardens',
        },
        {
          id: 'arch-gal-3',
          image: '/website-assets/architecture/Greenwood%20Avenue%20Ferozepur%20Road%20Mullanpur/v1.jpg',
          caption: 'Greenwood Avenue Luxury Residences - Contemporary Street Elevation',
        },
        {
          id: 'arch-gal-4',
          image: '/website-assets/architecture/contemporary%20exterior%20house%20design%20NOORPUR%20BIJNOR/14f096b3-4749-4d63-ab89-19a59d193f77.png',
          caption: 'Contemporary Private Villa Noorpur - Cantilevered Terraces',
        },
      ],
    },
    closing: {
      show: true,
      heading: 'Commission an architectural statement piece.',
      paragraph: 'Schedule an exploratory conversation to review site blueprints, feasibility, and design direction.',
      buttonLabel: 'Discuss Architecture Project',
      buttonLink: '/contacts',
    },
  })

  const interiorPage = emptyPage({
    banner: {
      show: true,
      label: 'BESPOKE INTERIORS',
      title: 'Haute Couture Interior Design',
      accent: 'by Unique Graphics®',
      subtitle: 'Every interior is an emotional sanctuary designed around personal luxury — bespoke joinery, rare marbles, museum-grade architectural lighting, and curated furniture ensembles crafted without compromise.',
      images: [
        '/website-assets/INTERIOR/NEO%20CLASSIC%20VILLA%20INTERIOR%20BIJNOR/V.png',
        '/website-assets/INTERIOR/INTERIOR%20MODERN/LIVING%20ROOM/A1.jpg',
        '/website-assets/INTERIOR/CLASSIC%20LUXURY%20LIVING/Contemporary%20neoclassical%20ivory%20and%20sage%20interior-7.png',
      ],
    },
    intro: {
      show: true,
      heading: 'Sensory spaces where tactile elegance meets everyday serenity.',
      paragraph1: 'We sculpt living environments that awaken the senses. From dramatic double-height reception salons to intimate master dressing suites, each zone is orchestrated with bespoke wall paneling, indirect lighting temperatures, and hand-selected natural materials.',
      paragraph2: 'Our interior architects ensure custom cabinetry, concealed air distribution, and automated shades align in perfect harmony with the architecture.',
    },
    highlights: {
      show: true,
      items: [
        {
          id: 'int-hl-1',
          title: 'Bookmatched Natural Stone Art',
          text: 'Calacatta Viola, Black Marquina, and backlit Italian onyx slabs installed with vein-continuous alignment.',
          image: '/website-assets/INTERIOR/NEO%20CLASSIC%20VILLA%20INTERIOR%20BIJNOR/V.png',
        },
        {
          id: 'int-hl-2',
          title: 'Bespoke Italian Millwork',
          text: 'Concealed flush-to-wall magnetic doors, fluted walnut paneling, and suede-lined custom wardrobe suites.',
          image: '/website-assets/INTERIOR/INTERIOR%20MODERN/LIVING%20ROOM/A1.jpg',
        },
        {
          id: 'int-hl-3',
          title: 'Circadian Smart Lighting Design',
          text: 'Layered warm cove illumination, glare-free architectural downlights, and programmable mood keypads.',
          image: '/website-assets/INTERIOR/CLASSIC%20LUXURY%20LIVING/Sage%20and%20brass%20neoclassical%20haven-1.png',
        },
      ],
    },
    steps: {
      show: true,
      items: [
        {
          id: 'int-step-1',
          number: '01',
          title: 'Lifestyle Scenario Profiling',
          text: 'Understanding family daily habits, entertaining needs, and personal tactile preferences.',
        },
        {
          id: 'int-step-2',
          number: '02',
          title: 'Material Mood Boards & Finish Palettes',
          text: 'Curating physical samples of leathers, bouclé fabrics, patinated metals, and natural stones.',
        },
        {
          id: 'int-step-3',
          number: '03',
          title: '3D Millwork & Lighting Schematics',
          text: 'Drafting millimeter-precise joinery shop drawings and reflected ceiling lighting plans.',
        },
        {
          id: 'int-step-4',
          number: '04',
          title: 'White-Glove Styling & Turnkey Installation',
          text: 'Managing delivery, custom furniture placement, art hanging, and scent curation.',
        },
      ],
    },
    gallery: {
      show: true,
      items: [
        {
          id: 'int-gal-1',
          image: '/website-assets/INTERIOR/NEO%20CLASSIC%20VILLA%20INTERIOR%20BIJNOR/V.png',
          caption: 'Neoclassical Villa - Marble Fireplace & Fluted Wainscoting',
        },
        {
          id: 'int-gal-2',
          image: '/website-assets/INTERIOR/INTERIOR%20MODERN/LIVING%20ROOM/A1.jpg',
          caption: 'Modern Minimalist Living Room - Low-Slung Custom Seating',
        },
        {
          id: 'int-gal-3',
          image: '/website-assets/INTERIOR/MODERN%20KITCHEN/a1.jpg',
          caption: 'Sculptural Kitchen Island - Monolithic Quartz & Concealed Storage',
        },
        {
          id: 'int-gal-4',
          image: '/website-assets/INTERIOR/CLASSIC%20LUXURY%20LIVING/Contemporary%20neoclassical%20ivory%20and%20sage%20interior-7.png',
          caption: 'Contemporary Neoclassical Salon - Ivory & Champagne Gold Accents',
        },
      ],
    },
    closing: {
      show: true,
      heading: 'Elevate your private living sanctuary.',
      paragraph: 'Connect with our lead interior designers to discuss your residence, penthouse, or villa interior.',
      buttonLabel: 'Book Interior Consultation',
      buttonLink: '/contacts',
    },
  })

  const commercialPage = emptyPage({
    banner: {
      show: true,
      label: 'COMMERCIAL & HOSPITALITY',
      title: 'Commercial Destinations & Nightlife',
      accent: 'by Unique Graphics®',
      subtitle: 'Atmospheric nightclubs, landmark banquet halls, destination resorts, and flagship corporate headquarters engineered to captivate guests and drive business excellence.',
      images: [
        '/project-videos/victerrace-kolkata.mp4',
        '/project-videos/pushpa-the-fire.mp4',
        '/project-videos/rydhum-hotel.mp4',
      ],
    },
    intro: {
      show: true,
      heading: 'Commercial spaces engineered for unforgettable guest experiences and operational flow.',
      paragraph1: 'Hospitality and corporate design must simultaneously enchant patrons and optimize workflow. We design dramatic guest arrival sequences, high-efficiency service conduits, and resilient luxury finishes capable of enduring high footfall.',
      paragraph2: 'From acoustic nightclub baffling to grand banquet lighting trusses, our turnkey solutions deliver measurable commercial ROI.',
    },
    highlights: {
      show: true,
      items: [
        {
          id: 'comm-hl-1',
          title: 'Acoustic Engineering & DMX Lighting',
          text: 'Tuned bass dampening, decoupled sound barriers, and synchronized musical lighting rigs.',
          image: '/website-assets/commercial%20interior/PUSHPA%20THE%20FIRE%20DANCE%20BAR%20KOLKATA/129a7d57-c895-4ecc-a079-cbc6aa3c7308.png',
        },
        {
          id: 'comm-hl-2',
          title: 'High-Flow Guest & Service Circulation',
          text: 'Dual-conduit pathways ensuring guest luxury without ever intersecting back-of-house operations.',
          image: '/website-assets/commercial%20interior/TEETRO%20BAR%20&%20RESTURANT%20MOHALI%2079%20CHANDIGARH/2a52ad1e-4050-4783-b269-36dcd2bb72b0.png',
        },
        {
          id: 'comm-hl-3',
          title: 'Monumental Banquet & Event Architecture',
          text: 'Pillarless ballroom spans, automated partition walls, and crystalline chandelier matrices.',
          image: '/website-assets/architecture/The%20Romania%20-%20Luxury%20Wedding%20Spaces%20BANQUET%20HALL/Sunlit%20Luxury%20Banquet%20Hall-1.png',
        },
      ],
    },
    steps: {
      show: true,
      items: [
        {
          id: 'comm-step-1',
          number: '01',
          title: 'Brand & Commercial Viability Strategy',
          text: 'Evaluating customer demographics, seating density, turnaround velocity, and brand positioning.',
        },
        {
          id: 'comm-step-2',
          number: '02',
          title: 'MEP & Smoke Evacuation Engineering',
          text: 'LOD 400 modeling of commercial kitchen hoods, high-volume HVAC, and 3-phase audio power.',
        },
        {
          id: 'comm-step-3',
          number: '03',
          title: 'Turnkey Fit-Out & Custom Fabrication',
          text: 'Fabricating stain-resistant commercial leather banquettes, stainless bar wells, and acoustic ceilings.',
        },
        {
          id: 'comm-step-4',
          number: '04',
          title: 'Operational Handover & Staff Training',
          text: 'Commissioning scene controls, safety certification, and complete handover for grand opening.',
        },
      ],
    },
    gallery: {
      show: true,
      items: [
        {
          id: 'comm-gal-1',
          image: '/website-assets/commercial%20interior/PUSHPA-II%20DANCE%20BAR%20KOLKATA/A1.jpg',
          caption: 'Pushpa-II Dance Bar - High-Gloss Neon Dancefloor & VIP Lounge',
        },
        {
          id: 'comm-gal-2',
          image: '/website-assets/commercial%20interior/TEETRO%20BAR%20&%20RESTURANT%20MOHALI%2079%20CHANDIGARH/61a49ab7-c934-4b53-8d00-ae0593441ef3.png',
          caption: 'Teetro Restaurant & Bar Mohali - Kinetic Chandelier & Seating',
        },
        {
          id: 'comm-gal-3',
          image: '/website-assets/architecture/The%20Romania%20-%20Luxury%20Wedding%20Spaces%20BANQUET%20HALL/Sunlit%20Luxury%20Banquet%20Hall-1.png',
          caption: 'The Romania Luxury Banquet Hall - Monumental Wedding Ballroom',
        },
        {
          id: 'comm-gal-4',
          image: '/website-assets/commercial%20interior/VECTERRACE%20HOTEL%20DANCE%20BAR%20KOLKATA/V.jpg',
          caption: 'Victerrace Hotel Bar - Golden Onyx Backlit Counter',
        },
      ],
    },
    closing: {
      show: true,
      heading: 'Build an iconic hospitality or commercial flagship.',
      paragraph: 'Discuss location requirements, layout optimization, and project timelines with our commercial development team.',
      buttonLabel: 'Inquire About Commercial Projects',
      buttonLink: '/contacts',
    },
  })

  return {
    categories: [
      {
        id: 'all-projects',
        name: 'All projects',
        slug: 'all-projects',
        href: '/all-projects',
        menuDescription: cards['all-projects']?.hover || 'Bespoke villas, residences, and landmark commercial spaces.',
        menuImage: cards['all-projects']?.image || '/website-assets/architecture/Greenwood%20Avenue%20Ferozepur%20Road%20Mullanpur/v1.jpg',
        menuVideo: cards['all-projects']?.video || '/project-videos/rydhum-hotel.mp4',
        published: true,
        showInMenu: true,
        order: 0,
        page: allProjectsPage,
        subcategories: [],
      },
      {
        id: 'architectural-design',
        name: 'Architectural design',
        slug: 'architectural-design',
        href: '/architectural-design',
        menuDescription: cards['architectural-design']?.hover || 'Plans, facades, and the structural shape of the house.',
        menuImage: cards['architectural-design']?.image || '/website-assets/architecture/G%20S%20STREET%20MARKET/076fc39d-c3b1-48a3-a1df-4abaa5bbf7c1.png',
        menuVideo: cards['architectural-design']?.video || '/project-videos/smart-city-banur.mp4',
        published: true,
        showInMenu: true,
        order: 1,
        page: archPage,
        subcategories: [],
      },
      {
        id: 'interior-design',
        name: 'Interior design',
        slug: 'interior-design',
        href: '/interior-design',
        menuDescription: cards['interior-design']?.hover || 'Furniture, lighting, and the refined finish of each living room.',
        menuImage: cards['interior-design']?.image || '/website-assets/INTERIOR/NEO%20CLASSIC%20VILLA%20INTERIOR%20BIJNOR/V.png',
        menuVideo: cards['interior-design']?.video || '',
        published: true,
        showInMenu: true,
        order: 2,
        page: interiorPage,
        subcategories: buildAllInteriorCollectionSubcategories(),
      },
      {
        id: 'commercial-design',
        name: 'Commercial design',
        slug: 'commercial-design',
        href: '/commercial-design',
        menuDescription: cards['commercial-design']?.hover || 'Guest rooms, cocktail lounges, and premier places of work.',
        menuImage: cards['commercial-design']?.image || '/website-assets/commercial%20interior/TEETRO%20BAR%20&%20RESTURANT%20MOHALI%2079%20CHANDIGARH/2a52ad1e-4050-4783-b269-36dcd2bb72b0.png',
        menuVideo: cards['commercial-design']?.video || '/project-videos/pushpa-the-fire.mp4',
        published: true,
        showInMenu: true,
        order: 3,
        page: commercialPage,
        subcategories: buildAllCommercialCollectionSubcategories(),
      },
    ],
  }
}

/** Public path for a portfolio menu category. Slug wins over a leftover href. */
export function portfolioCategoryPath(item) {
  const slug = String(item?.slug || '').trim()
  if (!slug || slug === 'all-projects') return '/all-projects'
  if (slug === 'architectural-design') return '/architectural-design'
  if (slug === 'interior-design') return '/interior-design'
  if (slug === 'commercial-design' || slug === 'commercial-interiors') return '/commercial-design'
  return `/${slug}`
}

export function portfolioSubcategoryPath(categoryItem, sub) {
  if (!categoryItem || !sub?.slug) return portfolioCategoryPath(categoryItem)
  return `${portfolioCategoryPath(categoryItem)}/${sub.slug}`
}

function normalizeAssetPath(url) {
  try {
    return decodeURIComponent(String(url || '').split('?')[0]).replace(/\\/g, '/')
  } catch {
    return String(url || '').split('?')[0].replace(/\\/g, '/')
  }
}

/** Folder path without filename, e.g. /website-assets/INTERIOR/NEO CLASSIC... */
function assetFolderKey(url) {
  const path = normalizeAssetPath(url)
  const idx = path.lastIndexOf('/')
  if (idx <= 0) return ''
  return path.slice(0, idx)
}

function mediaSrc(entry) {
  if (!entry) return ''
  if (typeof entry === 'string') return entry.trim()
  return String(entry.src || entry.url || entry.image || '').trim()
}

function allDisciplineMedia() {
  const lists = [architecturalProjects, commercialProjects, interiorProjects]
  const out = []
  for (const list of lists) {
    for (const project of list || []) {
      const candidates = [project.image, ...(Array.isArray(project.gallery) ? project.gallery : [])]
      for (const entry of candidates) {
        const src = mediaSrc(entry)
        if (src && !/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(src)) out.push(src)
      }
    }
  }
  return out
}

/** Images from the same project folder (and parent folder if needed) as the hero still */
function imagesFromSameFolder(primary = '', count = 8) {
  const primaryNorm = String(primary || '').trim()
  if (!primaryNorm) return []
  const folder = assetFolderKey(primaryNorm)
  if (!folder) return primaryNorm ? [primaryNorm] : []

  const parentFolder = (() => {
    const parts = folder.split('/')
    // Keep at least website-assets/<discipline>/<project>
    if (parts.length <= 3) return folder
    return parts.slice(0, -1).join('/')
  })()

  const all = allDisciplineMedia()
  const exact = []
  const parentDirect = []
  for (const src of all) {
    const key = assetFolderKey(src)
    if (!key) continue
    if (key === folder || key.startsWith(`${folder}/`)) {
      if (!exact.includes(src)) exact.push(src)
    } else if (key === parentFolder) {
      // Only files sitting directly in the parent folder — never sibling subfolders
      // (e.g. OFFICE/RECEPTION must not leak into OFFICE/conference room)
      if (!parentDirect.includes(src)) parentDirect.push(src)
    }
  }

  const ordered = []
  const push = (src) => {
    if (!src || ordered.includes(src)) return
    ordered.push(src)
  }
  push(primaryNorm)
  exact.forEach(push)
  if (ordered.length < count) parentDirect.forEach(push)
  return ordered.slice(0, count)
}

function relatedHighlightImages(primary = '', count = 6) {
  const fromFolder = imagesFromSameFolder(primary, count)
  if (fromFolder.length >= 2) return fromFolder
  // Last resort: at least keep the primary image
  const primaryNorm = String(primary || '').trim()
  return primaryNorm ? [primaryNorm, ...fromFolder.filter((src) => src !== primaryNorm)].slice(0, count) : fromFolder
}

function galleryAlignedToFolder(gallery, primary) {
  const folder = assetFolderKey(primary)
  if (!folder) return galleryHasVisibleImages(gallery)
  const images = (Array.isArray(gallery) ? gallery : []).map((item) => String(item?.image || '').trim()).filter(Boolean)
  if (!images.length) return false
  // At least half the gallery should share the same project folder tree
  const matched = images.filter((src) => {
    const key = assetFolderKey(src)
    return key === folder || key.startsWith(`${folder}/`) || folder.startsWith(`${key}/`)
  })
  return matched.length >= Math.ceil(images.length / 2)
}

export function emptyHighlightDetail(partial = {}) {
  return {
    banner: {
      show: true,
      label: '',
      title: '',
      accent: 'by Unique Graphics®',
      subtitle: '',
      images: ['', '', ''],
      ...(partial.banner || {}),
    },
    intro: {
      show: true,
      heading: '',
      paragraph1: '',
      paragraph2: '',
      ...(partial.intro || {}),
    },
    sections: Array.isArray(partial.sections) ? partial.sections : [],
    gallery: Array.isArray(partial.gallery) ? partial.gallery : [],
    closing: {
      show: true,
      heading: '',
      paragraph: '',
      buttonLabel: 'Request a consultation',
      buttonLink: '/contacts',
      ...(partial.closing || {}),
    },
  }
}

function highlightDetailHasContent(detail) {
  if (!detail || typeof detail !== 'object') return false
  const banner = detail.banner || {}
  return Boolean(
    banner.title ||
      banner.subtitle ||
      banner.label ||
      (banner.images || []).some(Boolean) ||
      detail.intro?.heading ||
      detail.intro?.paragraph1 ||
      (Array.isArray(detail.sections) && detail.sections.length) ||
      (Array.isArray(detail.gallery) && detail.gallery.length) ||
      detail.closing?.heading
  )
}

function galleryHasVisibleImages(gallery) {
  return (Array.isArray(gallery) ? gallery : []).some((item) => String(item?.image || '').trim())
}

function sectionsHaveMedia(sections) {
  return (Array.isArray(sections) ? sections : []).some((item) => String(item?.media || '').trim())
}

/** Fill / realign gallery & sections to the same asset folder as the highlight image */
export function enrichSparseHighlightDetail(detail, item = {}) {
  const next = emptyHighlightDetail(detail || {})
  const title = String(next.banner?.title || item?.title || '').trim()
  const text = String(next.banner?.subtitle || item?.text || next.intro?.paragraph1 || '').trim()
  const primary =
    String(item?.image || '').trim() ||
    (next.banner.images || []).map((src) => String(src || '').trim()).find(Boolean) ||
    ''
  const related = relatedHighlightImages(primary, 8)
  const folderOk = galleryAlignedToFolder(next.gallery, primary)

  let bannerImages = (next.banner.images || []).map((src) => String(src || '').trim()).filter(Boolean)
  const bannerFolderOk =
    !primary ||
    bannerImages.length === 0 ||
    bannerImages.every((src) => {
      const key = assetFolderKey(src)
      const folder = assetFolderKey(primary)
      const parent = folder.split('/').slice(0, -1).join('/')
      return key === folder || key.startsWith(`${folder}/`) || key === parent || key.startsWith(`${parent}/`)
    })

  // If sections/gallery already carry folder images, keep banner lean (1 slide)
  // so subcategory photos are not swallowed into the hero and wiped below.
  const hasBelowMedia = sectionsHaveMedia(next.sections) || galleryHasVisibleImages(next.gallery)
  if ((!bannerFolderOk || bannerImages.length < 2) && related.length && !hasBelowMedia) {
    // Unique banner slides only
    const uniqueBanner = []
    for (const src of related) {
      if (!src || uniqueBanner.includes(src)) continue
      uniqueBanner.push(src)
      if (uniqueBanner.length >= 3) break
    }
    next.banner.images = uniqueBanner
    bannerImages = uniqueBanner
  } else if (!bannerImages.length && primary) {
    next.banner.images = [primary, related[1] || '', related[2] || ''].filter(Boolean)
    bannerImages = [...new Set(next.banner.images.filter(Boolean))]
    next.banner.images = bannerImages
  } else {
    // Dedupe existing banner slots
    const seen = new Set()
    bannerImages = bannerImages.filter((src) => {
      const key = normalizeAssetPath(src)
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
    next.banner.images = bannerImages
  }

  const bannerKeys = new Set(bannerImages.map((src) => normalizeAssetPath(src)))
  const notInBanner = (src) => {
    const key = normalizeAssetPath(src)
    return key && !bannerKeys.has(key)
  }

  const sectionsOk =
    sectionsHaveMedia(next.sections) &&
    (next.sections || []).every((section) => {
      const src = String(section?.media || '').trim()
      if (!src || !primary) return true
      const key = assetFolderKey(src)
      const folder = assetFolderKey(primary)
      const parent = folder.split('/').slice(0, -1).join('/')
      return key === folder || key.startsWith(`${folder}/`) || key === parent || key.startsWith(`${parent}/`)
    })

  // Sections: never reuse banner media; no duplicates between sections
  if ((!sectionsHaveMedia(next.sections) || !sectionsOk) && related.length > 1) {
    const pool = related.filter(notInBanner)
    const used = new Set()
    const sectionMedia = []
    for (const src of pool) {
      const key = normalizeAssetPath(src)
      if (!key || used.has(key)) continue
      used.add(key)
      sectionMedia.push(src)
      if (sectionMedia.length >= 3) break
    }
    next.sections = sectionMedia.map((src, index) => ({
      id: `${item?.id || 'hl'}-sec-${index + 1}`,
      title: index === 0 ? title || 'Material story' : index === 1 ? 'Spatial atmosphere' : 'Crafted detail',
      text:
        index === 0
          ? text || 'Surfaces, light, and proportion composed as one continuous interior narrative.'
          : 'Each zone is finished with tactile materials and precise lighting so the room feels considered from every angle.',
      media: src,
      caption: '',
    }))
  } else if (sectionsHaveMedia(next.sections)) {
    const used = new Set(bannerKeys)
    const stripped = (next.sections || [])
      .map((section) => {
        const src = String(section?.media || '').trim()
        const key = normalizeAssetPath(src)
        if (!src || !key || used.has(key)) return { ...section, media: '' }
        used.add(key)
        return { ...section, media: src }
      })
      .filter((section) => section.media || section.title || section.text)
    // Sparse folders (single image): keep section media even if it matches banner
    next.sections = stripped.some((section) => section.media)
      ? stripped
      : (next.sections || []).filter((section) => section.media || section.title || section.text)
  }

  const sectionKeys = new Set(
    (next.sections || [])
      .map((section) => normalizeAssetPath(section?.media || ''))
      .filter(Boolean)
  )

  // Gallery: never reuse banner or section media; unique within gallery
  if ((!galleryHasVisibleImages(next.gallery) || !folderOk) && related.length) {
    const galleryMedia = []
    for (const src of related) {
      const key = normalizeAssetPath(src)
      if (!key || bannerKeys.has(key) || sectionKeys.has(key)) continue
      if (galleryMedia.some((item) => normalizeAssetPath(item) === key)) continue
      galleryMedia.push(src)
      if (galleryMedia.length >= 6) break
    }
    next.gallery = galleryMedia.map((src, index) => ({
      id: `${item?.id || 'hl'}-gal-${index + 1}`,
      image: src,
      caption: index === 0 && title ? title : '',
    }))
  } else if (galleryHasVisibleImages(next.gallery)) {
    const used = new Set([...bannerKeys, ...sectionKeys])
    next.gallery = (next.gallery || []).filter((item) => {
      const src = String(item?.image || '').trim()
      if (!src) return Boolean(item?.caption)
      const key = normalizeAssetPath(src)
      if (!key || used.has(key)) return false
      used.add(key)
      return true
    })
  }

  if (!next.intro?.heading && title) {
    next.intro = {
      ...next.intro,
      show: true,
      heading: title,
      paragraph1: next.intro?.paragraph1 || text,
    }
  }

  return next
}

export function migrateHighlightDetail(item) {
  const title = String(item?.title || '').trim()
  const text = String(item?.text || '').trim()
  const image = String(item?.image || '').trim()
  const base = highlightDetailHasContent(item?.detail)
    ? emptyHighlightDetail(item.detail)
    : emptyHighlightDetail({
        banner: {
          show: true,
          label: '',
          title,
          accent: 'by Unique Graphics®',
          subtitle: text,
          images: [image, '', ''],
        },
        intro: {
          show: true,
          heading: title,
          paragraph1: text,
          paragraph2: '',
        },
        sections: [],
        gallery: [],
        closing: {
          show: true,
          heading: title ? `Continue ${title.toLowerCase()}.` : 'Discuss this space.',
          paragraph: text || 'Share the site and how the rooms should feel.',
          buttonLabel: 'Request a consultation',
          buttonLink: '/contacts',
        },
      })
  return enrichSparseHighlightDetail(base, item)
}

function uniqueHighlightSlug(rawSlug, reserved, used) {
  let slug = slugify(rawSlug) || 'highlight'
  if (reserved.has(slug) || used.has(slug)) slug = `${slug}-story`
  let index = 2
  while (reserved.has(slug) || used.has(slug)) {
    slug = `${slugify(rawSlug) || 'highlight'}-story-${index}`
    index += 1
  }
  used.add(slug)
  return slug
}

export function normalizeHighlightItem(raw, index = 0, reservedSlugs = [], usedSlugs = new Set()) {
  const title = String(raw?.title || '').trim()
  const reserved = reservedSlugs instanceof Set ? reservedSlugs : new Set(reservedSlugs)
  const slug = uniqueHighlightSlug(raw?.slug || title || raw?.id || `highlight-${index + 1}`, reserved, usedSlugs)
  return {
    id: raw?.id || `hl-${index + 1}`,
    title,
    text: String(raw?.text || ''),
    image: String(raw?.image || ''),
    slug,
    published: raw?.published !== false,
    detail: migrateHighlightDetail(raw),
  }
}

export function normalizeHighlightItems(items, reservedSlugs = []) {
  const reserved = new Set((reservedSlugs || []).map((value) => String(value || '').trim()).filter(Boolean))
  const used = new Set()
  return (Array.isArray(items) ? items : []).map((item, index) => normalizeHighlightItem(item, index, reserved, used))
}

export function portfolioHighlightPath(categoryItem, sub, highlight) {
  const parent = sub?.slug ? portfolioSubcategoryPath(categoryItem, sub) : portfolioCategoryPath(categoryItem)
  const slug = highlight?.slug || slugify(highlight?.title || highlight?.id || '')
  if (!slug) return parent
  return `${parent}/${slug}`
}

export function findHighlightOnPage(page, highlightSlug) {
  const slug = String(highlightSlug || '').trim()
  if (!slug) return null
  return (page?.highlights?.items || []).find((item) => item.slug === slug || item.id === slug) || null
}

export function findPortfolioHighlight(tree, categorySlug, subcategorySlug, highlightSlug) {
  const match = findPortfolioPage(tree, categorySlug, subcategorySlug || '')
  if (!match) return null
  const highlight = findHighlightOnPage(match.page, highlightSlug)
  if (!highlight) return null
  return { ...match, highlight, detail: highlight.detail || emptyHighlightDetail() }
}

function uniqueGallerySlug(rawSlug, reserved, used) {
  let slug = slugify(rawSlug) || 'gallery'
  if (reserved.has(slug) || used.has(slug)) slug = `${slug}-gallery`
  let index = 2
  while (reserved.has(slug) || used.has(slug)) {
    slug = `${slugify(rawSlug) || 'gallery'}-gallery-${index}`
    index += 1
  }
  used.add(slug)
  return slug
}

export function migrateGalleryDetail(item) {
  if (highlightDetailHasContent(item?.detail)) return emptyHighlightDetail(item.detail)
  const title = String(item?.title || item?.caption || '').trim()
  const text = String(item?.caption || item?.text || '').trim()
  const image = String(item?.image || '').trim()
  const id = item?.id || 'gal'
  return emptyHighlightDetail({
    banner: {
      show: true,
      label: '',
      title,
      accent: 'by Unique Graphics®',
      subtitle: text,
      images: [image, '', ''],
    },
    intro: {
      show: true,
      heading: title,
      paragraph1: text,
      paragraph2: '',
    },
    sections: [],
    gallery: [],
    closing: {
      show: true,
      heading: title ? `Continue ${title.toLowerCase()}.` : 'Discuss this space.',
      paragraph: text || 'Share the site and how the rooms should feel.',
      buttonLabel: 'Request a consultation',
      buttonLink: '/contacts',
    },
  })
}

export function normalizeGalleryItem(raw, index = 0, reservedSlugs = [], usedSlugs = new Set()) {
  const caption = String(raw?.caption || '').trim()
  const title = String(raw?.title || caption).trim()
  const reserved = reservedSlugs instanceof Set ? reservedSlugs : new Set(reservedSlugs)
  const slug = uniqueGallerySlug(raw?.slug || title || raw?.id || `gallery-${index + 1}`, reserved, usedSlugs)
  return {
    id: raw?.id || `gal-${index + 1}`,
    image: String(raw?.image || ''),
    caption,
    title,
    slug,
    published: raw?.published !== false,
    detail: migrateGalleryDetail({ ...raw, title, caption }),
  }
}

export function normalizeGalleryItems(items, reservedSlugs = []) {
  const reserved = new Set((reservedSlugs || []).map((value) => String(value || '').trim()).filter(Boolean))
  const used = new Set()
  return (Array.isArray(items) ? items : []).map((item, index) => normalizeGalleryItem(item, index, reserved, used))
}

export function portfolioGalleryPath(categoryItem, sub, item) {
  const parent = sub?.slug ? portfolioSubcategoryPath(categoryItem, sub) : portfolioCategoryPath(categoryItem)
  const slug = item?.slug || slugify(item?.title || item?.caption || item?.id || '')
  if (!slug) return parent
  return `${parent}/${slug}`
}

export function findGalleryOnPage(page, gallerySlug) {
  const slug = String(gallerySlug || '').trim()
  if (!slug) return null
  return (page?.gallery?.items || []).find((item) => item.slug === slug || item.id === slug) || null
}

export function findPortfolioGallery(tree, categorySlug, subcategorySlug, gallerySlug) {
  const match = findPortfolioPage(tree, categorySlug, subcategorySlug || '')
  if (!match) return null
  const item = findGalleryOnPage(match.page, gallerySlug)
  if (!item) return null
  const highlight = {
    ...item,
    title: item.title || item.caption || '',
    text: item.caption || item.text || '',
    image: item.image || '',
  }
  return { ...match, highlight, galleryItem: item, detail: item.detail || emptyHighlightDetail() }
}

export function findPortfolioStory(tree, categorySlug, subcategorySlug, storySlug) {
  return (
    findPortfolioHighlight(tree, categorySlug, subcategorySlug, storySlug) ||
    findPortfolioGallery(tree, categorySlug, subcategorySlug, storySlug)
  )
}

function cleanMenuVideo(value) {
  const v = String(value || '').trim()
  if (!v) return ''
  if (v.startsWith('data:video')) return v
  if (v.startsWith('/') || /^https?:\/\//i.test(v)) {
    return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(v) ? v : ''
  }
  return ''
}

function pageFromLegacyHero(hero, fallbackTitle) {
  if (!hero) return emptyPage({ banner: { title: fallbackTitle || '' } })
  return emptyPage({
    banner: {
      show: true,
      title: hero.titleLead || fallbackTitle || '',
      accent: hero.titleAccent || 'by Unique Graphics®',
      subtitle: hero.description || '',
      images: [hero.banner1, hero.banner2, hero.banner3].filter(Boolean),
    },
  })
}

function normalizeNode(raw, index, legacy, parentSlug) {
  const slug = String(raw?.slug || raw?.id || '').trim() || `page-${index + 1}`
  const name = isJunkText(raw?.name) ? '' : String(raw?.name || '')
  const legacyKey = parentSlug || slug
  const hero = legacy?.heroes?.[slug] || legacy?.heroes?.[legacyKey]
  const nav = legacy?.navCards?.[slug] || legacy?.navCards?.[legacyKey]
  const rawPage = raw?.page && typeof raw.page === 'object' ? raw.page : {}
  const hasBannerMedia = (rawPage.banner?.images || []).some(Boolean)
  const hasBannerText = Boolean(rawPage.banner?.title || rawPage.banner?.subtitle || rawPage.banner?.label)
  const page = emptyPage(
    hasBannerMedia || hasBannerText ? rawPage : { ...pageFromLegacyHero(hero, name), ...rawPage }
  )

  let projects = Array.isArray(raw?.projects) ? raw.projects : null
  if ((!projects || !projects.length) && slug !== 'all-projects' && !parentSlug) {
    const legacyList = getLegacyProjects(legacy, slug)
    projects = Array.isArray(legacyList) ? legacyList : []
  }
  if (!projects) projects = []

  const reservedHighlightSlugs = parentSlug
    ? []
    : (Array.isArray(raw?.subcategories) ? raw.subcategories : []).map((sub) => String(sub?.slug || sub?.id || '').trim())
  const highlightItems = normalizeHighlightItems(page.highlights?.items, reservedHighlightSlugs)
  const reservedGallerySlugs = [
    ...reservedHighlightSlugs,
    ...highlightItems.map((item) => item.slug),
  ]
  const pageWithHighlights = {
    ...page,
    highlights: {
      ...(page.highlights || {}),
      items: highlightItems,
    },
    gallery: {
      ...(page.gallery || {}),
      items: normalizeGalleryItems(page.gallery?.items, reservedGallerySlugs),
    },
  }

  return {
    id: raw?.id || slug,
    name,
    slug,
    menuDescription: raw?.menuDescription || nav?.hover || '',
    menuImage: raw?.menuImage || nav?.image || '',
    menuVideo: cleanMenuVideo(raw?.menuVideo || nav?.video || ''),
    href: parentSlug ? '' : portfolioCategoryPath({ slug }),
    published: raw?.published !== false,
    showInMenu: raw?.showInMenu !== false,
    order: Number.isFinite(raw?.order) ? raw.order : index,
    page: pageWithHighlights,
    projects,
    subcategories: parentSlug
      ? []
      : (Array.isArray(raw?.subcategories) ? raw.subcategories : []).map((sub, subIndex) =>
          normalizeNode(sub, subIndex, legacy, slug)
        ),
  }
}

export function normalizePortfolioTree(raw, legacyConfig) {
  if (!raw || !Array.isArray(raw.categories) || raw.categories.length === 0) {
    return buildDefaultPortfolioTree()
  }

  const nameJunk = raw.categories.some((c) => isJunkText(c.name) || isJunkText(c.slug))
  if (nameJunk) {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('ug_portfolio_pages_config')
      }
    } catch {
      /* ignore */
    }
    return buildDefaultPortfolioTree()
  }

  const legacy = legacyConfig || raw
  return {
    categories: ensureInteriorCollectionSubcategories(
      ensureCommercialOfficeSubcategory(
        raw.categories.map((c, index) => normalizeNode(c, index, legacy)),
        legacy
      ),
      legacy
    ),
  }
}

export function findPortfolioPage(tree, categorySlug, subcategorySlug) {
  const categories = tree?.categories || []
  const category = categories.find((item) => item.slug === categorySlug || item.id === categorySlug)
  if (!category) return null
  if (!subcategorySlug) {
    return { category, subcategory: null, page: category.page, projects: category.projects || [], kind: 'category' }
  }
  const sub = (category.subcategories || []).find((item) => item.slug === subcategorySlug || item.id === subcategorySlug)
  if (!sub) return null
  return { category, subcategory: sub, page: sub.page, projects: sub.projects || [], kind: 'subcategory' }
}

export function flattenPortfolioProjects(tree) {
  const list = []
  for (const cat of tree?.categories || []) {
    for (const project of cat.projects || []) {
      list.push({ ...project, categoryId: cat.id, categorySlug: cat.slug })
    }
    for (const sub of cat.subcategories || []) {
      for (const project of sub.projects || []) {
        list.push({
          ...project,
          categoryId: cat.id,
          subcategoryId: sub.id,
          categorySlug: cat.slug,
          subcategorySlug: sub.slug,
        })
      }
    }
  }
  return list
}

export function projectsForPortfolioPage(tree, categorySlug, subcategorySlug) {
  const match = findPortfolioPage(tree, categorySlug, subcategorySlug)
  if (!match) return []
  if (match.kind === 'subcategory') return match.projects || []
  if (match.category.slug === 'all-projects' || match.category.id === 'all-projects') {
    const own = match.projects || []
    const rest = flattenPortfolioProjects(tree).filter((item) => item.categorySlug !== 'all-projects')
    const seen = new Set()
    const merged = [...own, ...rest].filter((item) => {
      const key = String(item.id || '')
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
    if (merged.length) return merged
    return getLegacyProjects(getStoredPortfolioConfig(), 'all-projects')
  }
  if (match.projects?.length) return match.projects
  return getLegacyProjects(getStoredPortfolioConfig(), match.category.slug)
}

export function syncLegacyPortfolioConfig(tree, current = {}) {
  const navCards = { ...(current.navCards || {}) }
  const heroes = { ...(current.heroes || {}) }
  const projectLists = { ...(current.projectLists || {}) }
  const next = { ...current, navCards, heroes, projectLists, categories: tree.categories }

  for (const cat of tree.categories || []) {
    navCards[cat.slug] = {
      title: cat.name || cat.slug,
      hover: cat.menuDescription || '',
      image: cat.menuImage || '',
      video: cat.menuVideo || '',
    }
    const images = cat.page?.banner?.images || []
    heroes[cat.slug] = {
      titleLead: cat.page?.banner?.title || cat.name || '',
      titleAccent: cat.page?.banner?.accent || '',
      description: cat.page?.banner?.subtitle || '',
      banner1: images[0] || '',
      banner2: images[1] || '',
      banner3: images[2] || '',
    }
    const listKey = resolveProjectListKey(cat.slug)
    if (Array.isArray(cat.projects)) {
      if (listKey === 'architectural' || listKey === 'interior' || listKey === 'commercial') {
        next[listKey] = cat.projects
      } else if (cat.slug !== 'all-projects') {
        projectLists[listKey || cat.slug] = cat.projects
      }
    }
    for (const sub of cat.subcategories || []) {
      const subKey = `${cat.slug}__${sub.slug}`
      projectLists[subKey] = Array.isArray(sub.projects) ? sub.projects : []
    }
  }

  return next
}

export function getStoredPortfolioTree() {
  const cfg = getStoredPortfolioConfig()
  const raw = Array.isArray(cfg.categories) && cfg.categories.length ? cfg : buildDefaultPortfolioTree()
  return normalizePortfolioTree(raw, cfg)
}

export function setStoredPortfolioTree(tree) {
  const current = getStoredPortfolioConfig()
  const normalized = normalizePortfolioTree(tree, current)
  setStoredPortfolioConfig(syncLegacyPortfolioConfig(normalized, current))
}

export function validatePortfolioTree(tree) {
  return validateServiceTree(tree)
}
