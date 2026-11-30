import { architecturalProjects } from './architecturalProjects'
import { commercialProjects } from './commercialProjects'
import { interiorProjects } from './interiorProjects'
import { getStoredPortfolioConfig } from './portfolioConfig'
import { flattenPortfolioProjects, getStoredPortfolioTree } from './portfolioTree'
import { normalizeProjectVideoUrl } from '../utils/videoUrl'

/** Same 3 disciplines as Portfolio nav */
export const categories = {
  en: [
    ['architecture', 'Architectural Design'],
    ['interior', 'Interior Design'],
    ['commercial', 'Commercial Design'],
  ],
}

const PORTFOLIO_CATS = new Set(['architecture', 'interior', 'commercial'])

/** Map legacy sub-filters (banquet, bars, office, all) onto portfolio cats */
export function resolveProjectCategory(project, fallback = 'architecture') {
  const raw = String(project?.cat || fallback || 'architecture').toLowerCase().trim()
  if (PORTFOLIO_CATS.has(raw)) return raw
  if (raw === 'all') return 'architecture'
  if (
    raw === 'banquet' ||
    raw === 'bars-clubs' ||
    raw === 'office' ||
    raw === 'commercial-design' ||
    raw === 'commercial-interiors'
  ) {
    return 'commercial'
  }
  if (raw === 'architectural-design' || raw === 'architectural' || raw.startsWith('arch')) {
    return 'architecture'
  }
  if (raw === 'interior-design' || raw === 'residential' || raw.startsWith('interior')) {
    return 'interior'
  }
  const id = String(project?.id || '')
  if (id.startsWith('arch-')) return 'architecture'
  if (id.startsWith('interior-')) return 'interior'
  if (id.startsWith('comm-') || id.startsWith('commercial-')) return 'commercial'
  return PORTFOLIO_CATS.has(fallback) ? fallback : 'architecture'
}

const TITLE_KEEP_WORDS = new Set([
  'HOUSE', 'DESIGN', 'HOTEL', 'BAR', 'HALL', 'VILLA', 'TOWER', 'COMPLEX', 'RESORT', 'RESORTS',
  'RESTAURANT', 'RESTURANT', 'SHOWROOM', 'MARKET', 'EXTERIOR', 'INTERIOR', 'CLASSIC', 'CONTEMPORARY',
  'MODERN', 'LUXURY', 'NEO', 'AND', 'THE', 'OF', 'FOR', 'ROW', 'II', 'KIDSWEAR', 'JEWELLERY',
  'DANCE', 'BANQUET', 'NIGHT', 'CLUB', 'SWEET', 'APARTMENT', 'GALLERY', 'OFFICE', 'SOCIETY',
  'CITY', 'SMART', 'STREET', 'GREEN', 'WOOD', 'GREENWOOD', 'AL', 'REHMAN', 'BAWA', 'DARK',
  'HIGH', 'METRO', 'PARIS', 'PUSHPA', 'SEVEN', 'HEAVEN', 'TEETRO', 'VECTERRACE', 'RYDHUM',
  'SOUTH', 'SUNVIEW', '4BHK', 'BHK', 'COMMERCIAL', 'ENTERTAINMENT', 'AUTOMOTIVE', 'PRIVATE',
  'RESIDENCE', 'FACADE', 'WEDDING', 'SPACES', 'NEW', 'AREA', 'SALT', 'LAKE', 'FIRE', '2',
])

/** Strip place names from titlePre when they already appear in location (fixes admin/API overrides). */
export function stripDuplicateLocationFromTitlePre(titlePre, location) {
  let pre = String(titlePre || '').trim()
  if (!pre) return pre
  const locRaw = String(location || '').replace(/^IN\s+/i, '').trim()
  if (!locRaw) return pre.replace(/\s+IN$/i, '').trim() || pre

  const locTokens = locRaw
    .toUpperCase()
    .split(/[^A-Z0-9+-]+/)
    .map((t) => t.trim())
    .filter((t) => t && t !== 'IN' && t !== 'NCR' && t.length > 1)

  if (!locTokens.length) return pre.replace(/\s+IN$/i, '').trim() || pre

  const phrase = locRaw.replace(/,/g, ' ').replace(/\s+/g, ' ').trim()
  if (phrase) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    // trailing "... NOORPUR BIJNOR"
    pre = pre.replace(new RegExp(`(?:\\s|,)+${escaped}$`, 'i'), '').trim()
    // leading "SOUTH GOA ..." / "GOA ..."
    pre = pre.replace(new RegExp(`^${escaped}(?:\\s|,)+`, 'i'), '').trim()
  }

  const parts = pre.split(/\s+/).filter(Boolean)
  let i = parts.length
  while (i > 0) {
    const t = parts[i - 1].replace(/[.,]/g, '').toUpperCase()
    if (t === 'IN') {
      i -= 1
      continue
    }
    if (TITLE_KEEP_WORDS.has(t) && !locTokens.includes(t)) break
    if (locTokens.includes(t)) {
      i -= 1
      continue
    }
    break
  }
  // Also strip leading location tokens (e.g. "GOA BAR" + "IN GOA")
  let start = 0
  while (start < i) {
    const t = parts[start].replace(/[.,]/g, '').toUpperCase()
    if (TITLE_KEEP_WORDS.has(t) && !locTokens.includes(t)) break
    if (locTokens.includes(t)) {
      start += 1
      continue
    }
    break
  }
  const after = parts.slice(start, i).join(' ').trim().replace(/[,\s]+$/g, '').trim()
  return after || pre
}

