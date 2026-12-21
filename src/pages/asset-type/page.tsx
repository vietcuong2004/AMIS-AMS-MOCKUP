import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Camera, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Copy,
  Download, Ellipsis, Filter, Image as ImageIcon, Info, Maximize2, Minimize2, Pencil, Plus,
  RotateCw, Search, Settings, Trash2, Upload, X,
} from 'lucide-react'
import { initialAssetGroups, initialAssetTypes, type AssetGroupItem, type AssetTypeRow, type ManagementMode, type TrackingStatus, type WarrantyMode } from './catalog-data'
import './asset-type.css'

type ColumnKey =
  | 'code'
  | 'name'
  | 'group'
  | 'managementMode'
  | 'quantity'
  | 'unused'
  | 'inUse'
  | 'repairMaintenance'
  | 'lostDisposed'
  | 'broken'
  | 'status'

const allColumns: readonly { key: ColumnKey, label: string, numeric?: boolean }[] = [
  { key: 'code', label: 'Mã loại tài sản' },
  { key: 'name', label: 'Tên loại tài sản' },
  { key: 'group', label: 'Nhóm tài sản' },
  { key: 'managementMode', label: 'Cách quản lý' },
  { key: 'quantity', label: 'Số lượng', numeric: true },
  { key: 'unused', label: 'Chưa sử dụng', numeric: true },
  { key: 'inUse', label: 'Đang sử dụng', numeric: true },
  { key: 'repairMaintenance', label: 'Sửa chữa bảo dưỡng', numeric: true },
  { key: 'lostDisposed', label: 'Mất, hủy, thanh lý', numeric: true },
  { key: 'broken', label: 'Hỏng', numeric: true },
  { key: 'status', label: 'Trạng thái' },
]

interface AssetGroupPickerDialogProps {
  groups: AssetGroupItem[]
  selectedGroupName: string
  onSelect: (group: AssetGroupItem) => void
  onCreateGroup: (group: Omit<AssetGroupItem, 'id'>) => AssetGroupItem
  onClose: () => void
}

