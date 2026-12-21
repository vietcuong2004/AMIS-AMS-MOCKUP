import { initialAssets, type AssetRecord } from '../asset/asset-list-data'
import type { AuditRecord } from './audit-data'

export const sources = ['web', 'mobile', 'system', 'import'] as const
export type LogSource = typeof sources[number]
export type LogAction = 'check' | 'edit' | 'autoFill' | 'import' | 'complete' | 'cancel' | 'reaudit' | 'reset'
export const operators = {
  admin: { employee: 'Nguyễn Vân Anh', account: 'admin.qlts' },
  leader: { employee: 'Trần Minh Anh', account: 'minhanh.hcth' },
  member: { employee: 'Lê Hoàng Nam', account: 'hoangnam.kk' },
}
export type AuditRole = keyof typeof operators

export const quantityFields = ['unused', 'good', 'broken', 'liquidation', 'lost'] as const
export const countFields = ['quantity', ...quantityFields] as const
type Reference = { id: string, code: string, name: string }

export interface Actual {
  quantity: number
  unused: number
  good: number
  broken: number
  liquidation: number
  lost: number
  quality: string
  location: Reference | null
  allocation: string
  employee: Reference | null
  unit: Reference | null
  representative: Reference | null
  note: string
  checked: boolean
}

export interface Change {
  field: keyof Actual
  before: Actual[keyof Actual]
  after: Actual[keyof Actual]
}

export interface AssetChange {
  asset: AssetRecord
  changes: Change[]
}

export interface LogEntry {
  id: string
  at: string
  clientDate?: string
  operator: AuditRole
  source: LogSource
  action: LogAction
  asset?: AssetRecord
  changes?: Change[]
  affected?: AssetChange[]
  note?: string
}

export type Results = Record<string, Actual>
export interface AuditSession {
  results: Results
  entries: LogEntry[]
}

export const auditAssets = initialAssets.slice(0, 8)
export function assetsForAudit(record: AuditRecord) {
  const ids = record.preparedAssetIds ?? record.schedule?.assetIds
  return ids ? initialAssets.filter(asset => ids.includes(asset.id)) : auditAssets
}

const demoDirectories = {
  location: ['Kho tổng công ty', 'Văn phòng Hà Nội', 'Phòng 301', ...initialAssets.map(asset => asset.location)],
  employee: initialAssets.map(asset => asset.employeeUser),
  unit: initialAssets.map(asset => asset.workUnit),
  representative: initialAssets.map(asset => asset.representative),
}

export const references = Object.fromEntries(Object.entries(demoDirectories).map(([field, names]) => [
  field, [...new Set(names.filter(name => name && name !== '-'))].map((name, index) => {
    const code = field.slice(0, 3).toUpperCase() + '-' + String(index + 1).padStart(2, '0')
    return { id: code, code, name }
  }),
])) as Record<keyof typeof demoDirectories, Reference[]>

function assetReference(field: keyof typeof references, name: string) {
  return references[field].find(item => item.name === name) ?? null
}

export const blankActual: Actual = {
  quantity: 0, unused: 0, good: 0, broken: 0, liquidation: 0, lost: 0, quality: '',
  location: null, allocation: '', employee: null, unit: null, representative: null, note: '', checked: false,
}

export function bookActual(asset: AssetRecord): Actual {
  return {
    ...blankActual, quantity: asset.quantity,
    unused: asset.status === 'Chưa sử dụng' ? asset.quantity : 0,
    good: asset.status === 'Đang sử dụng' ? asset.quantity : 0,
    broken: asset.status === 'Đã hỏng' ? asset.quantity : 0,
    liquidation: asset.status === 'Đã thanh lý' ? asset.quantity : 0,
    location: assetReference('location', asset.location),
    allocation: asset.usageTarget === '-' ? '' : asset.usageTarget,
    employee: assetReference('employee', asset.employeeUser),
    unit: assetReference('unit', asset.workUnit),
    representative: assetReference('representative', asset.representative),
    checked: true,
  }
}

export function changesBetween(before: Actual, after: Actual): Change[] {
  return (Object.keys(blankActual) as (keyof Actual)[])
    .filter(field => JSON.stringify(before[field]) !== JSON.stringify(after[field]))
    .map(field => ({ field, before: before[field], after: after[field] }))
}

export function isoDate(value: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value)
  return match ? `${match[3]}-${match[2]}-${match[1]}` : ''
}

export function localDate(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(date)
}

export function currentTimestamp() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).format(new Date()).replace(' ', 'T')
}

export function formatTimestamp(value: string) {
  const [day, time] = value.split('T')
  return `${day.split('-').reverse().join('/')} ${time}`
}

export function makeEntry(operator: AuditRole, action: LogAction, source: LogSource = 'web'): LogEntry {
  return { id: crypto.randomUUID(), at: currentTimestamp(), operator, action, source }
}