function mapDisciplineProject(p, defaultCat) {
  // Keep portfolio's 3 disciplines only (architecture / interior / commercial)
  const cat = resolveProjectCategory(p, defaultCat)

  const scope =
    Array.isArray(p.scope) && p.scope.length
      ? p.scope
      : ['Architectural Design', 'Interior Architecture', '3D Visualization', 'Material Selection']

  const rawLocation = p.location || ''
  const location =
    /^IN\s+INDIA$/i.test(String(rawLocation).trim()) || String(rawLocation).trim().toUpperCase() === 'INDIA'
      ? 'ALL OVER INDIA'
      : rawLocation
  const titlePre = stripDuplicateLocationFromTitlePre(p.titlePre || '', location)
  const rawCountry = String(p.country || '').trim()
  const country =
    !rawCountry || /^india$/i.test(rawCountry) ? 'All over India' : rawCountry
  const rawCity = String(p.city || '').trim()
  const city = /^india$/i.test(rawCity) ? '' : rawCity

  return {
    id: p.id,
    cat,
    image: p.image,
    video: p.video ? normalizeProjectVideoUrl(p.video) : null,
    gallery: Array.isArray(p.gallery) ? p.gallery.map((g) => (typeof g === 'string' && g.endsWith('.mp4') ? normalizeProjectVideoUrl(g) : g)) : [],
    sections: Array.isArray(p.sections) ? p.sections : [],
    tour360: p.tour360 || '',
    area: p.area || '',
    type: p.type || '',
    tone: p.tone || '',
    city,
    country,
    badge: p.badge || '',
    award: p.award || '',
    titlePre,
    location,
    titlePost: p.titlePost || '',
    description: p.description || '',
    detail: p.detail || p.description || '',
    scope,
    aboutHeading: p.aboutHeading || 'About the project:',
    featuresTitle: p.featuresTitle || 'Project features',
    enquireLabel: p.enquireLabel || 'Enquire',
    enquireLink: p.enquireLink || '/contacts',
    tour360Heading: p.tour360Heading || '360° experience',
    tocHeading: p.tocHeading || 'Table of contents:',
    readAlsoHeading: p.readAlsoHeading || 'Read also:',
    closingEyebrow: p.closingEyebrow || 'Unique Graphics®',
    closingTitle: p.closingTitle || 'Step into the world of Unique Graphics®',
    closingText:
      p.closingText ||
      'A place where your dreams take shape through the unique vision of our studio. We look forward to embarking on this inspiring journey with you.',
    closingButtonLabel: p.closingButtonLabel || 'Discuss this project',
    closingButtonLink: p.closingButtonLink || '/contacts',
    en: {
      category: p.type || 'Bespoke Design',
      title: [titlePre, location, p.titlePost].filter(Boolean).join(' ') || p.id,
      summary: p.summary || p.description || ((location ? location + ' • ' : '') + (p.area || '1 200 m²')),
      scope,
      detail: p.detail || p.description || 'Bespoke architectural and interior design project crafted by Unique Graphics®.',
    },
  }
}

function disciplineCat(listKey) {
  if (listKey === 'interior') return 'interior'
  if (listKey === 'commercial') return 'commercial'
  return 'architecture'
}

export const projects = [
  ...architecturalProjects.map((p) => mapDisciplineProject(p, 'architecture')),
  ...commercialProjects.map((p) => mapDisciplineProject(p, 'commercial')),
  ...interiorProjects.map((p) => mapDisciplineProject(p, 'interior')),
]

function findInPortfolioConfig(id) {
  try {
    const fromTree = flattenPortfolioProjects(getStoredPortfolioTree()).find(
      (project) => String(project.id) === String(id)
    )
    if (fromTree) return mapDisciplineProject(fromTree, fromTree.categorySlug || 'architecture')

    const config = getStoredPortfolioConfig()
    const lists = [
      ['architectural', config.architectural],
      ['interior', config.interior],
      ['commercial', config.commercial],
    ]
    for (const [key, list] of lists) {
      if (!Array.isArray(list)) continue
      const found = list.find((project) => String(project.id) === String(id))
      if (found) return mapDisciplineProject(found, disciplineCat(key))
    }
    const customLists = config.projectLists || {}
    for (const [key, list] of Object.entries(customLists)) {
      if (!Array.isArray(list)) continue
      const found = list.find((project) => String(project.id) === String(id))
      if (found) return mapDisciplineProject(found, key)
    }
  } catch {}
  return null
}

export function findProject(id) {
  const fromAdmin = findInPortfolioConfig(id)
  if (fromAdmin) return fromAdmin

  const match = projects.find((project) => project.id === id)
  if (match) return match

  try {
    const saved = localStorage.getItem('ug_completed_projects_config_v3') || localStorage.getItem('ug_completed_projects_config')
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed.projects)) {
        const found = parsed.projects.find((project) => project.id === id)
        if (found) return mapDisciplineProject(found, found.cat || 'architecture')
      }
    }
  } catch {}
  return null
}
