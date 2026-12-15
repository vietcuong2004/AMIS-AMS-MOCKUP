import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight, BarChart3, CheckCircle2, ChevronDown, ChevronUp, ClipboardList,
  Headphones, Layers, MessageSquareText, Play, Settings2, Sparkles, Users, X,
} from 'lucide-react'
import './self-study.css'

type TargetRoute = 'overview' | 'calendar' | 'fleet' | 'settings'

interface LessonItem {
  id: string
  title: string
  duration: string
  summary: string
  variant: 'org' | 'perm' | 'asset' | 'car' | 'report' | 'util'
  target?: TargetRoute
  stepId: string
}

interface LessonGroup {
  id: string
  title: string
  lessons: readonly LessonItem[]
}

interface OnboardingStep {
  id: string
  title: string
  icon: typeof Settings2
  groups?: readonly LessonGroup[]
  lessons?: readonly LessonItem[]
}

const onboardingSteps: readonly OnboardingStep[] = [
  {
    id: 'step-1',
    title: 'Bước 1: Thiết lập ban đầu',
    icon: Settings2,
    groups: [
      {
        id: 'org-info',
        title: 'Khai báo thông tin tổ chức',
        lessons: [
          {
            id: 'org-structure',
            title: 'Khai báo cơ cấu tổ chức',
            duration: '03:20',
            summary: 'Thiết lập cây đơn vị, phòng ban quản lý và sử dụng tài sản trên hệ thống AMIS Tài sản.',
            variant: 'org',
            target: 'overview',
            stepId: 'step-1',
          },
          {
            id: 'asset-category',
            title: 'Khai báo danh mục loại tài sản',
            duration: '04:15',
            summary: 'Định nghĩa nhóm tài sản, loại tài sản, quy tắc sinh mã và kỳ khấu hao mặc định.',
            variant: 'org',
            target: 'overview',
            stepId: 'step-1',
          },
        ],
      },
      {
        id: 'user-perm',
        title: 'Phân quyền người dùng',
        lessons: [
          {
            id: 'add-users',
            title: 'Khai báo người dùng',
            duration: '02:45',
            summary: 'Thêm nhân sự quản trị, HCTH, điều phối viên và cán bộ phụ trách tài sản theo đơn vị.',
            variant: 'perm',
            target: 'settings',
            stepId: 'step-1',
          },
          {
            id: 'assign-roles',
            title: 'Phân quyền người dùng',
            duration: '03:50',
            summary: 'Gán vai trò phê duyệt, điều phối, kiểm kê và phạm vi dữ liệu cho từng tài khoản.',
            variant: 'perm',
            target: 'settings',
            stepId: 'step-1',
          },
        ],
      },
    ],
  },
  {
    id: 'step-2',
    title: 'Bước 2: Khai báo nghiệp vụ quản lý tài sản',
    icon: ClipboardList,
    groups: [
      {
        id: 'asset-ops',
        title: 'Ghi tăng, cấp phát & điều chuyển tài sản',
        lessons: [
          {
            id: 'asset-increment',
            title: 'Ghi tăng tài sản mới',
            duration: '04:10',
            summary: 'Nhập tài sản mua mới, chứng từ nguồn gốc và tự động đánh mã tài sản hàng loạt.',
            variant: 'asset',
            target: 'overview',
            stepId: 'step-2',
          },
          {
            id: 'asset-allocate',
            title: 'Cấp phát và thu hồi tài sản',
            duration: '03:35',
            summary: 'Lập biên bản cấp phát cho nhân viên/phòng ban và theo dõi xác nhận nhận tài sản.',
            variant: 'asset',
            target: 'overview',
            stepId: 'step-2',
          },
          {
            id: 'asset-transfer',
            title: 'Điều chuyển tài sản nội bộ',
            duration: '03:05',
            summary: 'Luân chuyển tài sản giữa các đơn vị, bộ phận và lưu vết lịch sử sử dụng tự động.',
            variant: 'asset',
            target: 'overview',
            stepId: 'step-2',
          },
          {
            id: 'asset-repair',
            title: 'Sửa chữa, bảo dưỡng tài sản',
            duration: '04:25',
            summary: 'Ghi nhận sự cố, lập kế hoạch bảo dưỡng định kỳ và tổng hợp chi phí sửa chữa.',
            variant: 'asset',
            target: 'overview',
            stepId: 'step-2',
          },
        ],
      },
      {
        id: 'fleet-ops',
        title: 'Quản lý ô tô & luồng đặt xe',
        lessons: [
          {
            id: 'car-list',
            title: 'Quản lý danh sách đội xe',
            duration: '02:55',
            summary: 'Theo dõi biển số, số chỗ, tài xế phụ trách và tình trạng sẵn sàng của từng xe công ty.',
            variant: 'car',
            target: 'fleet',
            stepId: 'step-2',
          },
          {
            id: 'car-dispatch',
            title: 'Phân xe & điều phối chuyến đi',
            duration: '05:10',
            summary: 'Xem lịch Ngày/Tuần/Tháng, duyệt yêu cầu đặt xe luồng 4A/4B và ghi nhận km bàn giao.',
            variant: 'car',
            target: 'calendar',
            stepId: 'step-2',
          },
          {
            id: 'booking-workflow',
            title: 'Tùy chỉnh luồng đặt xe',
            duration: '04:40',
            summary: 'Thiết lập biểu mẫu đặt xe, quy trình phê duyệt đi xe công ty và bộ phận tự túc.',
            variant: 'car',
            target: 'settings',
            stepId: 'step-2',
          },
          {
            id: 'asset-audit',
            title: 'Kiểm kê, kiểm đếm tài sản',
            duration: '04:05',
            summary: 'Tạo đợt kiểm kê định kỳ, quét mã QR bằng điện thoại và xử lý chênh lệch sau kiểm kê.',
            variant: 'asset',
            target: 'overview',
            stepId: 'step-2',
          },
        ],
      },
    ],
  },
  {
    id: 'step-3',
    title: 'Bước 3: Báo cáo',
    icon: BarChart3,
    lessons: [
      {
        id: 'overview-report',
        title: 'Tổng quan thống kê & biến động tài sản',
        duration: '03:15',
        summary: 'Theo dõi giá trị tài sản theo trạng thái, nhóm tài sản và tình hình sử dụng theo đơn vị.',
        variant: 'report',
        target: 'overview',
        stepId: 'step-3',
      },
      {
        id: 'repair-report',
        title: 'Báo cáo chi phí sửa chữa & khấu hao',
        duration: '03:45',
        summary: 'Phân tích chi phí sửa chữa, bảo dưỡng theo tháng và xuất báo cáo khấu hao định kỳ.',
        variant: 'report',
        target: 'overview',
        stepId: 'step-3',
      },
    ],
  },
  {
    id: 'step-4',
    title: 'Bước 4: Tiện ích khác',
    icon: Layers,
    lessons: [
      {
        id: 'ava-helper',
        title: 'Sử dụng Trợ lý số MISA AVA Tài sản',
        duration: '02:50',
        summary: 'Hỏi đáp nhanh tình trạng tài sản, công việc quá hạn và nhận cảnh báo thất thoát từ AI.',
        variant: 'util',
        target: 'overview',
        stepId: 'step-4',
      },
      {
        id: 'sync-accounting',
        title: 'Đồng bộ dữ liệu sang AMIS Kế toán',
        duration: '03:30',
        summary: 'Kết nối tự động chứng từ ghi tăng, cấp phát và khấu hao tài sản sang phần mềm kế toán.',
        variant: 'util',
        target: 'overview',
        stepId: 'step-4',
      },
      {
        id: 'mobile-app',
        title: 'Sử dụng ứng dụng AMIS Tài sản Mobile',
        duration: '03:00',
        summary: 'Quét QR kiểm kê, xác nhận tài sản và duyệt đơn đặt xe mọi lúc mọi nơi trên điện thoại.',
        variant: 'util',
        target: 'overview',
        stepId: 'step-4',
      },
    ],
  },
]

