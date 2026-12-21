import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ChevronDown, CircleHelp, Ellipsis, Info, Search, X } from 'lucide-react'
import { Dialog } from '../../components/Dialog'
import { useI18n } from '../../i18n/I18nContext'
import { initialAssetGroups, initialAssetTypes } from '../asset-type/catalog-data'
import { initialAssets } from '../asset/asset-list-data'
import { useAuditCopy, type AuditCopy } from './audit-copy'
import { assetsMatchingSchedule } from './audit-asset-scope'
import { initialAuditRecords, type AuditAssetSource, type AuditKind, type AuditRecord } from './audit-data'
import { localDate } from './operation-log-data'

const all = '*'
const distinct = (values: string[]) => [...new Set(values.filter(value => value && value !== '-' && value !== 'Tất cả'))]
const locations = distinct(initialAssets.map(asset => asset.location))
const groups = initialAssetGroups.map(group => group.name)
const types = distinct([...initialAssetTypes.map(type => type.name), ...initialAssets.map(asset => asset.assetType)])
const assetSourceLabels = { all: 'all', inUse: 'inUseSource', unused: 'unusedSource' } as const

type Option = { value: string, label: string }
const optionsFor = (values: string[]) => values.map(value => ({ value, label: value }))
const formatDate = (date: string) => date.split('-').reverse().join('/')
const withoutAll = (values: string[]) => values.filter(value => value !== all)
const matches = (selection: string[], value: string) => selection.includes(all) || selection.includes(value)

function Required({ label }: { label: string }) {
  return <>{label} <span className="audit-schedule-required" aria-hidden="true">*</span></>
}

function Picker({ label, options, values, onChange, t, multiple = false, browse = false, invalid = false }: {
  label: string
  options: Option[]
  values: string[]
  onChange: (values: string[]) => void
  t: AuditCopy
  multiple?: boolean
  browse?: boolean
  invalid?: boolean
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => { if (open) search.current?.focus() }, [open])
  const visibleOptions = options.filter(option => option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))

  function show() {
    setQuery('')
    setOpen(true)
  }

  function select(value: string) {
    if (!multiple || value === all) {
      onChange([value])
      if (!multiple) {
        trigger.current?.focus()
        setOpen(false)
      }
    } else if (values.includes(value)) {
      onChange(values.filter(item => item !== value))
    } else {
      onChange([...values.filter(item => item !== all), value])
    }
  }

  return <div className="audit-schedule-row">
    <label className="audit-schedule-label" htmlFor={id}><Required label={label} /></label>
    <div className="audit-schedule-picker" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }} onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        event.preventDefault()
        event.stopPropagation()
        trigger.current?.focus()
        setOpen(false)
      }
    }}>
      <div className={'audit-schedule-picker-control' + (invalid ? ' invalid' : '')}>
        {multiple && values.length > 0 && <div className="audit-schedule-chips">{values.map(value => {
          const text = options.find(option => option.value === value)?.label ?? value
          return <span className="audit-schedule-chip" key={value}><span title={text}>{text}</span>
            <button type="button" aria-label={t('removeSelection') + ' ' + text}
              onClick={() => onChange(values.filter(item => item !== value))}><X size={13} /></button>
          </span>
        })}</div>}
        <button type="button" id={id} ref={trigger} className="audit-schedule-picker-trigger" aria-label={label}
          aria-expanded={open} aria-controls={open ? id + '-choices' : undefined} aria-invalid={invalid || undefined}
          onClick={() => open ? setOpen(false) : show()}>
          {(!multiple || values.length === 0) && <span>{options.find(option => option.value === values[0])?.label ?? t('choose')}</span>}
          <ChevronDown size={15} />
        </button>
        {browse && <button type="button" className="audit-schedule-browse" aria-label={t('choose') + ' · ' + label}
          aria-expanded={open} aria-controls={open ? id + '-choices' : undefined}
          onClick={() => open ? search.current?.focus() : show()}><Ellipsis size={17} /></button>}
      </div>
      {open && <div className="audit-schedule-options" id={id + '-choices'} role="group" aria-label={label}>
        <label className="audit-schedule-search"><Search size={14} />
          <input ref={search} value={query} onChange={event => setQuery(event.target.value)}
            aria-label={t('searchOptions')} placeholder={t('searchOptions')} />
        </label>
        <div className="audit-schedule-option-list">
          {visibleOptions.length ? visibleOptions.map(option => multiple
            ? <label key={option.value}><input type="checkbox" checked={values.includes(option.value)}
                onChange={() => select(option.value)} />{option.label}</label>
            : <button type="button" key={option.value} aria-pressed={values.includes(option.value)}
                onClick={() => select(option.value)}>{option.label}</button>)
            : <p>{t('noOptions')}</p>}
        </div>
      </div>}
    </div>
  </div>
}

