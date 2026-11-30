import { useEffect, useState } from 'react'
import CountrySelect from '../CountrySelect'
import { defaultCountry } from '../../data/countries'
import { normalizeProjectVideoUrl } from '../../utils/videoUrl'
import {
  DEFAULT_CONTACT_CONFIG,
  getStoredContactConfig,
  setStoredContactConfig,
} from '../../data/contactConfig'

const ENQUIRE_PROJECT_KEY = 'ug_enquire_project'

/** Cosmo Mall, Zirakpur — Unique Graphics office, 5th floor */
const OFFICE_MAP_EMBED =
  'https://www.google.com/maps?q=Cosmo+Mall,+Ambala+Chandigarh+Expy,+Zirakpur,+Punjab+140603&hl=en&z=17&output=embed'
const OFFICE_MAP_LINK =
  'https://www.google.com/maps/search/?api=1&query=Cosmo+Mall+Zirakpur+Ambala+Chandigarh+Expressway'
const OFFICE_ADDRESS = '5th Floor, Cosmo Mall, Zirakpur'

function readEnquireProject() {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(ENQUIRE_PROJECT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.mediaUrl) return null
    return parsed
  } catch {
    return null
  }
}

function isVideoSrc(src) {
  return (
    /\.(mp4|webm|ogg|mov|m4v)(\?|#|$)/i.test(String(src || '')) ||
    String(src || '').startsWith('data:video')
  )
}

export default function ContactPage({ lang }) {
  const [config, setConfig] = useState(() => getStoredContactConfig())
  const [enquireProject, setEnquireProject] = useState(() => readEnquireProject())
  const [name, setName] = useState('')
  const [code, setCode] = useState(defaultCountry)
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState(() => {
    const project = readEnquireProject()
    return project?.title ? `Interested in: ${project.title}` : ''
  })
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Fetch settings from server on mount
  useEffect(() => {
    let isMounted = true
    const fetchConfig = async () => {
      try {
        const res = await fetch('/api/blogs/settings/contact-page')
        if (res.ok) {
          const data = await res.json()
          if (data?.success && data?.data && isMounted) {
            const merged = { ...DEFAULT_CONTACT_CONFIG, ...data.data }
            if (/919876543210|98765\s*43210/i.test(String(merged.whatsappLink || '')) || !merged.whatsappLink) {
              merged.whatsappLink = DEFAULT_CONTACT_CONFIG.whatsappLink
              merged.whatsappNumber = DEFAULT_CONTACT_CONFIG.whatsappNumber
            }
            setConfig(merged)
            setStoredContactConfig(merged)
          }
        }
      } catch (err) {
        // Fallback to local storage is already done in initial state
      }
    }
    fetchConfig()

    const handleConfigChange = (e) => {
      if (e.detail && isMounted) {
        setConfig(e.detail)
      }
    }
    window.addEventListener('contact-page-config-changed', handleConfigChange)

    return () => {
      isMounted = false
      window.removeEventListener('contact-page-config-changed', handleConfigChange)
    }
  }, [])

  useEffect(() => {
    const project = readEnquireProject()
    setEnquireProject(project)
    if (project?.title) {
      setNote((prev) => (prev?.trim() ? prev : `Interested in: ${project.title}`))
    }
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    if (!name.trim() || !phone.trim() || submitting) return

    setSubmitting(true)
    const dialCode = code?.dial_code || '+1'
    const fullPhone = `${dialCode} ${phone.trim()}`
    const locationName = code?.name ? `${code.name} (${dialCode})` : 'International'
    const projectLine = enquireProject?.title ? `Project: ${enquireProject.title}. ` : ''

    const payload = {
      client: name.trim(),
      phone: fullPhone,
      location: locationName,
      projectType: enquireProject?.title
        ? `Enquire — ${enquireProject.title}`
        : 'Architectural & Haute Interior Directive',
      budget: 'Consultation Requested',
      message:
        note.trim() ||
        `${projectLine}Direct inquiry submitted via Contact Us portal.`.trim(),
      source: enquireProject?.id ? `Project Enquire (${enquireProject.id})` : 'Contact Us Page',
    }

    try {
      await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })
    } catch {}

    // Fallback sync to localStorage so Admin panel has immediate real-time entry
    try {
      const existing = JSON.parse(localStorage.getItem('ug_client_inquiries') || '[]')
      const newEntry = {
        id: `INQ-${Math.floor(1000 + Math.random() * 9000)}`,
        client: payload.client,
        phone: payload.phone,
        location: payload.location,
        type: payload.projectType,
        budget: payload.budget,
        message: payload.message,
        date: new Date().toLocaleDateString(),
        status: 'New Inquiry',
        statusColor: 'text-[#e3943f] border-[#e3943f]/40 bg-[#e3943f]/10',
        source: 'Contact Us Page',
      }
      localStorage.setItem('ug_client_inquiries', JSON.stringify([newEntry, ...existing]))
    } catch {}

    setSubmitting(false)
    setSent(true)
  }

  // Project enquire keeps project media; otherwise show Cosmo Mall office map
  const enquireMedia = enquireProject?.mediaUrl
    ? normalizeProjectVideoUrl(enquireProject.mediaUrl)
    : ''
  const showEnquireMedia = Boolean(enquireMedia)
  const isImageMedia = showEnquireMedia && !isVideoSrc(enquireMedia)
  const mediaAlt = enquireProject?.title || 'Unique Graphics office — Cosmo Mall, Zirakpur'

  return (
    <main className="bg-[#101010] px-4 pt-36 pb-16 text-white sm:px-6 md:pt-48 lg:px-10 lg:pb-24">
      <p className="text-[12px] tracking-[0.18em] text-[#e3943f] uppercase">
        {config.kicker || 'Contact us'}
        {enquireProject?.title ? (
          <span className="ml-2 normal-case tracking-normal text-white/45">
            · {enquireProject.title}
          </span>
        ) : null}
      </p>
      <div className="mt-6 grid overflow-hidden rounded-[28px] bg-[#1c1c1c] lg:grid-cols-[1.15fr_0.85fr] border border-white/5 shadow-2xl">
        <div className="relative min-h-[420px] overflow-hidden bg-[#0d0d0d] lg:min-h-[640px] lg:h-full">
          {showEnquireMedia ? (
            isImageMedia ? (
              <img
                src={enquireMedia}
                alt={mediaAlt}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            ) : (
              <video
                key={enquireMedia}
                src={enquireMedia}
                poster={enquireProject?.posterUrl || undefined}
                muted
                loop
                playsInline
                autoPlay
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            )
          ) : (
            <>
              <iframe
                title="Unique Graphics office — Cosmo Mall, Zirakpur"
                src={OFFICE_MAP_EMBED}
                className="absolute inset-0 h-full w-full border-0 grayscale-[20%] contrast-[1.05]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-5 pb-5 pt-16">
                <a
                  href={OFFICE_MAP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto inline-flex max-w-full flex-col gap-1 rounded-2xl border border-white/15 bg-black/55 px-4 py-3 backdrop-blur-md transition hover:border-[#e3943f]/50 hover:bg-black/70"
                >
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#e3943f]">
                    Our office
                  </span>
                  <span className="text-[15px] font-semibold leading-snug text-white">
                    {OFFICE_ADDRESS}
                  </span>
                  <span className="text-[12px] text-white/65">
                    Ambala–Chandigarh Expressway · Open in Google Maps →
                  </span>
                </a>
              </div>
            </>
          )}
        </div>
        <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12">
          <h1 className="max-w-[14ch] text-[32px] leading-[1.05] font-medium tracking-[-0.03em] uppercase sm:text-[40px]">
            {config.title || 'Take a step into the world of'}{' '}
            <span className="text-[#e3943f] block mt-1">{config.accent || 'Unique Graphics'}</span>
          </h1>

          {sent ? (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[14px]">
                  ✓
                </span>
                <span className="text-[11px] font-bold tracking-[0.2em] text-[#e3943f] uppercase">
                  Transmitted to Atelier Directoire
                </span>
              </div>
              <p className="text-[16px] leading-relaxed text-white/90">
                {config.thanksMessage || 'Thank you. Your request is noted on this page.'} Our executive director will review your project brief and connect with you on <strong className="text-white">{code?.dial_code} {phone}</strong> shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setName('')
                  setPhone('')
                  setNote('')
                  setSent(false)
                }}
                className="mt-2 text-[12px] font-bold tracking-wider text-[#e3943f] underline uppercase hover:text-white transition-colors cursor-pointer"
              >
                ← Send Another Inquiry
              </button>
            </div>
          ) : (
            <>
              <p className="mt-5 max-w-[40ch] text-[15px] leading-relaxed text-white/75">
                {config.story || 'Leave your name and number. We will talk through the project and how you want to begin.'}
              </p>
              <p className="mt-4 text-[15px] font-medium text-white/90">
                {config.prompt || 'Fill out the form and our manager will contact you'}
              </p>
              <form onSubmit={submit} className="mt-6">
                <label className="block text-[13px] text-white/50" htmlFor="contact-name">
                  {config.nameLabel || 'Your name'}
                </label>
                <input
                  id="contact-name"
                  name="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  placeholder="Enter your full name"
                  className="mt-2 w-full border-b border-white/25 bg-transparent py-2 text-[16px] text-white outline-none focus:border-[#e3943f] transition-colors"
                />
                <label className="mt-5 block text-[13px] text-white/50" htmlFor="contact-phone">
                  {config.phoneLabel || 'Phone number'}
                </label>
                <div className="mt-2 flex gap-3 border-b border-white/25 focus-within:border-[#e3943f] transition-colors">
                  <CountrySelect value={code} onChange={setCode} label={config.phoneLabel || 'Phone number'} optionClass="bg-[#1c1c1c]" />
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    required
                    placeholder="Mobile / WhatsApp number"
                    className="w-full bg-transparent py-2 text-[16px] text-white outline-none"
                  />
                </div>
                <label className="mt-5 block text-[13px] text-white/50" htmlFor="contact-note">
                  {config.noteLabel || 'About the project'}
                </label>
                <textarea
                  id="contact-note"
                  name="note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={3}
                  placeholder="Tell us about the property, square footage, design style or timeline..."
                  className="mt-2 w-full resize-none border-b border-white/25 bg-transparent py-2 text-[16px] text-white outline-none focus:border-[#e3943f] transition-colors leading-relaxed"
                />
                <div className="mt-7 flex items-center gap-3">
                  {(config.whatsappLink || DEFAULT_CONTACT_CONFIG.whatsappLink) && (
                    <a
                      href={config.whatsappLink || DEFAULT_CONTACT_CONFIG.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition-all hover:brightness-110 active:scale-95"
                      title={config.whatsappNumber || DEFAULT_CONTACT_CONFIG.whatsappNumber}
                      aria-label="Chat on WhatsApp"
                    >
                      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 20.15C10.57 20.15 9.12 19.76 7.85 19L7.55 18.82L4.43 19.64L5.26 16.59L5.07 16.29C4.24 14.97 3.8 13.46 3.8 11.91C3.8 7.37 7.5 3.67 12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.05 20.15ZM16.57 14.33C16.32 14.2 15.11 13.61 14.88 13.53C14.66 13.44 14.5 13.4 14.33 13.65C14.17 13.9 13.71 14.44 13.57 14.6C13.43 14.77 13.29 14.79 13.04 14.66C12.79 14.54 11.99 14.28 11.04 13.43C10.3 12.77 9.8 11.96 9.66 11.71C9.51 11.46 9.64 11.33 9.77 11.2C9.88 11.09 10.02 10.91 10.15 10.76C10.27 10.61 10.31 10.51 10.4 10.34C10.48 10.17 10.44 10.02 10.38 9.9C10.32 9.77 9.82 8.55 9.61 8.05C9.41 7.56 9.2 7.63 9.05 7.62C8.91 7.61 8.74 7.61 8.58 7.61C8.41 7.61 8.14 7.67 7.91 7.92C7.68 8.17 7.04 8.77 7.04 9.99C7.04 11.21 7.93 12.39 8.05 12.56C8.18 12.73 9.8 15.22 12.27 16.29C12.86 16.54 13.32 16.7 13.67 16.81C14.27 17 14.81 16.97 15.24 16.91C15.72 16.84 16.72 16.3 16.93 15.72C17.14 15.13 17.14 14.63 17.07 14.52C17.01 14.42 16.82 14.46 16.57 14.33Z" />
                      </svg>
                    </a>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-full bg-[#e3943f] py-3.5 text-[14px] font-bold text-black uppercase tracking-wider hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-[#e3943f]/20"
                  >
                    {submitting ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-black" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>Transmitting Brief...</span>
                      </>
                    ) : (
                      <span>{config.submitButtonText || 'Contact us'}</span>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  )
}

