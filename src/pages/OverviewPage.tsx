import { useEffect, useRef, useState } from 'react'
import {
  Archive, ArrowRight, BookOpen, Box, Check, CircleMinus, CirclePlay, Clock, Folder, Hash,
  MapPin, Maximize2, PackageCheck, Plus, Send, Settings, Sparkles, SquareMinus, SquarePlus,
  Tag, TriangleAlert, Wallet, X,
} from 'lucide-react'
import './overview.css'

type OverviewTab = 'ai' | 'overview' | 'process'
type Tone = 'purple' | 'green' | 'blue' | 'amber' | 'red' | 'gray'
type ChartKey = 'groupStats' | 'monthlyTrend' | 'unitUsage' | 'repairCost'

interface KpiItem {
  id: string
  title: string
  value: string
  count: string
  tone: Tone
  icon: typeof Wallet
}

const kpiItems: readonly KpiItem[] = [
  { id: 'total', title: 'Tổng giá trị tài sản', value: '3,515', count: '968,00 tài sản', tone: 'purple', icon: Wallet },
  { id: 'inUse', title: 'Đang sử dụng', value: '0,234', count: '187,00 tài sản', tone: 'green', icon: PackageCheck },
  { id: 'unused', title: 'Chưa sử dụng', value: '2,971', count: '360,00 tài sản', tone: 'blue', icon: Archive },
  { id: 'broken', title: 'Hỏng, sửa chữa, bảo dưỡng', value: '0,102', count: '80,00 tài sản', tone: 'amber', icon: TriangleAlert },
  { id: 'lost', title: 'Mất, hủy, thanh lý', value: '0,01', count: '74,00 tài sản', tone: 'red', icon: CircleMinus },
  { id: 'other', title: 'Khác', value: '0,198', count: '267,00 tài sản', tone: 'gray', icon: Hash },
]

interface ChartDatum {
  label: string
  shortLabel: string
  value: number
}

/* Dataset matching the AMIS Tài sản overview specification */
const groupStats: readonly ChartDatum[] = [
  { label: 'Đồ dùng văn phòng', shortLabel: 'Đồ dùng văn ph...', value: 604 },
  { label: 'Thiết bị văn phòng', shortLabel: 'Thiết bị văn ph...', value: 154 },
  { label: 'Tài sản hành chính', shortLabel: 'Tài sản hành ch...', value: 73 },
  { label: 'Phương tiện vận tải', shortLabel: 'Phương tiện v...', value: 16 },
  { label: 'Máy móc', shortLabel: 'Máy móc', value: 5 },
]

const monthlyTrend: readonly ChartDatum[] = [
  { label: 'Tháng 1/2026', shortLabel: 'T1', value: 393 },
  { label: 'Tháng 2/2026', shortLabel: 'T2', value: 402 },
  { label: 'Tháng 3/2026', shortLabel: 'T3', value: 414 },
  { label: 'Tháng 4/2026', shortLabel: 'T4', value: 424 },
  { label: 'Tháng 5/2026', shortLabel: 'T5', value: 432 },
  { label: 'Tháng 6/2026', shortLabel: 'T6', value: 527 },
  { label: 'Tháng 7/2026', shortLabel: 'T7', value: 719 },
  { label: 'Tháng 8/2026', shortLabel: 'T8', value: 742 },
  { label: 'Tháng 9/2026', shortLabel: 'T9', value: 766 },
  { label: 'Tháng 10/2026', shortLabel: 'T10', value: 817 },
  { label: 'Tháng 11/2026', shortLabel: 'T11', value: 846 },
  { label: 'Tháng 12/2026', shortLabel: 'T12', value: 897 },
]

const repairCosts: readonly ChartDatum[] = [
  { label: 'Tháng 1/2026', shortLabel: 'T1', value: 4 },
  { label: 'Tháng 2/2026', shortLabel: 'T2', value: 0 },
  { label: 'Tháng 3/2026', shortLabel: 'T3', value: 0 },
  { label: 'Tháng 4/2026', shortLabel: 'T4', value: 1 },
  { label: 'Tháng 5/2026', shortLabel: 'T5', value: 1 },
  { label: 'Tháng 6/2026', shortLabel: 'T6', value: 3 },
  { label: 'Tháng 7/2026', shortLabel: 'T7', value: 6 },
  { label: 'Tháng 8/2026', shortLabel: 'T8', value: 6 },
  { label: 'Tháng 9/2026', shortLabel: 'T9', value: 2 },
  { label: 'Tháng 10/2026', shortLabel: 'T10', value: 1 },
  { label: 'Tháng 11/2026', shortLabel: 'T11', value: 1 },
  { label: 'Tháng 12/2026', shortLabel: 'T12', value: 0 },
]

const maintenanceCosts: readonly ChartDatum[] = [
  { label: 'Tháng 1/2026', shortLabel: 'T1', value: 2 },
  { label: 'Tháng 2/2026', shortLabel: 'T2', value: 1 },
  { label: 'Tháng 3/2026', shortLabel: 'T3', value: 2 },
  { label: 'Tháng 4/2026', shortLabel: 'T4', value: 3 },
  { label: 'Tháng 5/2026', shortLabel: 'T5', value: 1 },
  { label: 'Tháng 6/2026', shortLabel: 'T6', value: 4 },
  { label: 'Tháng 7/2026', shortLabel: 'T7', value: 3 },
  { label: 'Tháng 8/2026', shortLabel: 'T8', value: 5 },
  { label: 'Tháng 9/2026', shortLabel: 'T9', value: 2 },
  { label: 'Tháng 10/2026', shortLabel: 'T10', value: 3 },
  { label: 'Tháng 11/2026', shortLabel: 'T11', value: 2 },
  { label: 'Tháng 12/2026', shortLabel: 'T12', value: 1 },
]

type UsageSeriesKey = 'inUse' | 'unused' | 'broken' | 'lost' | 'other'

const usageSeries: readonly { key: UsageSeriesKey, label: string, color: string }[] = [
  { key: 'inUse', label: 'Đang sử dụng', color: '#22dcae' },
  { key: 'unused', label: 'Chưa sử dụng', color: '#3b82f6' },
  { key: 'broken', label: 'Hỏng, sửa chữa, bảo dưỡng', color: '#eab308' },
  { key: 'lost', label: 'Mất - Hủy - Thanh lý', color: '#ec4899' },
  { key: 'other', label: 'Khác', color: '#06b6d4' },
]

interface UnitUsageDatum {
  name: string
  fullName: string
  inUse: number
  unused: number
  broken: number
  lost: number
  other: number
}