function AssetGroupPickerDialog({ groups, selectedGroupName, onSelect, onCreateGroup, onClose }: AssetGroupPickerDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const addDialogRef = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [maximized, setMaximized] = useState(false)
  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>({ 'grp-l': true })
  const [selectedId, setSelectedId] = useState<string>(() => groups.find(g => g.name === selectedGroupName)?.id ?? '')
  const [addOpen, setAddOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCode, setNewCode] = useState('')
  const [newParentId, setNewParentId] = useState('')
  const [addError, setAddError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  useEffect(() => {
    if (addOpen && addDialogRef.current && !addDialogRef.current.open) {
      addDialogRef.current.showModal()
    }
  }, [addOpen])

  const childrenByParent = useMemo(() => {
    const map = new Map<string, AssetGroupItem[]>()
    for (const item of groups) {
      if (item.parentId) {
        const list = map.get(item.parentId) ?? []
        list.push(item)
        map.set(item.parentId, list)
      }
    }
    return map
  }, [groups])

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q) {
      return groups
        .filter(g => g.code.toLowerCase().includes(q) || g.name.toLowerCase().includes(q) || g.parentCode.toLowerCase().includes(q))
        .map(g => ({ item: g, depth: g.parentId ? 1 : 0, hasChildren: (childrenByParent.get(g.id)?.length ?? 0) > 0 }))
    }
    const result: { item: AssetGroupItem, depth: number, hasChildren: boolean }[] = []
    for (const item of groups) {
      if (item.parentId) continue
      const kids = childrenByParent.get(item.id) ?? []
      result.push({ item, depth: 0, hasChildren: kids.length > 0 })
      if (kids.length > 0 && expandedParents[item.id]) {
        for (const child of kids) {
          result.push({ item: child, depth: 1, hasChildren: false })
        }
      }
    }
    return result
  }, [groups, query, childrenByParent, expandedParents])

  const selectedGroup = groups.find(g => g.id === selectedId)

  function handleAddGroup(event: React.FormEvent) {
    event.preventDefault()
    const tName = newName.trim()
    const tCode = newCode.trim()
    if (!tName) { setAddError('Tên nhóm tài sản không được để trống.'); return }
    if (!tCode) { setAddError('Mã nhóm tài sản không được để trống.'); return }
    if (groups.some(g => g.code.toLowerCase() === tCode.toLowerCase())) {
      setAddError(`Mã nhóm tài sản "${tCode}" đã tồn tại.`)
      return
    }
    const created = onCreateGroup({
      code: tCode,
      name: tName,
      parentCode: tCode,
      parentId: newParentId || undefined,
    })
    if (newParentId) setExpandedParents(cur => ({ ...cur, [newParentId]: true }))
    setSelectedId(created.id)
    setNewName('')
    setNewCode('')
    setNewParentId('')
    setAddError('')
    setAddOpen(false)
  }

  return (
    <dialog ref={dialogRef} className={'group-picker-dialog' + (maximized ? ' maximized' : '')} onClose={onClose}>
      <div className="dialog-head group-picker-head">
        <h2>Nhóm tài sản</h2>
        <div className="group-picker-head-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => setMaximized(v => !v)}
            aria-label={maximized ? 'Thu nhỏ' : 'Phóng to'}
            title={maximized ? 'Thu nhỏ' : 'Phóng to'}
          >
            {maximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="group-picker-toolbar">
        <label className="search group-picker-search">
          <Search size={15} />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Tìm kiếm"
            autoFocus
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Xóa tìm kiếm">
              <X size={14} />
            </button>
          )}
        </label>
        <button type="button" className="group-add-outline-btn" onClick={() => setAddOpen(true)}>
          <Plus size={15} />
          <span>Thêm mới</span>
        </button>
      </div>

      <div className="group-picker-body">
        <div className="group-picker-table-wrap">
          <table className="group-picker-table">
            <thead>
              <tr>
                <th>Mã nhóm tài sản</th>
                <th>Tên nhóm tài sản</th>
                <th>Thuộc nhóm</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="empty-table-cell">Không tìm thấy nhóm tài sản phù hợp.</td>
                </tr>
              ) : (
                visibleRows.map(({ item, depth, hasChildren }) => {
                  const isExpanded = Boolean(expandedParents[item.id])
                  const isSelected = selectedId === item.id
                  return (
                    <tr
                      key={item.id}
                      className={isSelected ? 'selected' : undefined}
                      onClick={() => setSelectedId(item.id)}
                      onDoubleClick={() => { onSelect(item); onClose() }}
                    >
                      <td>
                        <div className={'tree-code-cell' + (depth > 0 ? ' child' : '')}>
                          {hasChildren ? (
                            <button
                              type="button"
                              className="tree-toggle-btn"
                              aria-label={isExpanded ? 'Thu gọn' : 'Mở rộng'}
                              onClick={e => {
                                e.stopPropagation()
                                setExpandedParents(cur => ({ ...cur, [item.id]: !cur[item.id] }))
                              }}
                            >
                              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                          ) : (
                            <span className="tree-toggle-spacer" />
                          )}
                          <span>{item.code}</span>
                        </div>
                      </td>
                      <td>{item.name}</td>
                      <td>{item.parentCode}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="group-picker-count">
          Tổng số bản ghi: <strong>{query.trim() ? visibleRows.length : groups.length}</strong>
        </div>
      </div>

      <div className="dialog-actions">
        <button type="button" className="button" onClick={onClose}>Hủy</button>
        <button
          type="button"
          className="button primary"
          disabled={!selectedGroup}
          onClick={() => {
            if (selectedGroup) {
              onSelect(selectedGroup)
              onClose()
            }
          }}
        >
          Chọn
        </button>
      </div>

      {addOpen && (
        <dialog ref={addDialogRef} className="confirm-dialog" onClose={() => setAddOpen(false)}>
          <div className="dialog-head">
            <div><h2>Thêm mới nhóm tài sản</h2></div>
            <button type="button" className="icon-button" onClick={() => setAddOpen(false)} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleAddGroup}>
            <div className="dialog-body fields">
              <label className="span-two">
                <span>Tên nhóm tài sản <em className="req-star">*</em></span>
                <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="VD: Thiết bị văn phòng" autoFocus />
              </label>
              <label>
                <span>Mã nhóm tài sản <em className="req-star">*</em></span>
                <input value={newCode} onChange={e => setNewCode(e.target.value)} placeholder="VD: TBVP" />
              </label>
              <label>
                <span>Thuộc nhóm</span>
                <select value={newParentId} onChange={e => setNewParentId(e.target.value)}>
                  <option value="">-- Nhóm gốc --</option>
                  {groups.filter(g => !g.parentId).map(g => (
                    <option key={g.id} value={g.id}>{g.code} - {g.name}</option>
                  ))}
                </select>
              </label>
              {addError && <p className="form-error span-two" role="alert">{addError}</p>}
            </div>
            <div className="dialog-actions">
              <button type="button" className="button" onClick={() => setAddOpen(false)}>Hủy</button>
              <button type="submit" className="button primary">Lưu</button>
            </div>
          </form>
        </dialog>
      )}
    </dialog>
  )
}

interface AssetTypeDialogProps {
  mode: 'create' | 'edit' | 'duplicate'
  initial?: AssetTypeRow
  groups: AssetGroupItem[]
  existingCodes: Set<string>
  onCreateGroup: (group: Omit<AssetGroupItem, 'id'>) => AssetGroupItem
  onSave: (row: Omit<AssetTypeRow, 'id'>, keepOpen: boolean) => void
  onClose: () => void
}

function AssetTypeDialog({ mode, initial, groups, existingCodes, onCreateGroup, onSave, onClose }: AssetTypeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(initial?.name ?? '')
  const [code, setCode] = useState(mode === 'duplicate' && initial ? initial.code + '_COPY' : initial?.code ?? '')
  const [group, setGroup] = useState(initial?.group ?? '')
  const [note, setNote] = useState(initial?.note ?? '')
  const [managementMode, setManagementMode] = useState<ManagementMode>(initial?.managementMode ?? 'Quản lý theo mã')
  const [isCarAsset, setIsCarAsset] = useState(Boolean(initial?.isCarAsset))
  const [warrantyMode, setWarrantyMode] = useState<WarrantyMode>(initial?.warrantyMode ?? 'Được bảo hành')
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '')
  const [inactive, setInactive] = useState(initial?.status === 'Ngừng sử dụng')
  const [groupPickerOpen, setGroupPickerOpen] = useState(false)
  const [saveMenuOpen, setSaveMenuOpen] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  function submit(keepOpen: boolean) {
    const trimmedName = name.trim()
    const trimmedCode = code.trim()
    if (!trimmedName) { setError('Tên loại tài sản không được để trống.'); return }
    if (!trimmedCode) { setError('Mã loại tài sản không được để trống.'); return }
    if (!group) { setError('Nhóm tài sản không được để trống.'); return }
    const normalizedCode = trimmedCode.toUpperCase()
    const isSameOriginal = mode === 'edit' && initial && initial.code.toUpperCase() === normalizedCode
    if (!isSameOriginal && existingCodes.has(normalizedCode)) {
      setError(`Mã loại tài sản "${trimmedCode}" đã tồn tại.`)
      return
    }
    setError('')
    onSave(
      {
        code: trimmedCode,
        name: trimmedName,
        group,
        managementMode,
        isCarAsset: managementMode === 'Quản lý theo mã' ? isCarAsset : undefined,
        warrantyMode: managementMode === 'Quản lý theo số lượng' ? warrantyMode : undefined,
        imageUrl: imageUrl || undefined,
        quantity: mode === 'edit' && initial ? initial.quantity : 0,
        unused: mode === 'edit' && initial ? initial.unused : 0,
        inUse: mode === 'edit' && initial ? initial.inUse : 0,
        repairMaintenance: mode === 'edit' && initial ? initial.repairMaintenance : 0,
        lostDisposed: mode === 'edit' && initial ? initial.lostDisposed : 0,
        broken: mode === 'edit' && initial ? initial.broken : 0,
        status: mode === 'edit' && inactive ? 'Ngừng sử dụng' : 'Đang theo dõi',
        note: note.trim() || undefined,
      },
      keepOpen,
    )
    if (keepOpen) {
      setName('')
      setCode('')
      setNote('')
      setImageUrl('')
      setIsCarAsset(false)
      setInactive(false)
    }
  }

  return (
    <dialog ref={dialogRef} className="asset-type-dialog" onClose={onClose}>
      <div className="dialog-head asset-type-dialog-head">
        <h2>{mode === 'edit' ? 'Sửa loại tài sản' : 'Thêm mới loại tài sản'}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>
      </div>
      <form
        onSubmit={event => {
          event.preventDefault()
          submit(false)
        }}
      >
        <div className="dialog-body asset-type-form-body">
          {/* Top split: Name + Code on left, Photo upload box on right */}
          <div className="at-top-grid">
            <div className="at-top-fields">
              <div className="at-form-row">
                <label htmlFor="at-name">Tên loại tài sản <em className="req-star">*</em></label>
                <input
                  id="at-name"
                  className="at-input"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="at-form-row">
                <label htmlFor="at-code">Mã loại tài sản <em className="req-star">*</em></label>
                <input
                  id="at-code"
                  className="at-input"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                />
              </div>
            </div>

            <div className="at-image-box">
              {imageUrl ? (
                <img src={imageUrl} alt="Ảnh loại tài sản" className="at-image-preview" />
              ) : (
                <ImageIcon size={26} className="at-image-placeholder" />
              )}
              <button
                type="button"
                className="at-camera-btn"
                title="Chọn ảnh đại diện"
                aria-label="Chọn ảnh đại diện"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={14} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleImageChange}
              />
            </div>
          </div>

          {/* Nhóm tài sản with combo + 3-dots ellipsis button */}
          <div className="at-form-row">
            <label htmlFor="at-group">Nhóm tài sản <em className="req-star">*</em></label>
            <div className="at-combo-ellipsis">
              <div className="at-select-wrap">
                <select id="at-group" value={group} onChange={e => setGroup(e.target.value)}>
                  <option value="" />
                  {groups.map(opt => (
                    <option key={opt.id} value={opt.name}>{opt.name}</option>
                  ))}
                </select>
                <ChevronDown size={15} className="at-select-caret" />
              </div>
              <button
                type="button"
                className="at-ellipsis-btn"
                title="Chọn hoặc thêm mới nhóm tài sản"
                aria-label="Mở danh sách Nhóm tài sản"
                onClick={() => setGroupPickerOpen(true)}
              >
                <Ellipsis size={16} />
              </button>
            </div>
          </div>

          {/* Ghi chú */}
          <div className="at-form-row align-top">
            <label htmlFor="at-note">Ghi chú</label>
            <textarea
              id="at-note"
              className="at-textarea"
              rows={4}
              value={note}
              onChange={e => setNote(e.target.value)}
            />
          </div>

          {/* Cách quản lý */}
          <div className="at-form-row">
            <span className="at-label">Cách quản lý</span>
            <div className="at-radio-pair">
              <label className="at-radio-item">
                <input
                  type="radio"
                  name="managementMode"
                  checked={managementMode === 'Quản lý theo mã'}
                  onChange={() => setManagementMode('Quản lý theo mã')}
                />
                <span>Quản lý theo mã</span>
              </label>
              <label className="at-radio-item">
                <input
                  type="radio"
                  name="managementMode"
                  checked={managementMode === 'Quản lý theo số lượng'}
                  onChange={() => setManagementMode('Quản lý theo số lượng')}
                />
                <span>Quản lý theo số lượng</span>
              </label>
            </div>
          </div>

          {/* Conditional row based on Cách quản lý */}
          {managementMode === 'Quản lý theo mã' ? (
            <div className="at-form-row">
              <span className="at-label" />
              <div className="at-checkbox-info">
                <label className="at-check-item">
                  <input
                    type="checkbox"
                    checked={isCarAsset}
                    onChange={e => setIsCarAsset(e.target.checked)}
                  />
                  <span>Quản lý các tài sản là ô tô</span>
                </label>
                <span
                  className="at-info-tip"
                  title="Tích chọn để theo dõi thêm thông tin ô tô (biển số, số chỗ, bảo dưỡng, phân xe)."
                >
                  <Info size={15} />
                </span>
              </div>
            </div>
          ) : (
            <div className="at-form-row">
              <span className="at-label">Bảo hành</span>
              <div className="at-radio-pair">
                <label className="at-radio-item">
                  <input
                    type="radio"
                    name="warrantyMode"
                    checked={warrantyMode === 'Được bảo hành'}
                    onChange={() => setWarrantyMode('Được bảo hành')}
                  />
                  <span>Được bảo hành</span>
                </label>
                <label className="at-radio-item">
                  <input
                    type="radio"
                    name="warrantyMode"
                    checked={warrantyMode === 'Không có bảo hành'}
                    onChange={() => setWarrantyMode('Không có bảo hành')}
                  />
                  <span>Không có bảo hành</span>
                </label>
              </div>
            </div>
          )}

          {mode === 'edit' && (
            <div className="at-form-row">
              <span className="at-label" />
              <label className="at-check-item">
                <input type="checkbox" checked={inactive} onChange={e => setInactive(e.target.checked)} />
                <span>Ngừng sử dụng</span>
              </label>
            </div>
          )}

          {error && <p className="form-error" role="alert">{error}</p>}
        </div>

        <div className="dialog-actions asset-type-dialog-foot">
          <button type="button" className="button at-cancel-btn" onClick={onClose}>Hủy</button>
          {mode !== 'edit' && (
            <div className="split-outline">
              <button type="button" className="split-outline-main" onClick={() => submit(true)}>
                Lưu và thêm mới
              </button>
              <button
                type="button"
                className="split-outline-caret"
                aria-label="Tùy chọn lưu"
                aria-expanded={saveMenuOpen}
                onClick={() => setSaveMenuOpen(v => !v)}
              >
                <ChevronDown size={15} />
              </button>
              {saveMenuOpen && (
                <div className="split-primary-menu">
                  <button type="button" onClick={() => { setSaveMenuOpen(false); submit(true) }}>
                    Lưu và thêm mới
                  </button>
                  <button type="button" onClick={() => { setSaveMenuOpen(false); submit(false) }}>
                    Lưu và đóng
                  </button>
                </div>
              )}
            </div>
          )}
          <button type="submit" className="button primary at-save-btn">Lưu</button>
        </div>
      </form>

      {groupPickerOpen && (
        <AssetGroupPickerDialog
          groups={groups}
          selectedGroupName={group}
          onSelect={picked => setGroup(picked.name)}
          onCreateGroup={onCreateGroup}
          onClose={() => setGroupPickerOpen(false)}
        />
      )}
    </dialog>
  )
}

