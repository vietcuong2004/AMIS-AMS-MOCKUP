import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown, ChevronLeft, Ellipsis, Image as ImageIcon,
  MessageSquarePlus, Mic, Paperclip, Send, Sparkles, X,
} from 'lucide-react'
import './ava-drawer.css'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
}

const suggestedPrompts = [
  'Hôm nay tôi cần xử lý những công việc tài sản nào?',
  'Tìm giúp tôi tài sản đang đến hạn bảo dưỡng?',
  'Có bao nhiêu tài sản đang bị hỏng cần sửa chữa?',
  'Nhắc tôi kiểm kê tài sản định kỳ vào cuối tháng này',
] as const

function buildAvaReply(question: string): string {
  const q = question.toLowerCase()
  if (q.includes('công việc') || q.includes('hôm nay')) {
    return 'Hôm nay chị có 27 việc cần làm liên quan đến tài sản:\n• 14 đề nghị điều chuyển tài sản chờ duyệt.\n• 3 tài sản đang hỏng cần lập phiếu sửa chữa.\n• 1 tài sản đang bảo dưỡng tại Vĩnh Phúc.\nChị muốn em mở danh sách nào trước ạ?'
  }
  if (q.includes('bảo dưỡng')) {
    return 'Hiện có 1 tài sản đang bảo dưỡng (LA.LA.002 — CNTT- Bàn phím tại Vĩnh Phúc) và 2 xe công ty sắp đến hạn bảo dưỡng định kỳ trong 14 ngày tới.'
  }
  if (q.includes('hỏng') || q.includes('sửa chữa')) {
    return 'Hiện tại trong danh sách có 3 tài sản ở tình trạng Đã hỏng (Test1238_07.0004, AN2.AN2.003, HN.HN.008) và 1 tài sản Đang sửa chữa (CNTT-BP-01).'
  }
  if (q.includes('kiểm kê')) {
    return 'Em đã ghi nhận nhắc việc kiểm kê tài sản định kỳ vào ngày cuối tháng này (31/12/2026) và sẽ gửi thông báo nhắc chị trước 3 ngày.'
  }
  return `Em đã nhận câu hỏi: "${question}".\nVới vai trò Trợ lý AVA Tài sản, em có thể giúp chị tra cứu tài sản theo tình trạng, nhắc lịch bảo dưỡng/kiểm kê, hoặc hướng dẫn khai báo Nhóm/Loại/Vị trí và Thêm mới tài sản.`
}

interface AvaDrawerProps {
  open: boolean
  onClose: () => void
}

export function AvaDrawer({ open, onClose }: AvaDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [messages])

  if (!open) return null

  function sendPrompt(text: string) {
    const clean = text.trim()
    if (!clean) return
    const now = Date.now()
    setMessages(curr => [
      ...curr,
      { id: `u-${now}`, role: 'user', text: clean },
      { id: `a-${now + 1}`, role: 'assistant', text: buildAvaReply(clean) },
    ])
    setInput('')
  }

  return (
    <aside className="ava-drawer" role="dialog" aria-label="Trợ lý số AVA Tài sản">
      <header className="ava-drawer-head">
        <div className="ava-drawer-head-left">
          <button type="button" className="ava-drawer-icon-btn" onClick={onClose} aria-label="Thu gọn AVA" title="Thu gọn">
            <ChevronLeft size={18} />
          </button>
          <img src="/assets/icon-agent-ams.webp" alt="AVA Tài sản" className="ava-drawer-avatar" />
          <div className="ava-drawer-ident">
            <div className="ava-drawer-title-row">
              <span className="ava-drawer-title">AVA Tài sản</span>
              <span className="ava-beta-pill">Beta</span>
            </div>
            <span className="ava-drawer-sub" title="Agent hỗ trợ doanh nghiệp quản lý và vận hành tài sản">
              Agent hỗ trợ doanh nghiệp quản lý v...
            </span>
          </div>
        </div>
        <div className="ava-drawer-head-right">
          <button
            type="button"
            className="ava-drawer-icon-btn"
            title="Cuộc hội thoại mới"
            aria-label="Cuộc hội thoại mới"
            onClick={() => setMessages([])}
          >
            <MessageSquarePlus size={17} />
          </button>
          <button type="button" className="ava-drawer-icon-btn" title="Tùy chọn khác" aria-label="Tùy chọn khác">
            <Ellipsis size={17} />
          </button>
          <button type="button" className="ava-drawer-icon-btn" onClick={onClose} title="Đóng" aria-label="Đóng">
            <X size={18} />
          </button>
        </div>
      </header>

      <div className="ava-drawer-body" ref={bodyRef}>
        {messages.length === 0 ? (
          <div className="ava-welcome">
            <img src="/assets/ava-mascot-full.webp" alt="AVA Tài sản" className="ava-welcome-mascot" />
            <h3>Em có thể giúp gì cho chị?</h3>
            <div className="ava-suggestions">
              {suggestedPrompts.map(prompt => (
                <button
                  key={prompt}
                  type="button"
                  className="ava-suggestion-pill"
                  onClick={() => sendPrompt(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="ava-messages">
            {messages.map(msg => (
              <div key={msg.id} className={'ava-msg ' + msg.role}>
                {msg.role === 'assistant' && (
                  <img src="/assets/icon-agent-ams.webp" alt="" className="ava-msg-avatar" />
                )}
                <div className="ava-msg-bubble">{msg.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ava-composer-wrap">
        <div className="ava-composer">
          <textarea
            ref={inputRef}
            rows={2}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendPrompt(input)
              }
            }}
            placeholder="Hỏi tôi bất cứ điều gì..."
            aria-label="Nhập câu hỏi cho AVA Tài sản"
          />
          <div className="ava-composer-bar">
            <div className="ava-composer-tools">
              <button type="button" className="ava-composer-tool" title="Tải ảnh" aria-label="Tải ảnh">
                <ImageIcon size={17} />
              </button>
              <button type="button" className="ava-composer-tool" title="Đính kèm tệp" aria-label="Đính kèm tệp">
                <Paperclip size={17} />
              </button>
              <button type="button" className="ava-composer-tool" title="Mẫu câu lệnh AI" aria-label="Mẫu câu lệnh AI">
                <Sparkles size={16} />
                <ChevronDown size={12} />
              </button>
            </div>
            <div className="ava-composer-tools">
              <button type="button" className="ava-composer-tool" title="Nhập bằng giọng nói" aria-label="Nhập bằng giọng nói">
                <Mic size={17} />
              </button>
              <button
                type="button"
                className="ava-send-btn"
                disabled={!input.trim()}
                aria-label="Gửi"
                title="Gửi"
                onClick={() => sendPrompt(input)}
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
