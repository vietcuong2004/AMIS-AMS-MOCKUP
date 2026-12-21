import { CircleMinus, CirclePlus, LocateFixed, Percent, Repeat2 } from 'lucide-react'
import type { AssetRecord } from '../asset/asset-list-data'
import { useAuditCopy, type AuditCopyKey } from './audit-copy'
import type { Results } from './operation-log-data'
import { auditDifferences } from './audit-differences'

function groupProgress(assets: AssetRecord[], results: Results, groupKey: 'assetType' | 'location', completed: boolean) {
  const groups = new Map<string, boolean>()
  for (const asset of assets) {
    const name = asset[groupKey]
    groups.set(name, (groups.get(name) ?? true) && (completed || !!results[asset.id]?.checked))
  }
  return { done: [...groups.values()].filter(Boolean).length, total: groups.size }
}

export function AuditProgress({ assets, results, completed }: { assets: AssetRecord[], results: Results, completed: boolean }) {
  const t = useAuditCopy()
  const counts = auditDifferences(assets, results, completed)
  const totalQuantity = assets.reduce((sum, asset) => sum + asset.quantity, 0)
  const checkedQuantity = completed ? totalQuantity :
    assets.reduce((sum, asset) => sum + (results[asset.id]?.checked ? asset.quantity : 0), 0)

  const metrics = [
    { label: 'quantityDifference', count: completed ? counts.quantityDelta : counts.quantity, icon: CircleMinus, tone: 'red' },
    { label: 'assignmentChange', count: counts.assignment, icon: Repeat2, tone: 'amber' },
    { label: 'locationChange', count: counts.location, icon: LocateFixed, tone: 'green' },
    { label: 'conditionChange', count: counts.condition, icon: Percent, tone: 'gray' },
    { label: 'outsideAssets', count: 0, icon: CirclePlus, tone: 'blue' },
  ] as const
  const progress: { label: AuditCopyKey, done: number, total: number }[] = [
    { label: 'totalQuantity', done: checkedQuantity, total: totalQuantity },
    { label: 'assetType', ...groupProgress(assets, results, 'assetType', completed) },
    { label: 'assetLocation', ...groupProgress(assets, results, 'location', completed) },
  ]

  return <div className="audit-progress" aria-label={t('countProgress')}>
    <dl className="audit-progress-metrics">
      {metrics.map(({ label, count, icon: Icon, tone }) => <div key={label} data-tone={tone}>
        <dt>{t(label)} <Icon size={16} aria-hidden="true" /></dt>
        <dd>{count}</dd>
      </div>)}
    </dl>
    <dl className="audit-progress-ratios">
      {progress.map(({ label, done, total }) => <div key={label}>
        <dt>{t(label)}</dt>
        <dd><span>{done}/{total}</span><span className="audit-progress-percent">{total ? Math.round(100 * done / total) : 0}%</span></dd>
      </div>)}
    </dl>
  </div>
}
