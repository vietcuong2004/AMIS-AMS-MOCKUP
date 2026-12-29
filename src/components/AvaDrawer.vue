<template>
  <aside v-if="open" class="ava-drawer" role="dialog" aria-label="Trợ lý số AVA Tài sản">
    <header class="ava-drawer-head">
      <div class="ava-drawer-head-left">
        <button type="button" class="ava-drawer-icon-btn" aria-label="Thu gọn AVA" title="Thu gọn" @click="$emit('close')">
          <ChevronLeft :size="18" />
        </button>
        <img src="/assets/icon-agent-ams.webp" alt="AVA Tài sản" class="ava-drawer-avatar" />
        <div class="ava-drawer-ident">
          <div class="ava-drawer-title-row">
            <span class="ava-drawer-title ui-title-secondary">AVA Tài sản</span>
            <span class="ava-beta-pill">Beta</span>
          </div>
          <span class="ava-drawer-sub" title="Agent hỗ trợ doanh nghiệp quản lý và vận hành tài sản">
            Agent hỗ trợ doanh nghiệp quản lý v...
          </span>
        </div>
      </div>
      <div class="ava-drawer-head-right">
        <button
          type="button"
          class="ava-drawer-icon-btn"
          title="Cuộc hội thoại mới"
          aria-label="Cuộc hội thoại mới"
          @click="messages = []"
        >
          <MessageSquarePlus :size="17" />
        </button>
        <button type="button" class="ava-drawer-icon-btn" title="Tùy chọn khác" aria-label="Tùy chọn khác">
          <Ellipsis :size="17" />
        </button>
        <button type="button" class="ava-drawer-icon-btn" title="Đóng" aria-label="Đóng" @click="$emit('close')">
          <X :size="18" />
        </button>
      </div>
    </header>

    <div ref="bodyRef" class="ava-drawer-body">
      <div v-if="messages.length === 0" class="ava-welcome">
        <img src="/assets/ava-mascot-full.webp" alt="AVA Tài sản" class="ava-welcome-mascot" />
        <h3>Em có thể giúp gì cho chị?</h3>
        <div class="ava-suggestions">
          <button
            v-for="prompt in suggestedPrompts"
            :key="prompt"
            type="button"
            class="ava-suggestion-pill"
            @click="sendPrompt(prompt)"
          >
            {{ prompt }}
          </button>
        </div>
      </div>
      <div v-else class="ava-messages">
        <div v-for="msg in messages" :key="msg.id" :class="'ava-msg ' + msg.role">
          <img v-if="msg.role === 'assistant'" src="/assets/icon-agent-ams.webp" alt="" class="ava-msg-avatar" />
          <div class="ava-msg-bubble">{{ msg.text }}</div>
        </div>
      </div>
    </div>

    <div class="ava-composer-wrap">
      <div class="ava-composer">
        <textarea
          ref="inputRef"
          v-model="input"
          rows="2"
          placeholder="Hỏi tôi bất cứ điều gì..."
          aria-label="Nhập câu hỏi cho AVA Tài sản"
          @keydown="handleComposerKeyDown"
        />
        <div class="ava-composer-bar">
          <div class="ava-composer-tools">
            <button type="button" class="ava-composer-tool" title="Tải ảnh" aria-label="Tải ảnh">
              <ImageIcon :size="17" />
            </button>
            <button type="button" class="ava-composer-tool" title="Đính kèm tệp" aria-label="Đính kèm tệp">
              <Paperclip :size="17" />
            </button>
            <button type="button" class="ava-composer-tool" title="Mẫu câu lệnh AI" aria-label="Mẫu câu lệnh AI">
              <Sparkles :size="16" />
              <ChevronDown :size="12" />
            </button>
          </div>
          <div class="ava-composer-tools">
            <button type="button" class="ava-composer-tool" title="Nhập bằng giọng nói" aria-label="Nhập bằng giọng nói">
              <Mic :size="17" />
            </button>
            <button
              type="button"
              class="ava-send-btn"
              :disabled="!input.trim()"
              aria-label="Gửi"
              title="Gửi"
              @click="sendPrompt(input)"
            >
              <Send :size="15" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
import {
  ChevronDown,
  ChevronLeft,
  Ellipsis,
  Image as ImageIcon,
  MessageSquarePlus,
  Mic,
  Paperclip,
  Send,
  Sparkles,
  X,
} from 'lucide-vue-next'
import './ava-drawer.css'

const SUGGESTED_PROMPTS = [
  'Hôm nay tôi cần xử lý những công việc tài sản nào?',
  'Tìm giúp tôi tài sản đang đến hạn bảo dưỡng?',
  'Có bao nhiêu tài sản đang bị hỏng cần sửa chữa?',
  'Nhắc tôi kiểm kê tài sản định kỳ vào cuối tháng này',
]

function buildAvaReply(question) {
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

export default {
  name: 'AvaDrawer',
  components: {
    ChevronDown,
    ChevronLeft,
    Ellipsis,
    ImageIcon,
    MessageSquarePlus,
    Mic,
    Paperclip,
    Send,
    Sparkles,
    X,
  },
  props: {
    open: { type: Boolean, required: true },
  },
  emits: ['close'],
  data() {
    return {
      messages: [],
      input: '',
      suggestedPrompts: SUGGESTED_PROMPTS,
    }
  },
  watch: {
    open: {
      immediate: true,
      handler(val) {
        if (val) {
          this.$nextTick(() => this.$refs.inputRef?.focus())
          document.addEventListener('keydown', this.onKeyDown)
        } else {
          document.removeEventListener('keydown', this.onKeyDown)
        }
      },
    },
    'messages.length'() {
      this.$nextTick(() => {
        if (this.$refs.bodyRef) {
          this.$refs.bodyRef.scrollTop = this.$refs.bodyRef.scrollHeight
        }
      })
    },
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKeyDown)
  },
  methods: {
    onKeyDown(event) {
      if (event.key === 'Escape') this.$emit('close')
    },
    sendPrompt(text) {
      const clean = text.trim()
      if (!clean) return
      const now = Date.now()
      this.messages = [
        ...this.messages,
        { id: `u-${now}`, role: 'user', text: clean },
        { id: `a-${now + 1}`, role: 'assistant', text: buildAvaReply(clean) },
      ]
      this.input = ''
    },
    handleComposerKeyDown(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        this.sendPrompt(this.input)
      }
    },
  },
}
</script>
