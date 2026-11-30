import { useEffect, useRef, useState } from 'react'
import { FaInstagram, FaFacebook, FaBehance } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { DEPLOYED_VIDEOS, normalizeProjectVideoUrl } from '../utils/videoUrl'

/** Fresh default — admin can replace anytime (Clients / Recognition tab) */
export const DEFAULT_RECOGNITION_MEDIA =
  '/website-assets/architecture/The%20Romania%20-%20Luxury%20Wedding%20Spaces%20BANQUET%20HALL/Golden%20Arch%20Banquet%20Hall%20at%20Night-6.png'

/** Quick picks available in admin (existing website assets only) */
export const RECOGNITION_MEDIA_PRESETS = [
  {
    name: 'Romania Banquet Night',
    url: DEFAULT_RECOGNITION_MEDIA,
  },
  {
    name: 'Al Rehman Tower',
    url: '/website-assets/architecture/AL%20REHMAN%20TOWER%20KOLKATA/7e4f4312-846d-4e35-9f2b-af632b7dfc0a.png',
  },
  {
    name: 'Neo Classic Villa Interior',
    url: '/website-assets/INTERIOR/NEO%20CLASSIC%20VILLA%20INTERIOR%20BIJNOR/V.png',
  },
  {
    name: 'Automotive Gallery',
    url: '/website-assets/architecture/AUTOMOTIVE%20GALLERY/9ea0e852-0904-49c5-b948-f8504d0ea7fb.png',
  },
  {
    name: 'Rydhum Hotel Video',
    url: DEPLOYED_VIDEOS.rydhum,
  },
  {
    name: 'Smart City Banur Video',
    url: DEPLOYED_VIDEOS.smartCity,
  },
]

export const DEFAULT_RECOGNITION_CONFIG = {
  en: {
    title: 'Worldwide recognition',
    count: '2 000 000',
    text: 'people follow our development on social media',
  },
  mediaUrl: DEFAULT_RECOGNITION_MEDIA,
  socials: {
    instagram: 'https://www.instagram.com/uniquegraphics.interior/',
    facebook: 'https://www.facebook.com/UniqueGraphics.Interior',
    x: 'https://x.com/UniqueGraphicsX',
    behance: 'https://www.behance.net/uniquegraphics02',
  },
}

function isImageUrl(url) {
  return (
    /\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i.test(String(url || '')) ||
    String(url || '').startsWith('data:image')
  )
}

function isLegacyRecognitionMedia(url) {
  const u = String(url || '')
  if (!u) return true
  return (
    u.includes('/assets/Product') ||
    u.includes('11593543') ||
    u.includes('/video/') ||
    u.includes('victerrace') ||
    u.includes('VICTERRACE') ||
    u.includes('TETTRO') ||
    u.includes('TEETRO')
  )
}

function resolveRecognitionMedia(config, src) {
  const fromConfig = config?.mediaUrl
  if (fromConfig && !isLegacyRecognitionMedia(fromConfig)) {
    return isImageUrl(fromConfig) ? fromConfig : normalizeProjectVideoUrl(fromConfig)
  }
  if (src && !isLegacyRecognitionMedia(src)) {
    return isImageUrl(src) ? src : normalizeProjectVideoUrl(src)
  }
  return DEFAULT_RECOGNITION_MEDIA
}

