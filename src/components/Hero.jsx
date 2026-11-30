import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../animations/gsapConfig'
import { DEPLOYED_VIDEOS, normalizeProjectVideoUrl } from '../utils/videoUrl'

/** Same fallback video admin preview uses for cycle:default */
const DEFAULT_REAL_HERO_VIDEO = DEPLOYED_VIDEOS.rydhum
/** First-paint still — Unique Graphics project (not the old stock lifestyle photo) */
const DEFAULT_HERO_POSTER = '/hero.jpg'

const DEFAULT_VIDEO_PRESETS = [
  {
    name: 'Rydhum Hotel & Banquet Hall',
    url: DEPLOYED_VIDEOS.rydhum,
  },
  {
    name: 'Vecterrace Hotel Dance Bar Kolkata',
    url: DEPLOYED_VIDEOS.victerrace,
  },
  {
    name: 'Smart City Society Walkthrough',
    url: DEPLOYED_VIDEOS.smartCity,
  },
  {
    name: 'Pushpa The Fire Dance Bar',
    url: DEPLOYED_VIDEOS.pushpa,
  },
]

const DEFAULT_IMAGE_PRESETS = [
  {
    name: 'Neo Classic Villa Bijnor',
    url: DEFAULT_HERO_POSTER,
  },
  {
    name: 'Neo Classic Interior',
    url: '/website-assets/INTERIOR/NEO%20CLASSIC%20VILLA%20INTERIOR%20BIJNOR/V.png',
  },
]

const copy = {
  en: {
    title: 'Unique Graphics',
    subtitle: 'Leading international bureau for premium architectural and interior design',
    discuss: 'Discuss your project',
  },
}

const fogBlobs = [
  { x: '22%', y: '72%', size: '28%' },
  { x: '40%', y: '84%', size: '22%' },
  { x: '58%', y: '68%', size: '26%' },
  { x: '74%', y: '86%', size: '20%' },
]

