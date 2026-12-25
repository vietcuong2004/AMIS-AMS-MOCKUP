<template>
  <dialog ref="dialogRef" class="asset-type-dialog" @close="$emit('close')">
    <div class="dialog-head asset-type-dialog-head">
      <h2>{{ mode === 'edit' ? 'Sửa loại tài sản' : 'Thêm mới loại tài sản' }}</h2>
      <button type="button" class="icon-button" aria-label="Đóng" @click="$emit('close')">
        <X :size="18" />
      </button>
    </div>
    <form @submit.prevent="submit(false)">
      <div class="dialog-body asset-type-form-body">
        <div class="at-top-grid">
          <div class="at-top-fields">
            <div class="at-form-row">
              <label for="at-name">Tên loại tài sản <em class="req-star">*</em></label>
              <input id="at-name" v-model="name" class="at-input" autofocus />
            </div>
            <div class="at-form-row">
              <label for="at-code">Mã loại tài sản <em class="req-star">*</em></label>
              <input id="at-code" v-model="code" class="at-input" />
            </div>
          </div>

          <div class="at-image-box">
            <img v-if="imageUrl" :src="imageUrl" alt="Ảnh loại tài sản" class="at-image-preview" />
            <ImageIcon v-else :size="26" class="at-image-placeholder" />
            <button
              type="button"
              class="at-camera-btn"
              title="Chọn ảnh đại diện"
              aria-label="Chọn ảnh đại diện"
              @click="$refs.fileInputRef?.click()"
            >
              <Camera :size="14" />
            </button>
            <input ref="fileInputRef" type="file" accept="image/*" class="sr-only" @change="handleImageChange" />
          </div>
        </div>

        <div class="at-form-row">
          <label for="at-group">Nhóm tài sản <em class="req-star">*</em></label>
          <div class="at-combo-ellipsis">
            <div class="at-select-wrap">
              <select id="at-group" v-model="group">
                <option value="" />
                <option v-for="opt in groups" :key="opt.id" :value="opt.name">{{ opt.name }}</option>
              </select>
              <ChevronDown :size="15" class="at-select-caret" />
            </div>
            <button
              type="button"
              class="at-ellipsis-btn"
              title="Chọn hoặc thêm mới nhóm tài sản"
              aria-label="Mở danh sách Nhóm tài sản"
              @click="groupPickerOpen = true"
            >
              <Ellipsis :size="16" />
            </button>
          </div>
        </div>

        <div class="at-form-row align-top">
          <label for="at-note">Ghi chú</label>
          <textarea id="at-note" v-model="note" class="at-textarea" rows="4" />
        </div>

        <div class="at-form-row">
          <span class="at-label">Cách quản lý</span>
          <div class="at-radio-pair">
            <label class="at-radio-item">
              <input v-model="managementMode" type="radio" name="managementMode" value="Quản lý theo mã" />
              <span>Quản lý theo mã</span>
            </label>
            <label class="at-radio-item">
              <input v-model="managementMode" type="radio" name="managementMode" value="Quản lý theo số lượng" />
              <span>Quản lý theo số lượng</span>
            </label>
          </div>
        </div>

        <div v-if="managementMode === 'Quản lý theo mã'" class="at-form-row">
          <span class="at-label" />
          <div class="at-checkbox-info">
            <label class="at-check-item">
              <input v-model="isCarAsset" type="checkbox" />
              <span>Quản lý các tài sản là ô tô</span>
            </label>
            <span
              class="at-info-tip"
              title="Tích chọn để theo dõi thêm thông tin ô tô (biển số, số chỗ, bảo dưỡng, phân xe)."
            >
              <Info :size="15" />
            </span>
          </div>
        </div>
        <div v-else class="at-form-row">
          <span class="at-label">Bảo hành</span>
          <div class="at-radio-pair">
            <label class="at-radio-item">
              <input v-model="warrantyMode" type="radio" name="warrantyMode" value="Được bảo hành" />
              <span>Được bảo hành</span>
            </label>
            <label class="at-radio-item">
              <input v-model="warrantyMode" type="radio" name="warrantyMode" value="Không có bảo hành" />
              <span>Không có bảo hành</span>
            </label>
          </div>
        </div>

        <div v-if="mode === 'edit'" class="at-form-row">
          <span class="at-label" />
          <label class="at-check-item">
            <input v-model="inactive" type="checkbox" />
            <span>Ngừng sử dụng</span>
          </label>
        </div>

        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      </div>

      <div class="dialog-actions asset-type-dialog-foot">
        <button type="button" class="button at-cancel-btn" @click="$emit('close')">Hủy</button>
        <div v-if="mode !== 'edit'" class="split-outline">
          <button type="button" class="split-outline-main" @click="submit(true)">
            Lưu và thêm mới
          </button>
          <button
            type="button"
            class="split-outline-caret"
            aria-label="Tùy chọn lưu"
            :aria-expanded="saveMenuOpen"
            @click="saveMenuOpen = !saveMenuOpen"
          >
            <ChevronDown :size="15" />
          </button>
          <div v-if="saveMenuOpen" class="split-primary-menu">
            <button type="button" @click="saveMenuOpen = false; submit(true)">
              Lưu và thêm mới
            </button>
            <button type="button" @click="saveMenuOpen = false; submit(false)">
              Lưu và đóng
            </button>
          </div>
        </div>
        <button type="submit" class="button primary at-save-btn">Lưu</button>
      </div>
    </form>

    <AssetGroupPickerDialog
      v-if="groupPickerOpen"
      :groups="groups"
      :selected-group-name="group"
      @select="picked => { group = picked.name }"
      @create-group="(g, cb) => $emit('createGroup', g, cb)"
      @close="groupPickerOpen = false"
    />
  </dialog>
