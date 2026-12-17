import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, BookOpen, Box, Check, ChevronDown, ExternalLink,
  Folder, GraduationCap, Headphones, MapPin, Maximize2, MessageSquareText, Minimize2,
  Play, Search, Settings, Sparkles, Tag, Users, Video, X,
} from 'lucide-react'
import {
  introArticles,
  loadSelfStudyProgress,
  onboardingSteps,
  saveSelfStudyProgress,
  supportChannels,
} from './self-study-data'
import type { IntroArticle, RouteKey, SelfStudyLesson, SelfStudyProgress, ThumbVariant } from './self-study-data'
import './self-study.css'

const stepMeta: Record<string, { icon: typeof Folder }> = {
  'step-1': { icon: Settings },
  'step-2': { icon: Folder },
  'step-3': { icon: Tag },
  'step-4': { icon: MapPin },
  'step-5': { icon: Box },
}

function StatusCheckCircle({
  checked,
  size = 20,
  title,
  onClick,
}: {
  checked: boolean
  size?: number
  title: string
  onClick: (event: React.MouseEvent) => void
}) {
  return (
    <span
      role="checkbox"
      tabIndex={0}
      aria-checked={checked}
      aria-label={title}
      title={title}
      className={'status-check-circle' + (checked ? ' checked' : '')}
      style={{ width: size, height: size }}
      onClick={onClick}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick(event as unknown as React.MouseEvent)
        }
      }}
    >
      <Check size={Math.round(size * 0.58)} strokeWidth={2.6} />
    </span>
  )
}