function Fog() {
  return (
    <div className="hero-fog" aria-hidden="true">
      <div className="fog-bank">
        {[0, 1].map((tile) => (
          <div className="fog-tile" key={tile}>
            {fogBlobs.map((blob) => (
              <span
                key={blob.x}
                className="fog-blob"
                style={{ left: blob.x, top: blob.y, width: blob.size, height: blob.size }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

const DEFAULT_HERO_CONFIG = {
  title: 'Unique Graphics',
  subtitle: 'Leading international bureau for premium architectural and interior design',
  buttonText: 'Discuss your project',
  buttonLink: '/contacts',
  mediaType: 'video',
  mediaUrl: DEFAULT_REAL_HERO_VIDEO,
  videoPresets: DEFAULT_VIDEO_PRESETS,
  imagePresets: DEFAULT_IMAGE_PRESETS,
}

function isCycleUrl(url) {
  return !url || String(url).startsWith('cycle:') || String(url).includes('/video/4.mp4')
}

function isImageUrl(url) {
  return /\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i.test(String(url || '')) || String(url || '').startsWith('data:image')
}

function isBadLegacyUrl(url) {
  const s = String(url || '')
  return s.includes('GREEN%20WOOD.mp4') || s.includes('GREEN WOOD.mp4')
}

/** Keep On/Off flags from local admin toggles when API payload is older */
function pickLocalBannerFlags(local) {
  if (!local) return {}
  const out = {}
  if (Array.isArray(local.videoPresets)) out.videoPresets = local.videoPresets
  if (Array.isArray(local.imagePresets)) out.imagePresets = local.imagePresets
  if (local.mediaType) out.mediaType = local.mediaType
  if (local.updatedAt) out.updatedAt = local.updatedAt
  return out
}

function mapPresetToSlide(p, mediaType, config) {
  const normalizedUrl = mediaType === 'image' ? p.url : normalizeProjectVideoUrl(p.url)
  return {
    url: normalizedUrl,
    kind: mediaType === 'image' || isImageUrl(normalizedUrl) || String(normalizedUrl).startsWith('data:image')
      ? 'image'
      : 'video',
    title: p.title || config?.title || DEFAULT_HERO_CONFIG.title,
    subtitle: p.subtitle || config?.subtitle || DEFAULT_HERO_CONFIG.subtitle,
    buttonText: p.buttonText || config?.buttonText || DEFAULT_HERO_CONFIG.buttonText,
    buttonLink: p.buttonLink || config?.buttonLink || DEFAULT_HERO_CONFIG.buttonLink,
  }
}

function enabledImageSlides(config) {
  const list =
    Array.isArray(config?.imagePresets) && config.imagePresets.length
      ? config.imagePresets
      : DEFAULT_IMAGE_PRESETS
  return list
    .filter((p) => p?.url && p.enabled !== false && (isImageUrl(p.url) || String(p.url).startsWith('data:image')))
    .map((p) => mapPresetToSlide(p, 'image', config))
}

/** Build the slides home + admin should share */
function buildHeroSlides(config) {
  const mediaType = config?.mediaType === 'image' ? 'image' : 'video'
  const defaults = mediaType === 'image' ? DEFAULT_IMAGE_PRESETS : DEFAULT_VIDEO_PRESETS
  const rawPresets =
    mediaType === 'image'
      ? Array.isArray(config?.imagePresets) && config.imagePresets.length
        ? config.imagePresets
        : defaults
      : Array.isArray(config?.videoPresets) && config.videoPresets.length
        ? config.videoPresets
        : defaults

  const fromPresets = rawPresets
    .filter((p) => p?.url && !isCycleUrl(p.url) && !isBadLegacyUrl(p.url) && p.enabled !== false)
    .map((p) => mapPresetToSlide(p, mediaType, config))
    .filter((slide) =>
      mediaType === 'image'
        ? slide.kind === 'image'
        : slide.kind === 'video' || slide.kind === 'image'
    )

  let mediaUrl = config?.mediaUrl || ''
  if (mediaType === 'image') {
    // Drop leftover video URL when Photo mode is on
    if (!isImageUrl(mediaUrl) && !String(mediaUrl).startsWith('data:image')) {
      mediaUrl = fromPresets[0]?.url || DEFAULT_HERO_POSTER
    }
  } else {
    mediaUrl = normalizeProjectVideoUrl(mediaUrl)
  }

  // Specific selected banner (not cycle) → start with that, then rest in order
  // Skip if that banner was disabled (not in fromPresets)
  if (mediaUrl && !isCycleUrl(mediaUrl) && !isBadLegacyUrl(mediaUrl)) {
    const idx = fromPresets.findIndex((p) => p.url === mediaUrl)
    if (idx >= 0) {
      return [...fromPresets.slice(idx), ...fromPresets.slice(0, idx)]
    }
  }

  if (fromPresets.length) return fromPresets

  // All videos Off → use enabled Photo banners (not a black void)
  const photos = enabledImageSlides(config)
  if (photos.length) return photos

  // Last resort: always-visible still
  return [
    {
      url: DEFAULT_HERO_POSTER,
      kind: 'image',
      title: config?.title || DEFAULT_HERO_CONFIG.title,
      subtitle: config?.subtitle || DEFAULT_HERO_CONFIG.subtitle,
      buttonText: config?.buttonText || DEFAULT_HERO_CONFIG.buttonText,
      buttonLink: config?.buttonLink || DEFAULT_HERO_CONFIG.buttonLink,
    },
  ]
}

function HeroMedia({ slide, onEnded, active = true, className = '' }) {
  const video = useRef(null)
  const [mediaReady, setMediaReady] = useState(false)

  useEffect(() => {
    setMediaReady(false)
  }, [slide?.url, slide?.kind])

  useEffect(() => {
    const node = video.current
    if (!node || slide?.kind === 'image') return
    if (!active) {
      node.pause()
      return
    }
    if (prefersReducedMotion()) return
    node.play().catch(() => {})
  }, [slide?.url, slide?.kind, active])

  if (!slide?.url || slide.kind === 'image' || prefersReducedMotion()) {
    const src = slide?.kind === 'image' && slide?.url ? slide.url : DEFAULT_HERO_POSTER
    return (
      <img
        src={src}
        alt=""
        draggable={false}
        onError={(e) => {
          if (!e.currentTarget.src.includes('hero.jpg')) {
            e.currentTarget.src = DEFAULT_HERO_POSTER
          }
        }}
        className={`absolute inset-0 h-full w-full object-cover will-change-transform ${className}`}
      />
    )
  }

  return (
    <>
      <img
        src={DEFAULT_HERO_POSTER}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${mediaReady ? 'opacity-0' : 'opacity-100'} ${className}`}
      />
      <video
        ref={video}
        src={slide.url}
        poster={DEFAULT_HERO_POSTER}
        autoPlay={active}
        muted
        loop={false}
        playsInline
        preload="auto"
        aria-hidden="true"
        onLoadedData={() => setMediaReady(true)}
        onPlaying={() => setMediaReady(true)}
        onEnded={active ? onEnded : undefined}
        onError={active ? onEnded : undefined}
        className={`hero-clip absolute inset-0 h-full w-full object-cover is-front transition-opacity duration-700 ${mediaReady ? 'opacity-100' : 'opacity-0'} ${className}`}
      />
    </>
  )
}

export default function Hero({ lang }) {
  const text = copy.en
  const root = useRef(null)

  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('ug_homepage_hero_config')
      if (saved) {
        const parsed = JSON.parse(saved)
        // Drop stale first-visit configs that still point at old stock/legacy media
        const media = String(parsed?.mediaUrl || '')
        if (
          media.includes('GREEN WOOD') ||
          media.includes('GREEN%20WOOD') ||
          media.includes('/video/4.mp4') ||
          media.includes('dubai_villa')
        ) {
          return DEFAULT_HERO_CONFIG
        }
        return { ...DEFAULT_HERO_CONFIG, ...parsed }
      }
    } catch {}
    return DEFAULT_HERO_CONFIG
  })

  const slides = useMemo(() => buildHeroSlides(config), [config])
  const [slideIndex, setSlideIndex] = useState(0)
  const [fadeKey, setFadeKey] = useState(0)
  const prevIndexRef = useRef(0)

  useEffect(() => {
    setSlideIndex(0)
    prevIndexRef.current = 0
    setFadeKey((k) => k + 1)
  }, [slides])

  const activeSlide = slides[slideIndex] || slides[0]
  const prevSlide = slides[prevIndexRef.current] || activeSlide
  const showCrossfade = slides.length > 1 && prevIndexRef.current !== slideIndex

  // Sync with MongoDB — prefer newer local save so admin Save / On-Off toggles win
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch('/api/blogs/settings/hero')
        const data = await res.json()
        // Re-read after await so a toggle that happened during fetch is not overwritten
        const localRaw = localStorage.getItem('ug_homepage_hero_config')
        let local = null
        try {
          local = localRaw ? JSON.parse(localRaw) : null
        } catch {
          local = null
        }
        if (data.success && data.data) {
          const remote = { ...DEFAULT_HERO_CONFIG, ...data.data }
          const keepLocal =
            local?.updatedAt && (!remote.updatedAt || Number(local.updatedAt) >= Number(remote.updatedAt))
          const next = keepLocal ? { ...DEFAULT_HERO_CONFIG, ...local } : { ...remote, ...pickLocalBannerFlags(local) }
          if (local?.mediaType === 'image' && (keepLocal || local.updatedAt)) {
            next.mediaType = 'image'
            if (keepLocal && local.mediaUrl) next.mediaUrl = local.mediaUrl
            if (keepLocal && local.imagePresets) next.imagePresets = local.imagePresets
          }
          if (keepLocal && Array.isArray(local?.videoPresets)) next.videoPresets = local.videoPresets
          if (keepLocal && Array.isArray(local?.imagePresets)) next.imagePresets = local.imagePresets
          setConfig(next)
          localStorage.setItem('ug_homepage_hero_config', JSON.stringify(next))
        } else if (local) {
          setConfig({ ...DEFAULT_HERO_CONFIG, ...local })
        }
      } catch {}
    }

    fetchConfig()

    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem('ug_homepage_hero_config')
        if (saved) setConfig({ ...DEFAULT_HERO_CONFIG, ...JSON.parse(saved) })
      } catch {}
    }

    window.addEventListener('ug_hero_updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('ug_hero_updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  const goNext = () => {
    if (slides.length < 2) return
    setSlideIndex((i) => {
      prevIndexRef.current = i
      return (i + 1) % slides.length
    })
    setFadeKey((k) => k + 1)
  }

  // Image slides: slower dwell + smooth crossfade; videos advance onEnded
  useEffect(() => {
    if (!activeSlide || activeSlide.kind !== 'image' || slides.length < 2) return undefined
    const timer = window.setTimeout(() => {
      setSlideIndex((i) => {
        prevIndexRef.current = i
        return (i + 1) % slides.length
      })
      setFadeKey((k) => k + 1)
    }, 9000)
    return () => window.clearTimeout(timer)
  }, [slideIndex, activeSlide?.kind, slides.length])

  useEffect(() => {
    const section = root.current
    if (!section || prefersReducedMotion()) return

    const context = gsap.context(() => {
      gsap.from('[data-hero-rise]', {
        y: 28,
        opacity: 0,
        duration: 1.2,
        stagger: 0.14,
        ease: 'power3.out',
        delay: 0.15,
      })
    }, section)

    return () => context.revert()
  }, [activeSlide?.title, activeSlide?.subtitle])

  const titleText = activeSlide?.title || config?.title || text.title
  const subtitleText = activeSlide?.subtitle || config?.subtitle || text.subtitle
  const buttonLabel = activeSlide?.buttonText || config?.buttonText || text.discuss
  const buttonHref = activeSlide?.buttonLink || config?.buttonLink || '/contacts'

  return (
    <section id="top" ref={root} className="hero-stage relative min-h-svh text-white" aria-label={titleText}>
      <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_68%,transparent_100%)]">
        {/* Outgoing slide — fades out */}
        {showCrossfade ? (
          <div
            key={`out-${fadeKey}`}
            className="absolute inset-0 z-[1] animate-[heroFadeOut_1.4s_ease-in-out_forwards]"
          >
            <HeroMedia slide={prevSlide} active={false} className="scale-100" />
          </div>
        ) : null}
        {/* Incoming slide — fades in + soft Ken Burns */}
        <div
          key={`in-${fadeKey}-${slideIndex}`}
          className={`absolute inset-0 z-[2] ${
            prefersReducedMotion()
              ? ''
              : showCrossfade
                ? 'animate-[heroFadeIn_1.4s_ease-in-out_forwards]'
                : ''
          }`}
        >
          <HeroMedia
            slide={activeSlide}
            active
            className={prefersReducedMotion() ? '' : 'animate-[heroKenBurns_9s_ease-out_forwards]'}
            onEnded={() => {
              if (slides.length < 2) {
                const node = root.current?.querySelector('video.hero-clip')
                if (node) {
                  node.currentTime = 0
                  node.play().catch(() => {})
                }
                return
              }
              goNext()
            }}
          />
        </div>
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[34%] bg-gradient-to-b from-transparent via-[#141414]/55 to-[#141414]"
      />
      <Fog />

      <div className="relative z-10 flex min-h-svh items-end px-5 pt-28 pb-16 sm:px-10 lg:px-16 lg:pb-20">
        <div className="w-full max-w-[680px] min-w-0">
          <h1
            data-hero-rise
            className="text-[2rem] leading-none font-medium tracking-[0.06em] uppercase sm:text-6xl sm:tracking-[0.08em]"
          >
            {titleText}
          </h1>
          <p
            data-hero-rise
            className="mt-4 w-full max-w-full text-[12px] leading-relaxed font-medium tracking-[0.04em] wrap-break-word text-[#e3a15a] uppercase sm:max-w-[34rem] sm:text-[15px] sm:tracking-[0.12em]"
          >
            {subtitleText}
          </p>
          <a
            data-hero-rise
            href={buttonHref}
            className="mt-8 inline-flex rounded-full bg-[#e8892c] px-7 py-3.5 text-[12px] font-medium tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#f0973d]"
          >
            {buttonLabel}
          </a>
        </div>
      </div>
    </section>
  )
}