export function AssetTypePage() {
  const [rows, setRows] = useState<AssetTypeRow[]>(initialAssetTypes)
  const [groups, setGroups] = useState<AssetGroupItem[]>(initialAssetGroups)
  const [search, setSearch] = useState('')
  const [activeRowId, setActiveRowId] = useState<string>('at-1')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [groupFilter, setGroupFilter] = useState('all')
  const [modeFilter, setModeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [visibleCols, setVisibleCols] = useState<Record<ColumnKey, boolean>>(() =>
    Object.fromEntries(allColumns.map(c => [c.key, true])) as Record<ColumnKey, boolean>,
  )
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit' | 'duplicate', row?: AssetTypeRow } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<AssetTypeRow[] | null>(null)
  const [notice, setNotice] = useState('')

  const confirmDialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (confirmDelete && confirmDialogRef.current && !confirmDialogRef.current.open) {
      confirmDialogRef.current.showModal()
    }
  }, [confirmDelete])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter(row => {
      if (q && !row.code.toLowerCase().includes(q) && !row.name.toLowerCase().includes(q) && !row.group.toLowerCase().includes(q)) {
        return false
      }
      if (groupFilter !== 'all' && row.group !== groupFilter) return false
      if (modeFilter !== 'all' && row.managementMode !== modeFilter) return false
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      return true
    })
  }, [rows, search, groupFilter, modeFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const startIndex = (safePage - 1) * pageSize
  const pageRows = filteredRows.slice(startIndex, startIndex + pageSize)
  const rangeStart = filteredRows.length === 0 ? 0 : startIndex + 1
  const rangeEnd = Math.min(filteredRows.length, startIndex + pageSize)

  const existingCodes = useMemo(() => new Set(rows.map(r => r.code.toUpperCase())), [rows])
  const hasActiveFilter = groupFilter !== 'all' || modeFilter !== 'all' || statusFilter !== 'all'
  const allPageSelected = pageRows.length > 0 && pageRows.every(r => selectedIds.has(r.id))
  const activeColumns = allColumns.filter(col => visibleCols[col.key])

  function toggleSelectAllPage() {
    setSelectedIds(current => {
      const next = new Set(current)
      if (allPageSelected) {
        for (const r of pageRows) next.delete(r.id)
      } else {
        for (const r of pageRows) next.add(r.id)
      }
      return next
    })
  }

  function toggleRowSelect(id: string) {
    setSelectedIds(current => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleSave(data: Omit<AssetTypeRow, 'id'>, keepOpen: boolean) {
    if (dialogState?.mode === 'edit' && dialogState.row) {
      const editId = dialogState.row.id
      setRows(current => current.map(item => (item.id === editId ? { ...data, id: editId } : item)))
      setNotice(`Đã cập nhật loại tài sản "${data.name}".`)
      setDialogState(null)
    } else {
      const created: AssetTypeRow = { ...data, id: 'at-' + Date.now() }
      setRows(current => [created, ...current])
      setActiveRowId(created.id)
      setPage(1)
      setNotice(`Đã thêm loại tài sản "${data.name}".`)
      if (!keepOpen) setDialogState(null)
    }
  }

  function executeDelete() {
    if (!confirmDelete) return
    const ids = new Set(confirmDelete.map(r => r.id))
    setRows(current => current.filter(r => !ids.has(r.id)))
    setSelectedIds(current => {
      const next = new Set(current)
      for (const id of ids) next.delete(id)
      return next
    })
    setNotice(confirmDelete.length === 1 ? `Đã xóa loại tài sản "${confirmDelete[0].name}".` : `Đã xóa ${confirmDelete.length} loại tài sản.`)
    setConfirmDelete(null)
  }

  function exportCsv() {
    const header = activeColumns.map(c => c.label).join(',')
    const body = filteredRows.map(row =>
      activeColumns.map(col => `"${String(row[col.key]).replace(/"/g, '""')}"`).join(','),
    ).join('\n')
    const blob = new Blob(['\uFEFF' + header + '\n' + body], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'loai-tai-san.csv'
    link.click()
    URL.revokeObjectURL(url)
    setNotice(`Đã xuất ${filteredRows.length} dòng ra tệp loai-tai-san.csv.`)
  }

  return (
    <div className="asset-type-page">
      <div className="asset-type-head">
        <h1>Loại tài sản</h1>
        <div className="split-primary">
          <button
            type="button"
            className="split-primary-main"
            onClick={() => { setAddMenuOpen(false); setDialogState({ mode: 'create' }) }}
          >
            <Plus size={16} />
            <span>Thêm loại tài sản</span>
          </button>
          <button
            type="button"
            className="split-primary-caret"
            aria-label="Thêm tùy chọn"
            aria-expanded={addMenuOpen}
            onClick={() => setAddMenuOpen(v => !v)}
          >
            <ChevronDown size={15} />
          </button>
          {addMenuOpen && (
            <div className="split-primary-menu">
              <button
                type="button"
                onClick={() => {
                  setAddMenuOpen(false)
                  setNotice('Chức năng nhập khẩu loại tài sản từ Excel sẵn sàng.')
                }}
              >
                <Upload size={14} />
                <span>Nhập khẩu từ Excel</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <section className="asset-type-card" aria-label="Danh sách loại tài sản">
        <div className="asset-type-toolbar">
          <div className="asset-type-toolbar-left">
            <label className="search asset-type-search">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                placeholder="Nhập mã, tên loại tài sản để tìm kiếm"
                aria-label="Tìm kiếm loại tài sản"
              />
              {search && (
                <button type="button" onClick={() => { setSearch(''); setPage(1) }} aria-label="Xóa tìm kiếm">
                  <X size={14} />
                </button>
              )}
            </label>

            {selectedIds.size > 0 && (
              <div className="bulk-bar">
                <span>Đã chọn <strong>{selectedIds.size}</strong></span>
                <button type="button" className="bulk-clear-btn" onClick={() => setSelectedIds(new Set())}>Bỏ chọn</button>
                <button
                  type="button"
                  className="bulk-delete-btn"
                  onClick={() => setConfirmDelete(rows.filter(r => selectedIds.has(r.id)))}
                >
                  <Trash2 size={13} />
                  <span>Xóa</span>
                </button>
              </div>
            )}
          </div>

          <div className="asset-type-toolbar-right">
            <button
              type="button"
              className="tool-square-btn"
              title="Nạp lại dữ liệu"
              aria-label="Nạp lại dữ liệu"
              onClick={() => setNotice('Đã nạp lại danh sách Loại tài sản.')}
            >
              <RotateCw size={15} />
            </button>

            <button
              type="button"
              className={'tool-square-btn' + (filterOpen || hasActiveFilter ? ' active' : '')}
              title="Bộ lọc"
              aria-label="Bộ lọc"
              aria-expanded={filterOpen}
              onClick={() => { setFilterOpen(v => !v); setColumnsOpen(false) }}
            >
              <Filter size={15} />
              {hasActiveFilter && <span className="filter-dot" />}
            </button>

            <button
              type="button"
              className="tool-square-btn"
              title="Xuất khẩu"
              aria-label="Xuất khẩu"
              onClick={exportCsv}
            >
              <Download size={15} />
            </button>

            <button
              type="button"
              className={'tool-square-btn' + (columnsOpen ? ' active' : '')}
              title="Tùy chỉnh cột"
              aria-label="Tùy chỉnh cột"
              aria-expanded={columnsOpen}
              onClick={() => { setColumnsOpen(v => !v); setFilterOpen(false) }}
            >
              <Settings size={15} />
            </button>
          </div>

          {filterOpen && (
            <div className="toolbar-popover">
              <div className="toolbar-popover-head">
                <span>Lọc loại tài sản</span>
                <button type="button" className="icon-button" onClick={() => setFilterOpen(false)} aria-label="Đóng">
                  <X size={16} />
                </button>
              </div>
              <div className="toolbar-popover-body">
                <label>
                  <span>Nhóm tài sản</span>
                  <select value={groupFilter} onChange={e => { setGroupFilter(e.target.value); setPage(1) }}>
                    <option value="all">Tất cả</option>
                    {groups.map(opt => <option key={opt.id} value={opt.name}>{opt.name}</option>)}
                  </select>
                </label>
                <label>
                  <span>Cách quản lý</span>
                  <select value={modeFilter} onChange={e => { setModeFilter(e.target.value); setPage(1) }}>
                    <option value="all">Tất cả</option>
                    <option value="Quản lý theo mã">Quản lý theo mã</option>
                    <option value="Quản lý theo số lượng">Quản lý theo số lượng</option>
                  </select>
                </label>
                <label>
                  <span>Trạng thái</span>
                  <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
                    <option value="all">Tất cả</option>
                    <option value="Đang theo dõi">Đang theo dõi</option>
                    <option value="Ngừng sử dụng">Ngừng sử dụng</option>
                  </select>
                </label>
              </div>
              <div className="toolbar-popover-foot">
                <button
                  type="button"
                  className="button"
                  onClick={() => { setGroupFilter('all'); setModeFilter('all'); setStatusFilter('all'); setPage(1) }}
                >
                  Bỏ lọc
                </button>
                <button type="button" className="button primary" onClick={() => setFilterOpen(false)}>Áp dụng</button>
              </div>
            </div>
          )}

          {columnsOpen && (
            <div className="toolbar-popover">
              <div className="toolbar-popover-head">
                <span>Tùy chỉnh cột hiển thị</span>
                <button type="button" className="icon-button" onClick={() => setColumnsOpen(false)} aria-label="Đóng">
                  <X size={16} />
                </button>
              </div>
              <div className="toolbar-popover-body">
                {allColumns.map(col => (
                  <label key={col.key} className="col-toggle-row">
                    <input
                      type="checkbox"
                      checked={visibleCols[col.key]}
                      disabled={col.key === 'code' || col.key === 'name'}
                      onChange={() => setVisibleCols(cur => ({ ...cur, [col.key]: !cur[col.key] }))}
                    />
                    <span>{col.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="asset-type-table-wrap">
          <table className="asset-type-table">
            <thead>
              <tr>
                <th className="col-check">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleSelectAllPage}
                    aria-label="Chọn tất cả dòng trên trang"
                  />
                </th>
                {activeColumns.map(col => (
                  <th key={col.key} className={col.numeric ? 'num' : undefined}>{col.label}</th>
                ))}
                <th className="col-actions" aria-label="Thao tác" />
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={activeColumns.length + 2} className="empty-table-cell">
                    Không tìm thấy loại tài sản phù hợp.
                  </td>
                </tr>
              ) : (
                pageRows.map(row => {
                  const isHighlighted = activeRowId === row.id || selectedIds.has(row.id)
                  return (
                    <tr
                      key={row.id}
                      className={isHighlighted ? 'selected' : undefined}
                      onClick={() => setActiveRowId(row.id)}
                    >
                      <td className="col-check" onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(row.id)}
                          onChange={() => toggleRowSelect(row.id)}
                          aria-label={`Chọn ${row.name}`}
                        />
                      </td>
                      {activeColumns.map(col => (
                        <td
                          key={col.key}
                          className={
                            (col.numeric ? 'num' : '') +
                            (col.key === 'status' && row.status === 'Ngừng sử dụng' ? ' status-inactive' : '')
                          }
                          title={String(row[col.key])}
                        >
                          {row[col.key]}
                        </td>
                      ))}
                      <td className="col-actions" onClick={e => e.stopPropagation()}>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="row-act-btn"
                            title="Sửa"
                            aria-label={`Sửa ${row.name}`}
                            onClick={() => setDialogState({ mode: 'edit', row })}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="row-act-btn"
                            title="Nhân bản"
                            aria-label={`Nhân bản ${row.name}`}
                            onClick={() => setDialogState({ mode: 'duplicate', row })}
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            type="button"
                            className="row-act-btn danger"
                            title="Xóa"
                            aria-label={`Xóa ${row.name}`}
                            onClick={() => setConfirmDelete([row])}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <footer className="asset-type-footer">
          <div>
            Tổng số: <strong>{filteredRows.length}</strong>
          </div>
          <div className="pagination-controls">
            <label className="page-size-select">
              <span>Số dòng/trang</span>
              <select
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1) }}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>
            <span className="page-range">{rangeStart} - {rangeEnd}</span>
            <div className="page-nav-btns">
              <button type="button" className="page-nav-btn" disabled={safePage <= 1} onClick={() => setPage(1)} aria-label="Trang đầu">
                <ChevronsLeft size={15} />
              </button>
              <button type="button" className="page-nav-btn" disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} aria-label="Trang trước">
                <ChevronLeft size={15} />
              </button>
              <button type="button" className="page-nav-btn" disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} aria-label="Trang sau">
                <ChevronRight size={15} />
              </button>
              <button type="button" className="page-nav-btn" disabled={safePage >= totalPages} onClick={() => setPage(totalPages)} aria-label="Trang cuối">
                <ChevronsRight size={15} />
              </button>
            </div>
          </div>
        </footer>
      </section>

      {dialogState && (
        <AssetTypeDialog
          mode={dialogState.mode}
          initial={dialogState.row}
          groups={groups}
          existingCodes={existingCodes}
          onCreateGroup={data => {
            const created: AssetGroupItem = { ...data, id: 'grp-' + Date.now() }
            setGroups(current => [...current, created])
            return created
          }}
          onSave={handleSave}
          onClose={() => setDialogState(null)}
        />
      )}

      {confirmDelete && (
        <dialog ref={confirmDialogRef} className="confirm-dialog" onClose={() => setConfirmDelete(null)}>
          <div className="dialog-head">
            <div>
              <h2>Xác nhận xóa</h2>
            </div>
            <button type="button" className="icon-button" onClick={() => setConfirmDelete(null)} aria-label="Đóng">
              <X size={18} />
            </button>
          </div>
          <div className="dialog-body">
            <p>
              {confirmDelete.length === 1
                ? <>Bạn có chắc chắn muốn xóa loại tài sản <strong>{confirmDelete[0].name}</strong> ({confirmDelete[0].code}) không?</>
                : <>Bạn có chắc chắn muốn xóa <strong>{confirmDelete.length}</strong> loại tài sản đã chọn không?</>}
            </p>
          </div>
          <div className="dialog-actions">
            <button type="button" className="button" onClick={() => setConfirmDelete(null)}>Không</button>
            <button type="button" className="button danger" onClick={executeDelete}>Có</button>
          </div>
        </dialog>
      )}

      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Đóng thông báo"><X size={15} /></button>
        </div>
      )}
    </div>
  )
}