export default function Recognition({ lang = 'en', src }) {
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('ug_brand_sections_config')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.recognition) {
          const recognition = { ...DEFAULT_RECOGNITION_CONFIG, ...parsed.recognition }
          if (isLegacyRecognitionMedia(recognition.mediaUrl)) {
            recognition.mediaUrl = DEFAULT_RECOGNITION_MEDIA
          }
          return recognition
        }
      }
    } catch {}
    return DEFAULT_RECOGNITION_CONFIG
  })

  const video = useRef(null)

  // Sync with MongoDB backend setting
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch('/api/blogs/settings/brand-sections')
        const data = await res.json()
        if (data.success && data.data?.recognition) {
          const recognition = { ...DEFAULT_RECOGNITION_CONFIG, ...data.data.recognition }
          if (isLegacyRecognitionMedia(recognition.mediaUrl)) {
            recognition.mediaUrl = DEFAULT_RECOGNITION_MEDIA
          }
          setConfig(recognition)
          const saved = localStorage.getItem('ug_brand_sections_config')
          const full = saved ? JSON.parse(saved) : {}
          localStorage.setItem(
            'ug_brand_sections_config',
            JSON.stringify({ ...full, recognition })
          )
        }
      } catch {}
    }

    fetchConfig()

    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem('ug_brand_sections_config')
        if (saved) {
          const parsed = JSON.parse(saved)
          if (parsed.recognition) {
            const recognition = { ...DEFAULT_RECOGNITION_CONFIG, ...parsed.recognition }
            if (isLegacyRecognitionMedia(recognition.mediaUrl)) {
              recognition.mediaUrl = DEFAULT_RECOGNITION_MEDIA
            }
            setConfig(recognition)
          }
        }
      } catch {}
    }

    window.addEventListener('ug_brand_updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('ug_brand_updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  const text = config?.en || DEFAULT_RECOGNITION_CONFIG.en
  const backgroundMedia = resolveRecognitionMedia(config, src)
  const showImage = isImageUrl(backgroundMedia)

  useEffect(() => {
    const node = video.current
    if (!node || showImage) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    node.play().catch(() => {})
  }, [backgroundMedia, showImage])

  const socialLinks = [
    { name: 'Instagram', Icon: FaInstagram, url: config?.socials?.instagram || DEFAULT_RECOGNITION_CONFIG.socials.instagram },
    { name: 'Facebook', Icon: FaFacebook, url: config?.socials?.facebook || DEFAULT_RECOGNITION_CONFIG.socials.facebook },
    { name: 'X', Icon: FaXTwitter, url: config?.socials?.x || DEFAULT_RECOGNITION_CONFIG.socials.x },
    { name: 'Behance', Icon: FaBehance, url: config?.socials?.behance || DEFAULT_RECOGNITION_CONFIG.socials.behance },
  ]

  return (
    <section className="bg-[#141414] px-4 py-8 text-white sm:px-8 lg:px-10 lg:py-12">
      <div className="relative mx-auto min-h-[460px] max-w-[1180px] overflow-hidden rounded-[28px] sm:min-h-[520px]">
        {showImage ? (
          <img
            src={backgroundMedia}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <video
            ref={video}
            key={backgroundMedia}
            src={backgroundMedia}
            poster={DEFAULT_RECOGNITION_MEDIA}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative flex min-h-[460px] items-center justify-center px-5 py-16 sm:min-h-[520px]">
          <div className="w-full max-w-[460px] rounded-[18px] bg-black/60 px-8 py-8 text-center backdrop-blur-[4px] border border-white/10 sm:px-10 sm:py-9 shadow-2xl">
            <p className="text-[13px] tracking-[0.16em] uppercase sm:text-[15px] font-semibold text-white/90">
              {text.title || DEFAULT_RECOGNITION_CONFIG.en.title}
            </p>
            <p className="mt-3 text-[42px] leading-none font-bold tracking-[-0.03em] text-[#e3943f] sm:text-[56px]">
              {text.count || DEFAULT_RECOGNITION_CONFIG.en.count}
            </p>
            <p className="mx-auto mt-3 max-w-[28ch] text-[15px] leading-snug text-white/85">
              {text.text || DEFAULT_RECOGNITION_CONFIG.en.text}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              {socialLinks.map(({ name, Icon, url }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[16px] text-black hover:bg-[#e3943f] hover:text-black hover:scale-110 transition-all shadow-md cursor-pointer"
                >
                  <Icon aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