export function ScheduleAuditDialog({ organization, initialKind, onClose, onSchedule }: {
  organization: string
  initialKind: AuditKind
  onClose: () => void
  onSchedule: (record: AuditRecord) => void
}) {
  const t = useAuditCopy()
  const { isEnglish } = useI18n()
  const [unit, setUnit] = useState(organization)
  const [date, setDate] = useState(() => localDate())
  const [kind, setKind] = useState(initialKind)
  const [source, setSource] = useState<AuditAssetSource>('all')
  const [selectedAssets, setSelectedAssets] = useState([all])
  const [selectedLocations, setSelectedLocations] = useState([all])
  const [selectedGroups, setSelectedGroups] = useState([all])
  const [selectedTypes, setSelectedTypes] = useState([all])
  const [customPurpose, setCustomPurpose] = useState<string | null>(null)
  const [notifyEmployees, setNotifyEmployees] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const id = useId()

  const defaultPurpose = isEnglish
    ? `Inventory count at ${unit} through ${formatDate(date)}`
    : `Kiểm kê tài sản tại ${unit} đến ngày ${formatDate(date)}`
  const purpose = customPurpose ?? defaultPurpose
  const scope = {
    source,
    locations: withoutAll(selectedLocations),
    groups: withoutAll(selectedGroups),
    types: withoutAll(selectedTypes),
  }
  const scopedAssets = assetsMatchingSchedule(scope)
  const chosenAssets = scopedAssets.filter(asset => matches(selectedAssets, asset.id))
  const unitOptions = optionsFor(distinct([organization, ...initialAuditRecords.map(record => record.unit), ...initialAssets.map(asset => asset.managementUnit)]))
  const allOption = { value: all, label: t('all') }
  const required = [
    { values: selectedAssets, label: t('selectAssets') }, { values: selectedLocations, label: t('assetLocation') },
    { values: selectedGroups, label: t('assetGroup') }, { values: selectedTypes, label: t('assetType') },
  ].find(field => !field.values.length)
  const error = submitted && (required ? t('requiredSelection') + ' ' + required.label : !chosenAssets.length ? t('noMatchingAssets') : '')

  function schedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (required || !chosenAssets.length || !purpose.trim()) return
    const displaySelection = (values: string[]) => values.includes(all) ? 'Tất cả' : values.join(', ')
    onSchedule({
      id: `audit-${crypto.randomUUID()}`,
      createdDate: formatDate(localDate()), purpose: purpose.trim(), toDate: formatDate(date),
      unit, location: displaySelection(selectedLocations), assetGroup: displaySelection(selectedGroups),
      assetType: displaySelection(selectedTypes), status: 'Chưa kiểm kê', progress: 0, syncStatus: '-',
      schedule: {
        ...scope, kind, assetIds: chosenAssets.map(asset => asset.id), notifyEmployees,
      },
    })
  }

  return <Dialog title={t('scheduleTitle')} className="audit-schedule-dialog" onClose={onClose} closeLabel={t('close')}
    headerActions={<button type="button" className="icon-button audit-schedule-help" aria-label={t('help')}
      aria-expanded={helpOpen} aria-controls={helpOpen ? id + '-help' : undefined}
      onClick={() => setHelpOpen(value => !value)}><CircleHelp size={18} /></button>}>
    <form onSubmit={schedule} data-no-translate>
      <div className="dialog-body audit-schedule-fields">
        {helpOpen && <p className="audit-schedule-guidance" id={id + '-help'}>{t('scheduleHelp')}</p>}
        <Picker label={t('countUnit')} options={unitOptions} values={[unit]} onChange={values => setUnit(values[0])} t={t} browse />
        <div className="audit-schedule-row">
          <label className="audit-schedule-label" htmlFor={id + '-date'}><Required label={t('to')} /></label>
          <input id={id + '-date'} className="audit-schedule-date" type="date" required value={date} onChange={event => setDate(event.target.value)} />
        </div>
        <div className="audit-schedule-row">
          <span className="audit-schedule-label" id={id + '-kind'}><Required label={t('countKind')} /></span>
          <div className="audit-schedule-kinds" role="radiogroup" aria-labelledby={id + '-kind'}>
            {(['detail', 'quantity'] as const).map(value => <label key={value}>
              <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => setKind(value)} />
              <span>{t(value === 'detail' ? 'detailKind' : 'quantityKind')}</span>
              <Info size={15} role="img" aria-label={t(value === 'detail' ? 'detailHelp' : 'quantityHelp')}>
                <title>{t(value === 'detail' ? 'detailHelp' : 'quantityHelp')}</title>
              </Info>
            </label>)}
          </div>
        </div>
        <div className="audit-schedule-row">
          <label className="audit-schedule-label" htmlFor={id + '-source'}><Required label={t('assetSource')} /></label>
          <select id={id + '-source'} value={source} required onChange={event => {
            setSource(event.target.value as AuditAssetSource)
            setSelectedAssets([all])
          }}>
            {(Object.keys(assetSourceLabels) as AuditAssetSource[]).map(value =>
              <option key={value} value={value}>{t(assetSourceLabels[value])}</option>)}
          </select>
        </div>
        <Picker label={t('selectAssets')} options={[allOption, ...scopedAssets.map(asset => ({ value: asset.id, label: asset.code + ' · ' + asset.name }))]}
          values={selectedAssets} onChange={setSelectedAssets} t={t} multiple invalid={submitted && !selectedAssets.length} />
        <Picker label={t('assetLocation')} options={[allOption, ...optionsFor(locations)]} values={selectedLocations}
          onChange={values => { setSelectedLocations(values); setSelectedAssets([all]) }} t={t} multiple browse invalid={submitted && !selectedLocations.length} />
        <Picker label={t('assetGroup')} options={[allOption, ...optionsFor(groups)]} values={selectedGroups}
          onChange={values => { setSelectedGroups(values); setSelectedAssets([all]) }} t={t} multiple browse invalid={submitted && !selectedGroups.length} />
        <Picker label={t('assetType')} options={[allOption, ...optionsFor(types)]} values={selectedTypes}
          onChange={values => { setSelectedTypes(values); setSelectedAssets([all]) }} t={t} multiple browse invalid={submitted && !selectedTypes.length} />
        <div className="audit-schedule-row">
          <label className="audit-schedule-label" htmlFor={id + '-purpose'}><Required label={t('purpose')} /></label>
          <input id={id + '-purpose'} type="text" required pattern=".*\S.*" title={purpose}
            value={purpose} onChange={event => setCustomPurpose(event.target.value)} />
        </div>
        <label className="audit-schedule-notify"><input type="checkbox" checked={notifyEmployees}
          onChange={event => setNotifyEmployees(event.target.checked)} />{t('notifyEmployees')}</label>
        {error && <p className="audit-schedule-error" role="alert">{error}</p>}
      </div>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={onClose}>{t('dismiss')}</button>
        <button type="submit" className="button primary">{t('scheduleSubmit')}</button>
      </div>
    </form>
  </Dialog>
}
