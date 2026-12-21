import { useId, useRef, useState } from 'react'
import { Dialog } from '../../components/Dialog'
import { useAuditCopy } from './audit-copy'

export function ExportAuditAssetsDialog({ onClose, onExport }: {
  onClose: () => void
  onExport: (byGroup: boolean) => void
}) {
  const t = useAuditCopy()
  const [byGroup, setByGroup] = useState(false)
  const formatName = useId()
  const firstOption = useRef<HTMLInputElement>(null)

  return <Dialog title={t('exportAssetList')} className="audit-export-dialog" onClose={onClose}
    closeLabel={t('close')} initialFocus={firstOption}>
    <form data-no-translate onSubmit={event => {
      event.preventDefault()
      onExport(byGroup)
      onClose()
    }}>
      <div className="dialog-body">
        <fieldset className="audit-export-options">
          <legend>{t('chooseAssetExportFormat')}</legend>
          <label><input type="radio" name={formatName} ref={firstOption}
            checked={!byGroup} onChange={() => setByGroup(false)} />{t('exportAssetsOneFile')}</label>
          <label><input type="radio" name={formatName}
            checked={byGroup} onChange={() => setByGroup(true)} />{t('exportAssetsByGroup')}</label>
        </fieldset>
      </div>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={onClose}>{t('cancelExport')}</button>
        <button type="submit" className="button primary">{t('export')}</button>
      </div>
    </form>
  </Dialog>
}
