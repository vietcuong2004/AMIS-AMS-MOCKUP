import { useState } from 'react'
import { FileSpreadsheet, Smartphone } from 'lucide-react'
import { Dialog } from '../../components/Dialog'
import { useAuditCopy } from './audit-copy'

const guideUrl = 'https://helpamis.misa.vn/amis-ams/kb/thuc-hien-kiem-ke-tai-san-qua-mobile'
const storageKey = 'amis-ams.audit.skip-start-guide'

export function skipAuditStartGuide() {
  try {
    return window.localStorage.getItem(storageKey) === '1'
  } catch {
    return false
  }
}

export function StartAuditDialog({ onClose, onConfirm, onExport }: {
  onClose: () => void
  onConfirm: () => void
  onExport: () => void
}) {
  const t = useAuditCopy()
  const [skip, setSkip] = useState(false)

  function confirm() {
    if (skip) {
      try {
        window.localStorage.setItem(storageKey, '1')
      } catch {
        // The current count can still start if storage is unavailable.
      }
    }
    onConfirm()
  }

  return <Dialog title={t('startCount')} className="audit-start-dialog" onClose={onClose} closeLabel={t('close')}>
    <div className="dialog-body audit-start-body" data-no-translate>
      <p className="audit-start-intro">{t('startExplanationBefore')} <strong>{t('startStatus')}</strong>{t('startExplanationAfter')}</p>
      <section className="audit-start-method audit-start-method-mobile">
        <span className="audit-start-icon" aria-hidden="true"><Smartphone size={25} /></span>
        <div className="audit-start-method-copy">
          <h3>{t('mobileAudit')}</h3>
          <p>{t('mobileAuditDescription')}</p>
        </div>
        <a className="audit-start-qr-link" href={guideUrl} target="_blank" rel="noopener noreferrer">
          <img src="/assets/audit-mobile-guide-qr.png" width={136} height={136} alt={t('mobileGuideQr')} />
          <span>{t('mobileGuide')}</span>
        </a>
      </section>
      <section className="audit-start-method">
        <span className="audit-start-icon" aria-hidden="true"><FileSpreadsheet size={25} /></span>
        <div className="audit-start-method-copy">
          <h3>{t('manualAudit')}</h3>
          <p>{t('manualAuditDescription')}</p>
        </div>
        <button type="button" className="audit-start-link" onClick={onExport}>{t('exportNow')}</button>
      </section>
    </div>
    <div className="dialog-actions audit-start-footer" data-no-translate>
      <label className="audit-start-skip">
        <input type="checkbox" checked={skip} onChange={event => setSkip(event.target.checked)} />
        {t('skipStartGuide')}
      </label>
      <button type="button" className="button" onClick={onClose}>{t('close')}</button>
      <button type="button" className="button primary" onClick={confirm}>{t('startCount')}</button>
    </div>
  </Dialog>
}