export function seedSession(record: AuditRecord): AuditSession {
  if (!['audit-1', 'audit-2', 'audit-7', 'audit-8'].includes(record.id)) return { entries: [], results: {} }
  const day = isoDate(record.toDate)
  const [first, second, third, ...rest] = auditAssets
  const completed = record.status === 'Đã kiểm kê'
  const results: Results = {}
  const entries: LogEntry[] = []
  const add = (entry: Omit<LogEntry, 'id' | 'at'>, time: string) => {
    entries.unshift({ ...entry, at: day + 'T' + time, id: record.id + ':' + entries.length })
  }
  const details = (asset: AssetRecord, next: Actual) => {
    const changes = changesBetween(results[asset.id] ?? blankActual, next)
    results[asset.id] = next
    return { asset, changes }
  }

  const firstActual = bookActual(first)
  add({ operator: 'leader', source: 'web', action: 'check', ...details(first, firstActual) }, '08:23:10')
  add({
    operator: 'member', source: 'mobile', action: 'check', clientDate: day + 'T08:20:03',
    ...details(second, { ...bookActual(second), location: references.location[1] }),
  }, '08:41:55')
  add({
    operator: 'leader', source: 'web', action: 'edit',
    ...details(first, { ...firstActual, location: references.location[2], note: 'Đã đối chiếu hiện trạng thực tế.' }),
  }, '09:08:26')
  add({
    operator: 'leader', source: 'import', action: 'import', affected: [details(third, bookActual(third))],
    note: 'Ket_qua_kiem_ke.xlsx',
  }, '09:22:47')
  if (record.id === 'audit-8') {
    for (let index = 0; index < 18; index++) {
      const asset = [first, second, third][index % 3]
      const next = { ...results[asset.id], note: `Đối chiếu thực tế lần ${index + 1}.` }
      add({ operator: index % 2 ? 'leader' : 'admin', source: 'web', action: 'edit', ...details(asset, next) },
        `09:${24 + index}:00`)
    }
  }
  if (completed) {
    add({ operator: 'admin', source: 'system', action: 'autoFill', affected: rest.map(asset => details(asset, bookActual(asset))) }, '09:45:00')
    add({ operator: 'admin', source: 'web', action: 'complete' }, '09:45:01')
  }
  return { entries, results }
}

export type AuditCommand =
  | { type: 'save', assetId: string, actual: Actual }
  | { type: 'saveRows', results: Results }
  | { type: 'import', assets: string[] }
  | { type: 'complete', matchBook: boolean }
  | { type: 'cancel', reason: string }
  | { type: 'reaudit' }

export function applyAuditCommand(record: AuditRecord, session: AuditSession, role: AuditRole, command: AuditCommand) {
  const { type } = command
  const assets = assetsForAudit(record)
  const results = { ...session.results }
  const entries = [...session.entries]
  let status = record.status
  const closed = status === 'Đã kiểm kê' || status === 'Đã hủy'
  if (closed !== (type === 'reaudit')) return { record, session }

  function change(asset: AssetRecord, next: Actual): AssetChange {
    const changes = changesBetween(results[asset.id] ?? blankActual, next)
    results[asset.id] = next
    return { asset, changes }
  }

  if (type === 'save' || type === 'saveRows') {
    const updated = type === 'save' ? { [command.assetId]: command.actual } : command.results
    let saved = false
    for (const asset of assets) {
      const actual = updated[asset.id]
      if (!actual) continue
      const action = results[asset.id]?.checked ? 'edit' : 'check'
      const detail = change(asset, actual)
      if (detail.changes.length) {
        entries.unshift({ ...makeEntry(role, action), ...detail })
        saved = true
      }
    }
    if (!saved) return { record, session }
    status = 'Đang kiểm kê'
  } else if (type === 'import') {
    const affected = assets.filter(asset => command.assets.includes(asset.id))
      .map(asset => change(asset, bookActual(asset))).filter(detail => detail.changes.length)
    if (affected.length) entries.unshift({ ...makeEntry(role, 'import', 'import'), affected, note: 'Ket_qua_kiem_ke.xlsx' })
    status = 'Đang kiểm kê'
  } else if (type === 'complete') {
    if (command.matchBook) {
      const affected = assets.filter(asset => !results[asset.id]?.checked).map(asset => change(asset, bookActual(asset)))
      if (affected.length) entries.unshift({ ...makeEntry(role, 'autoFill', 'system'), affected })
    }
    entries.unshift(makeEntry(role, 'complete'))
    status = 'Đã kiểm kê'
  } else if (type === 'cancel') {
    entries.unshift({ ...makeEntry(role, 'cancel'), note: command.reason })
    status = 'Đã hủy'
  } else {
    entries.unshift(makeEntry(role, 'reaudit'))
    status = 'Đang kiểm kê'
  }

  const checked = Object.values(results).filter(result => result.checked).length
  const progress = status === 'Đã kiểm kê' ? 100 : Math.round(100 * checked / Math.max(1, assets.length))
  return { record: { ...record, status, progress }, session: { results, entries } }
}
