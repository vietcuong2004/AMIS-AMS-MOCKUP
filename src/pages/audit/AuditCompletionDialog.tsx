import { Check, CircleAlert } from 'lucide-react'
import { useRef, useState } from 'react'
import { Dialog } from '../../components/Dialog'
import { useAuditCopy } from './audit-copy'
import type { auditDifferences } from './audit-differences'

export function ConfirmAuditCompletion({ pending, total, pendingComponents, totalWithComponents, onClose, onConfirm }: {
  pending: number
  total: number
  pendingComponents: number
  totalWithComponents: number
  onClose: () => void
  onConfirm: (matchBook: boolean) => void
}) {
  const t = useAuditCopy()
  const [matchBook, setMatchBook] = useState(false)
  const deferButton = useRef<HTMLButtonElement>(null)

  return <Dialog title={t('complete')} className="audit-completion-dialog audit-completion-confirm" onClose={onClose}
    closeLabel={t('close')} initialFocus={deferButton}>
    <form data-no-translate onSubmit={event => {
      event.preventDefault()
      onConfirm(matchBook)
    }}>
      <div className="dialog-body audit-completion-body">
        <p><strong>{pending}/{total}</strong> {t('uncheckedAssetsCount')}{totalWithComponents > 0 && <>
          {' '}<strong>{pendingComponents}/{totalWithComponents}</strong> {t('uncheckedComponentAssetsCount')}
        </>}</p>
        <p>{t(pending || pendingComponents ? 'completeRemainingAssets' : 'completeCheckedAssets')}</p>
        {pending > 0 && <label className="audit-completion-checkbox">
          <input type="checkbox" checked={matchBook} onChange={event => setMatchBook(event.target.checked)} />{t('matchUncheckedBook')}
        </label>}
        <p className="audit-completion-warning"><CircleAlert size={16} aria-hidden="true" />{t('completeLocksResults')}</p>
      </div>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={onClose} ref={deferButton}>{t('completeLater')}</button>
        <button type="submit" className="button primary">{t('complete')}</button>
      </div>
    </form>
  </Dialog>
}

export function AuditCompletionReport({ differences, onClose }: {
  differences: ReturnType<typeof auditDifferences>
  onClose: () => void
}) {
  const t = useAuditCopy()
  const closeButton = useRef<HTMLButtonElement>(null)
  const stats = [
    ['quantityDifference', differences.quantity],
    ['locationChange', differences.location],
    ['assignmentChange', differences.assignment],
    ['conditionChange', differences.condition],
  ] as const

  return <Dialog title={t('complete')} subtitle={t('completionReport')} className="audit-completion-dialog audit-completion-report"
    onClose={onClose} closeLabel={t('close')} initialFocus={closeButton}
    headerActions={<span className="audit-completion-icon" aria-hidden="true"><Check size={34} strokeWidth={2} /></span>}>
    <div className="dialog-body audit-completion-body" data-no-translate>
      <dl className="audit-completion-stats">
        {stats.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value} {t('assets')}</dd></div>)}
      </dl>
    </div>
    <div className="dialog-actions" data-no-translate>
      <button type="button" className="button" onClick={onClose} ref={closeButton}>{t('close')}</button>
    </div>
  </Dialog>
}
