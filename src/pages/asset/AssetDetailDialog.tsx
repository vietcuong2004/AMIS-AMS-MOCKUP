import { useEffect, useRef, useState } from 'react'
import {
  Camera, CircleHelp, FileText, Image as ImageIcon, Paperclip, Plus, Trash2, Wrench, X,
} from 'lucide-react'
import type { AssetRecord, AssetStatus } from './asset-list-data'
import './asset-detail-dialog.css'

const navTabs = [
  { id: 'generalInfo', label: 'Thông tin chung' },
  { id: 'componentAsset', label: 'Linh kiện' },
  { id: 'warranty', label: 'Bảo hành' },
  { id: 'allocation', label: 'Thông tin phân bổ' },
  { id: 'managerment', label: 'Đã cấp phát' },
  { id: 'supplier', label: 'Nhà cung cấp bổ sung' },
  { id: 'attachments', label: 'Tệp đính kèm' },
  { id: 'contracts', label: 'Hợp đồng/Giấy chứng nhận' },
  { id: 'other', label: 'Thông tin khác' },
] as const

type SectionId = (typeof navTabs)[number]['id']

const unitList = [
  'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
  'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
  'Phòng Hành chính Tổng hợp',
  'Phòng Công nghệ thông tin',
] as const

const managerList = [
  'Nguyễn Vân Anh ADMIN (NV0000190124HY)',
  'Huỳnh Văn Phong (NV0000240110HN)',
  'Đăng Thúy (NV0000220518HN)',
] as const

const locationList = [
  'Kho tổng công ty',
  'Hà Nam',
  'Hưng Yên',
  'Đài Bắc',
  'Cần thơ',
  'Vĩnh Phúc',
  'An Long',
  'Phòng 301',
] as const

const uomList = ['Cái', 'Chiếc', 'Bộ', 'Máy', 'Hộp', 'Lô'] as const
const originList = ['Mua mới', 'Tự sản xuất', 'Được biếu tặng', 'Chuyển giao', 'Đi thuê'] as const
const supplierList = ['Công ty TNHH Thiết bị Văn phòng An Phát', 'FPT Synnex', 'Digiworld Corp', 'Nguyễn Kim Enterprise'] as const
const assetSetList = ['Bộ máy tính làm việc tiêu chuẩn', 'Bộ thiết bị phòng họp', 'Bộ thiết bị lễ tân'] as const

interface AssetDetailDialogProps {
  mode: 'add' | 'edit'
  initialAsset?: AssetRecord | null
  nextCode: string
  assetTypeOptions: string[]
  existingCodes: string[]
  onSave: (record: AssetRecord, keepOpen: boolean) => void
  onClose: () => void
}

function todayVn() {
  const now = new Date()
  return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
}

function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function vnToIso(vn: string) {
  const m = vn.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  return m ? `${m[3]}-${m[2]}-${m[1]}` : ''
}

function isoToVn(iso: string) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '-'
}

function formatNumber(n: number) {
  return n.toLocaleString('vi-VN')
}