const unitUsageData: readonly UnitUsageDatum[] = [
  { name: 'Công Ty Thương...', fullName: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', inUse: 140, unused: 275, broken: 54, lost: 63, other: 229 },
  { name: 'Offline', fullName: 'Offline', inUse: 110, unused: 111, broken: 81, lost: 36, other: 225 },
  { name: '(Test) CÔNG TY CỔ...', fullName: '(Test) CÔNG TY CỔ PHẦN TEST QTT 123', inUse: 0, unused: 1, broken: 0, lost: 0, other: 2 },
  { name: 'Công ty TNHH C&...', fullName: 'Công ty TNHH C&B Chi nhánh Hà Nội', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'ĐƠN VỊ PDMANH 1...', fullName: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', inUse: 22, unused: 41, broken: 15, lost: 5, other: 3 },
  { name: 'Văn phòng Test Đ...', fullName: 'Văn phòng Test Đồng bộ', inUse: 8, unused: 13, broken: 4, lost: 5, other: 1 },
  { name: 'Trung tâm hỗ trợ ...', fullName: 'Trung tâm hỗ trợ khách hàng 1', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'Đơn vị Test 26072...', fullName: 'Đơn vị Test 26072024', inUse: 0, unused: 0, broken: 1, lost: 0, other: 0 },
  { name: 'Hoàng đã căng nhẹ', fullName: 'Hoàng đã căng nhẹ', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'CÔNG TY CỔ P...', fullName: 'CÔNG TY CỔ PHẦN GAS PHÚ THỌ', inUse: 17, unused: 21, broken: 4, lost: 0, other: 1 },
  { name: 'Công ty kế toán', fullName: 'Công ty kế toán', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'DTKIEN Test', fullName: 'DTKIEN Test', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'Công ty Cổ phần ...', fullName: 'Công ty Cổ phần Jetpay', inUse: 0, unused: 2, broken: 1, lost: 0, other: 0 },
  { name: 'CÔNG TY TNHH K...', fullName: 'CÔNG TY TNHH KUTA', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'Test trùng', fullName: 'Test trùng', inUse: 0, unused: 0, broken: 0, lost: 0, other: 0 },
  { name: 'đơn vị để test', fullName: 'đơn vị để test', inUse: 0, unused: 0, broken: 1, lost: 0, other: 0 },
  { name: 'Ban Giám đốc', fullName: 'Ban Giám đốc', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'Kinh doanh Ledcom', fullName: 'Kinh doanh Ledcom', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'MISA1', fullName: 'MISA1', inUse: 0, unused: 1, broken: 0, lost: 0, other: 0 },
  { name: 'Test1238_10', fullName: 'Test1238_10', inUse: 0, unused: 0, broken: 0, lost: 1, other: 0 },
]

interface ReminderGroup {
  id: string
  label: string
  count: number
  items: readonly string[]
}

const reminderGroups: readonly ReminderGroup[] = [
  {
    id: 'inventory',
    label: 'Kiểm kê',
    count: 7,
    items: [
      'Tài sản Kiểm kê 2 (Mã: 3M78WFJS.Test1238.KK2.001) đến hạn kiểm tra ngày 15/12/2026',
      'Xác nhận tài sản bát test kk (Test1238_07.00031) sau cấp phát',
      'Đối chiếu đợt kiểm kê cuối năm 2026 - Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    ],
  },
  {
    id: 'overdue',
    label: 'Công việc quá hạn',
    count: 35,
    items: [
      'Duyệt đơn đề nghị cấp phát tài sản có mã ĐNCP00091',
      'Có 186 tài sản đã đến thời điểm bảo dưỡng định kỳ',
      'Có 5 tài sản đã đến hạn cập nhật công suất',
      'Đồng bộ Cấp phát tài sản Hộc tủ nhân viên - Test1238_07.00039 sang AMIS Kế toán',
    ],
  },
  { id: 'today', label: 'Hôm nay', count: 0, items: [] },
  { id: 'tomorrow', label: 'Ngày mai', count: 0, items: [] },
  { id: 'next5days', label: '5 ngày tiếp theo', count: 0, items: [] },
]

function formatTimeNow() {
  return new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
}

function formatAxisTick(value: number) {
  return new Intl.NumberFormat('vi-VN').format(value)
}

interface BarChartProps {
  data: readonly ChartDatum[]
  maxValue: number
  ticks: readonly number[]
  barWidth: number
  soft?: boolean
  unit?: string
  ariaLabel: string
}

function BarChart({ data, maxValue, ticks, barWidth, soft = false, unit = 'tài sản', ariaLabel }: BarChartProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const width = 560
  const height = 246
  const padTop = 14
  const padRight = 14
  const padBottom = 34
  const padLeft = 44
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom
  const slotW = plotW / data.length

  const activeDatum = hovered !== null ? data[hovered] : null
  const activeX = hovered !== null ? ((padLeft + slotW * hovered + slotW / 2) / width) * 100 : 0
  const activeY = hovered !== null ? ((padTop + plotH * (1 - data[hovered].value / maxValue)) / height) * 100 : 0

  return (
    <div className="chart-stage" onMouseLeave={() => setHovered(null)}>
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel}>
        {ticks.map(tick => {
          const y = padTop + plotH * (1 - tick / maxValue)
          return (
            <g key={tick}>
              <line className="chart-gridline" x1={padLeft} x2={width - padRight} y1={y} y2={y} />
              <text className="chart-axis-text" x={padLeft - 8} y={y + 4} textAnchor="end">
                {formatAxisTick(tick)}
              </text>
            </g>
          )
        })}
        {data.map((item, index) => {
          const rawBarH = (item.value / maxValue) * plotH
          const barH = item.value === 0 ? 1.5 : Math.max(3, rawBarH)
          const clampedBarW = Math.min(barWidth, slotW - 10)
          const x = padLeft + slotW * index + (slotW - clampedBarW) / 2
          const y = padTop + plotH - barH
          const r = item.value === 0 ? 0.75 : Math.min(4, clampedBarW / 4, barH)
          const path = `M${x},${y + barH}V${y + r}Q${x},${y} ${x + r},${y}H${x + clampedBarW - r}Q${x + clampedBarW},${y} ${x + clampedBarW},${y + r}V${y + barH}Z`
          return (
            <g key={item.label} onMouseEnter={() => setHovered(index)}>
              <path
                d={path}
                className={'chart-bar' + (soft ? ' soft' : '') + (hovered === index ? ' hovered' : '')}
              />
              <text
                className="chart-axis-text"
                x={padLeft + slotW * index + slotW / 2}
                y={height - 10}
                textAnchor="middle"
              >
                <title>{item.label}</title>
                {item.shortLabel}
              </text>
            </g>
          )
        })}
      </svg>
      {activeDatum && (
        <div className="chart-tooltip" style={{ left: `${Math.min(86, Math.max(14, activeX))}%`, top: `${activeY}%` }}>
          <strong>{activeDatum.label}</strong>
          <div className="chart-tooltip-val">
            <i className="chart-tooltip-dot" />
            <span>Số lượng:</span>
            <b>{formatAxisTick(activeDatum.value)} {unit}</b>
          </div>
        </div>
      )}
    </div>
  )
}

function StackedUnitChart() {
  const [hovered, setHovered] = useState<number | null>(null)
  const [hidden, setHidden] = useState<Partial<Record<UsageSeriesKey, boolean>>>({})
  const width = 1140
  const height = 286
  const padTop = 16
  const padRight = 16
  const padBottom = 102
  const padLeft = 44
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom
  const maxValue = 800
  const ticks = [0, 200, 400, 600, 800]
  const slotW = plotW / unitUsageData.length
  const barW = 14

  const visibleSeries = usageSeries.filter(series => !hidden[series.key])

  function totalOf(datum: UnitUsageDatum) {
    return visibleSeries.reduce((sum, series) => sum + datum[series.key], 0)
  }

  const activeDatum = hovered !== null ? unitUsageData[hovered] : null
  const activeTotal = activeDatum ? totalOf(activeDatum) : 0
  const activeX = hovered !== null ? ((padLeft + slotW * hovered + slotW / 2) / width) * 100 : 0
  const activeY = hovered !== null ? ((padTop + plotH * (1 - Math.min(activeTotal, maxValue) / maxValue)) / height) * 100 : 0

  return (
    <div className="stacked-chart-wrap">
      <div className="chart-stage" onMouseLeave={() => setHovered(null)}>
        <svg
          className="chart-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Biểu đồ tổng hợp tình hình sử dụng tài sản theo đơn vị quản lý"
        >
          {ticks.map(tick => {
            const y = padTop + plotH * (1 - tick / maxValue)
            return (
              <g key={tick}>
                <line className="chart-gridline" x1={padLeft} x2={width - padRight} y1={y} y2={y} />
                <text className="chart-axis-text" x={padLeft - 8} y={y + 4} textAnchor="end">
                  {formatAxisTick(tick)}
                </text>
              </g>
            )
          })}

          {unitUsageData.map((datum, index) => {
            const cx = padLeft + slotW * index + slotW / 2
            const x = cx - barW / 2
            let currentY = padTop + plotH
            const segments = visibleSeries
              .filter(series => datum[series.key] > 0)
              .map(series => {
                const segH = Math.max(2, (datum[series.key] / maxValue) * plotH)
                currentY -= segH
                return { key: series.key, color: series.color, y: currentY, h: segH }
              })

            return (
              <g key={datum.name} onMouseEnter={() => setHovered(index)} className="stacked-col">
                <rect x={padLeft + slotW * index} y={padTop} width={slotW} height={plotH} fill="transparent" />
                {segments.length === 0 && (
                  <rect x={x} y={padTop + plotH - 1.5} width={barW} height={1.5} fill="#d0d5dd" />
                )}
                {segments.map((seg, segIdx) => {
                  const isTop = segIdx === segments.length - 1
                  const drawH = Math.max(1.5, seg.h - (segIdx > 0 ? 1 : 0))
                  const drawY = seg.y
                  const r = isTop ? Math.min(2.5, drawH / 2) : 0
                  const d = isTop
                    ? `M${x},${drawY + drawH}V${drawY + r}Q${x},${drawY} ${x + r},${drawY}H${x + barW - r}Q${x + barW},${drawY} ${x + barW},${drawY + r}V${drawY + drawH}Z`
                    : `M${x},${drawY}H${x + barW}V${drawY + drawH}H${x}Z`
                  return <path key={seg.key} d={d} fill={seg.color} opacity={hovered === null || hovered === index ? 1 : 0.65} />
                })}
                <text
                  className="chart-axis-text stacked-x-label"
                  transform={`translate(${cx + 2}, ${padTop + plotH + 10}) rotate(-42)`}
                  textAnchor="end"
                >
                  <title>{datum.fullName}</title>
                  {datum.name}
                </text>
              </g>
            )
          })}
        </svg>

        {activeDatum && (
          <div className="chart-tooltip" style={{ left: `${Math.min(86, Math.max(14, activeX))}%`, top: `${activeY}%` }}>
            <strong>{activeDatum.fullName}</strong>
            <div className="stacked-tooltip-list">
              {visibleSeries.map(series => (
                <div key={series.key} className="stacked-tooltip-row">
                  <i style={{ background: series.color }} />
                  <span>{series.label}:</span>
                  <b>{formatAxisTick(activeDatum[series.key])}</b>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="chart-legend" role="group" aria-label="Chú thích trạng thái tài sản">
        {usageSeries.map(series => {
          const isHidden = Boolean(hidden[series.key])
          return (
            <button
              key={series.key}
              type="button"
              className={'legend-item' + (isHidden ? ' muted' : '')}
              aria-pressed={!isHidden}
              onClick={() => setHidden(current => ({ ...current, [series.key]: !current[series.key] }))}
            >
              <i style={{ background: series.color }} />
              <span>{series.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface AvaChatDialogProps {
  onClose: () => void
}

const quickPrompts = [
  'Tài sản nào mua thêm nhiều nhất tháng này?',
  'Chi tiết 5 tài sản mất, hủy, thanh lý',
  'Tỷ lệ tài sản chưa sử dụng hiện tại?',
]

function AvaChatDialog({ onClose }: AvaChatDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Xin chào chị Nguyễn Vân Anh ADMIN! Em là AVA Tài sản. Chị cần em phân tích số liệu tài sản nào ạ?' },
  ])

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function replyFor(question: string) {
    if (question.includes('mua thêm')) {
      return 'Tháng này đơn vị mua thêm 56 tài sản (5,79% tổng tài sản), tập trung chủ yếu ở loại Bát thuộc nhóm Đồ dùng văn phòng.'
    }
    if (question.includes('mất, hủy')) {
      return 'Trong tháng ghi nhận 5 tài sản mất, hủy, thanh lý (0,52% tổng tài sản). Tổng lũy kế mục Mất, hủy, thanh lý hiện là 74 tài sản với giá trị 0,01 tỷ đồng.'
    }
    if (question.includes('chưa sử dụng')) {
      return 'Hiện có 360 tài sản chưa sử dụng (chiếm 37,19% số lượng và 2,971 tỷ đồng giá trị). Chị có thể rà soát để cấp phát hoặc điều chuyển.'
    }
    return 'Đơn vị hiện quản lý 968 tài sản với tổng giá trị 3,515 tỷ đồng: 187 đang sử dụng, 360 chưa sử dụng, 80 hỏng/sửa chữa/bảo dưỡng, 74 mất/hủy/thanh lý và 267 tài sản khác.'
  }

  function submit(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages(current => [...current, { from: 'user', text: trimmed }, { from: 'bot', text: replyFor(trimmed) }])
    setInput('')
  }

  return (
    <dialog ref={dialogRef} className="ava-dialog" onClose={onClose}>
      <div className="dialog-head">
        <div>
          <h2>Trợ lý số AVA Tài sản</h2>
          <p>Phân tích nhanh số liệu tài sản theo thời gian thực</p>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>
      </div>
      <div className="dialog-body">
        <div className="ava-chat-log">
          {messages.map((item, idx) => (
            <div key={idx} className={'ava-bubble ' + item.from}>{item.text}</div>
          ))}
        </div>
        <div className="ava-quick-prompts">
          {quickPrompts.map(prompt => (
            <button key={prompt} type="button" onClick={() => submit(prompt)}>{prompt}</button>
          ))}
        </div>
        <form className="ava-input-row" onSubmit={event => { event.preventDefault(); submit(input) }}>
          <input
            type="text"
            value={input}
            onChange={event => setInput(event.target.value)}
            placeholder="Nhập câu hỏi cho AVA Tài sản..."
          />
          <button type="submit" className="button primary">
            <Send size={15} /> Gửi
          </button>
        </form>
      </div>
    </dialog>
  )
}

interface ChartModalProps {
  title: string
  subtitle: string
  onClose: () => void
  children: React.ReactNode
}

function ChartModal({ title, subtitle, onClose, children }: ChartModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog ref={dialogRef} className="chart-max-dialog" onClose={onClose}>
      <div className="dialog-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>
      </div>
      <div className="dialog-body">{children}</div>
    </dialog>
  )
}

const aiTabSuggestions = [
  'Hôm nay tôi cần xử lý những công việc tài sản nào?',
  'Tìm giúp tôi tài sản đang đến hạn bảo hành',
  'Có bao nhiêu tài sản đang bị hỏng cần sửa chữa?',
  'Nhắc tôi kiểm kê tài sản định kỳ vào cuối tháng này',
] as const

function replyForAiAssistant(question: string, organization: string) {
  const q = question.toLowerCase()
  if (q.includes('công việc') || q.includes('xử lý')) {
    return `Tại ${organization}, bạn hiện có 35 công việc quá hạn và 7 công việc kiểm kê cần ưu tiên (nổi bật: duyệt đơn cấp phát ĐNCP00091, xử lý 186 tài sản đến hạn bảo dưỡng và 5 tài sản đến hạn cập nhật công suất).`
  }
  if (q.includes('bảo hành')) {
    return 'Hệ thống ghi nhận 12 tài sản sắp đến hạn bảo hành trong 30 ngày tới, chủ yếu thuộc nhóm Thiết bị văn phòng (8 tài sản) và Máy móc (4 tài sản). Bạn có thể lọc nhanh trong danh sách tài sản theo ngày hết hạn bảo hành.'
  }
  if (q.includes('hỏng') || q.includes('sửa chữa')) {
    return 'Hiện đơn vị có 80 tài sản đang ở trạng thái Hỏng, sửa chữa, bảo dưỡng với tổng giá trị 0,102 tỷ đồng (chiếm 8,26% tổng số 968 tài sản).'
  }
  if (q.includes('kiểm kê') || q.includes('nhắc')) {
    return 'Đã ghi nhận lịch nhắc kiểm kê tài sản định kỳ vào ngày 31/12/2026. Hiện hệ thống cũng đang có 7 đầu mục kiểm kê mở cần đối chiếu (gồm mã 3M78WFJS.Test1238.KK2.001).'
  }
  if (q.includes('mua thêm')) {
    return 'Tháng này đơn vị mua thêm 56 tài sản (5,79% tổng tài sản), tập trung chủ yếu ở loại Bát thuộc nhóm Đồ dùng văn phòng.'
  }
  if (q.includes('mất') || q.includes('hủy') || q.includes('thanh lý')) {
    return 'Trong tháng ghi nhận 5 tài sản mất, hủy, thanh lý (0,52% tổng tài sản). Tổng lũy kế mục Mất, hủy, thanh lý hiện là 74 tài sản với giá trị 0,01 tỷ đồng.'
  }
  return `Đơn vị ${organization} hiện quản lý 968 tài sản với tổng giá trị 3,515 tỷ đồng: 187 đang sử dụng, 360 chưa sử dụng, 80 hỏng/sửa chữa/bảo dưỡng, 74 mất/hủy/thanh lý và 267 tài sản khác.`
}

function AiSparkleEmblem() {
  return (
    <svg className="ai-sparkle-emblem" viewBox="0 0 88 52" aria-hidden="true">
      <defs>
        <linearGradient id="ai-star-grad" x1="16" y1="8" x2="72" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d9bf0" />
          <stop offset="52%" stopColor="#6d4aff" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
        <linearGradient id="ai-orbit-grad" x1="10" y1="30" x2="78" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#8b5cf6" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path
        d="M20 29c-9 3-11 7-2 8 10 1 28-2 45-7 15-4 19-9 10-10-4-.5-10 0-17 1.5"
        fill="none"
        stroke="url(#ai-orbit-grad)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="15" cy="28" r="2.1" fill="#3b82f6" />
      <path
        d="M44 4c1.6 12.2 6.8 18.8 18 22-11.2 3.2-16.4 9.8-18 22-1.6-12.2-6.8-18.8-18-22 11.2-3.2 16.4-9.8 18-22Z"
        fill="url(#ai-star-grad)"
      />
    </svg>
  )
}

interface AiAssistantViewProps {
  organization: string
}

function AiAssistantView({ organization }: AiAssistantViewProps) {
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState<{ from: 'user' | 'bot', text: string }[]>([])
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [messages])

  function sendPrompt(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages(current => [
      ...current,
      { from: 'user', text: trimmed },
      { from: 'bot', text: replyForAiAssistant(trimmed, organization) },
    ])
    setPrompt('')
  }

  return (
    <section className="ai-hero-stage" aria-label="Trợ lý AI AVA Tài sản">
      <svg className="ai-hero-waves" viewBox="0 0 1440 720" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-40 610 C 260 490, 540 690, 960 560 C 1180 492, 1340 430, 1500 340" fill="none" stroke="#10b981" strokeOpacity="0.14" strokeWidth="2.5" />
        <path d="M-40 675 C 320 570, 660 730, 1080 610 C 1260 558, 1380 510, 1500 450" fill="none" stroke="#34d399" strokeOpacity="0.16" strokeWidth="2" />
        <path d="M1080 -20 C 1140 160, 1280 240, 1480 280" fill="none" stroke="#10b981" strokeOpacity="0.1" strokeWidth="2" />
      </svg>

      <div className="ai-hero-mascot-wrap" aria-hidden="true">
        <span className="ai-mascot-ring" />
        <img src="/assets/ava-mascot-full.webp" alt="" className="ai-hero-mascot" />
      </div>

      <img src="/assets/ava-glass-icons.webp" alt="" aria-hidden="true" className="ai-hero-glass-icons" />

      <div className={'ai-hero-center' + (messages.length > 0 ? ' has-chat' : '')}>
        <AiSparkleEmblem />
        <h1 className="ai-hero-greeting">
          Xin chào Nguyễn Thị Linh <span className="ai-wave-hand" role="img" aria-label="vẫy tay">👋</span>
        </h1>

        {messages.length > 0 && (
          <div className="ai-hero-thread">
            <div className="ai-hero-thread-head">
              <span>Hội thoại với AVA Tài sản</span>
              <button type="button" onClick={() => setMessages([])}>Cuộc trò chuyện mới</button>
            </div>
            <div className="ai-hero-thread-log" ref={logRef}>
              {messages.map((item, idx) => (
                <div key={idx} className={'ava-bubble ' + item.from}>{item.text}</div>
              ))}
            </div>
          </div>
        )}

        <form
          className="ai-prompt-box"
          onSubmit={event => {
            event.preventDefault()
            sendPrompt(prompt)
          }}
        >
          <textarea
            value={prompt}
            rows={3}
            onChange={event => setPrompt(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                sendPrompt(prompt)
              }
            }}
            placeholder="Ví dụ: Tháng này tôi có lịch kiểm kê nào không?"
            aria-label="Nhập câu hỏi cho Trợ lý AI"
          />
          <div className="ai-prompt-foot">
            <button
              type="submit"
              className="ai-send-btn"
              aria-label="Gửi câu hỏi"
              disabled={!prompt.trim()}
            >
              <Send size={15} />
            </button>
          </div>
        </form>

        <div className="ai-suggestion-chips">
          {aiTabSuggestions.map(text => (
            <button key={text} type="button" className="ai-chip" onClick={() => sendPrompt(text)}>
              {text}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

const createAssetChecklist = [
  'Đơn vị quản lý', 'Người quản lý', 'Loại tài sản',
  'Tên tài sản', 'Mã tài sản', 'Vị trí tài sản',
  'Ngày mua',
] as const

type ProcessModalKind = 'group' | 'type' | 'location' | 'create' | null

const initialCatalogs: Record<'group' | 'type' | 'location', { title: string, placeholder: string, items: string[] }> = {
  group: {
    title: 'Thiết lập Nhóm tài sản',
    placeholder: 'Nhập tên nhóm tài sản mới...',
    items: ['Đồ dùng văn phòng', 'Thiết bị văn phòng', 'Tài sản hành chính', 'Phương tiện vận tải', 'Máy móc'],
  },
  type: {
    title: 'Thiết lập Loại tài sản',
    placeholder: 'Nhập tên loại tài sản mới...',
    items: ['Bát', 'Laptop & Máy tính để bàn', 'Bàn ghế làm việc', 'Ô tô công tác', 'Máy in & Thiết bị mạng'],
  },
  location: {
    title: 'Thiết lập Vị trí tài sản',
    placeholder: 'Nhập tên vị trí tài sản mới...',
    items: ['Trụ sở chính - Tầng 1', 'Văn phòng Đông Phong - Tầng 3', 'Kho tài sản chưa sử dụng', 'Chi nhánh Hà Nội', 'Bãi xe công ty'],
  },
}

interface ProcessCatalogDialogProps {
  kind: Exclude<ProcessModalKind, null>
  items: string[]
  onAdd: (value: string) => void
  onClose: () => void
}

function ProcessCatalogDialog({ kind, items, onAdd, onClose }: ProcessCatalogDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState('')
  const [assetName, setAssetName] = useState('')
  const [assetCode, setAssetCode] = useState('TS-2026-0969')
  const [savedMsg, setSavedMsg] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  if (kind === 'create') {
    return (
      <dialog ref={dialogRef} className="ava-dialog" onClose={onClose}>
        <div className="dialog-head">
          <div>
            <h2>Tạo tài sản mới</h2>
            <p>Nhập nhanh thông tin cơ bản theo quy trình chuẩn 4 bước</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>
        <form
          onSubmit={event => {
            event.preventDefault()
            if (!assetName.trim()) return
            setSavedMsg(`Đã tạo tài sản "${assetName.trim()}" (${assetCode}).`)
            setAssetName('')
          }}
        >
          <div className="dialog-body fields">
            <label>
              <span>Mã tài sản</span>
              <input value={assetCode} onChange={e => setAssetCode(e.target.value)} required />
            </label>
            <label>
              <span>Ngày mua</span>
              <input type="date" defaultValue="2026-12-15" />
            </label>
            <label className="span-two">
              <span>Tên tài sản</span>
              <input
                value={assetName}
                onChange={e => setAssetName(e.target.value)}
                placeholder="VD: Laptop Dell Latitude 5540"
                required
              />
            </label>
            <label>
              <span>Loại tài sản</span>
              <select defaultValue="Thiết bị văn phòng">
                <option>Thiết bị văn phòng</option>
                <option>Đồ dùng văn phòng</option>
                <option>Phương tiện vận tải</option>
                <option>Máy móc</option>
              </select>
            </label>
            <label>
              <span>Vị trí tài sản</span>
              <select defaultValue="Văn phòng Đông Phong - Tầng 3">
                <option>Văn phòng Đông Phong - Tầng 3</option>
                <option>Trụ sở chính - Tầng 1</option>
                <option>Kho tài sản chưa sử dụng</option>
              </select>
            </label>
            {savedMsg && <p className="process-saved-note span-two">{savedMsg}</p>}
          </div>
          <div className="dialog-actions">
            <button type="button" className="button" onClick={onClose}>Đóng</button>
            <button type="submit" className="button primary">Lưu tài sản</button>
          </div>
        </form>
      </dialog>
    )
  }

  const config = initialCatalogs[kind]
  return (
    <dialog ref={dialogRef} className="ava-dialog" onClose={onClose}>
      <div className="dialog-head">
        <div>
          <h2>{config.title}</h2>
          <p>Hiện có {items.length} mục đã thiết lập</p>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>
      </div>
      <div className="dialog-body">
        <form
          className="ava-input-row"
          onSubmit={event => {
            event.preventDefault()
            if (!draft.trim()) return
            onAdd(draft.trim())
            setDraft('')
          }}
        >
          <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={config.placeholder} />
          <button type="submit" className="button primary">
            <Plus size={15} /> Thêm
          </button>
        </form>
        <ul className="process-catalog-list">
          {items.map((item, index) => (
            <li key={`${item}-${index}`}>
              <Check size={14} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="dialog-actions">
        <button type="button" className="button primary" onClick={onClose}>Xong</button>
      </div>
    </dialog>
  )
}

function BusinessProcessView({
  onStartGuide,
  initialModal,
}: {
  onStartGuide: () => void
  initialModal?: { key: number, modal: 'group' | 'type' | 'location' | 'create' } | null
}) {
  const [modalKind, setModalKind] = useState<ProcessModalKind>(null)
  const [catalogs, setCatalogs] = useState<Record<'group' | 'type' | 'location', string[]>>({
    group: [...initialCatalogs.group.items],
    type: [...initialCatalogs.type.items],
    location: [...initialCatalogs.location.items],
  })

  useEffect(() => {
    if (initialModal) setModalKind(initialModal.modal)
  }, [initialModal])

  return (
    <div className="overview-page process-page">
      {/* Card 1: Quy trình tài sản */}
      <section className="process-section-card" aria-label="Quy trình tài sản">
        <div className="process-card-head">
          <span className="process-head-icon">
            <Box size={18} />
          </span>
          <div>
            <h2>Quy trình tài sản</h2>
            <p>Thiết lập và quản lý các quy trình liên quan đến tài sản trong doanh nghiệp</p>
          </div>
        </div>

        <div className="process-flow-scroll">
          <div className="process-flow">
            {/* Step 1 */}
            <button type="button" className="flow-step-card" onClick={() => setModalKind('group')}>
              <span className="flow-step-num">1</span>
              <span className="flow-step-icon green"><Folder size={20} /></span>
              <span className="flow-step-text">
                <small>Khai báo</small>
                <strong>Nhóm tài sản</strong>
              </span>
            </button>

            <span className="flow-connector" aria-hidden="true">
              <i className="flow-dot" />
              <span className="flow-dashes" />
              <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
                <path d="M1.5 1.5L6.5 6L1.5 10.5" stroke="#4cb888" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>

            {/* Step 2 */}
            <button type="button" className="flow-step-card" onClick={() => setModalKind('type')}>
              <span className="flow-step-num">2</span>
              <span className="flow-step-icon blue"><Tag size={20} /></span>
              <span className="flow-step-text">
                <small>Khai báo</small>
                <strong>Loại tài sản</strong>
              </span>
            </button>

            <span className="flow-connector" aria-hidden="true">
              <i className="flow-dot" />
              <span className="flow-dashes" />
              <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
                <path d="M1.5 1.5L6.5 6L1.5 10.5" stroke="#4cb888" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>

            {/* Step 3 */}
            <button type="button" className="flow-step-card" onClick={() => setModalKind('location')}>
              <span className="flow-step-num">3</span>
              <span className="flow-step-icon amber"><MapPin size={20} /></span>
              <span className="flow-step-text">
                <small>Khai báo</small>
                <strong>Vị trí tài sản</strong>
              </span>
            </button>

            <span className="flow-connector" aria-hidden="true">
              <i className="flow-dot" />
              <span className="flow-dashes" />
              <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
                <path d="M1.5 1.5L6.5 6L1.5 10.5" stroke="#4cb888" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>

            {/* Step 4: Tạo tài sản */}
            <button type="button" className="flow-step-card final" onClick={() => setModalKind('create')}>
              <span className="flow-step-num">4</span>
              <div className="flow-final-head">
                <span className="flow-final-icon"><Box size={19} /></span>
                <strong>Tạo tài sản</strong>
              </div>
              <div className="flow-checklist">
                {createAssetChecklist.map((label, idx) => (
                  <span key={label} className={'flow-check-item' + (idx === createAssetChecklist.length - 1 ? ' last' : '')}>
                    <span className="flow-check-badge"><Check size={10} strokeWidth={3} /></span>
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Card 2: Thiết lập và hướng dẫn */}
      <section className="process-section-card" aria-label="Thiết lập và hướng dẫn">
        <div className="process-card-head">
          <span className="process-head-icon">
            <Settings size={18} />
          </span>
          <div>
            <h2>Thiết lập và hướng dẫn</h2>
          </div>
        </div>

        <div className="setup-cards-grid">
          <button type="button" className="setup-card" onClick={() => setModalKind('group')}>
            <div className="setup-card-top">
              <span className="setup-icon blue"><Folder size={22} /></span>
              <ArrowRight size={17} className="setup-arrow" />
            </div>
            <h3>Thiết lập Nhóm tài sản</h3>
            <p>Tạo và quản lý danh mục nhóm tài sản</p>
          </button>

          <button type="button" className="setup-card" onClick={() => setModalKind('type')}>
            <div className="setup-card-top">
              <span className="setup-icon green"><Tag size={22} /></span>
              <ArrowRight size={17} className="setup-arrow" />
            </div>
            <h3>Thiết lập Loại tài sản</h3>
            <p>Tạo và quản lý danh mục loại tài sản</p>
          </button>

          <button type="button" className="setup-card" onClick={() => setModalKind('location')}>
            <div className="setup-card-top">
              <span className="setup-icon amber"><MapPin size={22} /></span>
              <ArrowRight size={17} className="setup-arrow" />
            </div>
            <h3>Thiết lập Vị trí tài sản</h3>
            <p>Tạo và quản lý danh mục vị trí tài sản</p>
          </button>

          <button type="button" className="setup-card" onClick={onStartGuide}>
            <div className="setup-card-top">
              <span className="setup-icon green"><BookOpen size={22} /></span>
              <ArrowRight size={17} className="setup-arrow" />
            </div>
            <h3>Hướng dẫn sử dụng tính năng</h3>
            <p>Xem hướng dẫn chi tiết và các bước thực hiện</p>
          </button>
        </div>
      </section>

      {modalKind && (
        <ProcessCatalogDialog
          kind={modalKind}
          items={modalKind === 'create' ? [] : catalogs[modalKind]}
          onAdd={value => {
            if (modalKind === 'create') return
            setCatalogs(current => ({ ...current, [modalKind]: [...current[modalKind], value] }))
          }}
          onClose={() => setModalKind(null)}
        />
      )}
    </div>
  )
}

interface OverviewPageProps {
  organization: string
  avaChatTrigger?: number
  aiTabTrigger?: number
  processAction?: { key: number, modal: 'group' | 'type' | 'location' | 'create' } | null
  onStartGuide: () => void
}

export function OverviewPage({
  organization,
  avaChatTrigger = 0,
  aiTabTrigger = 0,
  processAction = null,
  onStartGuide,
}: OverviewPageProps) {
  const [activeTab, setActiveTab] = useState<OverviewTab>('overview')
  const [bannerVisible, setBannerVisible] = useState(true)
  const [avaOpen, setAvaOpen] = useState(false)
  const [expandedReminders, setExpandedReminders] = useState<Record<string, boolean>>({})
  const [openParam, setOpenParam] = useState<ChartKey | null>(null)
  const [maximizedChart, setMaximizedChart] = useState<ChartKey | null>(null)
  const [fluctuationPeriod, setFluctuationPeriod] = useState('Năm 2026')
  const [costType, setCostType] = useState<'repair' | 'maintenance'>('repair')
  const [updatedAt, setUpdatedAt] = useState<Record<string, string>>(() => ({
    ...Object.fromEntries(kpiItems.map(item => [item.id, '11:14'])),
    groupStats: '',
    monthlyTrend: '',
    unitUsage: '',
    repairCost: '',
    reminders: '',
  }))

  useEffect(() => {
    if (avaChatTrigger > 0) setAvaOpen(true)
  }, [avaChatTrigger])

  useEffect(() => {
    if (aiTabTrigger > 0) setActiveTab('ai')
  }, [aiTabTrigger])

  useEffect(() => {
    if (processAction) setActiveTab('process')
  }, [processAction])

  function reloadCard(id: string) {
    setUpdatedAt(current => ({ ...current, [id]: formatTimeNow() }))
  }

  function toggleReminder(id: string) {
    setExpandedReminders(current => ({ ...current, [id]: !current[id] }))
  }

  const activeCostData = costType === 'repair' ? repairCosts : maintenanceCosts
  const activeCostTitle = costType === 'repair' ? 'Chi phí sửa chữa tài sản' : 'Chi phí bảo dưỡng tài sản'

  return (
    <div className="overview-container">
      <div className="overview-tabs">
        <div className="overview-tab-list" role="tablist" aria-label="Phân mục tổng quan">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ai'}
            className={'overview-tab overview-tab-ai' + (activeTab === 'ai' ? ' active' : '')}
            onClick={() => setActiveTab('ai')}
          >
            <Sparkles size={15} className="overview-tab-ai-icon" />
            <span className="overview-tab-ai-label">Trợ lý AI</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            className={'overview-tab' + (activeTab === 'overview' ? ' active' : '')}
            onClick={() => setActiveTab('overview')}
          >
            <span>Tổng quan</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'process'}
            className={'overview-tab' + (activeTab === 'process' ? ' active' : '')}
            onClick={() => setActiveTab('process')}
          >
            <span>Quy trình nghiệp vụ</span>
            <span className="overview-tab-badge">Mới</span>
          </button>
        </div>

        <button type="button" className="overview-start-btn" onClick={onStartGuide}>
          <CirclePlay size={16} />
          <span>Bắt đầu sử dụng</span>
        </button>
      </div>

      {activeTab === 'overview' ? (
        <div className="overview-page">
            <h1 className="overview-heading">Tổng quan thống kê tài sản</h1>

            {bannerVisible && (
              <section className="ava-banner" aria-label="Tóm tắt từ AVA Tài sản">
                <button
                  type="button"
                  className="ava-close"
                  onClick={() => setBannerVisible(false)}
                  aria-label="Đóng thông báo AVA"
                >
                  <X size={16} />
                </button>
                <div className="ava-avatar-col">
                  <img src="/assets/icon-agent-ams.webp" alt="AVA Tài sản" className="ava-avatar-img" />
                </div>
                <div className="ava-content">
                  <p>
                    Chào <b>chị Nguyễn Vân Anh ADMIN</b>,
                  </p>
                  <p>
                    Tính đến hiện tại, đơn vị đang quản lý tổng cộng <b>968 tài sản</b> với tổng giá trị{' '}
                    <b>3,5 tỷ đồng</b>, trải rộng trên các nhóm trạng thái sử dụng khác nhau.
                  </p>
                  <p>
                    Tháng này, tổng tài sản đã mua thêm <b>56 tài sản</b> (tương đương <b>5.79%</b> tổng tài sản), trong
                    đó biến động chủ yếu đến từ loại <b>Bát</b>.
                  </p>
                  <p>
                    Đồng thời, công ty ghi nhận <b>5 tài sản</b> bị mất, hủy, thanh lý (tương đương <b>0.52%</b> tổng tài
                    sản), cần rà soát để giảm thất thoát.
                  </p>
                  <div className="ava-actions">
                    <button type="button" className="ava-chat-button" onClick={() => setAvaOpen(true)}>
                      <Sparkles size={15} />
                      <span>Chat ngay với AVA Tài sản</span>
                    </button>
                  </div>
                </div>
              </section>
            )}

            <section className="overview-kpi-grid" aria-label="Chỉ số tổng quan tài sản">
              {kpiItems.map(item => {
                const Icon = item.icon
                return (
                  <article key={item.id} className="kpi-card">
                    <div className="kpi-head">
                      <span className={'kpi-icon ' + item.tone}>
                        <Icon size={17} />
                      </span>
                      <h2 className="kpi-title">{item.title}</h2>
                    </div>
                    <div className="kpi-metric">
                      <div className="kpi-value-row">
                        <strong className="kpi-value">{item.value}</strong>
                        <span className="kpi-unit">tỷ đồng</span>
                      </div>
                      <div className="kpi-count">{item.count}</div>
                    </div>
                    <div className="kpi-foot">
                      <Clock size={14} />
                      <span>Số liệu tính đến {updatedAt[item.id]}</span>
                      <button type="button" className="kpi-reload" onClick={() => reloadCard(item.id)}>
                        Tải lại
                      </button>
                    </div>
                  </article>
                )
              })}
            </section>

            <section className="overview-charts-grid" aria-label="Biểu đồ thống kê tài sản">
              <article className="chart-card">
                <div className="chart-header-row">
                  <div className="chart-head">
                    <h2>Thống kê tài sản</h2>
                    <p>{organization}, theo Nhóm tài sản - Đến ngày 15/12/2026</p>
                  </div>
                  <div className={'chart-actions' + (openParam === 'groupStats' ? ' open' : '')}>
                    <button
                      type="button"
                      className="chart-action-btn"
                      title="Tham số"
                      aria-label="Tham số biểu đồ Thống kê tài sản"
                      onClick={() => setOpenParam(current => current === 'groupStats' ? null : 'groupStats')}
                    >
                      <Settings size={16} />
                    </button>
                    <button
                      type="button"
                      className="chart-action-btn"
                      title="Phóng to"
                      aria-label="Phóng to biểu đồ Thống kê tài sản"
                      onClick={() => setMaximizedChart('groupStats')}
                    >
                      <Maximize2 size={15} />
                    </button>
                  </div>
                </div>
                {openParam === 'groupStats' && (
                  <div className="param-popover">
                    <div className="param-popover-head">
                      <span>Tham số</span>
                      <button type="button" className="icon-button" onClick={() => setOpenParam(null)} aria-label="Đóng">
                        <X size={16} />
                      </button>
                    </div>
                    <div className="param-popover-body">
                      <div className="param-field">
                        <label>Đơn vị quản lý <em>*</em></label>
                        <select defaultValue={organization}><option>{organization}</option></select>
                      </div>
                      <div className="param-field">
                        <label>Thống kê theo <em>*</em></label>
                        <select defaultValue="Nhóm tài sản"><option>Nhóm tài sản</option><option>Loại tài sản</option></select>
                      </div>
                    </div>
                    <div className="param-popover-foot">
                      <button type="button" className="button" onClick={() => setOpenParam(null)}>Hủy</button>
                      <button type="button" className="button primary" onClick={() => setOpenParam(null)}>Lưu</button>
                    </div>
                  </div>
                )}
                <BarChart
                  data={groupStats}
                  maxValue={800}
                  ticks={[0, 200, 400, 600, 800]}
                  barWidth={56}
                  soft
                  ariaLabel="Biểu đồ thống kê tài sản theo nhóm tài sản"
                />
                <div className="chart-footer-row">
                  <div className="kpi-foot">
                    <Clock size={14} />
                    <span>Số liệu tính đến{updatedAt.groupStats ? ' ' + updatedAt.groupStats : ''}</span>
                    <button type="button" className="kpi-reload" onClick={() => reloadCard('groupStats')}>
                      Tải lại
                    </button>
                  </div>
                  <button type="button" className="btn-see-more" onClick={() => setMaximizedChart('groupStats')}>
                    Xem thêm
                  </button>
                </div>
              </article>

              <article className="chart-card">
                <div className="chart-header-row">
                  <div className="chart-head">
                    <h2>Biến động tài sản</h2>
                    <p>{organization}, {fluctuationPeriod}</p>
                  </div>
                  <div className={'chart-actions' + (openParam === 'monthlyTrend' ? ' open' : '')}>
                    <button
                      type="button"
                      className="chart-action-btn"
                      title="Tham số"
                      aria-label="Tham số biểu đồ Biến động tài sản"
                      onClick={() => setOpenParam(current => current === 'monthlyTrend' ? null : 'monthlyTrend')}
                    >
                      <Settings size={16} />
                    </button>
                    <button
                      type="button"
                      className="chart-action-btn"
                      title="Phóng to"
                      aria-label="Phóng to biểu đồ Biến động tài sản"
                      onClick={() => setMaximizedChart('monthlyTrend')}
                    >
                      <Maximize2 size={15} />
                    </button>
                  </div>
                </div>
                {openParam === 'monthlyTrend' && (
                  <div className="param-popover">
                    <div className="param-popover-head">
                      <span>Tham số</span>
                      <button type="button" className="icon-button" onClick={() => setOpenParam(null)} aria-label="Đóng">
                        <X size={16} />
                      </button>
                    </div>
                    <div className="param-popover-body">
                      <div className="param-field">
                        <label>Kỳ báo cáo <em>*</em></label>
                        <select value={fluctuationPeriod} onChange={e => setFluctuationPeriod(e.target.value)}>
                          <option value="Năm 2026">Năm 2026</option>
                          <option value="Năm 2025">Năm 2025</option>
                        </select>
                      </div>
                      <div className="param-field">
                        <label>Đơn vị quản lý <em>*</em></label>
                        <select defaultValue={organization}><option>{organization}</option></select>
                      </div>
                      <div className="param-field">
                        <label>Nhóm tài sản</label>
                        <select defaultValue="Tất cả"><option>Tất cả</option><option>Đồ dùng văn phòng</option><option>Thiết bị văn phòng</option></select>
                      </div>
                    </div>
                    <div className="param-popover-foot">
                      <button type="button" className="button" onClick={() => setOpenParam(null)}>Hủy</button>
                      <button type="button" className="button primary" onClick={() => setOpenParam(null)}>Lưu</button>
                    </div>
                  </div>
                )}
                <BarChart
                  data={monthlyTrend}
                  maxValue={1000}
                  ticks={[0, 200, 400, 600, 800, 1000]}
                  barWidth={18}
                  ariaLabel="Biểu đồ biến động tài sản năm 2026"
                />
                <div className="chart-footer-row">
                  <div className="kpi-foot">
                    <Clock size={14} />
                    <span>Số liệu tính đến{updatedAt.monthlyTrend ? ' ' + updatedAt.monthlyTrend : ''}</span>
                    <button type="button" className="kpi-reload" onClick={() => reloadCard('monthlyTrend')}>
                      Tải lại
                    </button>
                  </div>
                  <button type="button" className="btn-see-more" onClick={() => setMaximizedChart('monthlyTrend')}>
                    Xem thêm
                  </button>
                </div>
              </article>
            </section>

            <section className="chart-card" aria-label="Tổng hợp tình hình sử dụng tài sản theo đơn vị quản lý">
              <div className="chart-header-row">
                <div className="chart-head">
                  <h2>Tổng hợp tình hình sử dụng tài sản theo đơn vị quản lý</h2>
                  <p>{organization}</p>
                </div>
                <div className={'chart-actions' + (openParam === 'unitUsage' ? ' open' : '')}>
                  <button
                    type="button"
                    className="chart-action-btn"
                    title="Tham số"
                    aria-label="Tham số biểu đồ tình hình sử dụng theo đơn vị"
                    onClick={() => setOpenParam(current => current === 'unitUsage' ? null : 'unitUsage')}
                  >
                    <Settings size={16} />
                  </button>
                  <button
                    type="button"
                    className="chart-action-btn"
                    title="Phóng to"
                    aria-label="Phóng to biểu đồ tình hình sử dụng theo đơn vị"
                    onClick={() => setMaximizedChart('unitUsage')}
                  >
                    <Maximize2 size={15} />
                  </button>
                </div>
              </div>
              {openParam === 'unitUsage' && (
                <div className="param-popover">
                  <div className="param-popover-head">
                    <span>Tham số</span>
                    <button type="button" className="icon-button" onClick={() => setOpenParam(null)} aria-label="Đóng">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="param-popover-body">
                    <div className="param-field">
                      <label>Đơn vị quản lý <em>*</em></label>
                      <select defaultValue={organization}><option>{organization}</option></select>
                    </div>
                    <div className="param-field">
                      <label>Thống kê theo <em>*</em></label>
                      <select defaultValue="Số lượng"><option>Số lượng</option><option>Nguyên giá</option></select>
                    </div>
                    <div className="param-field">
                      <label>Tình trạng <em>*</em></label>
                      <select defaultValue="Tất cả"><option>Tất cả</option><option>Đang sử dụng</option><option>Chưa sử dụng</option></select>
                    </div>
                  </div>
                  <div className="param-popover-foot">
                    <button type="button" className="button" onClick={() => setOpenParam(null)}>Hủy</button>
                    <button type="button" className="button primary" onClick={() => setOpenParam(null)}>Lưu</button>
                  </div>
                </div>
              )}
              <StackedUnitChart />
              <div className="chart-footer-row">
                <div className="kpi-foot">
                  <Clock size={14} />
                  <span>Số liệu tính đến{updatedAt.unitUsage ? ' ' + updatedAt.unitUsage : ''}</span>
                  <button type="button" className="kpi-reload" onClick={() => reloadCard('unitUsage')}>
                    Tải lại
                  </button>
                </div>
                <button type="button" className="btn-see-more" onClick={() => setMaximizedChart('unitUsage')}>
                  Xem thêm
                </button>
              </div>
            </section>

            <section className="overview-charts-grid" aria-label="Chi phí sửa chữa và nhắc việc">
              <article className="chart-card">
                <div className="chart-header-row">
                  <div className="chart-head">
                    <h2>{activeCostTitle}</h2>
                    <p>{organization}, Năm 2026</p>
                  </div>
                  <div className={'chart-actions' + (openParam === 'repairCost' ? ' open' : '')}>
                    <button
                      type="button"
                      className="chart-action-btn"
                      title="Tham số"
                      aria-label="Tham số biểu đồ chi phí sửa chữa"
                      onClick={() => setOpenParam(current => current === 'repairCost' ? null : 'repairCost')}
                    >
                      <Settings size={16} />
                    </button>
                    <button
                      type="button"
                      className="chart-action-btn"
                      title="Phóng to"
                      aria-label="Phóng to biểu đồ chi phí sửa chữa"
                      onClick={() => setMaximizedChart('repairCost')}
                    >
                      <Maximize2 size={15} />
                    </button>
                  </div>
                </div>
                {openParam === 'repairCost' && (
                  <div className="param-popover">
                    <div className="param-popover-head">
                      <span>Tham số</span>
                      <button type="button" className="icon-button" onClick={() => setOpenParam(null)} aria-label="Đóng">
                        <X size={16} />
                      </button>
                    </div>
                    <div className="param-popover-body">
                      <div className="param-radios">
                        <label>
                          <input type="radio" name="costType" checked={costType === 'repair'} onChange={() => setCostType('repair')} />
                          <span>Chi phí sửa chữa</span>
                        </label>
                        <label>
                          <input type="radio" name="costType" checked={costType === 'maintenance'} onChange={() => setCostType('maintenance')} />
                          <span>Chi phí bảo dưỡng</span>
                        </label>
                      </div>
                      <div className="param-field">
                        <label>Thời gian <em>*</em></label>
                        <select defaultValue="Năm 2026"><option>Năm 2026</option><option>Năm 2025</option></select>
                      </div>
                      <div className="param-field">
                        <label>Đơn vị quản lý <em>*</em></label>
                        <select defaultValue={organization}><option>{organization}</option></select>
                      </div>
                    </div>
                    <div className="param-popover-foot">
                      <button type="button" className="button" onClick={() => setOpenParam(null)}>Hủy</button>
                      <button type="button" className="button primary" onClick={() => setOpenParam(null)}>Lưu</button>
                    </div>
                  </div>
                )}
                <BarChart
                  data={activeCostData}
                  maxValue={8}
                  ticks={[0, 2, 4, 6, 8]}
                  barWidth={26}
                  soft
                  unit="triệu đồng"
                  ariaLabel="Biểu đồ chi phí sửa chữa tài sản năm 2026"
                />
                <div className="chart-footer-row">
                  <div className="kpi-foot">
                    <Clock size={14} />
                    <span>Số liệu tính đến{updatedAt.repairCost ? ' ' + updatedAt.repairCost : ''}</span>
                    <button type="button" className="kpi-reload" onClick={() => reloadCard('repairCost')}>
                      Tải lại
                    </button>
                  </div>
                  <button type="button" className="btn-see-more" onClick={() => setMaximizedChart('repairCost')}>
                    Xem thêm
                  </button>
                </div>
              </article>

              <article className="chart-card reminder-card">
                <div className="chart-head">
                  <h2>Nhắc việc</h2>
                </div>
                <div className="reminder-list">
                  {reminderGroups.map(group => {
                    const expanded = Boolean(expandedReminders[group.id])
                    return (
                      <div key={group.id} className="reminder-row">
                        <button
                          type="button"
                          className="reminder-trigger"
                          aria-expanded={expanded}
                          onClick={() => toggleReminder(group.id)}
                        >
                          {expanded ? <SquareMinus size={15} /> : <SquarePlus size={15} />}
                          <span className="reminder-label">{group.label}</span>
                          <span className="reminder-badge">{group.count}</span>
                        </button>
                        {expanded && (
                          <div className="reminder-details">
                            {group.items.length > 0 ? (
                              <ul>
                                {group.items.map(text => (
                                  <li key={text}>{text}</li>
                                ))}
                              </ul>
                            ) : (
                              <p>Không có công việc nào.</p>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
                <div className="kpi-foot reminder-foot">
                  <Clock size={14} />
                  <span>Số liệu tính đến{updatedAt.reminders ? ' ' + updatedAt.reminders : ''}</span>
                  <button type="button" className="kpi-reload" onClick={() => reloadCard('reminders')}>
                    Tải lại
                  </button>
                </div>
              </article>
            </section>
        </div>
      ) : activeTab === 'process' ? (
        <BusinessProcessView onStartGuide={onStartGuide} initialModal={processAction} />
      ) : (
        <AiAssistantView organization={organization} />
      )}

      {maximizedChart === 'groupStats' && (
        <ChartModal
          title="Thống kê tài sản"
          subtitle={`${organization}, theo Nhóm tài sản - Đến ngày 15/12/2026`}
          onClose={() => setMaximizedChart(null)}
        >
          <BarChart data={groupStats} maxValue={800} ticks={[0, 200, 400, 600, 800]} barWidth={64} soft ariaLabel="Thống kê tài sản phóng to" />
        </ChartModal>
      )}
      {maximizedChart === 'monthlyTrend' && (
        <ChartModal
          title="Biến động tài sản"
          subtitle={`${organization}, ${fluctuationPeriod}`}
          onClose={() => setMaximizedChart(null)}
        >
          <BarChart data={monthlyTrend} maxValue={1000} ticks={[0, 200, 400, 600, 800, 1000]} barWidth={24} ariaLabel="Biến động tài sản phóng to" />
        </ChartModal>
      )}
      {maximizedChart === 'unitUsage' && (
        <ChartModal
          title="Tổng hợp tình hình sử dụng tài sản theo đơn vị quản lý"
          subtitle={organization}
          onClose={() => setMaximizedChart(null)}
        >
          <StackedUnitChart />
        </ChartModal>
      )}
      {maximizedChart === 'repairCost' && (
        <ChartModal
          title={activeCostTitle}
          subtitle={`${organization}, Năm 2026`}
          onClose={() => setMaximizedChart(null)}
        >
          <BarChart data={activeCostData} maxValue={8} ticks={[0, 2, 4, 6, 8]} barWidth={30} soft unit="triệu đồng" ariaLabel="Chi phí sửa chữa phóng to" />
        </ChartModal>
      )}

      {avaOpen && <AvaChatDialog onClose={() => setAvaOpen(false)} />}
    </div>
  )
}
