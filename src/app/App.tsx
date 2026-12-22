import { useEffect, useRef, useState } from 'react'
import {
  Archive, ArrowLeftRight, Bell, Bike, Bot, Box, Building2, Cable, CalendarDays, CarFront, ChartPie,
  Check, ChevronDown, ChevronRight, CircleHelp, CircleUser, ClipboardCheck, ClipboardList, Ellipsis, Grid2X2,
  Grip, History, Inbox, KeyRound, Languages, LogOut, Mail, MessageCircle, PanelLeftClose,
  Settings, ShieldCheck, ShoppingCart, Sparkles, SquareCheck, Trash2, TriangleAlert, UserCheck, UserRound, Users, Video, Wrench, X,
} from 'lucide-react'
import { AssetListPage, type AssetPageAction } from '../pages/asset/page'
import { AssetTypePage } from '../pages/asset-type/page'
import { LocationDictionaryPage } from '../pages/location-dictionary/page'
import { AccessLogPage } from '../pages/access-log/page'
import { AuditPage } from '../pages/audit/page'
import { CalendarPage, useCalendarState } from '../pages/car-management/car-assignment/page'
import { FleetPage } from '../pages/car-management/car-list/page'
import { SelfStudyPage } from '../pages/self-study/page'
import { OverviewPage } from '../pages/overview/page'
import { usePageRoute } from '../pages/usePageRoute'
import { useI18n } from '../i18n/I18nContext'
import { AvaDrawer } from '../components/AvaDrawer'
import { CustomizeInterfaceDrawer } from '../components/CustomizeInterfaceDrawer'
import { HIDE_LANG_HEADER_GUIDE_KEY, LanguageHeaderGuideDialog } from '../components/LanguageHeaderGuideDialog'
import { DetailDialog } from '../pages/car-management/car-assignment/booking/BookingDialog'
import { WorkflowProcessListPage } from '../pages/settings/booking-workflow/page'
import { CompanyWorkflowPage } from '../pages/settings/booking-workflow/company/page'
import { SelfManagedWorkflowPage } from '../pages/settings/booking-workflow/self-managed/page'
import { CreateDialog } from '../pages/car-management/car-assignment/booking/BookingForm'
import { ApprovalHistoryDialog, DispatchPage } from '../pages/car-management/car-assignment/dispatch/page'
import { api, message, todayKey } from '../pages/car-management/car-assignment/booking/model'
import type { Booking, Person, Role, Vehicle } from '../pages/car-management/car-assignment/booking/model'

const sections = [
  ['Tổng quan', Grid2X2, false, 0], ['Tài sản', Box, true, 0], ['Quản lý ô tô', CarFront, true, 0],
  ['Tài sản chờ', Box, false, 0], ['Vật tư - Linh kiện', Cable, true, 0], ['Cấp phát - Thu hồi', UserRound, false, 0],
  ['Điều chuyển tài sản', ArrowLeftRight, true, 14], ['Sửa chữa', Wrench, true, 0], ['Bảo dưỡng', Bike, true, 0],
  ['Mất - Hủy - Thanh lý', TriangleAlert, false, 0], ['Việc cần làm', SquareCheck, false, 27], ['Kiểm kê', Inbox, false, 0],
  ['Kiểm đếm', Box, false, 0], ['Kiểm tra hàng ngày', ClipboardCheck, false, 0], ['Khấu hao - Phân bổ', History, true, 0],
  ['Báo cáo', ChartPie, false, 0], ['Quá trình sử dụng', History, false, 0], ['Hệ thống', Settings, true, 0],
  ['Thùng rác', Trash2, true, 0],
] as const
const organizations = [
  'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
  'Chi nhánh Hà Nội - Đông Phong',
  'Chi nhánh TP. Hồ Chí Minh - Đông Phong',
] as const
const assetMenuItems = [
  { label: 'Danh sách tài sản', destination: 'asset' as const },
  { label: 'Danh sách bộ tài sản' },
  { label: 'Tài sản cho thuê' },
  { label: 'Tài sản cho mượn' },
  { label: 'Tài sản đi thuê' },
  { label: 'Tài sản mang ra ngoài đơn vị' },
] as const
const systemMenuGroups = [
  {
    title: 'Danh mục',
    items: [
      { label: 'Loại tài sản', destination: 'assetType' as const },
      { label: 'Nhóm tài sản' },
      { label: 'Loại linh kiện' },
      { label: 'Cơ cấu tổ chức' },
      { label: 'Vị trí công việc' },
      { label: 'Vị trí tài sản', destination: 'locationDictionary' as const },
      { label: 'Nhà cung cấp' },
      { label: 'Khách hàng' },
      { label: 'Định mức cấp phát' },
      { label: 'Mẫu văn bản' },
      { label: 'Thành viên' },
      { label: 'Đơn hàng' },
    ],
  },
  {
    title: 'Thiết lập hệ thống',
    items: [
      { label: 'Ẩn/hiện phân hệ' },
      { label: 'Trường mở rộng' },
      { label: 'Quản lý người dùng' },
      { label: 'Vai trò' },
      { label: 'Nhật ký truy cập', destination: 'accessLog' as const },
      { label: 'Kết nối' },
      { label: 'Thông tin tùy chỉnh' },
      { label: 'Tùy chọn' },
    ],
  },
] as const
const languageOptions = [
  { id: 'vi', label: 'Việt Nam' },
  { id: 'en', label: 'English' },
  { id: 'other', label: 'Các ngôn ngữ khác' },
] as const