function GreenThumbnail({ variant }: { variant: ThumbVariant }) {
  const palette: Record<ThumbVariant, [string, string, string]> = {
    setup: ['#0b8c5c', '#06573b', '#2dd4bf'],
    users: ['#0e9a62', '#076143', '#34d399'],
    group: ['#0c8f5b', '#075e3c', '#10b981'],
    type: ['#0e9a62', '#086742', '#22c55e'],
    location: ['#0d8d59', '#065736', '#34d399'],
    asset: ['#0e9a62', '#065f3b', '#10b981'],
    batch: ['#0d8f5c', '#065538', '#34d399'],
    ai: ['#0b8f6a', '#064e54', '#2dd4bf'],
    excel: ['#0b8454', '#064e32', '#2dd4bf'],
    overview: ['#0e9a62', '#07613e', '#34d399'],
    mobile: ['#0c8e6b', '#065743', '#2dd4bf'],
    ecosystem: ['#0e9a62', '#08603f', '#10b981'],
  }
  const [c1, c2, glow] = palette[variant]
  return (
    <svg className="thumb-svg" viewBox="0 0 240 135" aria-hidden="true">
      <defs>
        <linearGradient id={`tg-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id={`tgg-${variant}`} cx="20%" cy="20%" r="80%">
          <stop offset="0%" stopColor={glow} stopOpacity="0.45" />
          <stop offset="100%" stopColor={c2} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="135" fill={`url(#tg-${variant})`} />
      <rect width="240" height="135" fill={`url(#tgg-${variant})`} />
      <rect x="20" y="18" width="200" height="117" rx="6" fill="#f3f5f7" />
      <rect x="20" y="18" width="200" height="16" rx="6" fill="#ffffff" />
      <rect x="20" y="28" width="200" height="6" fill="#ffffff" />
      <circle cx="30" cy="26" r="2.2" fill="#0e9a62" />
      <rect x="37" y="24" width="44" height="4" rx="2" fill="#d0d5dd" />
      <rect x="184" y="23" width="26" height="6" rx="3" fill="#0e9a62" fillOpacity="0.85" />
      {variant === 'setup' ? (
        <>
          <rect x="92" y="42" width="56" height="16" rx="4" fill="#ffffff" stroke="#0e9a62" strokeOpacity="0.5" strokeWidth="1.2" />
          <rect x="102" y="48" width="36" height="4" rx="2" fill="#0e9a62" />
          <line x1="120" y1="58" x2="120" y2="70" stroke="#98a2b3" strokeWidth="1.4" />
          <line x1="60" y1="70" x2="180" y2="70" stroke="#98a2b3" strokeWidth="1.4" />
          <line x1="60" y1="70" x2="60" y2="78" stroke="#98a2b3" strokeWidth="1.4" />
          <line x1="120" y1="70" x2="120" y2="78" stroke="#98a2b3" strokeWidth="1.4" />
          <line x1="180" y1="70" x2="180" y2="78" stroke="#98a2b3" strokeWidth="1.4" />
          <rect x="34" y="78" width="52" height="22" rx="4" fill="#ffffff" />
          <rect x="42" y="86" width="36" height="4" rx="2" fill="#0e9a62" fillOpacity="0.7" />
          <rect x="94" y="78" width="52" height="22" rx="4" fill="#e6f5ef" />
          <rect x="102" y="86" width="36" height="4" rx="2" fill="#0e9a62" />
          <rect x="154" y="78" width="52" height="22" rx="4" fill="#ffffff" />
          <rect x="162" y="86" width="36" height="4" rx="2" fill="#98a2b3" fillOpacity="0.6" />
        </>
      ) : variant === 'users' ? (
        <>
          <rect x="30" y="42" width="180" height="22" rx="4" fill="#ffffff" />
          <circle cx="44" cy="53" r="6" fill="#d1fae5" />
          <rect x="56" y="49" width="64" height="4" rx="2" fill="#101828" fillOpacity="0.65" />
          <rect x="164" y="48" width="36" height="9" rx="4.5" fill="#0e9a62" />
          <rect x="30" y="70" width="180" height="22" rx="4" fill="#ffffff" />
          <circle cx="44" cy="81" r="6" fill="#d1fae5" />
          <rect x="56" y="77" width="72" height="4" rx="2" fill="#101828" fillOpacity="0.65" />
          <rect x="164" y="76" width="36" height="9" rx="4.5" fill="#0e9a62" fillOpacity="0.75" />
          <rect x="30" y="98" width="180" height="22" rx="4" fill="#ffffff" />
          <circle cx="44" cy="109" r="6" fill="#e6f5ef" />
          <rect x="56" y="105" width="54" height="4" rx="2" fill="#98a2b3" />
          <rect x="164" y="104" width="36" height="9" rx="4.5" fill="#d1fae5" />
        </>
      ) : variant === 'batch' ? (
        <>
          <rect x="30" y="42" width="180" height="14" rx="3" fill="#e6f5ef" />
          <rect x="38" y="46" width="54" height="6" rx="2" fill="#0e9a62" fillOpacity="0.7" />
          <rect x="156" y="46" width="44" height="6" rx="3" fill="#0e9a62" />
          <rect x="30" y="62" width="180" height="14" rx="3" fill="#ffffff" />
          <rect x="38" y="66" width="34" height="6" rx="2" fill="#0e9a62" fillOpacity="0.8" />
          <rect x="78" y="66" width="76" height="6" rx="2" fill="#d0d5dd" />
          <rect x="30" y="81" width="180" height="14" rx="3" fill="#ffffff" />
          <rect x="38" y="85" width="34" height="6" rx="2" fill="#0e9a62" fillOpacity="0.8" />
          <rect x="78" y="85" width="76" height="6" rx="2" fill="#d0d5dd" />
          <rect x="30" y="100" width="180" height="14" rx="3" fill="#ffffff" />
          <rect x="38" y="104" width="34" height="6" rx="2" fill="#0e9a62" fillOpacity="0.8" />
          <rect x="78" y="104" width="76" height="6" rx="2" fill="#d0d5dd" />
        </>
      ) : variant === 'ai' ? (
        <>
          <rect x="30" y="42" width="180" height="24" rx="5" fill="#e6f7f1" stroke="#0e9a62" strokeOpacity="0.35" strokeWidth="1" />
          <path d="M44 48 L46 52 L50 54 L46 56 L44 60 L42 56 L38 54 L42 52 Z" fill="#0e9a62" />
          <rect x="56" y="50" width="92" height="5" rx="2.5" fill="#0e9a62" fillOpacity="0.65" />
          <rect x="56" y="58" width="60" height="4" rx="2" fill="#98a2b3" fillOpacity="0.6" />
          <rect x="30" y="74" width="86" height="46" rx="4" fill="#ffffff" />
          <rect x="38" y="83" width="54" height="5" rx="2" fill="#0e9a62" fillOpacity="0.7" />
          <rect x="38" y="93" width="68" height="4" rx="2" fill="#d0d5dd" />
          <rect x="38" y="102" width="46" height="4" rx="2" fill="#d0d5dd" />
          <rect x="124" y="74" width="86" height="46" rx="4" fill="#ffffff" />
          <rect x="132" y="83" width="62" height="5" rx="2" fill="#0e9a62" fillOpacity="0.7" />
          <rect x="132" y="93" width="50" height="4" rx="2" fill="#d0d5dd" />
          <rect x="132" y="103" width="40" height="9" rx="4" fill="#0e9a62" />
        </>
      ) : (
        <>
          <rect x="30" y="42" width="44" height="82" rx="4" fill="#ffffff" />
          <rect x="36" y="50" width="32" height="5" rx="2" fill="#0e9a62" fillOpacity="0.75" />
          <rect x="36" y="61" width="26" height="4" rx="2" fill="#d0d5dd" />
          <rect x="36" y="71" width="30" height="4" rx="2" fill="#d0d5dd" />
          <rect x="36" y="81" width="24" height="4" rx="2" fill="#d0d5dd" />
          <rect x="82" y="42" width="128" height="82" rx="4" fill="#ffffff" />
          <rect x="92" y="52" width="76" height="6" rx="2" fill="#98a2b3" fillOpacity="0.5" />
          <rect x="92" y="66" width="108" height="10" rx="3" fill="#eef9f4" />
          <rect x="92" y="82" width="108" height="10" rx="3" fill="#f3f5f7" />
          <rect x="92" y="98" width="84" height="10" rx="3" fill="#eef9f4" />
        </>
      )}
    </svg>
  )
}

function VideoUpdatingIllustration() {
  return (
    <div className="video-updating-canvas">
      <svg className="video-updating-svg" viewBox="0 0 280 210" aria-hidden="true">
        <ellipse cx="140" cy="18" rx="34" ry="4" fill="#ffffff" opacity="0.7" />
        <path d="M58 64c0-5 4-8 9-8 1-4 5-7 10-7 6 0 11 4 12 10 4 1 7 4 7 8 0 4-3 7-8 7H65c-4 0-7-3-7-7z" fill="#ffffff" opacity="0.85" />
        <circle cx="192" cy="74" r="34" fill="#e5e7eb" />
        <line x1="192" y1="108" x2="192" y2="180" stroke="#c8cdd4" strokeWidth="1.5" />
        <path d="M214 66c14 0 20 13 18 27-2 12 8 20 5 34-2 11-11 18-23 18-13 0-22-9-22-22 0-9 5-15 5-25 0-17 5-32 17-32z" fill="#9ca3af" />
        <line x1="214" y1="120" x2="214" y2="180" stroke="#7b838f" strokeWidth="1.8" />
        <line x1="214" y1="138" x2="204" y2="128" stroke="#7b838f" strokeWidth="1.4" />
        <line x1="214" y1="132" x2="223" y2="122" stroke="#7b838f" strokeWidth="1.4" />
        <path d="M126 42c6-4 14-1 16 5-6 4-13 2-16-5z" fill="#c7cbd1" />
        <path d="M98 54c4-3 9-1 10 3-4 3-8 2-10-3z" fill="#d4d7dc" />
        <path d="M110 88c5-4 11-2 12 3-5 3-10 2-12-3z" fill="#c7cbd1" />
        <path d="M124 102c4-5 11-6 14-1-4 5-10 6-14 1z" fill="#e5e7eb" />
        <path d="M72 118c4-3 10-2 12 2-4 3-9 3-12-2z" fill="#c7cbd1" />
        <path d="M168 78c3-2 6-1 7 2-3 2-6 1-7-2z" fill="#b4bac2" />
        <line x1="42" y1="180" x2="246" y2="180" stroke="#cbd2dc" strokeWidth="1.4" />
        <rect x="78" y="112" width="5" height="68" rx="1" fill="#9ca3af" />
        <rect x="184" y="112" width="5" height="68" rx="1" fill="#9ca3af" />
        <rect x="68" y="118" width="130" height="8" rx="2" fill="#b8bec7" />
        <rect x="68" y="130" width="130" height="8" rx="2" fill="#a8afb9" />
        <rect x="68" y="142" width="130" height="8" rx="2" fill="#b8bec7" />
        <rect x="64" y="154" width="138" height="7" rx="2" fill="#9ca3af" />
        <path d="M88 164l12 6c2 1 3 4 1 6-2 2-5 2-8 0l-9-6c-2-1-1-7 4-6z" fill="#eab308" />
        <path d="M124 176h10c3 0 5 2 4 5h-14v-5z" fill="#eab308" />
        <path d="M116 144h24c6 0 11 4 11 10 0 6-5 10-12 10h-9l-2 13h-9l1-15-16 12-7-6 19-20z" fill="#1f2937" />
        <path d="M126 112c-5 1-9 5-10 11l-4 19c0 3 2 5 5 5h28c3 0 5-2 5-5l-2-19c-1-6-5-10-10-11z" fill="#f97316" />
        <path d="M130 113h8l1 26h-10z" fill="#facc15" />
        <circle cx="122" cy="144" r="4.5" fill="#fde2cc" />
        <circle cx="131" cy="145" r="4.5" fill="#fde2cc" />
        <rect x="131" y="106" width="6" height="8" rx="2" fill="#fde2cc" />
        <circle cx="134" cy="100" r="9" fill="#fde2cc" />
        <path d="M125 99c0-6 4-10 10-10 5 0 9 3 9 8 0 2-1 3-2 4-1-3-3-5-8-5-4 0-7 1-9 3z" fill="#1f2937" />
        <circle cx="131" cy="100" r="1" fill="#1f2937" />
        <circle cx="137" cy="100" r="1" fill="#1f2937" />
      </svg>
      <div className="video-updating-text">Phim đang được cập nhật</div>
    </div>
  )
}

interface SelfStudyPageProps {
  onClose: () => void
  onUseFeature: (routeKey: RouteKey, lesson: SelfStudyLesson) => void
  onOpenAi: () => void
  onProgressChange?: (progress: SelfStudyProgress) => void
}

export function SelfStudyPage({ onClose, onUseFeature, onOpenAi, onProgressChange }: SelfStudyPageProps) {
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({ 'step-1': true })
  const [progress, setProgress] = useState<SelfStudyProgress>(() => loadSelfStudyProgress())
  const [activeLesson, setActiveLesson] = useState<SelfStudyLesson | null>(null)
  const [guideMaximized, setGuideMaximized] = useState(false)
  const [activeArticle, setActiveArticle] = useState<IntroArticle | null>(null)
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({})
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [libraryMaximized, setLibraryMaximized] = useState(false)
  const [libraryTab, setLibraryTab] = useState<string>('all')
  const [librarySearch, setLibrarySearch] = useState('')
  const [libraryStatus, setLibraryStatus] = useState<'all' | 'unwatched' | 'watched'>('all')
  const [notice, setNotice] = useState('')

  const guideDialogRef = useRef<HTMLDialogElement>(null)
  const articleDialogRef = useRef<HTMLDialogElement>(null)
  const libraryDialogRef = useRef<HTMLDialogElement>(null)

  const readSet = useMemo(() => new Set(progress.readIds), [progress.readIds])
  const completedSet = useMemo(() => new Set(progress.completedIds), [progress.completedIds])
  const allLessons = useMemo(() => onboardingSteps.flatMap(step => step.lessons), [])
  const viewedCount = useMemo(() => allLessons.filter(l => readSet.has(l.id)).length, [allLessons, readSet])
  const viewedPercent = allLessons.length > 0 ? Math.round((viewedCount / allLessons.length) * 100) : 0
  const completedLessonsCount = useMemo(() => allLessons.filter(l => completedSet.has(l.id)).length, [allLessons, completedSet])
  const overallPercent = allLessons.length > 0 ? Math.round((completedLessonsCount / allLessons.length) * 100) : 0

  const filteredLibraryLessons = useMemo(() => {
    const q = librarySearch.trim().toLowerCase()
    return allLessons.filter(lesson => {
      if (libraryTab !== 'all' && lesson.stepId !== libraryTab) return false
      const watched = readSet.has(lesson.id)
      if (libraryStatus === 'watched' && !watched) return false
      if (libraryStatus === 'unwatched' && watched) return false
      if (q && !lesson.title.toLowerCase().includes(q)) return false
      return true
    })
  }, [allLessons, libraryTab, libraryStatus, librarySearch, readSet])

  function updateProgress(updater: (current: SelfStudyProgress) => SelfStudyProgress) {
    setProgress(current => {
      const next = updater(current)
      saveSelfStudyProgress(next)
      onProgressChange?.(next)
      return next
    })
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !activeLesson && !activeArticle && !libraryOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose, activeLesson, activeArticle, libraryOpen])

  useEffect(() => {
    if (activeLesson && guideDialogRef.current && !guideDialogRef.current.open) {
      setGuideMaximized(false)
      if (activeLesson.videoUrl) markRead(activeLesson.id)
      guideDialogRef.current.showModal()
    }
  }, [activeLesson])

  useEffect(() => {
    if (activeArticle && articleDialogRef.current && !articleDialogRef.current.open) {
      articleDialogRef.current.showModal()
    }
  }, [activeArticle])

  useEffect(() => {
    if (libraryOpen && libraryDialogRef.current && !libraryDialogRef.current.open) {
      libraryDialogRef.current.showModal()
    }
  }, [libraryOpen])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3200)
    return () => window.clearTimeout(timer)
  }, [notice])

  function markRead(lessonId: string) {
    updateProgress(current => (
      current.readIds.includes(lessonId)
        ? current
        : { ...current, readIds: [...current.readIds, lessonId] }
    ))
  }

  function markCompleteAndClose(lesson: SelfStudyLesson) {
    updateProgress(current => ({
      ...current,
      completedIds: current.completedIds.includes(lesson.id)
        ? current.completedIds
        : [...current.completedIds, lesson.id],
      readIds: current.readIds.includes(lesson.id)
        ? current.readIds
        : [...current.readIds, lesson.id],
    }))
    setActiveLesson(null)
    setNotice(`Đã hoàn thành "${lesson.title}".`)
  }

  function toggleLessonComplete(lessonId: string) {
    updateProgress(current => {
      const exists = current.completedIds.includes(lessonId)
      if (exists) {
        return {
          ...current,
          completedIds: current.completedIds.filter(id => id !== lessonId),
        }
      }
      return {
        ...current,
        completedIds: [...current.completedIds, lessonId],
        readIds: current.readIds.includes(lessonId) ? current.readIds : [...current.readIds, lessonId],
      }
    })
  }

  return (
    <div
      className="self-study-backdrop"
      role="presentation"
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className="self-study-modal" role="dialog" aria-modal="true" aria-labelledby="ss-modal-title">
        <header className="ss-modal-header">
          <div>
            <h1 id="ss-modal-title">Xin chào, Nguyễn Vân Anh ADMIN 👋</h1>
            <p>Để có thể bắt đầu sử dụng phần mềm AMIS Tài sản, bạn vui lòng thực hiện theo các bước sau</p>
          </div>
          <button
            type="button"
            className="ss-close-btn"
            onClick={onClose}
            aria-label="Đóng hộp thoại Bắt đầu sử dụng"
            title="Đóng"
          >
            <X size={20} />
          </button>
        </header>

        <div className="ss-modal-body">
          {/* Left Card: Bắt đầu sử dụng + 5 Steps Accordion */}
          <section className="ss-left-card" aria-label="Bắt đầu sử dụng">
            <div className="ss-left-top">
              <h2>Bắt đầu sử dụng</h2>
              <div className="ss-overall-progress">
                <div className="ss-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallPercent}>
                  <div className="ss-progress-fill" style={{ width: `${overallPercent}%` }} />
                </div>
                <span>{overallPercent}%</span>
              </div>
            </div>

            <div className="ss-steps-scroll">
              {onboardingSteps.map(step => {
                const meta = stepMeta[step.id] ?? { icon: Box }
                const Icon = meta.icon
                const doneCount = step.lessons.filter(l => completedSet.has(l.id)).length
                const stepPct = step.lessons.length > 0 ? Math.round((doneCount / step.lessons.length) * 100) : 0
                const isOpen = Boolean(expandedSteps[step.id])

                return (
                  <div key={step.id} className={'ss-step-card' + (isOpen ? ' open' : '')}>
                    <button
                      type="button"
                      className="ss-step-head"
                      aria-expanded={isOpen}
                      onClick={() => setExpandedSteps(curr => ({ ...curr, [step.id]: !curr[step.id] }))}
                    >
                      <span className="ss-step-head-left">
                        <span className="ss-step-icon"><Icon size={16} /></span>
                        <span className="ss-step-title">{step.order}. {step.title}</span>
                      </span>
                      <span className="ss-step-head-right">
                        <span className="ss-step-mini-bar">
                          <span className="ss-step-mini-fill" style={{ width: `${stepPct}%`, display: 'block' }} />
                        </span>
                        <span className="ss-step-count">{doneCount}/{step.lessons.length}</span>
                        <ChevronDown size={16} className={'ss-step-chevron' + (isOpen ? ' open' : '')} />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="ss-lesson-list">
                        {step.lessons.map(lesson => {
                          const isDone = completedSet.has(lesson.id)
                          return (
                            <div key={lesson.id} className="ss-lesson-row">
                              <div className="ss-lesson-info">
                                <span className="ss-lesson-name">{lesson.title}</span>
                                {lesson.externalUrl ? (
                                  <a
                                    href={lesson.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="use-now-btn"
                                  >
                                    <span>Sử dụng ngay</span>
                                    <ArrowRight size={12} />
                                  </a>
                                ) : (
                                  <button
                                    type="button"
                                    className="use-now-btn"
                                    onClick={() => onUseFeature(lesson.routeKey, lesson)}
                                  >
                                    <span>Sử dụng ngay</span>
                                    <ArrowRight size={12} />
                                  </button>
                                )}
                              </div>

                              <div className="ss-lesson-controls">
                                <button
                                  type="button"
                                  className="ss-mini-thumb"
                                  onClick={() => setActiveLesson(lesson)}
                                  aria-label={`Xem phim hướng dẫn ${lesson.title}`}
                                  title="Xem phim hướng dẫn"
                                >
                                  <GreenThumbnail variant={lesson.thumbnailVariant} />
                                  <span className="action-hover-image" />
                                  <span className="action-open-video">
                                    <Play size={10} fill="currentColor" style={{ marginLeft: 1 }} />
                                  </span>
                                </button>

                                <StatusCheckCircle
                                  checked={isDone}
                                  size={20}
                                  title={isDone ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'}
                                  onClick={event => {
                                    event.stopPropagation()
                                    toggleLessonComplete(lesson.id)
                                  }}
                                />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          {/* Right Column: 3 Compact Cards */}
          <aside className="ss-right-col" aria-label="Tài liệu và kênh hỗ trợ">
            <section className="ss-right-card">
              <h3>Giới thiệu tổng quan</h3>
              <div className="ss-overview-list">
                {introArticles.map(article => (
                  <button
                    key={article.id}
                    type="button"
                    className="ss-overview-item"
                    onClick={() => setActiveArticle(article)}
                  >
                    <span className="ss-overview-thumb">
                      {article.thumbnailUrl && !failedThumbs[article.id] ? (
                        <img
                          src={article.thumbnailUrl}
                          alt={article.title}
                          className="overview-thumb-img"
                          onError={() => setFailedThumbs(curr => ({ ...curr, [article.id]: true }))}
                        />
                      ) : (
                        <GreenThumbnail variant={article.thumbnailVariant} />
                      )}
                      <span className="action-hover-image" />
                      <span className="action-open-video">
                        <Play size={10} fill="currentColor" style={{ marginLeft: 1 }} />
                      </span>
                    </span>
                    <span className="ss-overview-title" title={article.title}>{article.title}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="ss-right-card">
              <h3>Hướng dẫn sử dụng AMIS Tài sản</h3>
              <div className="ss-link-list">
                <button
                  type="button"
                  className="ss-link-row"
                  onClick={() => {
                    setLibraryTab('all')
                    setLibrarySearch('')
                    setLibraryStatus('all')
                    setLibraryMaximized(false)
                    setLibraryOpen(true)
                  }}
                >
                  <span className="ss-link-row-left">
                    <span className="ss-row-icon video"><Video size={14} /></span>
                    <span>Xem phim hướng dẫn</span>
                  </span>
                  <span className="ss-film-progress">
                    <span className="ss-film-progress-track">
                      <span className="ss-film-progress-fill" style={{ width: `${viewedPercent}%`, display: 'block' }} />
                    </span>
                    <span>{viewedCount}/{allLessons.length}</span>
                  </span>
                </button>

                <a
                  href="https://helpamis.misa.vn/amis-ams/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ss-link-row"
                >
                  <span className="ss-link-row-left">
                    <span className="ss-row-icon book"><BookOpen size={14} /></span>
                    <span>Xem bài viết hướng dẫn</span>
                  </span>
                </a>

                <button
                  type="button"
                  className="ss-link-row"
                  onClick={() => setNotice('Đã mở trang đăng ký khóa đào tạo với giảng viên MISA.')}
                >
                  <span className="ss-link-row-left">
                    <span className="ss-row-icon grad"><GraduationCap size={14} /></span>
                    <span>Học với giảng viên MISA</span>
                  </span>
                </button>
              </div>
            </section>

            <section className="ss-right-card">
              <h3>Kênh hỗ trợ phần mềm</h3>
              <div className="ss-link-list">
                {supportChannels.map(channel => {
                  const icon = channel.id === 'ava' ? (
                    <span className="ss-row-ava"><img src="/assets/icon-agent-ams.webp" alt="" /></span>
                  ) : channel.id === 'support-chat' ? (
                    <span className="ss-row-icon chat"><Headphones size={14} /></span>
                  ) : channel.id === 'forum' ? (
                    <span className="ss-row-icon forum"><MessageSquareText size={14} /></span>
                  ) : (
                    <span className="ss-row-icon community"><Users size={14} /></span>
                  )
                  return channel.url ? (
                    <a
                      key={channel.id}
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ss-link-row"
                    >
                      <span className="ss-link-row-left">
                        {icon}
                        <span>{channel.title}</span>
                      </span>
                    </a>
                  ) : (
                    <button
                      key={channel.id}
                      type="button"
                      className="ss-link-row"
                      onClick={() => {
                        if (channel.id === 'ava') onOpenAi()
                        else setNotice(`Đã mở ${channel.title}.`)
                      }}
                    >
                      <span className="ss-link-row-left">
                        {icon}
                        <span>{channel.title}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* Secondary Modal — Xem phim hướng dẫn */}
      {activeLesson && (
        <dialog
          ref={guideDialogRef}
          className={'study-preview-dialog' + (guideMaximized ? ' maximized' : '')}
          onClose={() => setActiveLesson(null)}
        >
          <div className="dialog-head study-preview-head">
            <h2>Xem phim hướng dẫn</h2>
            <div className="study-preview-head-actions">
              <button
                type="button"
                className="icon-button"
                onClick={() => setGuideMaximized(v => !v)}
                aria-label={guideMaximized ? 'Thu nhỏ' : 'Phóng to'}
                title={guideMaximized ? 'Thu nhỏ' : 'Phóng to'}
              >
                {guideMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
              <button type="button" className="icon-button" onClick={() => setActiveLesson(null)} aria-label="Đóng">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="study-preview-body">
            {activeLesson.videoUrl ? (
              <div className="vimeo-player-frame">
                <iframe
                  src={activeLesson.videoUrl}
                  title={activeLesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            ) : (
              <VideoUpdatingIllustration />
            )}
            <div className="study-preview-caption">{activeLesson.title}</div>
          </div>

          <div className="dialog-actions study-preview-foot">
            <a
              href={activeLesson.helpUrl || 'https://helpamis.misa.vn/amis-ams/'}
              target="_blank"
              rel="noopener noreferrer"
              className="button study-help-btn"
              onClick={() => markRead(activeLesson.id)}
            >
              <BookOpen size={15} />
              <span>Đọc bài hướng dẫn</span>
            </a>
            <button
              type="button"
              className="button primary study-complete-btn"
              onClick={() => markCompleteAndClose(activeLesson)}
            >
              <span>Hoàn thành</span>
            </button>
          </div>
        </dialog>
      )}

      {/* Overview Intro Video Modal */}
      {activeArticle && (
        <dialog ref={articleDialogRef} className="study-preview-dialog" onClose={() => setActiveArticle(null)}>
          <div className="dialog-head study-preview-head">
            <h2>Xem phim hướng dẫn</h2>
            <button type="button" className="icon-button" onClick={() => setActiveArticle(null)} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
          <div className="study-preview-body">
            {activeArticle.embedUrl ? (
              <div className="vimeo-player-frame">
                <iframe
                  src={activeArticle.embedUrl}
                  title={activeArticle.title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <VideoUpdatingIllustration />
            )}
            <div className="study-preview-caption">{activeArticle.title}</div>
          </div>
          <div className="dialog-actions study-preview-foot">
            {activeArticle.helpUrl && (
              <a
                href={activeArticle.helpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button study-help-btn"
              >
                <BookOpen size={15} />
                <span>Đọc bài hướng dẫn</span>
              </a>
            )}
            {activeArticle.videoUrl && (
              <a
                href={activeArticle.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button study-help-btn"
              >
                <ExternalLink size={15} />
                <span>Mở video trên Vimeo</span>
              </a>
            )}
            <button type="button" className="button primary study-complete-btn" onClick={() => setActiveArticle(null)}>
              Đóng
            </button>
          </div>
        </dialog>
      )}

      {/* Film Library Modal — Phim hướng dẫn sử dụng */}
      {libraryOpen && (
        <dialog
          ref={libraryDialogRef}
          className={'study-library-dialog' + (libraryMaximized ? ' maximized' : '')}
          onClose={() => setLibraryOpen(false)}
        >
          <div className="dialog-head library-modal-head">
            <div className="library-head-left">
              <h2>Phim hướng dẫn sử dụng</h2>
              <div className="library-head-progress">
                <span>Đã xem {viewedCount}/{allLessons.length} phim</span>
                <div className="library-head-track" role="progressbar" aria-valuemin={0} aria-valuemax={allLessons.length} aria-valuenow={viewedCount}>
                  <div className="library-head-fill" style={{ width: `${viewedPercent}%` }} />
                </div>
              </div>
            </div>
            <div className="study-preview-head-actions">
              <button
                type="button"
                className="icon-button"
                onClick={() => setLibraryMaximized(v => !v)}
                aria-label={libraryMaximized ? 'Thu nhỏ' : 'Phóng to'}
                title={libraryMaximized ? 'Thu nhỏ' : 'Phóng to'}
              >
                {libraryMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
              <button type="button" className="icon-button" onClick={() => setLibraryOpen(false)} aria-label="Đóng">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="library-tabs" role="tablist" aria-label="Lọc phim theo bước">
            <button
              type="button"
              role="tab"
              aria-selected={libraryTab === 'all'}
              className={'library-tab' + (libraryTab === 'all' ? ' active' : '')}
              onClick={() => setLibraryTab('all')}
            >
              Tất cả
            </button>
            {onboardingSteps.map(step => (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={libraryTab === step.id}
                className={'library-tab' + (libraryTab === step.id ? ' active' : '')}
                onClick={() => setLibraryTab(step.id)}
              >
                {step.title}
              </button>
            ))}
          </div>

          <div className="library-toolbar">
            <label className="library-search">
              <Search size={15} />
              <input
                type="search"
                value={librarySearch}
                onChange={e => setLibrarySearch(e.target.value)}
                placeholder="Tìm kiếm"
                aria-label="Tìm kiếm phim hướng dẫn"
              />
            </label>
            <div className="library-status-wrap">
              <select
                aria-label="Lọc theo trạng thái xem"
                value={libraryStatus}
                onChange={e => setLibraryStatus(e.target.value as 'all' | 'unwatched' | 'watched')}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="unwatched">Chưa xem</option>
                <option value="watched">Đã xem</option>
              </select>
              <ChevronDown size={15} className="library-status-caret" />
            </div>
          </div>

          <div className="library-grid-body">
            {filteredLibraryLessons.length === 0 ? (
              <div className="library-no-results">
                Không tìm thấy phim hướng dẫn phù hợp với điều kiện lọc.
              </div>
            ) : (
              <div className="library-video-grid">
                {filteredLibraryLessons.map(lesson => {
                  const watched = readSet.has(lesson.id)
                  return (
                    <div key={lesson.id} className="library-video-card">
                      <button
                        type="button"
                        className="image-step-btn"
                        onClick={() => setActiveLesson(lesson)}
                        aria-label={`Xem phim hướng dẫn ${lesson.title}`}
                      >
                        <GreenThumbnail variant={lesson.thumbnailVariant} />
                        <span className="action-hover-image" />
                        <span className="action-open-video">
                          <Play size={13} fill="currentColor" style={{ marginLeft: 2 }} />
                        </span>
                        {watched && <span className="status-viewed">Đã xem</span>}
                      </button>
                      <div className="library-card-title" title={lesson.title}>{lesson.title}</div>
                      {lesson.externalUrl ? (
                        <a
                          href={lesson.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="use-now-btn"
                        >
                          <span>Sử dụng ngay</span>
                          <ArrowRight size={13} />
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="use-now-btn"
                          onClick={() => {
                            setLibraryOpen(false)
                            onUseFeature(lesson.routeKey, lesson)
                          }}
                        >
                          <span>Sử dụng ngay</span>
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="dialog-actions library-modal-foot">
            <button type="button" className="button primary study-complete-btn" onClick={() => setLibraryOpen(false)}>
              Đóng
            </button>
          </div>
        </dialog>
      )}

      {notice && (
        <div className="toast" role="status">
          <Sparkles size={15} />
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Đóng thông báo"><X size={15} /></button>
        </div>
      )}
    </div>
  )
}