const introVideos: readonly { id: string, title: string, duration: string, summary: string, variant: LessonItem['variant'] }[] = [
  {
    id: 'intro-overview',
    title: 'Giới thiệu tổng quan phần mềm AMIS Tài sản',
    duration: '04:00',
    summary: 'Tổng quan các phân hệ quản lý tài sản, công cụ dụng cụ, đội xe và báo cáo điều hành.',
    variant: 'report',
  },
  {
    id: 'intro-mobile',
    title: 'Giới thiệu ứng dụng mobile',
    duration: '02:35',
    summary: 'Trải nghiệm quét mã QR kiểm kê, nhận thông báo bảo dưỡng và đặt xe nhanh trên di động.',
    variant: 'util',
  },
  {
    id: 'intro-connect',
    title: 'Kết nối giữa AMIS Tài sản với các ứng dụng khác',
    duration: '03:25',
    summary: 'Đồng bộ nhân sự từ AMIS Thông tin nhân sự và hạch toán tự động sang AMIS Kế toán.',
    variant: 'org',
  },
]

function stepLessons(step: OnboardingStep): LessonItem[] {
  if (step.groups) return step.groups.flatMap(g => [...g.lessons])
  return step.lessons ? [...step.lessons] : []
}

function GreenThumbnail({ variant }: { variant: LessonItem['variant'] }) {
  const palette: Record<LessonItem['variant'], [string, string, string]> = {
    org: ['#e6f8f0', '#b7ebd4', '#0e9a62'],
    perm: ['#e8f7f2', '#bcead8', '#0d8d59'],
    asset: ['#e9f9f1', '#b5ebd1', '#10965d'],
    car: ['#e4f7ef', '#ade5ce', '#0b7d52'],
    report: ['#eaf8f3', '#bfead9', '#12a368'],
    util: ['#e6f7f5', '#b4e8df', '#0e9a78'],
  }
  const [bg1, bg2, accent] = palette[variant]
  return (
    <svg className="thumb-svg" viewBox="0 0 240 135" aria-hidden="true">
      <defs>
        <linearGradient id={`tg-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg1} />
          <stop offset="100%" stopColor={bg2} />
        </linearGradient>
      </defs>
      <rect width="240" height="135" fill={`url(#tg-${variant})`} />
      <rect x="18" y="18" width="204" height="99" rx="8" fill="#ffffff" fillOpacity="0.92" />
      <rect x="18" y="18" width="204" height="20" rx="8" fill={accent} fillOpacity="0.9" />
      <circle cx="30" cy="28" r="3" fill="#fff" fillOpacity="0.85" />
      <circle cx="40" cy="28" r="3" fill="#fff" fillOpacity="0.6" />
      <circle cx="50" cy="28" r="3" fill="#fff" fillOpacity="0.4" />
      {variant === 'report' ? (
        <>
          <rect x="34" y="84" width="22" height="22" rx="3" fill={accent} fillOpacity="0.45" />
          <rect x="66" y="70" width="22" height="36" rx="3" fill={accent} fillOpacity="0.65" />
          <rect x="98" y="54" width="22" height="52" rx="3" fill={accent} />
          <rect x="130" y="64" width="22" height="42" rx="3" fill={accent} fillOpacity="0.75" />
          <rect x="162" y="48" width="22" height="58" rx="3" fill={accent} />
        </>
      ) : variant === 'car' ? (
        <>
          <rect x="30" y="48" width="66" height="22" rx="5" fill="#e6f5ef" stroke={accent} strokeWidth="1.5" />
          <rect x="106" y="48" width="98" height="22" rx="5" fill={accent} fillOpacity="0.22" />
          <rect x="30" y="78" width="120" height="22" rx="5" fill={accent} fillOpacity="0.8" />
          <rect x="158" y="78" width="46" height="22" rx="5" fill="#def7ec" />
        </>
      ) : (
        <>
          <rect x="30" y="48" width="52" height="54" rx="6" fill="#eef9f4" />
          <rect x="92" y="48" width="114" height="12" rx="4" fill={accent} fillOpacity="0.25" />
          <rect x="92" y="67" width="88" height="10" rx="4" fill="#d1fae5" />
          <rect x="92" y="84" width="104" height="10" rx="4" fill="#e6f5ef" />
          <circle cx="56" cy="70" r="12" fill={accent} fillOpacity="0.8" />
        </>
      )}
    </svg>
  )
}

interface SelfStudyPageProps {
  onClose: () => void
  onNavigate: (page: TargetRoute) => void
  onOpenAi: () => void
}

export function SelfStudyPage({ onClose, onNavigate, onOpenAi }: SelfStudyPageProps) {
  const allLessons = useMemo(() => onboardingSteps.flatMap(stepLessons), [])
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({ 'step-1': true })
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})
  const [viewedIds, setViewedIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(allLessons.map(item => [item.id, true])),
  )
  const [activeVideo, setActiveVideo] = useState<{ title: string, duration: string, summary: string, variant: LessonItem['variant'] } | null>(null)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [libraryTab, setLibraryTab] = useState<string>('all')
  const [notice, setNotice] = useState('')

  const videoDialogRef = useRef<HTMLDialogElement>(null)
  const libraryDialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (activeVideo && videoDialogRef.current && !videoDialogRef.current.open) {
      videoDialogRef.current.showModal()
    }
  }, [activeVideo])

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

  const viewedCount = allLessons.filter(item => viewedIds[item.id]).length
  const progressPercent = Math.round((viewedCount / allLessons.length) * 100)

  function openLessonVideo(lesson: { id?: string, title: string, duration: string, summary: string, variant: LessonItem['variant'] }) {
    if (lesson.id) setViewedIds(current => ({ ...current, [lesson.id!]: true }))
    setActiveVideo({ title: lesson.title, duration: lesson.duration, summary: lesson.summary, variant: lesson.variant })
  }

  function handleUseNow(lesson: LessonItem) {
    setViewedIds(current => ({ ...current, [lesson.id]: true }))
    if (lesson.id === 'ava-helper') {
      onOpenAi()
      return
    }
    if (lesson.target) {
      onNavigate(lesson.target)
    }
  }

  const filteredLibrary = libraryTab === 'all'
    ? allLessons
    : allLessons.filter(item => item.stepId === libraryTab)

  return (
    <div className="wrapper-self-study" role="region" aria-label="Bắt đầu sử dụng AMIS Tài sản">
      <div className="self-study-top">
        <h1 className="text-hello">Xin chào Nguyễn Vân Anh ADMIN</h1>
        <p className="text-subtitle">Cùng khám phá và trải nghiệm phần mềm theo các bước sau</p>
        <button
          type="button"
          className="close-self-study"
          onClick={onClose}
          aria-label="Đóng hướng dẫn bắt đầu sử dụng"
          title="Đóng"
        >
          <X size={20} />
        </button>
      </div>

      <div className="content-self-study">
        {/* Left Column: Steps */}
        <section className="content-left" aria-label="Các bước sử dụng phần mềm">
          <div className="title-content-left">Các bước sử dụng phần mềm</div>
          <div className="content-step">
            {onboardingSteps.map(step => {
              const Icon = step.icon
              const lessons = stepLessons(step)
              const done = lessons.filter(item => viewedIds[item.id]).length
              const complete = done === lessons.length
              const isOpen = Boolean(expandedSteps[step.id])

              return (
                <div key={step.id} className="item-step">
                  <button
                    type="button"
                    className="header-step"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedSteps(current => ({ ...current, [step.id]: !current[step.id] }))}
                  >
                    <div className="header-step-left">
                      <span className="step-badge-icon"><Icon size={18} /></span>
                      <span className="header-step-name">{step.title}</span>
                    </div>
                    <div className="header-step-right">
                      <span className={'header-status-step' + (complete ? '' : ' in-progress')}>
                        <span className="status-name">{complete ? 'Đã hoàn thành' : 'Đang thực hiện'}</span>
                        <span className="status-total">{done}/{lessons.length}</span>
                      </span>
                      <CheckCircle2 size={18} className={'step-check-icon' + (complete ? '' : ' pending')} />
                      <ChevronDown size={18} className={'step-chevron' + (isOpen ? ' open' : '')} />
                    </div>
                  </button>

                  {isOpen && step.groups && (
                    <div className="list-step-parent">
                      {step.groups.map(group => {
                        const groupCollapsed = Boolean(collapsedGroups[group.id])
                        const groupDone = group.lessons.every(item => viewedIds[item.id])
                        return (
                          <div key={group.id} className="step-parent">
                            <button
                              type="button"
                              className="step-name-parent"
                              aria-expanded={!groupCollapsed}
                              onClick={() => setCollapsedGroups(current => ({ ...current, [group.id]: !current[group.id] }))}
                            >
                              <CheckCircle2 size={16} className={'step-check-icon' + (groupDone ? '' : ' pending')} />
                              <span>{group.title}</span>
                              {groupCollapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                            </button>

                            {!groupCollapsed && (
                              <div className="list-step-child">
                                {group.lessons.map(lesson => (
                                  <div key={lesson.id} className="infor-step">
                                    <button
                                      type="button"
                                      className="image-step-btn"
                                      onClick={() => openLessonVideo(lesson)}
                                      aria-label={`Xem video ${lesson.title}`}
                                    >
                                      <GreenThumbnail variant={lesson.variant} />
                                      <span className="action-hover-image" />
                                      <span className="action-open-video"><Play size={15} fill="currentColor" /></span>
                                      {viewedIds[lesson.id] && <span className="status-viewed">Đã xem</span>}
                                    </button>
                                    <div className="step-name" title={lesson.title}>{lesson.title}</div>
                                    <div className="step-action">
                                      <button type="button" className="use-now-btn" onClick={() => handleUseNow(lesson)}>
                                        <span>Sử dụng ngay</span>
                                        <ArrowRight size={13} />
                                      </button>
                                      {!viewedIds[lesson.id] && <span className="status-not-view">Chưa xem</span>}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {isOpen && step.lessons && (
                    <div className="only-child">
                      <div className="list-step-child">
                        {step.lessons.map(lesson => (
                          <div key={lesson.id} className="infor-step">
                            <button
                              type="button"
                              className="image-step-btn"
                              onClick={() => openLessonVideo(lesson)}
                              aria-label={`Xem video ${lesson.title}`}
                            >
                              <GreenThumbnail variant={lesson.variant} />
                              <span className="action-hover-image" />
                              <span className="action-open-video"><Play size={15} fill="currentColor" /></span>
                              {viewedIds[lesson.id] && <span className="status-viewed">Đã xem</span>}
                            </button>
                            <div className="step-name" title={lesson.title}>{lesson.title}</div>
                            <div className="step-action">
                              <button type="button" className="use-now-btn" onClick={() => handleUseNow(lesson)}>
                                <span>Sử dụng ngay</span>
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* Right Column: Overview Videos, Guide Progress, Support Channels */}
        <aside className="content-right" aria-label="Tài liệu và kênh hỗ trợ">
          <section className="right-card">
            <h2 className="title-introduction">Giới thiệu tổng quan</h2>
            <div className="overview-video-list">
              {introVideos.map(video => (
                <button
                  key={video.id}
                  type="button"
                  className="step-overview-btn"
                  onClick={() => openLessonVideo(video)}
                >
                  <span className="image-overview">
                    <GreenThumbnail variant={video.variant} />
                    <span className="action-hover-image" />
                    <span className="action-open-video"><Play size={14} fill="currentColor" /></span>
                  </span>
                  <span className="step-name-overview">{video.title}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="right-card">
            <h2 className="title-introduction">Hướng dẫn sử dụng AMIS Tài sản</h2>
            <div className="register-grid">
              <div className="intro-film">
                <div className="intro-film-label">Phim hướng dẫn</div>
                <button
                  type="button"
                  className="intro-film-thumb"
                  onClick={() => setLibraryOpen(true)}
                  aria-label="Mở kho phim hướng dẫn"
                >
                  <GreenThumbnail variant="report" />
                  <span className="action-hover-image" />
                  <span className="action-open-video"><Play size={15} fill="currentColor" /></span>
                </button>
                <div className="content-progress-study">
                  <div className="text-viewed">Đã xem {viewedCount}/{allLessons.length} phim</div>
                  <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={allLessons.length} aria-valuenow={viewedCount}>
                    <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
                  </div>
                </div>
              </div>

              <div className="study-misa">
                <div>
                  <div className="study-misa-label">Xem bài viết hướng dẫn</div>
                  <button
                    type="button"
                    className="action-view-now"
                    onClick={() => setNotice('Đã mở tài liệu hướng dẫn sử dụng AMIS Tài sản.')}
                  >
                    Xem ngay
                  </button>
                </div>
                <div className="study-misa-stick" />
                <div>
                  <div className="study-misa-label">Học với giảng viên MISA</div>
                  <button
                    type="button"
                    className="action-view-now"
                    onClick={() => setNotice('Đã ghi nhận đăng ký khóa học trực tuyến với giảng viên MISA.')}
                  >
                    Đăng ký
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="right-card">
            <h2 className="title-introduction">Các kênh hỗ trợ sử dụng</h2>
            <div className="support-list">
              <button type="button" className="item-support" onClick={onOpenAi}>
                <span className="support-icon-wrap">
                  <img src="/assets/icon-agent-ams.webp" alt="" />
                </span>
                <span className="text-item-support">
                  <span className="text-support">Trợ lý số MISA AVA</span>
                  <span className="text-sub-support">Hướng dẫn sử dụng phần mềm chi tiết</span>
                </span>
              </button>

              <button type="button" className="item-support" onClick={() => setNotice('Đang kết nối với nhân viên hỗ trợ MISA...')}>
                <span className="support-icon-wrap chat">
                  <Headphones size={15} />
                </span>
                <span className="text-item-support">
                  <span className="text-support">Chat với nhân viên hỗ trợ</span>
                </span>
              </button>

              <button type="button" className="item-support" onClick={() => setNotice('Đã mở Diễn đàn MISA AMIS Tài sản.')}>
                <span className="support-icon-wrap forum">
                  <MessageSquareText size={15} />
                </span>
                <span className="text-item-support">
                  <span className="text-support">Diễn đàn MISA</span>
                </span>
              </button>

              <button type="button" className="item-support" onClick={() => setNotice('Đã mở Cộng đồng hỗ trợ MISA AMIS.')}>
                <span className="support-icon-wrap community">
                  <Users size={15} />
                </span>
                <span className="text-item-support">
                  <span className="text-support">Cộng đồng hỗ trợ MISA AMIS</span>
                </span>
              </button>
            </div>
          </section>
        </aside>
      </div>

      {/* Video Player Modal */}
      {activeVideo && (
        <dialog ref={videoDialogRef} className="study-video-dialog" onClose={() => setActiveVideo(null)}>
          <div className="dialog-head">
            <div>
              <h2>{activeVideo.title}</h2>
              <p>Thời lượng: {activeVideo.duration} · Video hướng dẫn AMIS Tài sản</p>
            </div>
            <button type="button" className="icon-button" onClick={() => setActiveVideo(null)} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
          <div className="dialog-body">
            <div className="video-player-stage">
              <GreenThumbnail variant={activeVideo.variant} />
              <div className="video-player-overlay">
                <span className="action-open-video"><Play size={18} fill="currentColor" /></span>
                <h3>{activeVideo.title}</h3>
                <p>{activeVideo.summary}</p>
              </div>
            </div>
          </div>
          <div className="dialog-actions">
            <button type="button" className="button primary" onClick={() => setActiveVideo(null)}>Đóng</button>
          </div>
        </dialog>
      )}

      {/* Film Library Modal */}
      {libraryOpen && (
        <dialog ref={libraryDialogRef} className="study-library-dialog" onClose={() => setLibraryOpen(false)}>
          <div className="dialog-head">
            <div>
              <h2>Phim hướng dẫn sử dụng AMIS Tài sản</h2>
              <p>Đã xem {viewedCount}/{allLessons.length} phim ({progressPercent}%)</p>
            </div>
            <button type="button" className="icon-button" onClick={() => setLibraryOpen(false)} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
          <div className="library-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={libraryTab === 'all'} className={'library-tab' + (libraryTab === 'all' ? ' active' : '')} onClick={() => setLibraryTab('all')}>
              Tất cả ({allLessons.length})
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
          <div className="library-grid">
            {filteredLibrary.map(lesson => (
              <div key={lesson.id} className="infor-step">
                <button
                  type="button"
                  className="image-step-btn"
                  onClick={() => { setLibraryOpen(false); openLessonVideo(lesson) }}
                >
                  <GreenThumbnail variant={lesson.variant} />
                  <span className="action-hover-image" />
                  <span className="action-open-video"><Play size={15} fill="currentColor" /></span>
                  {viewedIds[lesson.id] && <span className="status-viewed">Đã xem</span>}
                </button>
                <div className="step-name" title={lesson.title}>{lesson.title}</div>
                <div className="step-action">
                  <button type="button" className="use-now-btn" onClick={() => { setLibraryOpen(false); handleUseNow(lesson) }}>
                    <span>Sử dụng ngay</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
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
