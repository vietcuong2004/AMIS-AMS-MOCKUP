import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import './language-header-guide-dialog.css'

export const HIDE_LANG_HEADER_GUIDE_KEY = 'amis-ams-hide-lang-header-guide'

interface LanguageHeaderGuideDialogProps {
  open: boolean
  /** Language of the dialog itself: 'vi' when switched vi->en, 'en' when switched en->vi */
  dialogLang: 'vi' | 'en'
  onResetDefaultNow: (dontShowAgain: boolean) => void
  onClose: (dontShowAgain: boolean) => void
}

export function LanguageHeaderGuideDialog({
  open,
  dialogLang,
  onResetDefaultNow,
  onClose,
}: LanguageHeaderGuideDialogProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false)

  useEffect(() => {
    if (!open) return
    setDontShowAgain(false)
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose(dontShowAgain)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose, dontShowAgain])

  if (!open) return null

  const isVi = dialogLang === 'vi'

  return (
    <div
      className="lhg-backdrop"
      data-no-translate="true"
      role="dialog"
      aria-modal="true"
      aria-label={isVi ? 'Cập nhật tiêu đề cột theo ngôn ngữ mới' : 'Update column headers to the new language'}
      onClick={e => {
        if (e.target === e.currentTarget) onClose(dontShowAgain)
      }}
    >
      <div className="lhg-dialog">
        <header className="lhg-head">
          <h2>
            {isVi
              ? 'Cập nhật tiêu đề cột theo ngôn ngữ mới'
              : 'Update column headers to the new language'}
          </h2>
          <button
            type="button"
            className="lhg-close-btn"
            onClick={() => onClose(dontShowAgain)}
            aria-label={isVi ? 'Đóng' : 'Close'}
          >
            <X size={18} />
          </button>
        </header>

        <div className="lhg-body">
          {isVi ? (
            <>
              <p>
                Bạn vừa chuyển sang <strong>Tiếng Anh</strong>.
              </p>
              <p>
                Để tiêu đề các cột hiển thị đúng ngôn ngữ mới, bạn vui lòng thực hiện như sau:
              </p>
              <div className="lhg-steps">
                <div>
                  1. Chọn <strong>Thiết lập</strong> (icon bánh răng ở đầu danh sách).
                </div>
                <div>
                  2. Trong dialog <strong>Tùy chỉnh giao diện</strong> vừa hiện, chọn{' '}
                  <strong>Lấy mẫu ngầm định</strong>.
                </div>
              </div>
              <div className="lhg-note">
                Lưu ý: Lấy mẫu ngầm định sẽ đưa giao diện danh sách về mặc định; các thiết lập
                ẩn/hiện, độ rộng, thứ tự cột bạn đã chỉnh trước đó sẽ trở về như ban đầu.
              </div>
            </>
          ) : (
            <>
              <p>
                You have just switched to <strong>Vietnamese</strong>.
              </p>
              <p>
                To display column headers in the new language, please do the following:
              </p>
              <div className="lhg-steps">
                <div>
                  1. Select <strong>Setting</strong> (the gear icon at the top of the list).
                </div>
                <div>
                  2. In the <strong>Layout config</strong> dialog, select{' '}
                  <strong>Get default layout</strong>.
                </div>
              </div>
              <div className="lhg-note">
                Note: Get default layout will reset the list to its default layout; your column
                visibility, width, and order settings will return to the original.
              </div>
            </>
          )}

          <label className="lhg-dont-show">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={e => setDontShowAgain(e.target.checked)}
            />
            <span>
              {isVi ? 'Không hiển thị lại thông báo này' : 'Do not show this message again'}
            </span>
          </label>
        </div>

        <footer className="lhg-foot">
          <button
            type="button"
            className="lhg-btn"
            onClick={() => onClose(dontShowAgain)}
          >
            {isVi ? 'Đóng' : 'Close'}
          </button>
          <button
            type="button"
            className="lhg-btn primary"
            onClick={() => onResetDefaultNow(dontShowAgain)}
          >
            {isVi ? 'Lấy mẫu ngầm định ngay' : 'Get default layout now'}
          </button>
        </footer>
      </div>
    </div>
  )
}
