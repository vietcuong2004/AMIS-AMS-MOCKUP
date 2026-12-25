<template>
  <div
    v-if="open"
    class="lhg-backdrop"
    data-no-translate="true"
    role="dialog"
    aria-modal="true"
    :aria-label="isVi ? 'Cập nhật tiêu đề cột theo ngôn ngữ mới' : 'Update column headers to the new language'"
    @click="onBackdropClick"
  >
    <div class="lhg-dialog">
      <header class="lhg-head">
        <h2>
          {{ isVi ? 'Cập nhật tiêu đề cột theo ngôn ngữ mới' : 'Update column headers to the new language' }}
        </h2>
        <button
          type="button"
          class="lhg-close-btn"
          :aria-label="isVi ? 'Đóng' : 'Close'"
          @click="$emit('close', dontShowAgain)"
        >
          <X :size="18" />
        </button>
      </header>

      <div class="lhg-body">
        <template v-if="isVi">
          <p>Bạn vừa chuyển sang <strong>Tiếng Anh</strong>.</p>
          <p>Để tiêu đề các cột hiển thị đúng ngôn ngữ mới, bạn vui lòng thực hiện như sau:</p>
          <div class="lhg-steps">
            <div>1. Chọn <strong>Thiết lập</strong> (icon bánh răng ở đầu danh sách).</div>
            <div>
              2. Trong dialog <strong>Tùy chỉnh giao diện</strong> vừa hiện, chọn
              <strong>Lấy mẫu ngầm định</strong>.
            </div>
          </div>
          <div class="lhg-note">
            Lưu ý: Lấy mẫu ngầm định sẽ đưa giao diện danh sách về mặc định; các thiết lập
            ẩn/hiện, độ rộng, thứ tự cột bạn đã chỉnh trước đó sẽ trở về như ban đầu.
          </div>
        </template>
        <template v-else>
          <p>You have just switched to <strong>Vietnamese</strong>.</p>
          <p>To display column headers in the new language, please do the following:</p>
          <div class="lhg-steps">
            <div>1. Select <strong>Setting</strong> (the gear icon at the top of the list).</div>
            <div>
              2. In the <strong>Layout config</strong> dialog, select
              <strong>Get default layout</strong>.
            </div>
          </div>
          <div class="lhg-note">
            Note: Get default layout will reset the list to its default layout; your column
            visibility, width, and order settings will return to the original.
          </div>
        </template>

        <label class="lhg-dont-show">
          <input v-model="dontShowAgain" type="checkbox" />
          <span>{{ isVi ? 'Không hiển thị lại thông báo này' : 'Do not show this message again' }}</span>
        </label>
      </div>

      <footer class="lhg-foot">
        <button type="button" class="lhg-btn" @click="$emit('close', dontShowAgain)">
          {{ isVi ? 'Đóng' : 'Close' }}
        </button>
        <button type="button" class="lhg-btn primary" @click="$emit('resetDefaultNow', dontShowAgain)">
          {{ isVi ? 'Lấy mẫu ngầm định ngay' : 'Get default layout now' }}
        </button>
      </footer>
    </div>
  </div>
</template>

<script>
import { X } from 'lucide-vue-next'
import './language-header-guide-dialog.css'

export default {
  name: 'LanguageHeaderGuideDialog',
  components: {
    X,
  },
  props: {
    open: { type: Boolean, required: true },
    dialogLang: { type: String, default: 'vi' },
  },
  emits: ['resetDefaultNow', 'close'],
  data() {
    return {
      dontShowAgain: false,
    }
  },
  computed: {
    isVi() {
      return this.dialogLang === 'vi'
    },
  },
  watch: {
    open: {
      immediate: true,
      handler(val) {
        if (val) {
          this.dontShowAgain = false
          document.addEventListener('keydown', this.onKeyDown)
        } else {
          document.removeEventListener('keydown', this.onKeyDown)
        }
      },
    },
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKeyDown)
  },
  methods: {
    onKeyDown(e) {
      if (e.key === 'Escape') this.$emit('close', this.dontShowAgain)
    },
    onBackdropClick(e) {
      if (e.target === e.currentTarget) this.$emit('close', this.dontShowAgain)
    },
  },
}
</script>
