import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'

export function Dialog({ title, subtitle, children, onClose, className, busy = false, initialFocus, headerActions, closeLabel = 'Đóng hộp thoại' }: {
  title: string
  subtitle?: string
  children: ReactNode
  onClose: () => void
  className?: string
  busy?: boolean
  initialFocus?: RefObject<HTMLElement | null>
  headerActions?: ReactNode
  closeLabel?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    initialFocus?.current?.focus()
    return () => node?.close()
  }, [initialFocus])
  return <dialog ref={dialog} className={className} aria-labelledby={titleId} onClose={onClose} onCancel={event => {
    if (busy) event.preventDefault()
  }}>
    <header className="dialog-head">
      <div><h2 id={titleId}>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {headerActions}
      <button type="button" className="icon-button" onClick={onClose} disabled={busy} aria-label={closeLabel}><X size={20} /></button>
    </header>
    {children}
  </dialog>
}
