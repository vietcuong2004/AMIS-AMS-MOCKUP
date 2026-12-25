<script>
import { Check, Plus, X } from 'lucide-vue-next'

const initialCatalogs = {
  group: {
    title: 'Thiết lập Nhóm tài sản',
    placeholder: 'Nhập tên nhóm tài sản mới...',
  },
  type: {
    title: 'Thiết lập Loại tài sản',
    placeholder: 'Nhập tên loại tài sản mới...',
  },
  location: {
    title: 'Thiết lập Vị trí tài sản',
    placeholder: 'Nhập tên vị trí tài sản mới...',
  },
}

export default {
  name: 'ProcessCatalogDialog',
  components: {
    Check,
    Plus,
    X,
  },
  props: {
    kind: {
      type: String,
      required: true,
    },
    items: {
      type: Array,
      default: () => [],
    },
  },
  emits: ['add', 'close'],
  data() {
    return {
      initialCatalogs,
      draft: '',
      assetName: '',
      assetCode: 'TS-2026-0969',
      purchaseDate: '2026-12-15',
      assetType: 'Thiết bị văn phòng',
      assetLocation: 'Văn phòng Đông Phong - Tầng 3',
      savedMsg: '',
    }
  },
  mounted() {
    if (this.$refs.dialogRef && !this.$refs.dialogRef.open) {
      this.$refs.dialogRef.showModal()
    }
  },
  methods: {
    handleCreateSubmit() {
      if (!this.assetName.trim()) return
      this.savedMsg = `Đã tạo tài sản "${this.assetName.trim()}" (${this.assetCode}).`
      this.assetName = ''
    },
    handleCatalogSubmit() {
      if (!this.draft.trim()) return
      this.$emit('add', this.draft.trim())
      this.draft = ''
    },
  },
}
</script>

<template>
  <dialog v-if="kind === 'create'" ref="dialogRef" class="ava-dialog" @close="$emit('close')">
    <div class="dialog-head">
      <div>
        <h2>Tạo tài sản mới</h2>
        <p>Nhập nhanh thông tin cơ bản theo quy trình chuẩn 4 bước</p>
      </div>
      <button type="button" class="icon-button" aria-label="Đóng" @click="$emit('close')">
        <X :size="18" />
      </button>
    </div>
    <form @submit.prevent="handleCreateSubmit">
      <div class="dialog-body fields">
        <label>
          <span>Mã tài sản</span>
          <input v-model="assetCode" required />
        </label>
        <label>
          <span>Ngày mua</span>
          <input v-model="purchaseDate" type="date" />
        </label>
        <label class="span-two">
          <span>Tên tài sản</span>
          <input v-model="assetName" placeholder="VD: Laptop Dell Latitude 5540" required />
        </label>
        <label>
          <span>Loại tài sản</span>
          <select v-model="assetType">
            <option>Thiết bị văn phòng</option>
            <option>Đồ dùng văn phòng</option>
            <option>Phương tiện vận tải</option>
            <option>Máy móc</option>
          </select>
        </label>
        <label>
          <span>Vị trí tài sản</span>
          <select v-model="assetLocation">
            <option>Văn phòng Đông Phong - Tầng 3</option>
            <option>Trụ sở chính - Tầng 1</option>
            <option>Kho tài sản chưa sử dụng</option>
          </select>
        </label>
        <p v-if="savedMsg" class="process-saved-note span-two">{{ savedMsg }}</p>
      </div>
      <div class="dialog-actions">
        <button type="button" class="button" @click="$emit('close')">Đóng</button>
        <button type="submit" class="button primary">Lưu tài sản</button>
      </div>
    </form>
  </dialog>

  <dialog v-else ref="dialogRef" class="ava-dialog" @close="$emit('close')">
    <div class="dialog-head">
      <div>
        <h2>{{ initialCatalogs[kind].title }}</h2>
        <p>Hiện có {{ items.length }} mục đã thiết lập</p>
      </div>
      <button type="button" class="icon-button" aria-label="Đóng" @click="$emit('close')">
        <X :size="18" />
      </button>
    </div>
    <div class="dialog-body">
      <form class="ava-input-row" @submit.prevent="handleCatalogSubmit">
        <input v-model="draft" :placeholder="initialCatalogs[kind].placeholder" />
        <button type="submit" class="button primary">
          <Plus :size="15" /> Thêm
        </button>
      </form>
      <ul class="process-catalog-list">
        <li v-for="(item, index) in items" :key="`${item}-${index}`">
          <Check :size="14" />
          <span>{{ item }}</span>
        </li>
      </ul>
    </div>
    <div class="dialog-actions">
      <button type="button" class="button primary" @click="$emit('close')">Xong</button>
    </div>
  </dialog>
</template>