export function AssetDetailDialog({
  mode,
  initialAsset,
  nextCode,
  assetTypeOptions,
  existingCodes,
  onSave,
  onClose,
}: AssetDetailDialogProps) {
  const [activeTab, setActiveTab] = useState<SectionId>('generalInfo')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [submitted, setSubmitted] = useState(false)

  // Section 1: Thông tin chung
  const [managementUnit, setManagementUnit] = useState(initialAsset?.managementUnit || unitList[0])
  const [manager, setManager] = useState(
    initialAsset?.manager
      ? managerList.find(m => m.startsWith(initialAsset.manager)) || initialAsset.manager
      : managerList[0],
  )
  const [assetType, setAssetType] = useState(initialAsset?.assetType || '')
  const [assetSet, setAssetSet] = useState('')
  const [name, setName] = useState(initialAsset?.name || '')
  const [code, setCode] = useState(initialAsset?.code || nextCode)
  const [quantity, setQuantity] = useState<number>(initialAsset?.quantity ?? 1)
  const [uom, setUom] = useState('Cái')
  const [value, setValue] = useState<number>(initialAsset?.value ?? 0)
  const [currency, setCurrency] = useState('VND')
  const [assetKind, setAssetKind] = useState<'fixed' | 'tool'>('fixed')
  const [isRented, setIsRented] = useState(false)
  const [rentType, setRentType] = useState<'finance' | 'operating'>('finance')
  const [syncAccounting, setSyncAccounting] = useState(false)

  const [location, setLocation] = useState(initialAsset?.location && initialAsset.location !== '-' ? initialAsset.location : '')
  const [origin, setOrigin] = useState(initialAsset?.origin && initialAsset.origin !== '-' ? initialAsset.origin : '')
  const [purchaseDate, setPurchaseDate] = useState(
    initialAsset?.purchaseDate ? vnToIso(initialAsset.purchaseDate) || todayIso() : todayIso(),
  )
  const [supplier, setSupplier] = useState('')
  const [contractNo, setContractNo] = useState(initialAsset?.contractNo && initialAsset.contractNo !== '-' ? initialAsset.contractNo : '')
  const [serialNo, setSerialNo] = useState(initialAsset?.serialNo && initialAsset.serialNo !== '-' ? initialAsset.serialNo : '')
  const [spec, setSpec] = useState('')
  const [note, setNote] = useState(initialAsset?.note || '')
  const [isBorrowed, setIsBorrowed] = useState(false)

  // Conditional: Thông tin đi thuê
  const [rentDuration, setRentDuration] = useState('')
  const [rentDurationUnit, setRentDurationUnit] = useState('Tháng')
  const [rentExpiry, setRentExpiry] = useState('')
  const [rentReason, setRentReason] = useState('')

  // Section 2: Linh kiện
  const [components, setComponents] = useState<{ id: string, name: string, qty: number }[]>([])

  // Section 3: Bảo hành
  const [warrantyDuration, setWarrantyDuration] = useState('')
  const [warrantyUnit, setWarrantyUnit] = useState('Tháng')
  const [warrantyExpiry, setWarrantyExpiry] = useState(initialAsset?.warrantyExpiry ? vnToIso(initialAsset.warrantyExpiry) : '')
  const [warrantyCondition, setWarrantyCondition] = useState('')

  // Section 4: Thông tin phân bổ
  const [allocValue, setAllocValue] = useState<number>(initialAsset?.value ?? 0)
  const [allocPeriods, setAllocPeriods] = useState('')
  const [allocUnit, setAllocUnit] = useState('Tháng')
  const [allocStartDate, setAllocStartDate] = useState('')
  const [allocRemaining, setAllocRemaining] = useState('')
  const [allocatedValue, setAllocatedValue] = useState<number>(0)

  // Section 5: Đã cấp phát
  const [isAllocated, setIsAllocated] = useState(initialAsset?.status === 'Đang sử dụng')
  const [allocatedDate, setAllocatedDate] = useState(
    initialAsset?.receivedDate ? vnToIso(initialAsset.receivedDate) || todayIso() : todayIso(),
  )
  const [usageTarget, setUsageTarget] = useState<'employee' | 'department'>(
    initialAsset?.usageTarget === 'Phòng ban' ? 'department' : 'employee',
  )
  const [employeeUser, setEmployeeUser] = useState(
    initialAsset?.employeeUser && initialAsset.employeeUser !== '-' ? initialAsset.employeeUser : '',
  )
  const [departmentUser, setDepartmentUser] = useState(
    initialAsset?.departmentUser && initialAsset.departmentUser !== '-' ? initialAsset.departmentUser : unitList[0],
  )
  const [handoverNo, setHandoverNo] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [workUnit, setWorkUnit] = useState(initialAsset?.workUnit && initialAsset.workUnit !== '-' ? initialAsset.workUnit : unitList[0])
  const [takenOutside, setTakenOutside] = useState(false)

  // Section 6: Nhà cung cấp bổ sung
  const [extraSuppliers, setExtraSuppliers] = useState<{ id: string, name: string, phone: string }[]>([])

  // Section 7: Tệp đính kèm
  const [attachedFiles, setAttachedFiles] = useState<string[]>([])

  // Section 8: Hợp đồng/Giấy chứng nhận
  const [contracts, setContracts] = useState<{ id: string, code: string, title: string }[]>([])

  // Section 9: Thông tin khác
  const [customFields, setCustomFields] = useState<{ id: string, label: string, val: string }[]>([])

  const scrollBodyRef = useRef<HTMLDivElement>(null)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const attachInputRef = useRef<HTMLInputElement>(null)
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({})

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  function scrollToSection(id: SectionId) {
    setActiveTab(id)
    const el = sectionRefs.current[id]
    if (el && scrollBodyRef.current) {
      const top = el.offsetTop - 20
      scrollBodyRef.current.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
    }
  }

  function handleBodyScroll() {
    const container = scrollBodyRef.current
    if (!container) return
    const scrollPos = container.scrollTop + 48
    let current: SectionId = 'generalInfo'
    for (const tab of navTabs) {
      const el = sectionRefs.current[tab.id]
      if (el && el.offsetTop <= scrollPos) {
        current = tab.id
      }
    }
    setActiveTab(current)
  }

  function resetForNext(newNextCode: string) {
    setSubmitted(false)
    setName('')
    setCode(newNextCode)
    setQuantity(1)
    setValue(0)
    setAllocValue(0)
    setAllocatedValue(0)
    setSerialNo('')
    setSpec('')
    setNote('')
    setAvatarUrl('')
    setComponents([])
    setExtraSuppliers([])
    setAttachedFiles([])
    setContracts([])
    setCustomFields([])
    setIsAllocated(false)
    setHandoverNo('')
    scrollToSection('generalInfo')
  }

  const trimmedCode = code.trim()
  const codeDuplicate = existingCodes.some(c => c.toLowerCase() === trimmedCode.toLowerCase())
  const errors = {
    managementUnit: !managementUnit.trim() ? 'Đơn vị quản lý không được để trống.' : '',
    manager: !manager.trim() ? 'Người quản lý không được để trống.' : '',
    assetType: !assetType.trim() ? 'Loại tài sản không được để trống.' : '',
    name: !name.trim() ? 'Tên tài sản không được để trống.' : '',
    code: !trimmedCode ? 'Mã tài sản không được để trống.' : codeDuplicate ? `Mã tài sản "${trimmedCode}" đã tồn tại.` : '',
    location: !location.trim() ? 'Vị trí tài sản không được để trống.' : '',
    purchaseDate: !purchaseDate ? 'Ngày mua không được để trống.' : '',
    rentDuration: isRented && !rentDuration.trim() ? 'Thời hạn đi thuê không được để trống.' : '',
    handoverNo: isAllocated && !handoverNo.trim() ? 'Số biên bản không được để trống.' : '',
  }

  function submit(keepOpen: boolean) {
    setSubmitted(true)
    const firstErr = Object.entries(errors).find(([, msg]) => Boolean(msg))
    if (firstErr) {
      if (firstErr[0] === 'handoverNo') scrollToSection('managerment')
      else scrollToSection('generalInfo')
      return
    }

    const cleanManager = manager.replace(/\s*\([^)]*\)$/, '').trim()
    const status: AssetStatus = isAllocated
      ? 'Đang sử dụng'
      : (initialAsset?.status ?? 'Chưa sử dụng')

    const record: AssetRecord = {
      id: initialAsset?.id ?? `as-${Date.now()}`,
      code: trimmedCode,
      name: name.trim(),
      contractNo: contractNo.trim() || '-',
      assetType,
      quantity: Math.max(1, Number(quantity) || 1),
      value: Math.max(0, Number(value) || 0),
      status,
      manager: cleanManager || 'Nguyễn Vân Anh ADMIN',
      managementUnit,
      location: location.trim() || '-',
      receivedDate: isAllocated ? (isoToVn(allocatedDate) || todayVn()) : (initialAsset?.receivedDate ?? '-'),
      syncAccounting: syncAccounting ? 'Có' : '',
      syncStatus: syncAccounting ? 'Chưa đồng bộ' : (initialAsset?.syncStatus ?? 'Chưa đồng bộ'),
      usageTarget: isAllocated ? (usageTarget === 'employee' ? 'Nhân viên' : 'Phòng ban') : (initialAsset?.usageTarget ?? '-'),
      employeeUser: isAllocated && usageTarget === 'employee' ? (employeeUser.trim() || '-') : (initialAsset?.employeeUser ?? '-'),
      departmentUser: isAllocated ? (departmentUser.trim() || managementUnit) : (initialAsset?.departmentUser ?? '-'),
      workUnit: isAllocated ? (workUnit.trim() || '-') : (initialAsset?.workUnit ?? '-'),
      representative: initialAsset?.representative ?? '-',
      firstUsedDate: isAllocated ? (isoToVn(allocatedDate) || todayVn()) : (initialAsset?.firstUsedDate ?? '-'),
      serialNo: serialNo.trim() || '-',
      attachedComponents: components.length > 0 ? String(components.length) : (initialAsset?.attachedComponents ?? ''),
      origin: origin || '-',
      purchaseDate: isoToVn(purchaseDate) || todayVn(),
      depreciationValue: allocValue > 0 ? formatNumber(allocValue) : '0',
      depreciationPeriod: allocPeriods ? `${allocPeriods} ${allocUnit.toLowerCase()}` : '-',
      warrantyExpiry: warrantyExpiry ? isoToVn(warrantyExpiry) : '-',
      attachments: attachedFiles.length > 0 ? `${attachedFiles.length} tệp đính kèm` : (initialAsset?.attachments ?? ''),
      note: note.trim(),
    }

    onSave(record, keepOpen)
    if (keepOpen) {
      const m = trimmedCode.match(/^(.*?)(\d+)$/)
      const bumped = m ? `${m[1]}${String(Number(m[2]) + 1).padStart(m[2].length, '0')}` : `${trimmedCode}-2`
      resetForNext(bumped)
    }
  }

  const remainingAllocValue = Math.max(0, (Number(allocValue) || 0) - (Number(allocatedValue) || 0))

  return (
    <div className="ad-overlay" role="dialog" aria-modal="true" aria-labelledby="ad-title">
      <header className="ad-header">
        <div className="ad-header-left">
          <h2 id="ad-title">{mode === 'edit' ? 'Sửa tài sản' : 'Thêm mới tài sản'}</h2>
        </div>
        <div className="ad-header-right">
          <a
            href="https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi"
            target="_blank"
            rel="noopener noreferrer"
            className="ad-header-btn"
            title="Hướng dẫn khai báo tài sản mới"
            aria-label="Trợ giúp"
          >
            <CircleHelp size={19} />
          </a>
          <button type="button" className="ad-header-btn" onClick={onClose} title="Đóng (Esc)" aria-label="Đóng">
            <X size={20} />
          </button>
        </div>
      </header>

      <div className="ad-page-container">
        {/* Left Navigation Card */}
        <aside className="ad-left-card" aria-label="Mục thông tin tài sản">
          <div className="ad-avatar-box">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Ảnh tài sản" />
            ) : (
              <div className="ad-avatar-placeholder">
                <ImageIcon size={36} strokeWidth={1.5} />
                <span>Ảnh tài sản</span>
              </div>
            )}
            <button
              type="button"
              className="ad-avatar-upload-btn"
              title="Tải ảnh tài sản"
              aria-label="Tải ảnh tài sản"
              onClick={() => avatarInputRef.current?.click()}
            >
              <Camera size={16} />
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={e => {
                const file = e.target.files?.[0]
                if (!file) return
                const url = URL.createObjectURL(file)
                setAvatarUrl(url)
              }}
            />
          </div>

          <nav className="ad-tab-menu">
            {navTabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                className={'ad-tab-item' + (activeTab === tab.id ? ' active' : '')}
                onClick={() => scrollToSection(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Right Scrollable Form Card */}
        <div className="ad-right-card" ref={scrollBodyRef} onScroll={handleBodyScroll}>
          {/* 1. Thông tin chung */}
          <section className="ad-section" ref={el => { sectionRefs.current.generalInfo = el }}>
            <h3 className="ad-section-title">Thông tin chung</h3>
            <div className="ad-two-col">
              {/* Left column */}
              <div className="ad-col">
                <div className="ad-row">
                  <label htmlFor="ad-unit">Đơn vị quản lý<em className="ad-req">*</em></label>
                  <div className="ad-control">
                    <select
                      id="ad-unit"
                      className={'ad-select' + (submitted && errors.managementUnit ? ' error' : '')}
                      value={managementUnit}
                      onChange={e => setManagementUnit(e.target.value)}
                    >
                      {unitList.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                    {submitted && errors.managementUnit && <span className="ad-error-text">{errors.managementUnit}</span>}
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-manager">Người quản lý<em className="ad-req">*</em></label>
                  <div className="ad-control">
                    <select
                      id="ad-manager"
                      className={'ad-select' + (submitted && errors.manager ? ' error' : '')}
                      value={manager}
                      onChange={e => setManager(e.target.value)}
                    >
                      {managerList.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    {submitted && errors.manager && <span className="ad-error-text">{errors.manager}</span>}
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-type">Loại tài sản<em className="ad-req">*</em></label>
                  <div className="ad-control">
                    <select
                      id="ad-type"
                      className={'ad-select' + (submitted && errors.assetType ? ' error' : '')}
                      value={assetType}
                      onChange={e => setAssetType(e.target.value)}
                    >
                      <option value="">Chọn loại tài sản</option>
                      {assetTypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    {submitted && errors.assetType && <span className="ad-error-text">{errors.assetType}</span>}
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-set">Bộ tài sản</label>
                  <div className="ad-control">
                    <select id="ad-set" className="ad-select" value={assetSet} onChange={e => setAssetSet(e.target.value)}>
                      <option value="">Chọn bộ tài sản</option>
                      {assetSetList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-name">Tên tài sản<em className="ad-req">*</em></label>
                  <div className="ad-control">
                    <input
                      id="ad-name"
                      type="text"
                      className={'ad-input' + (submitted && errors.name ? ' error' : '')}
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Nhập tên tài sản"
                      autoFocus
                    />
                    {submitted && errors.name && <span className="ad-error-text">{errors.name}</span>}
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-code">Mã tài sản<em className="ad-req">*</em></label>
                  <div className="ad-control">
                    <input
                      id="ad-code"
                      type="text"
                      className={'ad-input' + (submitted && errors.code ? ' error' : '')}
                      value={code}
                      onChange={e => setCode(e.target.value)}
                    />
                    {submitted && errors.code && <span className="ad-error-text">{errors.code}</span>}
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-qty">Số lượng</label>
                  <div className="ad-control">
                    <input
                      id="ad-qty"
                      type="number"
                      min={1}
                      className="ad-input"
                      value={quantity}
                      onChange={e => setQuantity(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-uom">Đơn vị tính</label>
                  <div className="ad-control">
                    <select id="ad-uom" className="ad-select" value={uom} onChange={e => setUom(e.target.value)}>
                      {uomList.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-value">Giá trị</label>
                  <div className="ad-control">
                    <div className="ad-input-group">
                      <input
                        id="ad-value"
                        type="number"
                        min={0}
                        step={100000}
                        className="ad-input"
                        value={value}
                        onChange={e => {
                          const v = Number(e.target.value)
                          setValue(v)
                          setAllocValue(v)
                        }}
                      />
                      <select
                        aria-label="Đơn vị tiền tệ"
                        className="ad-select ad-unit-select"
                        value={currency}
                        onChange={e => setCurrency(e.target.value)}
                      >
                        <option value="VND">VND</option>
                        <option value="USD">USD</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="ad-inline-check-row">
                  <label className="ad-radio-label">
                    <input type="radio" name="assetKind" checked={assetKind === 'fixed'} onChange={() => setAssetKind('fixed')} />
                    <span>Là tài sản cố định</span>
                  </label>
                  <label className="ad-radio-label">
                    <input type="radio" name="assetKind" checked={assetKind === 'tool'} onChange={() => setAssetKind('tool')} />
                    <span>Là công cụ dụng cụ</span>
                  </label>
                </div>

                <label className="ad-check-label">
                  <input type="checkbox" checked={isRented} onChange={e => setIsRented(e.target.checked)} />
                  <span>Là tài sản đi thuê</span>
                </label>

                {isRented && (
                  <div className="ad-indent-box">
                    <label className="ad-radio-label">
                      <input type="radio" name="rentType" checked={rentType === 'finance'} onChange={() => setRentType('finance')} />
                      <span>Thuê tài chính</span>
                    </label>
                    <label className="ad-radio-label">
                      <input type="radio" name="rentType" checked={rentType === 'operating'} onChange={() => setRentType('operating')} />
                      <span>Thuê hoạt động</span>
                    </label>
                  </div>
                )}

                <label className="ad-check-label">
                  <input type="checkbox" checked={syncAccounting} onChange={e => setSyncAccounting(e.target.checked)} />
                  <span>Có đồng bộ sang AMIS Kế toán</span>
                </label>
              </div>

              {/* Right column */}
              <div className="ad-col">
                <div className="ad-row">
                  <label htmlFor="ad-location">Vị trí tài sản<em className="ad-req">*</em></label>
                  <div className="ad-control">
                    <select
                      id="ad-location"
                      className={'ad-select' + (submitted && errors.location ? ' error' : '')}
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                    >
                      <option value="">Chọn giá trị</option>
                      {locationList.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                    </select>
                    {submitted && errors.location && <span className="ad-error-text">{errors.location}</span>}
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-origin">Nguồn gốc</label>
                  <div className="ad-control">
                    <select id="ad-origin" className="ad-select" value={origin} onChange={e => setOrigin(e.target.value)}>
                      <option value="">Chọn nguồn gốc</option>
                      {originList.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-purchase-date">Ngày mua<em className="ad-req">*</em></label>
                  <div className="ad-control">
                    <input
                      id="ad-purchase-date"
                      type="date"
                      className={'ad-input' + (submitted && errors.purchaseDate ? ' error' : '')}
                      value={purchaseDate}
                      onChange={e => setPurchaseDate(e.target.value)}
                    />
                    {submitted && errors.purchaseDate && <span className="ad-error-text">{errors.purchaseDate}</span>}
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-supplier">Nhà cung cấp</label>
                  <div className="ad-control">
                    <select id="ad-supplier" className="ad-select" value={supplier} onChange={e => setSupplier(e.target.value)}>
                      <option value="">Chọn nhà cung cấp</option>
                      {supplierList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-contract">Số hợp đồng</label>
                  <div className="ad-control">
                    <input id="ad-contract" type="text" className="ad-input" value={contractNo} onChange={e => setContractNo(e.target.value)} />
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-serial">Số serial</label>
                  <div className="ad-control">
                    <input id="ad-serial" type="text" className="ad-input" value={serialNo} onChange={e => setSerialNo(e.target.value)} />
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-spec">Quy cách tài sản</label>
                  <div className="ad-control">
                    <textarea id="ad-spec" className="ad-textarea" value={spec} onChange={e => setSpec(e.target.value)} />
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-note">Ghi chú</label>
                  <div className="ad-control">
                    <textarea id="ad-note" className="ad-textarea" value={note} onChange={e => setNote(e.target.value)} />
                  </div>
                </div>

                <label className="ad-check-label">
                  <input type="checkbox" checked={isBorrowed} onChange={e => setIsBorrowed(e.target.checked)} />
                  <span>Là tài sản đi mượn</span>
                </label>
              </div>
            </div>

            {isRented && (
              <div style={{ marginTop: 22 }}>
                <div className="ad-sub-title">Thông tin đi thuê</div>
                <div className="ad-two-col">
                  <div className="ad-col">
                    <div className="ad-row">
                      <label htmlFor="ad-rent-dur">Thời hạn đi thuê<em className="ad-req">*</em></label>
                      <div className="ad-control">
                        <div className="ad-input-group">
                          <input
                            id="ad-rent-dur"
                            type="number"
                            min={1}
                            className={'ad-input' + (submitted && errors.rentDuration ? ' error' : '')}
                            value={rentDuration}
                            onChange={e => setRentDuration(e.target.value)}
                          />
                          <select className="ad-select ad-unit-select" value={rentDurationUnit} onChange={e => setRentDurationUnit(e.target.value)}>
                            <option value="Tháng">Tháng</option>
                            <option value="Năm">Năm</option>
                          </select>
                        </div>
                        {submitted && errors.rentDuration && <span className="ad-error-text">{errors.rentDuration}</span>}
                      </div>
                    </div>
                    <div className="ad-row">
                      <label htmlFor="ad-rent-exp">Hạn đi thuê</label>
                      <div className="ad-control">
                        <input id="ad-rent-exp" type="date" className="ad-input" value={rentExpiry} onChange={e => setRentExpiry(e.target.value)} />
                      </div>
                    </div>
                  </div>
                  <div className="ad-col">
                    <div className="ad-row">
                      <label htmlFor="ad-rent-reason">Lý do đi thuê</label>
                      <div className="ad-control">
                        <textarea id="ad-rent-reason" className="ad-textarea" value={rentReason} onChange={e => setRentReason(e.target.value)} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 2. Linh kiện */}
          <section className="ad-section" ref={el => { sectionRefs.current.componentAsset = el }}>
            <h3 className="ad-section-title">Linh kiện</h3>
            {components.length > 0 && (
              <div className="ad-chip-list">
                {components.map(comp => (
                  <div key={comp.id} className="ad-inline-entry">
                    <input
                      type="text"
                      className="ad-input"
                      placeholder="Tên linh kiện (VD: RAM 16GB DDR5)"
                      value={comp.name}
                      onChange={e => setComponents(curr => curr.map(c => c.id === comp.id ? { ...c, name: e.target.value } : c))}
                    />
                    <input
                      type="number"
                      min={1}
                      className="ad-input"
                      placeholder="Số lượng"
                      value={comp.qty}
                      onChange={e => setComponents(curr => curr.map(c => c.id === comp.id ? { ...c, qty: Number(e.target.value) } : c))}
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Xóa linh kiện"
                      onClick={() => setComponents(curr => curr.filter(c => c.id !== comp.id))}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="ad-empty-action-row">
              {components.length === 0 && <span className="ad-empty-italic">Chưa có linh kiện</span>}
              <button
                type="button"
                className="ad-outline-link-btn"
                onClick={() => setComponents(curr => [...curr, { id: `cmp-${Date.now()}`, name: '', qty: 1 }])}
              >
                <Wrench size={14} />
                <span>Lắp linh kiện vào tài sản</span>
              </button>
            </div>
          </section>

          {/* 3. Bảo hành */}
          <section className="ad-section" ref={el => { sectionRefs.current.warranty = el }}>
            <h3 className="ad-section-title">Bảo hành</h3>
            <div className="ad-two-col">
              <div className="ad-col">
                <div className="ad-row">
                  <label htmlFor="ad-w-dur">Thời gian bảo hành</label>
                  <div className="ad-control">
                    <div className="ad-input-group">
                      <input
                        id="ad-w-dur"
                        type="number"
                        min={0}
                        className="ad-input"
                        value={warrantyDuration}
                        onChange={e => setWarrantyDuration(e.target.value)}
                      />
                      <select className="ad-select ad-unit-select" value={warrantyUnit} onChange={e => setWarrantyUnit(e.target.value)}>
                        <option value="Tháng">Tháng</option>
                        <option value="Năm">Năm</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="ad-row">
                  <label htmlFor="ad-w-exp">Hạn bảo hành</label>
                  <div className="ad-control">
                    <input id="ad-w-exp" type="date" className="ad-input" value={warrantyExpiry} onChange={e => setWarrantyExpiry(e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="ad-col">
                <div className="ad-row">
                  <label htmlFor="ad-w-cond">Điều kiện bảo hành</label>
                  <div className="ad-control">
                    <textarea id="ad-w-cond" className="ad-textarea" value={warrantyCondition} onChange={e => setWarrantyCondition(e.target.value)} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Thông tin phân bổ */}
          <section className="ad-section" ref={el => { sectionRefs.current.allocation = el }}>
            <h3 className="ad-section-title">Thông tin phân bổ</h3>
            <div className="ad-two-col">
              <div className="ad-col">
                <div className="ad-row">
                  <label htmlFor="ad-alloc-val">Giá trị tính phân bổ</label>
                  <div className="ad-control">
                    <input
                      id="ad-alloc-val"
                      type="number"
                      min={0}
                      className="ad-input"
                      value={allocValue}
                      onChange={e => setAllocValue(Number(e.target.value))}
                    />
                  </div>
                </div>
                <div className="ad-row">
                  <label htmlFor="ad-alloc-per">Số kỳ phân bổ</label>
                  <div className="ad-control">
                    <div className="ad-input-group">
                      <input
                        id="ad-alloc-per"
                        type="number"
                        min={0}
                        className="ad-input"
                        value={allocPeriods}
                        onChange={e => { setAllocPeriods(e.target.value); setAllocRemaining(e.target.value) }}
                      />
                      <select className="ad-select ad-unit-select" value={allocUnit} onChange={e => setAllocUnit(e.target.value)}>
                        <option value="Tháng">Tháng</option>
                        <option value="Năm">Năm</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="ad-row">
                  <label htmlFor="ad-alloc-start">Ngày bắt đầu phân bổ</label>
                  <div className="ad-control">
                    <input id="ad-alloc-start" type="date" className="ad-input" value={allocStartDate} onChange={e => setAllocStartDate(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="ad-col">
                <div className="ad-row">
                  <label htmlFor="ad-alloc-rem">Số kỳ phân bổ còn lại</label>
                  <div className="ad-control">
                    <div className="ad-input-group">
                      <input
                        id="ad-alloc-rem"
                        type="number"
                        min={0}
                        className="ad-input"
                        value={allocRemaining}
                        onChange={e => setAllocRemaining(e.target.value)}
                      />
                      <span className="ad-suffix-text">Tháng</span>
                    </div>
                  </div>
                </div>
                <div className="ad-row">
                  <label htmlFor="ad-alloc-done">Giá trị đã phân bổ</label>
                  <div className="ad-control">
                    <input
                      id="ad-alloc-done"
                      type="number"
                      min={0}
                      className="ad-input"
                      value={allocatedValue}
                      onChange={e => setAllocatedValue(Number(e.target.value))}
                    />
                  </div>
                </div>
                <div className="ad-row">
                  <label htmlFor="ad-alloc-wait">Giá trị còn chờ phân bổ</label>
                  <div className="ad-control">
                    <input id="ad-alloc-wait" type="text" className="ad-input" value={formatNumber(remainingAllocValue)} disabled />
                  </div>
                </div>
              </div>
            </div>

            <div className="ad-sub-title">Đánh giá lại tài sản</div>
            <div className="ad-grid-box">
              <div className="ad-grid-scroll">
                <table className="ad-grid-table">
                  <thead>
                    <tr>
                      <th>Ngày đánh giá</th>
                      <th>Điều chỉnh GTCL</th>
                      <th>GTCL sau điều chỉnh</th>
                      <th>Điều chỉnh TGCL</th>
                      <th>TGCL sau điều chỉnh</th>
                      <th>Điều chỉnh HMLK</th>
                      <th>HMLK sau điều chỉnh</th>
                      <th>Giá trị KH tháng sau điều chỉnh</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={8} className="ad-grid-empty">Không có dữ liệu</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="ad-grid-foot">
                <span>Tổng số:<strong>0</strong></span>
              </div>
            </div>

            <div className="ad-sub-title">Bảng tính khấu hao</div>
            <div className="ad-grid-box">
              <div className="ad-grid-scroll">
                <table className="ad-grid-table">
                  <thead>
                    <tr>
                      <th>Tháng khấu hao</th>
                      <th>Năm khấu hao</th>
                      <th>Thời gian còn lại</th>
                      <th>Khấu hao</th>
                      <th>KH lũy kế</th>
                      <th>Giá trị còn lại</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={6} className="ad-grid-empty">Không có dữ liệu</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="ad-grid-foot">
                <span>Tổng số:<strong>0</strong></span>
              </div>
            </div>
          </section>

          {/* 5. Đã cấp phát */}
          <section className="ad-section" ref={el => { sectionRefs.current.managerment = el }}>
            <h3 className="ad-section-title">Đã cấp phát</h3>
            <div className="ad-two-col">
              <div className="ad-col">
                <div className="ad-row">
                  <label className="ad-check-label" style={{ paddingTop: 6 }}>
                    <input type="checkbox" checked={isAllocated} onChange={e => setIsAllocated(e.target.checked)} />
                    <span>Đã cấp phát ngày</span>
                  </label>
                  <div className="ad-control">
                    <input
                      type="date"
                      className="ad-input"
                      disabled={!isAllocated}
                      value={allocatedDate}
                      onChange={e => setAllocatedDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="ad-row">
                  <label>Đối tượng sử dụng</label>
                  <div className="ad-inline-check-row">
                    <label className="ad-radio-label">
                      <input
                        type="radio"
                        name="usageTarget"
                        disabled={!isAllocated}
                        checked={usageTarget === 'employee'}
                        onChange={() => setUsageTarget('employee')}
                      />
                      <span>Nhân viên</span>
                    </label>
                    <label className="ad-radio-label">
                      <input
                        type="radio"
                        name="usageTarget"
                        disabled={!isAllocated}
                        checked={usageTarget === 'department'}
                        onChange={() => setUsageTarget('department')}
                      />
                      <span>Phòng ban</span>
                    </label>
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-user">{usageTarget === 'employee' ? 'Nhân viên' : 'Phòng ban'}</label>
                  <div className="ad-control">
                    {usageTarget === 'employee' ? (
                      <input
                        id="ad-user"
                        type="text"
                        className="ad-input"
                        disabled={!isAllocated}
                        placeholder="Chọn hoặc nhập tên nhân viên"
                        value={employeeUser}
                        onChange={e => setEmployeeUser(e.target.value)}
                      />
                    ) : (
                      <select
                        id="ad-user"
                        className="ad-select"
                        disabled={!isAllocated}
                        value={departmentUser}
                        onChange={e => setDepartmentUser(e.target.value)}
                      >
                        {unitList.map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                    )}
                  </div>
                </div>
              </div>

              <div className="ad-col">
                <div className="ad-row">
                  <label htmlFor="ad-handover">Số biên bản{isAllocated && <em className="ad-req">*</em>}</label>
                  <div className="ad-control">
                    <input
                      id="ad-handover"
                      type="text"
                      className={'ad-input' + (submitted && errors.handoverNo ? ' error' : '')}
                      disabled={!isAllocated}
                      value={handoverNo}
                      onChange={e => setHandoverNo(e.target.value)}
                      placeholder="VD: BBCP-2026/001"
                    />
                    {submitted && errors.handoverNo && <span className="ad-error-text">{errors.handoverNo}</span>}
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-job">Vị trí công việc</label>
                  <div className="ad-control">
                    <input id="ad-job" type="text" className="ad-input" disabled={!isAllocated} value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
                  </div>
                </div>

                <div className="ad-row">
                  <label htmlFor="ad-workunit">Đơn vị công tác</label>
                  <div className="ad-control">
                    <select id="ad-workunit" className="ad-select" disabled={!isAllocated} value={workUnit} onChange={e => setWorkUnit(e.target.value)}>
                      {unitList.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>

                <label className="ad-check-label">
                  <input type="checkbox" disabled={!isAllocated} checked={takenOutside} onChange={e => setTakenOutside(e.target.checked)} />
                  <span>Tài sản mang ra ngoài đơn vị</span>
                </label>
              </div>
            </div>
          </section>

          {/* 6. Nhà cung cấp bổ sung */}
          <section className="ad-section" ref={el => { sectionRefs.current.supplier = el }}>
            <h3 className="ad-section-title">Nhà cung cấp bổ sung</h3>
            {extraSuppliers.length > 0 && (
              <div className="ad-chip-list">
                {extraSuppliers.map(sup => (
                  <div key={sup.id} className="ad-inline-entry">
                    <input
                      type="text"
                      className="ad-input"
                      placeholder="Tên nhà cung cấp"
                      value={sup.name}
                      onChange={e => setExtraSuppliers(curr => curr.map(s => s.id === sup.id ? { ...s, name: e.target.value } : s))}
                    />
                    <input
                      type="text"
                      className="ad-input"
                      placeholder="Số điện thoại / Liên hệ"
                      value={sup.phone}
                      onChange={e => setExtraSuppliers(curr => curr.map(s => s.id === sup.id ? { ...s, phone: e.target.value } : s))}
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Xóa nhà cung cấp"
                      onClick={() => setExtraSuppliers(curr => curr.filter(s => s.id !== sup.id))}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="ad-empty-action-row">
              {extraSuppliers.length === 0 && <span className="ad-empty-italic">Chưa có thông tin nhà cung cấp bổ sung</span>}
              <button
                type="button"
                className="ad-outline-link-btn"
                onClick={() => setExtraSuppliers(curr => [...curr, { id: `sup-${Date.now()}`, name: '', phone: '' }])}
              >
                <Plus size={14} />
                <span>Thêm nhà cung cấp</span>
              </button>
            </div>
          </section>

          {/* 7. Tệp đính kèm */}
          <section className="ad-section" ref={el => { sectionRefs.current.attachments = el }}>
            <h3 className="ad-section-title">Tệp đính kèm</h3>
            {attachedFiles.length > 0 && (
              <div className="ad-chip-list">
                {attachedFiles.map((fileName, idx) => (
                  <div key={`${fileName}-${idx}`} className="ad-file-item">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <Paperclip size={14} color="#0e9a62" />
                      <span>{fileName}</span>
                    </span>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Xóa tệp ${fileName}`}
                      onClick={() => setAttachedFiles(curr => curr.filter((_, i) => i !== idx))}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="ad-empty-action-row">
              {attachedFiles.length === 0 && <span className="ad-empty-italic">Chưa có tài liệu được tải lên</span>}
              <button type="button" className="ad-outline-link-btn" onClick={() => attachInputRef.current?.click()}>
                <FileText size={14} />
                <span>Thêm tài liệu</span>
              </button>
              <input
                ref={attachInputRef}
                type="file"
                multiple
                style={{ display: 'none' }}
                onChange={e => {
                  const files = Array.from(e.target.files ?? []).map(f => f.name)
                  if (files.length > 0) setAttachedFiles(curr => [...curr, ...files])
                }}
              />
            </div>
          </section>

          {/* 8. Hợp đồng/Giấy chứng nhận */}
          <section className="ad-section" ref={el => { sectionRefs.current.contracts = el }}>
            <h3 className="ad-section-title">Hợp đồng/Giấy chứng nhận</h3>
            {contracts.length > 0 && (
              <div className="ad-chip-list">
                {contracts.map(ct => (
                  <div key={ct.id} className="ad-inline-entry">
                    <input
                      type="text"
                      className="ad-input"
                      placeholder="Số hợp đồng / Giấy chứng nhận"
                      value={ct.code}
                      onChange={e => setContracts(curr => curr.map(c => c.id === ct.id ? { ...c, code: e.target.value } : c))}
                    />
                    <input
                      type="text"
                      className="ad-input"
                      placeholder="Tên hợp đồng / Nội dung"
                      value={ct.title}
                      onChange={e => setContracts(curr => curr.map(c => c.id === ct.id ? { ...c, title: e.target.value } : c))}
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Xóa hợp đồng"
                      onClick={() => setContracts(curr => curr.filter(c => c.id !== ct.id))}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="ad-empty-action-row">
              {contracts.length === 0 && <span className="ad-empty-italic">Chưa có thông tin hợp đồng/giấy chứng nhận</span>}
              <button
                type="button"
                className="ad-outline-link-btn"
                onClick={() => setContracts(curr => [...curr, { id: `ct-${Date.now()}`, code: '', title: '' }])}
              >
                <Plus size={14} />
                <span>Thêm nhanh hợp đồng/giấy chứng nhận</span>
              </button>
            </div>
          </section>

          {/* 9. Thông tin khác */}
          <section className="ad-section" ref={el => { sectionRefs.current.other = el }}>
            <h3 className="ad-section-title">Thông tin khác</h3>
            {customFields.length > 0 && (
              <div className="ad-chip-list">
                {customFields.map(cf => (
                  <div key={cf.id} className="ad-inline-entry">
                    <input
                      type="text"
                      className="ad-input"
                      placeholder="Tên thông tin tùy chỉnh"
                      value={cf.label}
                      onChange={e => setCustomFields(curr => curr.map(x => x.id === cf.id ? { ...x, label: e.target.value } : x))}
                    />
                    <input
                      type="text"
                      className="ad-input"
                      placeholder="Giá trị"
                      value={cf.val}
                      onChange={e => setCustomFields(curr => curr.map(x => x.id === cf.id ? { ...x, val: e.target.value } : x))}
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Xóa thông tin tùy chỉnh"
                      onClick={() => setCustomFields(curr => curr.filter(x => x.id !== cf.id))}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="ad-empty-action-row">
              {customFields.length === 0 && <span className="ad-empty-italic">Chưa có thông tin tùy chỉnh</span>}
              <button
                type="button"
                className="ad-outline-link-btn"
                onClick={() => setCustomFields(curr => [...curr, { id: `cf-${Date.now()}`, label: '', val: '' }])}
              >
                <Plus size={14} />
                <span>Thêm thông tin tùy chỉnh</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      <footer className="ad-footer">
        <button type="button" className="ad-btn-cancel" onClick={onClose}>Hủy</button>
        {mode === 'add' && (
          <button type="button" className="ad-btn-save-add" onClick={() => submit(true)}>
            Lưu và thêm mới
          </button>
        )}
        <button type="button" className="ad-btn-save" onClick={() => submit(false)}>
          Lưu
        </button>
      </footer>
    </div>
  )
}
