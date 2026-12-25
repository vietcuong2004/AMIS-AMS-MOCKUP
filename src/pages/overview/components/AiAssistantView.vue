<script>
import { Send } from 'lucide-vue-next'

const aiTabSuggestions = [
  'Hôm nay tôi cần xử lý những công việc tài sản nào?',
  'Tìm giúp tôi tài sản đang đến hạn bảo hành',
  'Có bao nhiêu tài sản đang bị hỏng cần sửa chữa?',
  'Nhắc tôi kiểm kê tài sản định kỳ vào cuối tháng này',
]

function replyForAiAssistant(question, organization) {
  const q = question.toLowerCase()
  if (q.includes('công việc') || q.includes('xử lý')) {
    return `Tại ${organization}, bạn hiện có 35 công việc quá hạn và 7 công việc kiểm kê cần ưu tiên (nổi bật: duyệt đơn cấp phát ĐNCP00091, xử lý 186 tài sản đến hạn bảo dưỡng và 5 tài sản đến hạn cập nhật công suất).`
  }
  if (q.includes('bảo hành')) {
    return 'Hệ thống ghi nhận 12 tài sản sắp đến hạn bảo hành trong 30 ngày tới, chủ yếu thuộc nhóm Thiết bị văn phòng (8 tài sản) và Máy móc (4 tài sản). Bạn có thể lọc nhanh trong danh sách tài sản theo ngày hết hạn bảo hành.'
  }
  if (q.includes('hỏng') || q.includes('sửa chữa')) {
    return 'Hiện đơn vị có 80 tài sản đang ở trạng thái Hỏng, sửa chữa, bảo dưỡng với tổng giá trị 0,102 tỷ đồng (chiếm 8,26% tổng số 968 tài sản).'
  }
  if (q.includes('kiểm kê') || q.includes('nhắc')) {
    return 'Đã ghi nhận lịch nhắc kiểm kê tài sản định kỳ vào ngày 31/12/2026. Hiện hệ thống cũng đang có 7 đầu mục kiểm kê mở cần đối chiếu (gồm mã 3M78WFJS.Test1238.KK2.001).'
  }
  if (q.includes('mua thêm')) {
    return 'Tháng này đơn vị mua thêm 56 tài sản (5,79% tổng tài sản), tập trung chủ yếu ở loại Bát thuộc nhóm Đồ dùng văn phòng.'
  }
  if (q.includes('mất') || q.includes('hủy') || q.includes('thanh lý')) {
    return 'Trong tháng ghi nhận 5 tài sản mất, hủy, thanh lý (0,52% tổng tài sản). Tổng lũy kế mục Mất, hủy, thanh lý hiện là 74 tài sản với giá trị 0,01 tỷ đồng.'
  }
  return `Đơn vị ${organization} hiện quản lý 968 tài sản với tổng giá trị 3,515 tỷ đồng: 187 đang sử dụng, 360 chưa sử dụng, 80 hỏng/sửa chữa/bảo dưỡng, 74 mất/hủy/thanh lý và 267 tài sản khác.`
}

export default {
  name: 'AiAssistantView',
  components: {
    Send,
  },
  props: {
    organization: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      aiTabSuggestions,
      prompt: '',
      messages: [],
    }
  },
  watch: {
    'messages.length'() {
      this.$nextTick(() => {
        if (this.$refs.logRef) {
          this.$refs.logRef.scrollTop = this.$refs.logRef.scrollHeight
        }
      })
    },
  },
  methods: {
    sendPrompt(text) {
      const trimmed = text.trim()
      if (!trimmed) return
      this.messages = [
        ...this.messages,
        { from: 'user', text: trimmed },
        { from: 'bot', text: replyForAiAssistant(trimmed, this.organization) },
      ]
      this.prompt = ''
    },
    handleKeyDown(event) {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        this.sendPrompt(this.prompt)
      }
    },
  },
}
</script>