function FlagIcon({ lang }: { lang: 'vi' | 'en' | 'other' }) {
  if (lang === 'vi') {
    return (
      <svg viewBox="0 0 24 16" className="flag-svg" aria-hidden="true">
        <rect width="24" height="16" fill="#da251d" />
        <polygon points="12,3 13.3,7 17.5,7 14.1,9.4 15.4,13.4 12,11 8.6,13.4 9.9,9.4 6.5,7 10.7,7" fill="#ffff00" />
      </svg>
    )
  }
  if (lang === 'en') {
    return (
      <svg viewBox="0 0 24 16" className="flag-svg" aria-hidden="true">
        <rect width="24" height="16" fill="#012169" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#fff" strokeWidth="3.2" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.6" />
        <path d="M12 0V16M0 8H24" stroke="#fff" strokeWidth="5" />
        <path d="M12 0V16M0 8H24" stroke="#c8102e" strokeWidth="3" />
      </svg>
    )
  }
  return <Languages size={17} />
}

const shortcuts = [MessageCircle, CalendarDays, Mail, Archive, ClipboardList, UserRound, History, Sparkles, MessageCircle] as const
type DialogState = { start: string, end?: string } | { booking: Booking, role?: Role, actor?: string } | { history: Booking } | null

export function App() {
  const today = todayKey()
  const calendar = useCalendarState(today)
  const { page, showNotifications, navigate, auditLogId, closeAuditLog, closePage, closeEditor, unsaved } = usePageRoute()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [directory, setDirectory] = useState({ people: [] as Person[], requester: '' })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [dialog, setDialog] = useState<DialogState>(null)
  const [notice, setNotice] = useState('')
  const [navCollapsed, setNavCollapsed] = useState(false)
  const [dockCollapsed, setDockCollapsed] = useState(false)
  const [launcherOpen, setLauncherOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { language, setLanguage, syncHeaderLanguage, t } = useI18n()
  const [accountOpen, setAccountOpen] = useState(false)
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
  const [langGuideDialog, setLangGuideDialog] = useState<'vi' | 'en' | null>(null)
  const [organization, setOrganization] = useState<string>(organizations[0])
  const [orgMenuOpen, setOrgMenuOpen] = useState(false)
  const [avaChatTrigger] = useState(0)
  const [aiTabTrigger] = useState(0)
  const [avaDrawerOpen, setAvaDrawerOpen] = useState(false)
  const [selfStudyOpen, setSelfStudyOpen] = useState(false)
  const [processAction, setProcessAction] = useState<{ key: number, modal: 'group' | 'type' | 'location' | 'create' } | null>(null)
  const [assetAction, setAssetAction] = useState<AssetPageAction | null>(null)
  const orgPicker = useRef<HTMLDivElement>(null)
  const helpMenu = useRef<HTMLDivElement>(null)
  const helpTrigger = useRef<HTMLButtonElement>(null)
  const settings = useRef<HTMLDivElement>(null)
  const settingsTrigger = useRef<HTMLButtonElement>(null)
  const accountMenu = useRef<HTMLDivElement>(null)
  const accountTrigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!orgMenuOpen) return
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !orgPicker.current?.contains(event.target)) setOrgMenuOpen(false)
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOrgMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [orgMenuOpen])

  useEffect(() => {
    if (!helpOpen) return
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !helpMenu.current?.contains(event.target)) setHelpOpen(false)
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setHelpOpen(false)
        helpTrigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [helpOpen])

  useEffect(() => {
    if (!accountOpen) return
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !accountMenu.current?.contains(event.target)) {
        setLanguageMenuOpen(false)
        setAccountOpen(false)
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (languageMenuOpen) {
        setLanguageMenuOpen(false)
        return
      }
      setAccountOpen(false)
      accountTrigger.current?.focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [accountOpen, languageMenuOpen])

  useEffect(() => {
    if (!settingsOpen) return
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !settings.current?.contains(event.target)) setSettingsOpen(false)
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSettingsOpen(false)
        settingsTrigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [settingsOpen])

  const [carMenuTop, setCarMenuTop] = useState<number | null>(null)
  const carMenuTrigger = useRef<HTMLButtonElement>(null)
  const carMenu = useRef<HTMLDivElement>(null)
  const carMenuOpen = carMenuTop !== null

  const [assetMenuTop, setAssetMenuTop] = useState<number | null>(null)
  const assetMenuTrigger = useRef<HTMLButtonElement>(null)
  const assetMenu = useRef<HTMLDivElement>(null)
  const assetMenuOpen = assetMenuTop !== null

  const [systemMenuOpen, setSystemMenuOpen] = useState(false)
  const systemMenuTrigger = useRef<HTMLButtonElement>(null)
  const systemMenu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!assetMenuOpen) return
    function dismissOutside(event: PointerEvent) {
      const target = event.target
      if (target instanceof Node && !assetMenu.current?.contains(target) && !assetMenuTrigger.current?.contains(target)) {
        setAssetMenuTop(null)
      }
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setAssetMenuTop(null)
      assetMenuTrigger.current?.focus()
    }
    function dismissOnResize() { setAssetMenuTop(null) }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    window.addEventListener('resize', dismissOnResize)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
      window.removeEventListener('resize', dismissOnResize)
    }
  }, [assetMenuOpen])

  useEffect(() => {
    if (!systemMenuOpen) return
    function dismissOutside(event: PointerEvent) {
      const target = event.target
      if (target instanceof Node && !systemMenu.current?.contains(target) && !systemMenuTrigger.current?.contains(target)) {
        setSystemMenuOpen(false)
      }
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setSystemMenuOpen(false)
      systemMenuTrigger.current?.focus()
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
    }
  }, [systemMenuOpen])

  useEffect(() => {
    if (!carMenuOpen) return
    carMenu.current?.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus()

    function dismissOutside(event: PointerEvent) {
      const target = event.target
      if (target instanceof Node && !carMenu.current?.contains(target) && !carMenuTrigger.current?.contains(target)) {
        setCarMenuTop(null)
      }
    }

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setCarMenuTop(null)
      carMenuTrigger.current?.focus()
    }

    function dismissOnResize() { setCarMenuTop(null) }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    window.addEventListener('resize', dismissOnResize)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
      window.removeEventListener('resize', dismissOnResize)
    }
  }, [carMenuOpen])

  async function load(showLoading = true) {
    if (showLoading) setLoading(true)
    setLoadError('')
    try {
      const state = await api<{ vehicles: Vehicle[], bookings: Booking[], people: Person[], currentRequester: string }>('state')
      setVehicles(state.vehicles)
      setBookings(state.bookings)
      setDirectory({ people: state.people, requester: state.currentRequester })
    } catch (error) {
      setLoadError(message(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])
  useEffect(() => { setDialog(null) }, [page, showNotifications])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function save(item: Booking) {
    setBookings(current => current.some(booking => booking.id === item.id)
      ? current.map(booking => booking.id === item.id ? item : booking)
      : [...current, item])
    setDialog(null)
    setNotice(item.revision === 0 ? 'Đã gửi yêu cầu cho HCTH.' : 'Đã cập nhật chuyến đi.')
  }

  function showTrip(booking: Booking, role?: Role, actor?: string) { setDialog({ booking, role, actor }) }
  function openDispatch(notifications = false) { navigate('dispatch', { notifications }) }
  function create(start?: string) {
    const { date } = calendar
    setDialog(start ? { start } : { start: date + 'T08:30', end: date + 'T17:30' })
  }

  const loadState = loading ? <div className="panel information">Đang tải lịch đội xe…</div> :
    loadError ? <div className="panel information" role="alert">{loadError} <button className="button" onClick={() => void load()}>Thử lại</button></div> : null

  if (page === 'settings') {
    return <WorkflowProcessListPage bookings={bookings} loading={loading} error={loadError} onRefresh={load}
      onOpen={process => navigate(process === 'company' ? 'companySettings' : 'selfManagedSettings')} onClose={closePage} />
  }
  if (page === 'companySettings' || page === 'selfManagedSettings') {
    const WorkflowPage = page === 'companySettings' ? CompanyWorkflowPage : SelfManagedWorkflowPage
    return <WorkflowPage
      {...directory} vehicles={vehicles} unsaved={unsaved} onClose={closeEditor} />
  }

  return <div className={'amis-shell' + (navCollapsed ? ' nav-collapsed' : '') + (dockCollapsed ? ' dock-collapsed' : '')}>
    <header className="topbar">
      <div className="breadcrumbs">
        <button className="top-action" aria-label="Menu ứng dụng" aria-expanded={launcherOpen} onClick={() => setLauncherOpen(value => !value)}><Grip size={22} /></button>
        <img src="/assets/amis-ams-logo.svg" alt="" className="module-logo" />
        <strong>Tài sản</strong>
        <div className="org-picker" ref={orgPicker}>
          <button type="button" className="org-trigger" aria-expanded={orgMenuOpen} title={organization}
            onClick={() => { setOrgMenuOpen(value => !value); setLauncherOpen(false); setSettingsOpen(false) }}>
            <Building2 size={14} className="org-prefix-icon" />
            <span>{organization}</span>
            <ChevronDown size={15} />
          </button>
          {orgMenuOpen && <div className="org-dropdown" role="listbox" aria-label="Chọn đơn vị">
            {organizations.map(item => (
              <button key={item} type="button" role="option" aria-selected={item === organization}
                onClick={() => { setOrganization(item); setOrgMenuOpen(false) }}>
                {item}
              </button>
            ))}
          </div>}
        </div>
      </div>
      {launcherOpen && <div className="launcher">
        <button className="button" onClick={() => { navigate('overview'); setLauncherOpen(false) }}>Tổng quan</button>
        <button className="button" onClick={() => { navigate('asset'); setLauncherOpen(false) }}>Tất cả tài sản</button>
        <button className="button" onClick={() => { navigate('calendar'); setLauncherOpen(false) }}>Lịch đội xe</button>
        <button className="button" onClick={() => { navigate('fleet'); setLauncherOpen(false) }}>Danh sách xe</button>
      </div>}
      <div className="top-tools">
        <Wrench size={18} />
        <span className="top-badge-wrap" title="Chợ ứng dụng">
          <span className="top-tool-store"><ShoppingCart size={17} /></span>
          <em className="top-badge">2</em>
        </span>
        <button type="button" className="top-action top-ava-btn" aria-label="Trợ lý số AVA Tài sản" title="Trợ lý số AVA Tài sản"
          onClick={() => setAvaDrawerOpen(open => !open)}>
          <img src="/assets/icon-agent-ams.webp" alt="AVA Tài sản" />
        </button>
        <button type="button" className="top-action dispatch-notification-trigger top-badge-wrap" aria-label="Thông báo chuyến xe"
          onClick={() => openDispatch(true)}>
          <Bell size={20} />
          <em className="top-badge">1</em>
        </button>
        <div className="header-help" ref={helpMenu}>
          <button
            type="button"
            className="top-action help-trigger"
            ref={helpTrigger}
            aria-label="Trợ giúp"
            title="Trợ giúp"
            aria-expanded={helpOpen}
            aria-controls={helpOpen ? 'header-help-dropdown' : undefined}
            onClick={() => {
              setLauncherOpen(false)
              setOrgMenuOpen(false)
              setSettingsOpen(false)
              setCarMenuTop(null)
              setAssetMenuTop(null)
              setSystemMenuOpen(false)
              setHelpOpen(value => !value)
            }}
          >
            <CircleHelp size={20} />
          </button>
          {helpOpen && (
            <div className="help-dropdown" id="header-help-dropdown" role="dialog" aria-label="Trợ giúp">
              <div className="help-group">
                <h2>Trợ giúp</h2>
                <a
                  href="https://helpamis.misa.vn/amis-ams/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="help-item"
                  onClick={() => setHelpOpen(false)}
                >
                  <span className="help-icon-plain"><CircleHelp size={18} /></span>
                  <span>Hướng dẫn sử dụng (F1)</span>
                </a>
              </div>

              <div className="help-group">
                <h2>Kênh hỗ trợ</h2>
                <button
                  type="button"
                  className="help-item"
                  onClick={() => {
                    setHelpOpen(false)
                    setNotice('Đang mở Chat trực tuyến với nhân viên hỗ trợ MISA.')
                  }}
                >
                  <span className="help-icon-badge green"><Bot size={14} /></span>
                  <span>Chat trực tuyến</span>
                </button>
                <button
                  type="button"
                  className="help-item"
                  onClick={() => {
                    setHelpOpen(false)
                    setAvaDrawerOpen(true)
                  }}
                >
                  <span className="help-icon-ava"><img src="/assets/icon-agent-ams.webp" alt="" /></span>
                  <span>Chat với AVA</span>
                </button>
                <a
                  href="https://www.facebook.com/groups/hotroamis/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="help-item"
                  onClick={() => setHelpOpen(false)}
                >
                  <span className="help-icon-badge blue"><Users size={14} /></span>
                  <span>Cộng đồng MISA</span>
                </a>
              </div>

              <div className="help-group">
                <h2>Đào tạo</h2>
                <button
                  type="button"
                  className="help-item"
                  onClick={() => {
                    setHelpOpen(false)
                    setSelfStudyOpen(true)
                  }}
                >
                  <span className="help-icon-plain"><Video size={18} /></span>
                  <span>Hướng dẫn qua video</span>
                </button>
              </div>
            </div>
          )}
        </div>
        <Ellipsis size={21} />
        <div className="header-settings" ref={settings}>
          <button type="button" className="top-action settings-trigger" ref={settingsTrigger} title="Thiết lập" aria-label="Thiết lập"
            aria-expanded={settingsOpen}
            onClick={() => {
              setLauncherOpen(false)
              setOrgMenuOpen(false)
              setHelpOpen(false)
              setAccountOpen(false)
              setLanguageMenuOpen(false)
              setCarMenuTop(null)
              setAssetMenuTop(null)
              setSystemMenuOpen(false)
              setSettingsOpen(value => !value)
            }}><Settings size={20} /></button>
        </div>
        <div className="header-account" ref={accountMenu}>
          <button
            type="button"
            className="avatar team-avatar account-trigger"
            ref={accountTrigger}
            title="Nguyễn Vân Anh ADMIN"
            aria-label="Nguyễn Vân Anh ADMIN"
            aria-expanded={accountOpen}
            aria-controls={accountOpen ? 'header-account-dropdown' : undefined}
            onClick={() => {
              setLauncherOpen(false)
              setOrgMenuOpen(false)
              setHelpOpen(false)
              setSettingsOpen(false)
              setCarMenuTop(null)
              setAssetMenuTop(null)
              setSystemMenuOpen(false)
              setAccountOpen(open => {
                if (open) setLanguageMenuOpen(false)
                return !open
              })
            }}
          >
            <UserRound size={17} />
          </button>

          {accountOpen && (
            <div className="account-dropdown" id="header-account-dropdown" role="dialog" aria-label="Thông tin tài khoản">
              <div className="account-profile">
                <span className="account-avatar-lg" aria-hidden="true">
                  <UserRound size={28} />
                </span>
                <div className="account-name">Nguyễn Vân Anh ADMIN</div>
                <div className="account-email">nvanhtest1@gmail.com</div>
              </div>

              <button
                type="button"
                className="account-org-btn"
                title={organization}
                onClick={() => {
                  setAccountOpen(false)
                  setLanguageMenuOpen(false)
                  setOrgMenuOpen(true)
                }}
              >
                <Building2 size={16} />
                <span>{organization}</span>
                <ChevronRight size={15} />
              </button>

              <div className="account-menu-list">
                <button type="button" className="account-menu-item" onClick={() => {
                  setAccountOpen(false)
                  setNotice('Đang mở màn hình Đổi mật khẩu.')
                }}>
                  <span className="account-menu-icon"><KeyRound size={16} /></span>
                  <span className="account-menu-label">Đổi mật khẩu</span>
                </button>
                <button type="button" className="account-menu-item" onClick={() => {
                  setAccountOpen(false)
                  setNotice('Đang mở màn hình Xác thực số điện thoại.')
                }}>
                  <span className="account-menu-icon"><UserCheck size={16} /></span>
                  <span className="account-menu-label">Xác thực số điện thoại</span>
                </button>
                <button type="button" className="account-menu-item" onClick={() => {
                  setAccountOpen(false)
                  setNotice('Đang mở Thiết lập tài khoản.')
                }}>
                  <span className="account-menu-icon"><CircleUser size={16} /></span>
                  <span className="account-menu-label">Thiết lập tài khoản</span>
                </button>
                <button type="button" className="account-menu-item" onClick={() => {
                  setAccountOpen(false)
                  setNotice('Đang mở Thiết lập bảo mật.')
                }}>
                  <span className="account-menu-icon"><ShieldCheck size={16} /></span>
                  <span className="account-menu-label">Thiết lập bảo mật</span>
                </button>

                <div className="account-lang-wrap">
                  <button
                    type="button"
                    className={'account-menu-item' + (languageMenuOpen ? ' active' : '')}
                    aria-expanded={languageMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setLanguageMenuOpen(open => !open)}
                  >
                    <span className="account-menu-icon"><FlagIcon lang={language} /></span>
                    <span className="account-menu-label">
                      Ngôn ngữ: {languageOptions.find(opt => opt.id === language)?.label}
                    </span>
                    <ChevronDown size={15} className="account-menu-caret" />
                  </button>

                  {languageMenuOpen && (
                    <div className="account-lang-submenu" role="menu" aria-label="Chọn ngôn ngữ">
                      {languageOptions.map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={language === opt.id}
                          className="account-lang-option"
                          onClick={() => {
                            const prevLang = language
                            setLanguage(opt.id)
                            setLanguageMenuOpen(false)
                            if (opt.id === 'other') {
                              setNotice(t('Hiện tại hệ thống hỗ trợ chuyển đổi Tiếng Việt và English.'))
                              return
                            }
                            if ((prevLang === 'vi' && opt.id === 'en') || (prevLang === 'en' && opt.id === 'vi')) {
                              let hidden = false
                              try {
                                hidden = localStorage.getItem(HIDE_LANG_HEADER_GUIDE_KEY) === 'true'
                              } catch {
                                // ignore storage errors
                              }
                              if (!hidden) {
                                setAccountOpen(false)
                                setLangGuideDialog(prevLang === 'vi' ? 'vi' : 'en')
                              }
                            }
                            setNotice(
                              opt.id === 'en'
                                ? 'Switched language to: English'
                                : `Đã chuyển ngôn ngữ sang: ${opt.label}`,
                            )
                          }}
                        >
                          <span className="account-menu-icon"><FlagIcon lang={opt.id} /></span>
                          <span>{opt.label}</span>
                          {language === opt.id && <Check size={15} className="account-lang-check" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="account-divider" />

              <button type="button" className="account-logout-btn" onClick={() => {
                setAccountOpen(false)
                setLanguageMenuOpen(false)
                setNotice('Đã đăng xuất phiên làm việc (demo).')
              }}>
                <LogOut size={16} />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
    <aside className="rail">
      <nav aria-label="Tài sản" onScroll={() => { setCarMenuTop(null); setAssetMenuTop(null) }}>
        {sections.map(([label, Icon, nested, badge]) => {
          const isOverview = label === 'Tổng quan'
          const isAsset = label === 'Tài sản'
          const isAudit = label === 'Kiểm kê'
          const isCars = label === 'Quản lý ô tô'
          const isSystem = label === 'Hệ thống'
          const enabled = isOverview || isAsset || isAudit || isCars || isSystem
          const selected = isOverview
            ? page === 'overview'
            : isAsset
            ? page === 'asset'
            : isAudit
            ? page === 'audit'
            : isSystem
            ? (page === 'assetType' || page === 'locationDictionary' || page === 'accessLog')
            : isCars && (page === 'calendar' || page === 'fleet' || page === 'dispatch')
          return <button key={label} ref={isAsset ? assetMenuTrigger : isCars ? carMenuTrigger : isSystem ? systemMenuTrigger : undefined} type="button"
            className={'rail-button' + (selected ? ' selected' : '')} disabled={!enabled}
            aria-current={(isOverview || isAudit) && selected ? 'page' : undefined}
            aria-expanded={isAsset ? assetMenuOpen : isCars ? carMenuOpen : isSystem ? systemMenuOpen : undefined}
            aria-controls={isAsset && assetMenuOpen ? 'asset-menu' : isCars && carMenuOpen ? 'car-management-menu' : isSystem && systemMenuOpen ? 'system-menu' : undefined}
            aria-haspopup={isAsset || isCars || isSystem ? 'dialog' : undefined}
            onClick={isOverview ? () => {
              navigate('overview')
              setAssetMenuTop(null)
              setCarMenuTop(null)
              setSystemMenuOpen(false)
              setLauncherOpen(false)
            } : isAudit ? () => {
              navigate('audit')
              setAssetMenuTop(null)
              setCarMenuTop(null)
              setSystemMenuOpen(false)
              setLauncherOpen(false)
            } : isAsset ? event => {
              const top = event.currentTarget.getBoundingClientRect().top
              setAssetMenuTop(current => current === null ? top : null)
              setCarMenuTop(null)
              setSystemMenuOpen(false)
              setLauncherOpen(false)
            } : isCars ? event => {
              const top = event.currentTarget.getBoundingClientRect().top
              setCarMenuTop(current => current === null ? top : null)
              setAssetMenuTop(null)
              setSystemMenuOpen(false)
              setLauncherOpen(false)
            } : isSystem ? () => {
              setSystemMenuOpen(open => !open)
              setAssetMenuTop(null)
              setCarMenuTop(null)
              setLauncherOpen(false)
            } : undefined} aria-label={label} title={label}>
            <Icon size={17} /><span className="rail-label">{label}</span>
            {badge > 0 && <em className="rail-badge">{badge}</em>}
            {nested && <ChevronRight className={'rail-chevron' + (badge > 0 ? ' after-badge' : '')} size={14} />}
          </button>
        })}
      </nav>
      {assetMenuOpen && <div id="asset-menu" className="car-management-menu asset-submenu" role="dialog"
        aria-label="Tài sản" ref={assetMenu} style={{ top: 'clamp(8px, ' + assetMenuTop + 'px, 100dvh - 280px)' }}>
        {assetMenuItems.map(item => {
          const destination = 'destination' in item ? item.destination : undefined
          return <button key={item.label} type="button"
            disabled={!destination}
            aria-current={destination && page === destination ? 'page' : undefined}
            onClick={destination ? () => {
              setAssetAction(null)
              navigate(destination)
              setAssetMenuTop(null)
              assetMenuTrigger.current?.focus()
            } : undefined}>{item.label}</button>
        })}
      </div>}
      {systemMenuOpen && <div id="system-menu" className="car-management-menu system-menu" role="dialog"
        aria-label="Hệ thống" ref={systemMenu}>
        {systemMenuGroups.map(group => <section key={group.title}>
          <h2>{group.title}</h2>
          {group.items.map(item => {
            const destination = 'destination' in item ? item.destination : undefined
            return <button key={item.label} type="button"
              disabled={!destination}
              aria-current={destination && page === destination ? 'page' : undefined}
              onClick={destination ? () => {
                navigate(destination)
                setSystemMenuOpen(false)
                systemMenuTrigger.current?.focus()
              } : undefined}>{item.label}</button>
          })}
        </section>)}
      </div>}
      {carMenuOpen && <div id="car-management-menu" className="car-management-menu" role="dialog"
        aria-label="Quản lý ô tô" ref={carMenu} style={{ top: 'clamp(8px, ' + carMenuTop + 'px, 100dvh - 156px)' }}>
        {([
          ['Tổng quan', 'Danh sách xe', 'fleet'],
          ['Vận hành', 'Phân xe', 'calendar'],
        ] as const).map(([group, label, destination]) => <section key={destination}>
          <h2>{group}</h2>
          <button type="button" aria-current={(page === 'fleet' ? 'fleet' : 'calendar') === destination ? 'page' : undefined}
            onClick={() => {
              navigate(destination)
              setCarMenuTop(null)
              carMenuTrigger.current?.focus()
            }}>{label}</button>
        </section>)}
      </div>}
      <button className="collapse-button" onClick={() => { setNavCollapsed(value => !value); setCarMenuTop(null) }} aria-label={navCollapsed ? 'Mở menu trái' : 'Thu gọn menu trái'}><PanelLeftClose size={17} /></button>
    </aside>
    <aside className="app-dock" aria-label="Thanh công cụ">
      {!dockCollapsed && <div className="dock-items" aria-hidden="true">
        {shortcuts.map((Icon, index) => <span key={index} className="dock-icon"><Icon size={15} /></span>)}<Settings className="dock-settings" size={19} />
      </div>}
      <button className="collapse-button" onClick={() => setDockCollapsed(value => !value)} aria-label={dockCollapsed ? 'Hiện thanh công cụ' : 'Thu gọn thanh công cụ'}><ChevronRight size={16} /></button>
    </aside>
    <div className="app-shell">
      <main className={page !== 'fleet' ? 'calendar-page' : ''}>
        {page === 'overview'
          ? <OverviewPage
              organization={organization}
              avaChatTrigger={avaChatTrigger}
              aiTabTrigger={aiTabTrigger}
              processAction={processAction}
              onStartGuide={() => setSelfStudyOpen(true)}
            />
          : page === 'asset'
          ? <AssetListPage initialAction={assetAction} />
          : page === 'assetType'
          ? <AssetTypePage />
          : page === 'locationDictionary'
          ? <LocationDictionaryPage />
          : page === 'accessLog'
          ? <AccessLogPage />
          : page === 'audit'
          ? <AuditPage organization={organization} logId={auditLogId} onOpenLog={id => navigate('audit', { auditLogId: id })} onCloseLog={closeAuditLog} />
          : page === 'fleet'
          ? <FleetPage vehicles={vehicles} vehicleSearch={calendar.vehicleSearch} setVehicleSearch={calendar.setVehicleSearch} loadState={loadState}
              onCreate={create} onViewCalendar={vehicleId => { calendar.setSelected(vehicleId); navigate('calendar') }} />
          : <><h1 className="sr-only">Lịch đội xe</h1>
            {loadState || <CalendarPage today={today} vehicles={vehicles} bookings={bookings} state={calendar}
              onRefresh={() => void load(false)} onOpen={showTrip} onCreate={create} onDispatch={() => openDispatch()} />}
          </>}
        {selfStudyOpen && (
          <SelfStudyPage
            onClose={() => setSelfStudyOpen(false)}
            onUseFeature={(routeKey, lesson) => {
              setSelfStudyOpen(false)
              if (routeKey === 'ORG_UNIT' || routeKey === 'USER_MANAGEMENT') {
                setNotice(`Đang mở ${lesson.routeLabel} (${lesson.routePath})`)
                setSystemMenuOpen(true)
                navigate('overview')
                return
              }
              if (routeKey === 'ASSET_TYPE') {
                navigate('assetType')
                return
              }
              if (routeKey === 'ASSET_LOCATION') {
                navigate('locationDictionary')
                return
              }
              if (routeKey === 'ASSET_LIST') {
                const kind = lesson.id === 'lesson-4-2' ? 'ai' : lesson.id === 'lesson-4-3' ? 'batch' : 'add'
                setAssetAction({ key: Date.now(), kind })
                navigate('asset')
                return
              }
              const modalMap: Record<'ASSET_CATEGORY' | 'ASSET_TYPE' | 'ASSET_LOCATION' | 'ASSET_LIST', 'group' | 'type' | 'location' | 'create'> = {
                ASSET_CATEGORY: 'group',
                ASSET_TYPE: 'type',
                ASSET_LOCATION: 'location',
                ASSET_LIST: 'create',
              }
              setProcessAction({ key: Date.now(), modal: modalMap[routeKey] })
              setNotice(`Đang mở ${lesson.routeLabel} (${lesson.routePath})`)
              navigate('overview')
            }}
            onOpenAi={() => setAvaDrawerOpen(true)}
          />
        )}
        {!loading && !loadError && page === 'dispatch' &&
          <DispatchPage key={String(showNotifications)} bookings={bookings} today={today}
            requester={directory.requester} people={directory.people}
            initialRole={showNotifications ? 'requester' : 'coordinator'} showNotifications={showNotifications}
            onClose={closePage} onOpen={showTrip} onHistory={history => setDialog({ history })} />}
      </main>
    </div>
    <AvaDrawer open={avaDrawerOpen} onClose={() => setAvaDrawerOpen(false)} />
    <CustomizeInterfaceDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} onSaved={setNotice} />
    <LanguageHeaderGuideDialog
      open={langGuideDialog !== null}
      dialogLang={langGuideDialog ?? 'vi'}
      onResetDefaultNow={dontShowAgain => {
        if (dontShowAgain) {
          try {
            localStorage.setItem(HIDE_LANG_HEADER_GUIDE_KEY, 'true')
          } catch {
            // ignore storage errors
          }
        }
        try {
          localStorage.removeItem('amis-ams-interface-columns:v1')
        } catch {
          // ignore storage errors
        }
        syncHeaderLanguage()
        setLangGuideDialog(null)
        setNotice(
          language === 'en'
            ? 'Default layout restored in the new language.'
            : 'Đã lấy mẫu ngầm định theo ngôn ngữ mới.',
        )
      }}
      onClose={dontShowAgain => {
        if (dontShowAgain) {
          try {
            localStorage.setItem(HIDE_LANG_HEADER_GUIDE_KEY, 'true')
          } catch {
            // ignore storage errors
          }
        }
        setLangGuideDialog(null)
      }}
    />
    {dialog && ('start' in dialog ? <CreateDialog start={dialog.start} end={dialog.end} {...directory} onSave={save} onClose={() => setDialog(null)} /> :
      'history' in dialog ? <ApprovalHistoryDialog booking={dialog.history} onClose={() => setDialog(null)} /> :
      <DetailDialog item={dialog.booking} vehicles={vehicles} people={directory.people} role={dialog.role} actor={dialog.actor} onSave={save} onClose={() => setDialog(null)} />)}
    {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Đóng thông báo"><X size={16} /></button></div>}
  </div>
}
