import { useRef, useState, useEffect, useMemo } from 'react'
import {
  categories as defaultCategories,
  projects as defaultProjects,
  resolveProjectCategory,
} from '../data/projects'
import { normalizeProjectVideoUrl } from '../utils/videoUrl'

function withResolvedCat(project) {
  if (!project) return project
  const fallback =
    String(project.id || '').startsWith('arch-')
      ? 'architecture'
      : String(project.id || '').startsWith('interior-')
        ? 'interior'
        : 'commercial'
  return { ...project, cat: resolveProjectCategory(project, project.cat || fallback) }
}

export const DEFAULT_COMPLETED_PROJECTS_CONFIG = {
  copy: {
    en: {
      lead: 'Signature spaces,',
      count: 'crafted to endure',
      tail: '',
    },
  },
  categories: defaultCategories,
  projects: defaultProjects,
}

function withPortfolioCopy(config) {
  const next = { ...config, categories: defaultCategories }
  const en = { ...(next.copy?.en || {}) }
  // Replace legacy numeric counter (e.g. "650") with professional wording
  const legacyCount =
    !en.count ||
    /^\d[\d\s,+]*$/.test(String(en.count).trim()) ||
    /^650\+?$/i.test(String(en.count).trim()) ||
    /^countless$/i.test(String(en.count).trim())
  if (legacyCount) {
    en.lead = DEFAULT_COMPLETED_PROJECTS_CONFIG.copy.en.lead
    en.count = DEFAULT_COMPLETED_PROJECTS_CONFIG.copy.en.count
    en.tail = DEFAULT_COMPLETED_PROJECTS_CONFIG.copy.en.tail
  }
  next.copy = { ...(next.copy || {}), en }
  return next
}

const FALLBACK_PROJECT_IMAGE = '/website-assets/architecture/AUTOMOTIVE%20GALLERY/9ea0e852-0904-49c5-b948-f8504d0ea7fb.png'

function HoverClip({ video: rawVideo, image, className, children }) {
  const video = normalizeProjectVideoUrl(rawVideo)
  const clip = useRef(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const [imgSrc, setImgSrc] = useState(image || FALLBACK_PROJECT_IMAGE)

  useEffect(() => {
    setImgSrc(image || FALLBACK_PROJECT_IMAGE)
    setVideoFailed(false)
  }, [image, video])

  useEffect(() => {
    const node = clip.current
    if (!node || videoFailed) return
    node.play().catch(() => {})
  }, [video, videoFailed])

  const play = () => {
    const node = clip.current
    if (!node || videoFailed) return
    node.play().catch(() => {})
  }

  const stop = () => {
    const node = clip.current
    if (!node) return
  }

  const showVideo = video && !videoFailed

  return (
    <div className={`group relative overflow-hidden bg-[#181818] ${className}`} onMouseEnter={play} onMouseLeave={stop}>
      {showVideo ? (
        <video
          ref={clip}
          src={video}
          poster={imgSrc}
          muted
          loop
          autoPlay
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <img
          src={imgSrc}
          alt=""
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_PROJECT_IMAGE) {
              setImgSrc(FALLBACK_PROJECT_IMAGE)
            }
          }}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}
      {children}
    </div>
  )
}

