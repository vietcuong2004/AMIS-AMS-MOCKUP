import type { AuditCopyKey } from './audit-copy'
import { quantityFields, references, type Actual } from './operation-log-data'

type QuantityField = typeof quantityFields[number]
type ReferenceField = keyof typeof references
type TextField = 'quality' | 'allocation' | 'note'

export type ResultField = QuantityField | ReferenceField | TextField

export type ResultColumn = {
  id: AuditCopyKey
  label?: AuditCopyKey
  field?: ResultField
  numeric?: 'quantity' | QuantityField
  value: (actual: Actual) => string
}

export const resultColumns: ResultColumn[] = [
  { id: 'quantity', label: 'totalQuantity', numeric: 'quantity', value: actual => String(actual.quantity) },
  { id: 'actualUnused', field: 'unused', numeric: 'unused', value: actual => String(actual.unused) },
  { id: 'good', label: 'inUse', field: 'good', numeric: 'good', value: actual => String(actual.good) },
  { id: 'broken', label: 'damaged', field: 'broken', numeric: 'broken', value: actual => String(actual.broken) },
  { id: 'liquidation', label: 'disposal', field: 'liquidation', numeric: 'liquidation', value: actual => String(actual.liquidation) },
  { id: 'lost', field: 'lost', numeric: 'lost', value: actual => String(actual.lost) },
  { id: 'quality', field: 'quality', value: actual => actual.quality },
  { id: 'actualLocationCode', value: actual => actual.location?.code ?? '' },
  { id: 'location', label: 'assetLocation', field: 'location', value: actual => actual.location?.name ?? '' },
  { id: 'actualAllocation', label: 'allocation', field: 'allocation', value: actual => actual.allocation },
  { id: 'actualEmployee', label: 'employee', field: 'employee', value: actual => actual.employee?.name ?? '' },
  { id: 'unit', field: 'unit', value: actual => actual.unit?.name ?? '' },
  { id: 'actualRepresentative', label: 'representative', field: 'representative', value: actual => actual.representative?.name ?? '' },
  { id: 'note', field: 'note', value: actual => actual.note },
]

function isQuantityField(field: ResultField): field is QuantityField {
  return quantityFields.some(key => key === field)
}

function isReferenceField(field: ResultField): field is ReferenceField {
  return Object.hasOwn(references, field)
}

export function AuditResultCell({ field, actual, label, form, onFocus, onChange }: {
  field: ResultField
  actual: Actual
  label: string
  form: string
  onFocus: () => void
  onChange: (actual: Actual) => void
}) {
  const props = { className: 'audit-grid-input', 'aria-label': label, form, onFocus }
  if (isQuantityField(field)) {
    return <input {...props} className="audit-grid-input audit-grid-number" type="number" min={0}
      max={Number.MAX_SAFE_INTEGER} step={1} value={actual[field]} onFocus={event => {
        onFocus()
        event.currentTarget.select()
      }} onChange={event => {
        const value = event.target.valueAsNumber
        if (event.target.validity.badInput || (!Number.isNaN(value) && !Number.isSafeInteger(value))) return
        if (value < 0) return
        const next = { ...actual, [field]: Number.isNaN(value) ? 0 : value }
        const quantity = quantityFields.reduce((sum, key) => sum + next[key], 0)
        if (Number.isSafeInteger(quantity)) onChange({ ...next, quantity })
      }} />
  }

  if (isReferenceField(field)) {
    return <select {...props} value={actual[field]?.id ?? ''} onChange={event => onChange({
      ...actual, [field]: references[field].find(option => option.id === event.target.value) ?? null,
    })}>
      <option value="">—</option>
      {references[field].map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
    </select>
  }

  return <input {...props} type="text" value={actual[field]} onChange={event => onChange({ ...actual, [field]: event.target.value })} />
}