<template>
  <section class="ai-hero-stage" aria-label="Trợ lý AI AVA Tài sản">
    <svg class="ai-hero-waves" viewBox="0 0 1440 720" preserveAspectRatio="none" aria-hidden="true">
      <path d="M-40 610 C 260 490, 540 690, 960 560 C 1180 492, 1340 430, 1500 340" fill="none" stroke="#10b981" stroke-opacity="0.14" stroke-width="2.5" />
      <path d="M-40 675 C 320 570, 660 730, 1080 610 C 1260 558, 1380 510, 1500 450" fill="none" stroke="#34d399" stroke-opacity="0.16" stroke-width="2" />
      <path d="M1080 -20 C 1140 160, 1280 240, 1480 280" fill="none" stroke="#10b981" stroke-opacity="0.1" stroke-width="2" />
    </svg>

    <div class="ai-hero-mascot-wrap" aria-hidden="true">
      <span class="ai-mascot-ring" />
      <img src="/assets/ava-mascot-full.webp" alt="" class="ai-hero-mascot" />
    </div>

    <img src="/assets/ava-glass-icons.webp" alt="" aria-hidden="true" class="ai-hero-glass-icons" />

    <div :class="'ai-hero-center' + (messages.length > 0 ? ' has-chat' : '')">
      <svg class="ai-sparkle-emblem" viewBox="0 0 88 52" aria-hidden="true">
        <defs>
          <linearGradient id="ai-star-grad" x1="16" y1="8" x2="72" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#1d9bf0" />
            <stop offset="52%" stop-color="#6d4aff" />
            <stop offset="100%" stop-color="#d946ef" />
          </linearGradient>
          <linearGradient id="ai-orbit-grad" x1="10" y1="30" x2="78" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#2563eb" stop-opacity="0.85" />
            <stop offset="60%" stop-color="#8b5cf6" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#6366f1" stop-opacity="0.9" />
          </linearGradient>
        </defs>
        <path
          d="M20 29c-9 3-11 7-2 8 10 1 28-2 45-7 15-4 19-9 10-10-4-.5-10 0-17 1.5"
          fill="none"
          stroke="url(#ai-orbit-grad)"
          stroke-width="2.2"
          stroke-linecap="round"
        />
        <circle cx="15" cy="28" r="2.1" fill="#3b82f6" />
        <path
          d="M44 4c1.6 12.2 6.8 18.8 18 22-11.2 3.2-16.4 9.8-18 22-1.6-12.2-6.8-18.8-18-22 11.2-3.2 16.4-9.8 18-22Z"
          fill="url(#ai-star-grad)"
        />
      </svg>

      <h1 class="ai-hero-greeting">
        Xin chào Nguyễn Thị Linh <span class="ai-wave-hand" role="img" aria-label="vẫy tay">👋</span>
      </h1>

      <div v-if="messages.length > 0" class="ai-hero-thread">
        <div class="ai-hero-thread-head">
          <span>Hội thoại với AVA Tài sản</span>
          <button type="button" @click="messages = []">Cuộc trò chuyện mới</button>
        </div>
        <div ref="logRef" class="ai-hero-thread-log">
          <div v-for="(item, idx) in messages" :key="idx" :class="'ava-bubble ' + item.from">{{ item.text }}</div>
        </div>
      </div>

      <form class="ai-prompt-box" @submit.prevent="sendPrompt(prompt)">
        <textarea
          v-model="prompt"
          rows="3"
          placeholder="Ví dụ: Tháng này tôi có lịch kiểm kê nào không?"
          aria-label="Nhập câu hỏi cho Trợ lý AI"
          @keydown="handleKeyDown"
        />
        <div class="ai-prompt-foot">
          <button type="submit" class="ai-send-btn" aria-label="Gửi câu hỏi" :disabled="!prompt.trim()">
            <Send :size="15" />
          </button>
        </div>
      </form>

      <div class="ai-suggestion-chips">
        <button v-for="text in aiTabSuggestions" :key="text" type="button" class="ai-chip" @click="sendPrompt(text)">
          {{ text }}
        </button>
      </div>
    </div>
  </section>
</template>