export default function CompletedProjects({ lang = 'en' }) {
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('ug_completed_projects_config_v3')
      if (saved) {
        const parsed = JSON.parse(saved)
        const hasDummy = parsed?.projects?.some((p) => p.id === 'day-living' || (p.image && p.image.includes('/assets/')))
        if (!hasDummy && Array.isArray(parsed?.projects) && parsed.projects.length >= 70) {
          return withPortfolioCopy(parsed)
        }
      }
    } catch {}
    return DEFAULT_COMPLETED_PROJECTS_CONFIG
  })

  // Sync with MongoDB backend setting
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch('/api/blogs/settings/completed-projects')
        const data = await res.json()
        const hasDummy = data?.data?.projects?.some((p) => p.id === 'day-living' || (p.image && p.image.includes('/assets/')))
        if (data.success && data.data && Array.isArray(data.data.projects) && data.data.projects.length >= defaultProjects.length && !hasDummy) {
          const next = withPortfolioCopy(data.data)
          setConfig(next)
          localStorage.setItem('ug_completed_projects_config_v3', JSON.stringify(next))
        } else {
          // Store fresh defaults
          localStorage.setItem('ug_completed_projects_config_v3', JSON.stringify(DEFAULT_COMPLETED_PROJECTS_CONFIG))
        }
      } catch {}
    }

    fetchConfig()

    // Listen to real-time update events from Admin panel
    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem('ug_completed_projects_config_v3')
        if (saved) {
          const parsed = JSON.parse(saved)
          if (!parsed?.projects?.some((p) => p.id === 'day-living')) {
            setConfig(parsed)
          }
        }
      } catch {}
    }

    window.addEventListener('ug_completed_projects_updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('ug_completed_projects_updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  const text = config?.copy?.en || DEFAULT_COMPLETED_PROJECTS_CONFIG.copy.en

  const currentProjects = useMemo(() => {
    const raw =
      Array.isArray(config?.projects) &&
      config.projects.length >= defaultProjects.length &&
      !config.projects.some((p) => p.id === 'day-living')
        ? config.projects
        : defaultProjects
    return raw.map(withResolvedCat)
  }, [config])

  // Portfolio-only filters: Architectural / Interior / Commercial
  const labels = useMemo(() => defaultCategories.en, [])

  const [active, setActive] = useState('architecture')

  useEffect(() => {
    if (!labels.some(([id]) => id === active)) {
      setActive(labels[0]?.[0] || 'architecture')
    }
  }, [active, labels])

  const visible = useMemo(() => {
    return currentProjects.filter((project) => project.cat === active)
  }, [active, currentProjects])

  return (
    <section id="all-projects" className="scroll-mt-16 bg-[#101010] pb-20 text-white">
      {/* Top category selector — 3 full-width cards in one row */}
      <div className="grid grid-cols-1 gap-3 px-4 pt-8 pb-2 sm:grid-cols-3 sm:gap-4 sm:px-8 lg:gap-5 lg:px-10">
        {labels.map(([id, label]) => {
          const selected = active === id
          const sample = currentProjects.find((project) => project.cat === id) || currentProjects[0]
          if (!sample) return null
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              aria-pressed={selected}
              className="w-full min-w-0 text-left cursor-pointer"
            >
              <HoverClip
                video={sample?.video}
                image={sample?.image}
                className={`h-[180px] w-full rounded-[22px] sm:h-[200px] lg:h-[220px] transition-all duration-300 ${
                  selected
                    ? 'ring-2 ring-[#e3943f] shadow-lg shadow-[#e3943f]/25 scale-[1.01]'
                    : 'opacity-85 hover:opacity-100'
                }`}
              >
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
                <div className="absolute bottom-5 left-5 right-5">
                  <span className="text-[13px] font-semibold tracking-[0.16em] text-white uppercase drop-shadow-md sm:text-[14px] lg:text-[15px]">
                    {label}
                  </span>
                </div>
              </HoverClip>
            </button>
          )
        })}
      </div>

      {/* Main projects showcase card */}
      <div className="mx-3 mt-6 rounded-[28px] bg-[#171717] px-4 py-10 sm:mx-6 sm:px-6 sm:py-12 lg:mx-8">
        <h2 className="text-center text-[18px] font-medium tracking-[0.16em] text-white uppercase sm:text-[26px] lg:text-[30px]">
          {text.lead ? <>{text.lead}{' '}</> : null}
          <span className="text-[#e3943f]">{text.count}</span>
          {text.tail ? <>{' '}{text.tail}</> : null}
        </h2>

        <div className="no-scrollbar mt-9 flex gap-4 overflow-x-auto pb-2">
          {visible.length === 0 ? (
            <p className="px-2 text-[14px] text-white/50">No projects in this category yet.</p>
          ) : (
            visible.map((project) => {
              const info = project[lang] ?? project.en ?? { title: project.title || 'Untitled' }
              return (
                <a key={project.id} href={`/project/${project.id}`} className="shrink-0">
                  <HoverClip video={project.video} image={project.image} className="h-[190px] w-[250px] rounded-[18px] sm:h-[230px] sm:w-[300px] transition-transform hover:scale-[1.03]">
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 text-[13px] font-medium tracking-[0.06em]">
                      {info.title}
                    </span>
                  </HoverClip>
                </a>
              )
            })
          )}
        </div>
      </div>
    </section>
  )
}
