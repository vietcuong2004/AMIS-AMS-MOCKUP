<script>
import { ArrowRight, BookOpen, Box, Check, Folder, MapPin, Settings, Tag } from 'lucide-vue-next'
import ProcessCatalogDialog from './ProcessCatalogDialog.vue'

const createAssetChecklist = [
  'Đơn vị quản lý',
  'Người quản lý',
  'Loại tài sản',
  'Tên tài sản',
  'Mã tài sản',
  'Vị trí tài sản',
  'Ngày mua',
]

export default {
  name: 'BusinessProcessView',
  components: {
    ArrowRight,
    BookOpen,
    Box,
    Check,
    Folder,
    MapPin,
    Settings,
    Tag,
    ProcessCatalogDialog,
  },
  props: {
    initialModal: {
      type: Object,
      default: null,
    },
  },
  emits: ['startGuide'],
  data() {
    return {
      createAssetChecklist,
      modalKind: null,
      catalogs: {
        group: ['Đồ dùng văn phòng', 'Thiết bị văn phòng', 'Tài sản hành chính', 'Phương tiện vận tải', 'Máy móc'],
        type: ['Bát', 'Laptop & Máy tính để bàn', 'Bàn ghế làm việc', 'Ô tô công tác', 'Máy in & Thiết bị mạng'],
        location: ['Trụ sở chính - Tầng 1', 'Văn phòng Đông Phong - Tầng 3', 'Kho tài sản chưa sử dụng', 'Chi nhánh Hà Nội', 'Bãi xe công ty'],
      },
    }
  },
  watch: {
    initialModal: {
      immediate: true,
      handler(val) {
        if (val) this.modalKind = val.modal
      },
    },
  },
  methods: {
    handleAddCatalog(value) {
      if (!this.modalKind || this.modalKind === 'create') return
      const k = this.modalKind
      this.catalogs = { ...this.catalogs, [k]: [...this.catalogs[k], value] }
    },
  },
}
</script>

<template>
  <div class="overview-page process-page">
    <section class="process-section-card" aria-label="Quy trình tài sản">
      <div class="process-card-head">
        <span class="process-head-icon">
          <Box :size="18" />
        </span>
        <div>
          <h2>Quy trình tài sản</h2>
          <p>Thiết lập và quản lý các quy trình liên quan đến tài sản trong doanh nghiệp</p>
        </div>
      </div>

      <div class="process-flow-scroll">
        <div class="process-flow">
          <button type="button" class="flow-step-card" @click="modalKind = 'group'">
            <span class="flow-step-num">1</span>
            <span class="flow-step-icon green"><Folder :size="20" /></span>
            <span class="flow-step-text">
              <small>Khai báo</small>
              <strong>Nhóm tài sản</strong>
            </span>
          </button>

          <span class="flow-connector" aria-hidden="true">
            <i class="flow-dot" />
            <span class="flow-dashes" />
            <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
              <path d="M1.5 1.5L6.5 6L1.5 10.5" stroke="#4cb888" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>

          <button type="button" class="flow-step-card" @click="modalKind = 'type'">
            <span class="flow-step-num">2</span>
            <span class="flow-step-icon blue"><Tag :size="20" /></span>
            <span class="flow-step-text">
              <small>Khai báo</small>
              <strong>Loại tài sản</strong>
            </span>
          </button>

          <span class="flow-connector" aria-hidden="true">
            <i class="flow-dot" />
            <span class="flow-dashes" />
            <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
              <path d="M1.5 1.5L6.5 6L1.5 10.5" stroke="#4cb888" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>

          <button type="button" class="flow-step-card" @click="modalKind = 'location'">
            <span class="flow-step-num">3</span>
            <span class="flow-step-icon amber"><MapPin :size="20" /></span>
            <span class="flow-step-text">
              <small>Khai báo</small>
              <strong>Vị trí tài sản</strong>
            </span>
          </button>

          <span class="flow-connector" aria-hidden="true">
            <i class="flow-dot" />
            <span class="flow-dashes" />
            <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
              <path d="M1.5 1.5L6.5 6L1.5 10.5" stroke="#4cb888" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>

          <button type="button" class="flow-step-card final" @click="modalKind = 'create'">
            <span class="flow-step-num">4</span>
            <div class="flow-final-head">
              <span class="flow-final-icon"><Box :size="19" /></span>
              <strong>Tạo tài sản</strong>
            </div>
            <div class="flow-checklist">
              <span
                v-for="(label, idx) in createAssetChecklist"
                :key="label"
                :class="'flow-check-item' + (idx === createAssetChecklist.length - 1 ? ' last' : '')"
              >
                <span class="flow-check-badge"><Check :size="10" :stroke-width="3" /></span>
                <span>{{ label }}</span>
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>

    <section class="process-section-card" aria-label="Thiết lập và hướng dẫn">
      <div class="process-card-head">
        <span class="process-head-icon">
          <Settings :size="18" />
        </span>
        <div>
          <h2>Thiết lập và hướng dẫn</h2>
        </div>
      </div>

      <div class="setup-cards-grid">
        <button type="button" class="setup-card" @click="modalKind = 'group'">
          <div class="setup-card-top">
            <span class="setup-icon blue"><Folder :size="22" /></span>
            <ArrowRight :size="17" class="setup-arrow" />
          </div>
          <h3>Thiết lập Nhóm tài sản</h3>
          <p>Tạo và quản lý danh mục nhóm tài sản</p>
        </button>

        <button type="button" class="setup-card" @click="modalKind = 'type'">
          <div class="setup-card-top">
            <span class="setup-icon green"><Tag :size="22" /></span>
            <ArrowRight :size="17" class="setup-arrow" />
          </div>
          <h3>Thiết lập Loại tài sản</h3>
          <p>Tạo và quản lý danh mục loại tài sản</p>
        </button>

        <button type="button" class="setup-card" @click="modalKind = 'location'">
          <div class="setup-card-top">
            <span class="setup-icon amber"><MapPin :size="22" /></span>
            <ArrowRight :size="17" class="setup-arrow" />
          </div>
          <h3>Thiết lập Vị trí tài sản</h3>
          <p>Tạo và quản lý danh mục vị trí tài sản</p>
        </button>

        <button type="button" class="setup-card" @click="$emit('startGuide')">
          <div class="setup-card-top">
            <span class="setup-icon green"><BookOpen :size="22" /></span>
            <ArrowRight :size="17" class="setup-arrow" />
          </div>
          <h3>Hướng dẫn sử dụng tính năng</h3>
          <p>Xem hướng dẫn chi tiết và các bước thực hiện</p>
        </button>
      </div>
    </section>

    <ProcessCatalogDialog
      v-if="modalKind"
      :kind="modalKind"
      :items="modalKind === 'create' ? [] : catalogs[modalKind]"
      @add="handleAddCatalog"
      @close="modalKind = null"
    />
  </div>
</template>