</template>

<script>
import { Camera, ChevronDown, Ellipsis, Image as ImageIcon, Info, X } from 'lucide-vue-next'
import AssetGroupPickerDialog from './AssetGroupPickerDialog.vue'

export default {
  name: 'AssetTypeDialog',
  components: {
    Camera,
    ChevronDown,
    Ellipsis,
    ImageIcon,
    Info,
    X,
    AssetGroupPickerDialog,
  },
  props: {
    mode: { type: String, required: true },
    initial: { type: Object, default: null },
    groups: { type: Array, required: true },
    existingCodes: { type: Set, required: true },
  },
  emits: ['createGroup', 'save', 'close'],
  data() {
    return {
      name: this.initial?.name ?? '',
      code: this.mode === 'duplicate' && this.initial ? this.initial.code + '_COPY' : this.initial?.code ?? '',
      group: this.initial?.group ?? '',
      note: this.initial?.note ?? '',
      managementMode: this.initial?.managementMode ?? 'Quản lý theo mã',
      isCarAsset: Boolean(this.initial?.isCarAsset),
      warrantyMode: this.initial?.warrantyMode ?? 'Được bảo hành',
      imageUrl: this.initial?.imageUrl ?? '',
      inactive: this.initial?.status === 'Ngừng sử dụng',
      groupPickerOpen: false,
      saveMenuOpen: false,
      error: '',
    }
  },
  mounted() {
    if (this.$refs.dialogRef && !this.$refs.dialogRef.open) this.$refs.dialogRef.showModal()
  },
  methods: {
    handleImageChange(event) {
      const file = event.target.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') this.imageUrl = reader.result
      }
      reader.readAsDataURL(file)
    },
    submit(keepOpen) {
      const trimmedName = this.name.trim()
      const trimmedCode = this.code.trim()
      if (!trimmedName) {
        this.error = 'Tên loại tài sản không được để trống.'
        return
      }
      if (!trimmedCode) {
        this.error = 'Mã loại tài sản không được để trống.'
        return
      }
      if (!this.group) {
        this.error = 'Nhóm tài sản không được để trống.'
        return
      }
      const normalizedCode = trimmedCode.toUpperCase()
      const isSameOriginal = this.mode === 'edit' && this.initial && this.initial.code.toUpperCase() === normalizedCode
      if (!isSameOriginal && this.existingCodes.has(normalizedCode)) {
        this.error = `Mã loại tài sản "${trimmedCode}" đã tồn tại.`
        return
      }
      this.error = ''
      this.$emit(
        'save',
        {
          code: trimmedCode,
          name: trimmedName,
          group: this.group,
          managementMode: this.managementMode,
          isCarAsset: this.managementMode === 'Quản lý theo mã' ? this.isCarAsset : undefined,
          warrantyMode: this.managementMode === 'Quản lý theo số lượng' ? this.warrantyMode : undefined,
          imageUrl: this.imageUrl || undefined,
          quantity: this.mode === 'edit' && this.initial ? this.initial.quantity : 0,
          unused: this.mode === 'edit' && this.initial ? this.initial.unused : 0,
          inUse: this.mode === 'edit' && this.initial ? this.initial.inUse : 0,
          repairMaintenance: this.mode === 'edit' && this.initial ? this.initial.repairMaintenance : 0,
          lostDisposed: this.mode === 'edit' && this.initial ? this.initial.lostDisposed : 0,
          broken: this.mode === 'edit' && this.initial ? this.initial.broken : 0,
          status: this.mode === 'edit' && this.inactive ? 'Ngừng sử dụng' : 'Đang theo dõi',
          note: this.note.trim() || undefined,
        },
        keepOpen,
      )
      if (keepOpen) {
        this.name = ''
        this.code = ''
        this.note = ''
        this.imageUrl = ''
        this.isCarAsset = false
        this.inactive = false
      }
    },
  },
}
</script>
