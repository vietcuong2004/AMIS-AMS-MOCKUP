<script>
import { Send, X } from 'lucide-vue-next'

const quickPrompts = [
  'Tài sản nào mua thêm nhiều nhất tháng này?',
  'Chi tiết 5 tài sản mất, hủy, thanh lý',
  'Tỷ lệ tài sản chưa sử dụng hiện tại?',
]

export default {
  name: 'AvaChatDialog',
  components: {
    Send,
    X,
  },
  emits: ['close'],
  data() {
    return {
      quickPrompts,
      input: '',
      messages: [
        { from: 'bot', text: 'Xin chào chị Nguyễn Vân Anh ADMIN! Em là AVA Tài sản. Chị cần em phân tích số liệu tài sản nào ạ?' },
      ],
    }
  },
  mounted() {
    if (this.$refs.dialogRef && !this.$refs.dialogRef.open) {
      this.$refs.dialogRef.showModal()
    }
  },
  methods: {
    replyFor(question) {
      if (question.includes('mua thêm')) {
        return 'Tháng này đơn vị mua thêm 56 tài sản (5,79% tổng tài sản), tập trung chủ yếu ở loại Bát thuộc nhóm Đồ dùng văn phòng.'
      }
      if (question.includes('mất, hủy')) {
        return 'Trong tháng ghi nhận 5 tài sản mất, hủy, thanh lý (0,52% tổng tài sản). Tổng lũy kế mục Mất, hủy, thanh lý hiện là 74 tài sản với giá trị 0,01 tỷ đồng.'
      }
      if (question.includes('chưa sử dụng')) {
        return 'Hiện có 360 tài sản chưa sử dụng (chiếm 37,19% số lượng và 2,971 tỷ đồng giá trị). Chị có thể rà soát để cấp phát hoặc điều chuyển.'
      }
      return 'Đơn vị hiện quản lý 968 tài sản với tổng giá trị 3,515 tỷ đồng: 187 đang sử dụng, 360 chưa sử dụng, 80 hỏng/sửa chữa/bảo dưỡng, 74 mất/hủy/thanh lý và 267 tài sản khác.'
    },
    submit(text) {
      const trimmed = text.trim()
      if (!trimmed) return
      this.messages = [
        ...this.messages,
        { from: 'user', text: trimmed },
        { from: 'bot', text: this.replyFor(trimmed) },
      ]
      this.input = ''
    },
  },
}
</script>

<template>
  <dialog ref="dialogRef" class="ava-dialog" @close="$emit('close')">
    <div class="dialog-head">
      <div>
        <h2>Trợ lý số AVA Tài sản</h2>
        <p>Phân tích nhanh số liệu tài sản theo thời gian thực</p>
      </div>
      <button type="button" class="icon-button" aria-label="Đóng" @click="$emit('close')">
        <X :size="18" />
      </button>
    </div>
    <div class="dialog-body">
      <div class="ava-chat-log">
        <div v-for="(item, idx) in messages" :key="idx" :class="'ava-bubble ' + item.from">{{ item.text }}</div>
      </div>
      <div class="ava-quick-prompts">
        <button v-for="prompt in quickPrompts" :key="prompt" type="button" @click="submit(prompt)">{{ prompt }}</button>
      </div>
      <form class="ava-input-row" @submit.prevent="submit(input)">
        <input v-model="input" type="text" placeholder="Nhập câu hỏi cho AVA Tài sản..." />
        <button type="submit" class="button primary">
          <Send :size="15" /> Gửi
        </button>
      </form>
    </div>
  </dialog>
</template>
