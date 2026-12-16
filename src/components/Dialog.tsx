import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode, type RefObject } from 'react'

export function Dialog({ title, subtitle, children, onClose, className, busy = false, initialFocus }: {
  title: string
  subtitle?: string
  children: ReactNode
  onClose: () => void
  className?: string
  busy?: boolean
  initialFocus?: RefObject<HTMLElement | null>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    initialFocus?.current?.focus()
    return () => node?.close()
  }, [initialFocus])
  return <dialog ref={dialog} className={className} aria-labelledby="dialog-title" onClose={onClose} onCancel={event => {
    if (busy) event.preventDefault()
  }}>
    <header className="dialog-head">
      <div><h2 id="dialog-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      <button className="icon-button" onClick={onClose} disabled={busy} aria-label="Đóng hộp thoại"><X size={20} /></button>
    </header>
    {children}
  </dialog>
}
