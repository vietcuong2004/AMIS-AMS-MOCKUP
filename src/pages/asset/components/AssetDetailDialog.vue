<script>
import {
  Camera,
  CircleHelp,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Plus,
  Trash2,
  Wrench,
  X,
} from 'lucide-vue-next'
import '../asset-detail-dialog.css'

const navTabs = [
  { id: 'generalInfo', label: 'Thông tin chung' },
  { id: 'componentAsset', label: 'Linh kiện' },
  { id: 'warranty', label: 'Bảo hành' },
  { id: 'allocation', label: 'Thông tin phân bổ' },
  { id: 'managerment', label: 'Đã cấp phát' },
  { id: 'supplier', label: 'Nhà cung cấp bổ sung' },
  { id: 'attachments', label: 'Tệp đính kèm' },
  { id: 'contracts', label: 'Hợp đồng/Giấy chứng nhận' },
  { id: 'other', label: 'Thông tin khác' },
]

const unitList = [
  'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
  'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
  'Phòng Hành chính Tổng hợp',
  'Phòng Công nghệ thông tin',
]

const managerList = [
  'Nguyễn Vân Anh ADMIN (NV0000190124HY)',
  'Huỳnh Văn Phong (NV0000240110HN)',
  'Đăng Thúy (NV0000220518HN)',
]

const locationList = [
  'Kho tổng công ty',
  'Hà Nam',
  'Hưng Yên',
  'Đài Bắc',
  'Cần thơ',
  'Vĩnh Phúc',
  'An Long',
  'Phòng 301',
]

const uomList = ['Cái', 'Chiếc', 'Bộ', 'Máy', 'Hộp', 'Lô']
const originList = ['Mua mới', 'Tự sản xuất', 'Được biếu tặng', 'Chuyển giao', 'Đi thuê']
const supplierList = ['Công ty TNHH Thiết bị Văn phòng An Phát', 'FPT Synnex', 'Digiworld Corp', 'Nguyễn Kim Enterprise']
const assetSetList = ['Bộ máy tính làm việc tiêu chuẩn', 'Bộ thiết bị phòng họp', 'Bộ thiết bị lễ tân']

function todayVn() {
  const now = new Date()
  return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
}

function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function vnToIso(vn) {
  if (!vn) return ''
  const m = vn.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  return m ? `${m[3]}-${m[2]}-${m[1]}` : ''
}

function isoToVn(iso) {
  if (!iso) return '-'
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '-'
}

function formatNumber(n) {
  return n.toLocaleString('vi-VN')
}

export default {
  name: 'AssetDetailDialog',
  components: {
    Camera,
    CircleHelp,
    FileText,
    ImageIcon,
    Paperclip,
    Plus,
    Trash2,
    Wrench,
    X,
  },
  props: {
    mode: {
      type: String,
      required: true,
    },
    initialAsset: {
      type: Object,
      default: null,
    },
    nextCode: {
      type: String,
      required: true,
    },
    assetTypeOptions: {
      type: Array,
      required: true,
    },
    existingCodes: {
      type: Array,
      required: true,
    },
  },
  emits: ['save', 'close'],
  data() {
    const asset = this.initialAsset
    return {
      navTabs,
      unitList,
      managerList,
      locationList,
      uomList,
      originList,
      supplierList,
      assetSetList,
      activeTab: 'generalInfo',
      avatarUrl: '',
      submitted: false,
      managementUnit: asset?.managementUnit || unitList[0],
      manager: asset?.manager
        ? managerList.find(m => m.startsWith(asset.manager)) || asset.manager
        : managerList[0],
      assetType: asset?.assetType || '',
      assetSet: '',
      name: asset?.name || '',
      code: asset?.code || this.nextCode,
      quantity: asset?.quantity ?? 1,
      uom: 'Cái',
      value: asset?.value ?? 0,
      currency: 'VND',
      assetKind: 'fixed',
      isRented: false,
      rentType: 'finance',
      syncAccounting: false,
      location: asset?.location && asset.location !== '-' ? asset.location : '',
      origin: asset?.origin && asset.origin !== '-' ? asset.origin : '',
      purchaseDate: asset?.purchaseDate ? vnToIso(asset.purchaseDate) || todayIso() : todayIso(),
      supplier: '',
      contractNo: asset?.contractNo && asset.contractNo !== '-' ? asset.contractNo : '',
      serialNo: asset?.serialNo && asset.serialNo !== '-' ? asset.serialNo : '',
      spec: '',
      note: asset?.note || '',
      isBorrowed: false,
      rentDuration: '',
      rentDurationUnit: 'Tháng',
      rentExpiry: '',
      rentReason: '',
      components: [],
      warrantyDuration: '',
      warrantyUnit: 'Tháng',
      warrantyExpiry: asset?.warrantyExpiry ? vnToIso(asset.warrantyExpiry) : '',
      warrantyCondition: '',
      allocValue: asset?.value ?? 0,
      allocPeriods: '',
      allocUnit: 'Tháng',
      allocStartDate: '',
      allocRemaining: '',
      allocatedValue: 0,
      isAllocated: asset?.status === 'Đang sử dụng',
      allocatedDate: asset?.receivedDate ? vnToIso(asset.receivedDate) || todayIso() : todayIso(),
      usageTarget: asset?.usageTarget === 'Phòng ban' ? 'department' : 'employee',
      employeeUser: asset?.employeeUser && asset.employeeUser !== '-' ? asset.employeeUser : '',
      departmentUser: asset?.departmentUser && asset.departmentUser !== '-' ? asset.departmentUser : unitList[0],
      handoverNo: '',
      jobTitle: '',
      workUnit: asset?.workUnit && asset.workUnit !== '-' ? asset.workUnit : unitList[0],
      takenOutside: false,
      extraSuppliers: [],
      attachedFiles: [],
      contracts: [],
      customFields: [],
      sectionRefs: {},
    }
  },
  computed: {
    errors() {
      const trimmedCode = this.code.trim()
      const codeDuplicate = this.existingCodes.some(c => c.toLowerCase() === trimmedCode.toLowerCase())
      return {
        managementUnit: !this.managementUnit.trim() ? 'Đơn vị quản lý không được để trống.' : '',
        manager: !this.manager.trim() ? 'Người quản lý không được để trống.' : '',
        assetType: !this.assetType.trim() ? 'Loại tài sản không được để trống.' : '',
        name: !this.name.trim() ? 'Tên tài sản không được để trống.' : '',
        code: !trimmedCode ? 'Mã tài sản không được để trống.' : codeDuplicate ? `Mã tài sản "${trimmedCode}" đã tồn tại.` : '',
        location: !this.location.trim() ? 'Vị trí tài sản không được để trống.' : '',
        purchaseDate: !this.purchaseDate ? 'Ngày mua không được để trống.' : '',
        rentDuration: this.isRented && !this.rentDuration.trim() ? 'Thời hạn đi thuê không được để trống.' : '',
        handoverNo: this.isAllocated && !this.handoverNo.trim() ? 'Số biên bản không được để trống.' : '',
      }
    },
    remainingAllocValue() {
      return Math.max(0, (Number(this.allocValue) || 0) - (Number(this.allocatedValue) || 0))
    },
  },
  mounted() {
    document.addEventListener('keydown', this.onKeyDown)
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKeyDown)
  },
  methods: {
    formatNumber,
    setSectionRef(id, el) {
      this.sectionRefs[id] = el
    },
    onKeyDown(event) {
      if (event.key === 'Escape') this.$emit('close')
    },
    scrollToSection(id) {
      this.activeTab = id
      const el = this.sectionRefs[id]
      if (el && this.$refs.scrollBodyRef) {
        const top = el.offsetTop - 20
        this.$refs.scrollBodyRef.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
      }
    },
    handleBodyScroll() {
      const container = this.$refs.scrollBodyRef
      if (!container) return
      const scrollPos = container.scrollTop + 48
      let current = 'generalInfo'
      for (const tab of navTabs) {
        const el = this.sectionRefs[tab.id]
        if (el && el.offsetTop <= scrollPos) {
          current = tab.id
        }
      }
      this.activeTab = current
    },
    resetForNext(newNextCode) {
      this.submitted = false
      this.name = ''
      this.code = newNextCode
      this.quantity = 1
      this.value = 0
      this.allocValue = 0
      this.allocatedValue = 0
      this.serialNo = ''
      this.spec = ''
      this.note = ''
      this.avatarUrl = ''
      this.components = []
      this.extraSuppliers = []
      this.attachedFiles = []
      this.contracts = []
      this.customFields = []
      this.isAllocated = false
      this.handoverNo = ''
      this.scrollToSection('generalInfo')
    },
    submit(keepOpen) {
      this.submitted = true
      const firstErr = Object.entries(this.errors).find(([, msg]) => Boolean(msg))
      if (firstErr) {
        if (firstErr[0] === 'handoverNo') this.scrollToSection('managerment')
        else this.scrollToSection('generalInfo')
        return
      }

      const trimmedCode = this.code.trim()
      const cleanManager = this.manager.replace(/\s*\([^)]*\)$/, '').trim()
      const status = this.isAllocated ? 'Đang sử dụng' : this.initialAsset?.status ?? 'Chưa sử dụng'

      const record = {
        id: this.initialAsset?.id ?? `as-${Date.now()}`,
        code: trimmedCode,
        name: this.name.trim(),
        contractNo: this.contractNo.trim() || '-',
        assetType: this.assetType,
        quantity: Math.max(1, Number(this.quantity) || 1),
        value: Math.max(0, Number(this.value) || 0),
        status,
        manager: cleanManager || 'Nguyễn Vân Anh ADMIN',
        managementUnit: this.managementUnit,
        location: this.location.trim() || '-',
        receivedDate: this.isAllocated ? isoToVn(this.allocatedDate) || todayVn() : this.initialAsset?.receivedDate ?? '-',
        syncAccounting: this.syncAccounting ? 'Có' : '',
        syncStatus: this.syncAccounting ? 'Chưa đồng bộ' : this.initialAsset?.syncStatus ?? 'Chưa đồng bộ',
        usageTarget: this.isAllocated ? (this.usageTarget === 'employee' ? 'Nhân viên' : 'Phòng ban') : this.initialAsset?.usageTarget ?? '-',
        employeeUser:
          this.isAllocated && this.usageTarget === 'employee'
            ? this.employeeUser.trim() || '-'
            : this.initialAsset?.employeeUser ?? '-',
        departmentUser: this.isAllocated ? this.departmentUser.trim() || this.managementUnit : this.initialAsset?.departmentUser ?? '-',
        workUnit: this.isAllocated ? this.workUnit.trim() || '-' : this.initialAsset?.workUnit ?? '-',
        representative: this.initialAsset?.representative ?? '-',
        firstUsedDate: this.isAllocated ? isoToVn(this.allocatedDate) || todayVn() : this.initialAsset?.firstUsedDate ?? '-',
        serialNo: this.serialNo.trim() || '-',
        attachedComponents: this.components.length > 0 ? String(this.components.length) : this.initialAsset?.attachedComponents ?? '',
        origin: this.origin || '-',
        purchaseDate: isoToVn(this.purchaseDate) || todayVn(),
        depreciationValue: this.allocValue > 0 ? formatNumber(this.allocValue) : '0',
        depreciationPeriod: this.allocPeriods ? `${this.allocPeriods} ${this.allocUnit.toLowerCase()}` : '-',
        warrantyExpiry: this.warrantyExpiry ? isoToVn(this.warrantyExpiry) : '-',
        attachments: this.attachedFiles.length > 0 ? `${this.attachedFiles.length} tệp đính kèm` : this.initialAsset?.attachments ?? '',
        note: this.note.trim(),
      }

      this.$emit('save', record, keepOpen)
      if (keepOpen) {
        const m = trimmedCode.match(/^(.*?)(\d+)$/)
        const bumped = m ? `${m[1]}${String(Number(m[2]) + 1).padStart(m[2].length, '0')}` : `${trimmedCode}-2`
        this.resetForNext(bumped)
      }
    },
    onAvatarChange(e) {
      const file = e.target.files?.[0]
      if (!file) return
      this.avatarUrl = URL.createObjectURL(file)
    },
    onAttachFiles(e) {
      const files = Array.from(e.target.files ?? []).map(f => f.name)
      if (files.length > 0) this.attachedFiles = [...this.attachedFiles, ...files]
    },
    onValueInput(e) {
      const v = Number(e.target.value)
      this.value = v
      this.allocValue = v
    },
    onAllocPeriodsInput(e) {
      const v = e.target.value
      this.allocPeriods = v
      this.allocRemaining = v
    },
  },
}
</script>

<template>
  <div class="ad-overlay" role="dialog" aria-modal="true" aria-labelledby="ad-title">
    <header class="ad-header">
      <div class="ad-header-left">
        <h2 id="ad-title">{{ mode === 'edit' ? 'Sửa tài sản' : 'Thêm mới tài sản' }}</h2>
      </div>
      <div class="ad-header-right">
        <a
          href="https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi"
          target="_blank"
          rel="noopener noreferrer"
          class="ad-header-btn"
          title="Hướng dẫn khai báo tài sản mới"
          aria-label="Trợ giúp"
        >
          <CircleHelp :size="19" />
        </a>
        <button type="button" class="ad-header-btn" title="Đóng (Esc)" aria-label="Đóng" @click="$emit('close')">
          <X :size="20" />
        </button>
      </div>
    </header>

    <div class="ad-page-container">
      <aside class="ad-left-card" aria-label="Mục thông tin tài sản">
        <div class="ad-avatar-box">
          <img v-if="avatarUrl" :src="avatarUrl" alt="Ảnh tài sản" />
          <div v-else class="ad-avatar-placeholder">
            <ImageIcon :size="36" :stroke-width="1.5" />
            <span>Ảnh tài sản</span>
          </div>
          <button
            type="button"
            class="ad-avatar-upload-btn"
            title="Tải ảnh tài sản"
            aria-label="Tải ảnh tài sản"
            @click="$refs.avatarInputRef?.click()"
          >
            <Camera :size="16" />
          </button>
          <input ref="avatarInputRef" type="file" accept="image/*" :style="{ display: 'none' }" @change="onAvatarChange" />
        </div>

        <nav class="ad-tab-menu">
          <button
            v-for="tab in navTabs"
            :key="tab.id"
            type="button"
            :class="'ad-tab-item' + (activeTab === tab.id ? ' active' : '')"
            @click="scrollToSection(tab.id)"
          >
            {{ tab.label }}
          </button>
        </nav>
      </aside>

      <div ref="scrollBodyRef" class="ad-right-card" @scroll="handleBodyScroll">
        <section :ref="el => setSectionRef('generalInfo', el)" class="ad-section">
          <h3 class="ad-section-title">Thông tin chung</h3>
          <div class="ad-two-col">
            <div class="ad-col">
              <div class="ad-row">
                <label for="ad-unit">Đơn vị quản lý<em class="ad-req">*</em></label>
                <div class="ad-control">
                  <select id="ad-unit" v-model="managementUnit" :class="'ad-select' + (submitted && errors.managementUnit ? ' error' : '')">
                    <option v-for="u in unitList" :key="u" :value="u">{{ u }}</option>
                  </select>
                  <span v-if="submitted && errors.managementUnit" class="ad-error-text">{{ errors.managementUnit }}</span>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-manager">Người quản lý<em class="ad-req">*</em></label>
                <div class="ad-control">
                  <select id="ad-manager" v-model="manager" :class="'ad-select' + (submitted && errors.manager ? ' error' : '')">
                    <option v-for="m in managerList" :key="m" :value="m">{{ m }}</option>
                  </select>
                  <span v-if="submitted && errors.manager" class="ad-error-text">{{ errors.manager }}</span>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-type">Loại tài sản<em class="ad-req">*</em></label>
                <div class="ad-control">
                  <select id="ad-type" v-model="assetType" :class="'ad-select' + (submitted && errors.assetType ? ' error' : '')">
                    <option value="">Chọn loại tài sản</option>
                    <option v-for="t in assetTypeOptions" :key="t" :value="t">{{ t }}</option>
                  </select>
                  <span v-if="submitted && errors.assetType" class="ad-error-text">{{ errors.assetType }}</span>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-set">Bộ tài sản</label>
                <div class="ad-control">
                  <select id="ad-set" v-model="assetSet" class="ad-select">
                    <option value="">Chọn bộ tài sản</option>
                    <option v-for="s in assetSetList" :key="s" :value="s">{{ s }}</option>
                  </select>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-name">Tên tài sản<em class="ad-req">*</em></label>
                <div class="ad-control">
                  <input
                    id="ad-name"
                    v-model="name"
                    type="text"
                    :class="'ad-input' + (submitted && errors.name ? ' error' : '')"
                    placeholder="Nhập tên tài sản"
                    autofocus
                  />
                  <span v-if="submitted && errors.name" class="ad-error-text">{{ errors.name }}</span>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-code">Mã tài sản<em class="ad-req">*</em></label>
                <div class="ad-control">
                  <input id="ad-code" v-model="code" type="text" :class="'ad-input' + (submitted && errors.code ? ' error' : '')" />
                  <span v-if="submitted && errors.code" class="ad-error-text">{{ errors.code }}</span>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-qty">Số lượng</label>
                <div class="ad-control">
                  <input id="ad-qty" v-model.number="quantity" type="number" :min="1" class="ad-input" />
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-uom">Đơn vị tính</label>
                <div class="ad-control">
                  <select id="ad-uom" v-model="uom" class="ad-select">
                    <option v-for="u in uomList" :key="u" :value="u">{{ u }}</option>
                  </select>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-value">Giá trị</label>
                <div class="ad-control">
                  <div class="ad-input-group">
                    <input
                      id="ad-value"
                      type="number"
                      :min="0"
                      :step="100000"
                      class="ad-input"
                      :value="value"
                      @input="onValueInput"
                    />
                    <select v-model="currency" aria-label="Đơn vị tiền tệ" class="ad-select ad-unit-select">
                      <option value="VND">VND</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="ad-inline-check-row">
                <label class="ad-radio-label">
                  <input v-model="assetKind" type="radio" name="assetKind" value="fixed" />
                  <span>Là tài sản cố định</span>
                </label>
                <label class="ad-radio-label">
                  <input v-model="assetKind" type="radio" name="assetKind" value="tool" />
                  <span>Là công cụ dụng cụ</span>
                </label>
              </div>

              <label class="ad-check-label">
                <input v-model="isRented" type="checkbox" />
                <span>Là tài sản đi thuê</span>
              </label>

              <div v-if="isRented" class="ad-indent-box">
                <label class="ad-radio-label">
                  <input v-model="rentType" type="radio" name="rentType" value="finance" />
                  <span>Thuê tài chính</span>
                </label>
                <label class="ad-radio-label">
                  <input v-model="rentType" type="radio" name="rentType" value="operating" />
                  <span>Thuê hoạt động</span>
                </label>
              </div>

              <label class="ad-check-label">
                <input v-model="syncAccounting" type="checkbox" />
                <span>Có đồng bộ sang AMIS Kế toán</span>
              </label>
            </div>

            <div class="ad-col">
              <div class="ad-row">
                <label for="ad-location">Vị trí tài sản<em class="ad-req">*</em></label>
                <div class="ad-control">
                  <select id="ad-location" v-model="location" :class="'ad-select' + (submitted && errors.location ? ' error' : '')">
                    <option value="">Chọn giá trị</option>
                    <option v-for="loc in locationList" :key="loc" :value="loc">{{ loc }}</option>
                  </select>
                  <span v-if="submitted && errors.location" class="ad-error-text">{{ errors.location }}</span>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-origin">Nguồn gốc</label>
                <div class="ad-control">
                  <select id="ad-origin" v-model="origin" class="ad-select">
                    <option value="">Chọn nguồn gốc</option>
                    <option v-for="o in originList" :key="o" :value="o">{{ o }}</option>
                  </select>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-purchase-date">Ngày mua<em class="ad-req">*</em></label>
                <div class="ad-control">
                  <input
                    id="ad-purchase-date"
                    v-model="purchaseDate"
                    type="date"
                    :class="'ad-input' + (submitted && errors.purchaseDate ? ' error' : '')"
                  />
                  <span v-if="submitted && errors.purchaseDate" class="ad-error-text">{{ errors.purchaseDate }}</span>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-supplier">Nhà cung cấp</label>
                <div class="ad-control">
                  <select id="ad-supplier" v-model="supplier" class="ad-select">
                    <option value="">Chọn nhà cung cấp</option>
                    <option v-for="s in supplierList" :key="s" :value="s">{{ s }}</option>
                  </select>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-contract">Số hợp đồng</label>
                <div class="ad-control">
                  <input id="ad-contract" v-model="contractNo" type="text" class="ad-input" />
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-serial">Số serial</label>
                <div class="ad-control">
                  <input id="ad-serial" v-model="serialNo" type="text" class="ad-input" />
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-spec">Quy cách tài sản</label>
                <div class="ad-control">
                  <textarea id="ad-spec" v-model="spec" class="ad-textarea" />
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-note">Ghi chú</label>
                <div class="ad-control">
                  <textarea id="ad-note" v-model="note" class="ad-textarea" />
                </div>
              </div>

              <label class="ad-check-label">
                <input v-model="isBorrowed" type="checkbox" />
                <span>Là tài sản đi mượn</span>
              </label>
            </div>
          </div>

          <div v-if="isRented" :style="{ marginTop: '22px' }">
            <div class="ad-sub-title">Thông tin đi thuê</div>
            <div class="ad-two-col">
              <div class="ad-col">
                <div class="ad-row">
                  <label for="ad-rent-dur">Thời hạn đi thuê<em class="ad-req">*</em></label>
                  <div class="ad-control">
                    <div class="ad-input-group">
                      <input
                        id="ad-rent-dur"
                        v-model="rentDuration"
                        type="number"
                        :min="1"
                        :class="'ad-input' + (submitted && errors.rentDuration ? ' error' : '')"
                      />
                      <select v-model="rentDurationUnit" class="ad-select ad-unit-select">
                        <option value="Tháng">Tháng</option>
                        <option value="Năm">Năm</option>
                      </select>
                    </div>
                    <span v-if="submitted && errors.rentDuration" class="ad-error-text">{{ errors.rentDuration }}</span>
                  </div>
                </div>
                <div class="ad-row">
                  <label for="ad-rent-exp">Hạn đi thuê</label>
                  <div class="ad-control">
                    <input id="ad-rent-exp" v-model="rentExpiry" type="date" class="ad-input" />
                  </div>
                </div>
              </div>
              <div class="ad-col">
                <div class="ad-row">
                  <label for="ad-rent-reason">Lý do đi thuê</label>
                  <div class="ad-control">
                    <textarea id="ad-rent-reason" v-model="rentReason" class="ad-textarea" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section :ref="el => setSectionRef('componentAsset', el)" class="ad-section">
          <h3 class="ad-section-title">Linh kiện</h3>
          <div v-if="components.length > 0" class="ad-chip-list">
            <div v-for="comp in components" :key="comp.id" class="ad-inline-entry">
              <input v-model="comp.name" type="text" class="ad-input" placeholder="Tên linh kiện (VD: RAM 16GB DDR5)" />
              <input v-model.number="comp.qty" type="number" :min="1" class="ad-input" placeholder="Số lượng" />
              <button
                type="button"
                class="icon-button"
                aria-label="Xóa linh kiện"
                @click="components = components.filter(c => c.id !== comp.id)"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </div>
          <div class="ad-empty-action-row">
            <span v-if="components.length === 0" class="ad-empty-italic">Chưa có linh kiện</span>
            <button
              type="button"
              class="ad-outline-link-btn"
              @click="components = [...components, { id: `cmp-${Date.now()}`, name: '', qty: 1 }]"
            >
              <Wrench :size="14" />
              <span>Lắp linh kiện vào tài sản</span>
            </button>
          </div>
        </section>

        <section :ref="el => setSectionRef('warranty', el)" class="ad-section">
          <h3 class="ad-section-title">Bảo hành</h3>
          <div class="ad-two-col">
            <div class="ad-col">
              <div class="ad-row">
                <label for="ad-w-dur">Thời gian bảo hành</label>
                <div class="ad-control">
                  <div class="ad-input-group">
                    <input id="ad-w-dur" v-model="warrantyDuration" type="number" :min="0" class="ad-input" />
                    <select v-model="warrantyUnit" class="ad-select ad-unit-select">
                      <option value="Tháng">Tháng</option>
                      <option value="Năm">Năm</option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="ad-row">
                <label for="ad-w-exp">Hạn bảo hành</label>
                <div class="ad-control">
                  <input id="ad-w-exp" v-model="warrantyExpiry" type="date" class="ad-input" />
                </div>
              </div>
            </div>
            <div class="ad-col">
              <div class="ad-row">
                <label for="ad-w-cond">Điều kiện bảo hành</label>
                <div class="ad-control">
                  <textarea id="ad-w-cond" v-model="warrantyCondition" class="ad-textarea" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section :ref="el => setSectionRef('allocation', el)" class="ad-section">
          <h3 class="ad-section-title">Thông tin phân bổ</h3>
          <div class="ad-two-col">
            <div class="ad-col">
              <div class="ad-row">
                <label for="ad-alloc-val">Giá trị tính phân bổ</label>
                <div class="ad-control">
                  <input id="ad-alloc-val" v-model.number="allocValue" type="number" :min="0" class="ad-input" />
                </div>
              </div>
              <div class="ad-row">
                <label for="ad-alloc-per">Số kỳ phân bổ</label>
                <div class="ad-control">
                  <div class="ad-input-group">
                    <input
                      id="ad-alloc-per"
                      type="number"
                      :min="0"
                      class="ad-input"
                      :value="allocPeriods"
                      @input="onAllocPeriodsInput"
                    />
                    <select v-model="allocUnit" class="ad-select ad-unit-select">
                      <option value="Tháng">Tháng</option>
                      <option value="Năm">Năm</option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="ad-row">
                <label for="ad-alloc-start">Ngày bắt đầu phân bổ</label>
                <div class="ad-control">
                  <input id="ad-alloc-start" v-model="allocStartDate" type="date" class="ad-input" />
                </div>
              </div>
            </div>

            <div class="ad-col">
              <div class="ad-row">
                <label for="ad-alloc-rem">Số kỳ phân bổ còn lại</label>
                <div class="ad-control">
                  <div class="ad-input-group">
                    <input id="ad-alloc-rem" v-model="allocRemaining" type="number" :min="0" class="ad-input" />
                    <span class="ad-suffix-text">Tháng</span>
                  </div>
                </div>
              </div>
              <div class="ad-row">
                <label for="ad-alloc-done">Giá trị đã phân bổ</label>
                <div class="ad-control">
                  <input id="ad-alloc-done" v-model.number="allocatedValue" type="number" :min="0" class="ad-input" />
                </div>
              </div>
              <div class="ad-row">
                <label for="ad-alloc-wait">Giá trị còn chờ phân bổ</label>
                <div class="ad-control">
                  <input id="ad-alloc-wait" type="text" class="ad-input" :value="formatNumber(remainingAllocValue)" disabled />
                </div>
              </div>
            </div>
          </div>

          <div class="ad-sub-title">Đánh giá lại tài sản</div>
          <div class="ad-grid-box">
            <div class="ad-grid-scroll">
              <table class="ad-grid-table">
                <thead>
                  <tr>
                    <th>Ngày đánh giá</th>
                    <th>Điều chỉnh GTCL</th>
                    <th>GTCL sau điều chỉnh</th>
                    <th>Điều chỉnh TGCL</th>
                    <th>TGCL sau điều chỉnh</th>
                    <th>Điều chỉnh HMLK</th>
                    <th>HMLK sau điều chỉnh</th>
                    <th>Giá trị KH tháng sau điều chỉnh</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td :colspan="8" class="ad-grid-empty">Không có dữ liệu</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="ad-grid-foot">
              <span class="data-annotation">Tổng số:<strong>0</strong></span>
            </div>
          </div>

          <div class="ad-sub-title">Bảng tính khấu hao</div>
          <div class="ad-grid-box">
            <div class="ad-grid-scroll">
              <table class="ad-grid-table">
                <thead>
                  <tr>
                    <th>Tháng khấu hao</th>
                    <th>Năm khấu hao</th>
                    <th>Thời gian còn lại</th>
                    <th>Khấu hao</th>
                    <th>KH lũy kế</th>
                    <th>Giá trị còn lại</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td :colspan="6" class="ad-grid-empty">Không có dữ liệu</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="ad-grid-foot">
              <span class="data-annotation">Tổng số:<strong>0</strong></span>
            </div>
          </div>
        </section>

        <section :ref="el => setSectionRef('managerment', el)" class="ad-section">
          <h3 class="ad-section-title">Đã cấp phát</h3>
          <div class="ad-two-col">
            <div class="ad-col">
              <div class="ad-row">
                <label class="ad-check-label" :style="{ paddingTop: '6px' }">
                  <input v-model="isAllocated" type="checkbox" />
                  <span>Đã cấp phát ngày</span>
                </label>
                <div class="ad-control">
                  <input v-model="allocatedDate" type="date" class="ad-input" :disabled="!isAllocated" />
                </div>
              </div>

              <div class="ad-row">
                <label>Đối tượng sử dụng</label>
                <div class="ad-inline-check-row">
                  <label class="ad-radio-label">
                    <input v-model="usageTarget" type="radio" name="usageTarget" value="employee" :disabled="!isAllocated" />
                    <span>Nhân viên</span>
                  </label>
                  <label class="ad-radio-label">
                    <input v-model="usageTarget" type="radio" name="usageTarget" value="department" :disabled="!isAllocated" />
                    <span>Phòng ban</span>
                  </label>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-user">{{ usageTarget === 'employee' ? 'Nhân viên' : 'Phòng ban' }}</label>
                <div class="ad-control">
                  <input
                    v-if="usageTarget === 'employee'"
                    id="ad-user"
                    v-model="employeeUser"
                    type="text"
                    class="ad-input"
                    :disabled="!isAllocated"
                    placeholder="Chọn hoặc nhập tên nhân viên"
                  />
                  <select v-else id="ad-user" v-model="departmentUser" class="ad-select" :disabled="!isAllocated">
                    <option v-for="u in unitList" :key="u" :value="u">{{ u }}</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="ad-col">
              <div class="ad-row">
                <label for="ad-handover">Số biên bản<em v-if="isAllocated" class="ad-req">*</em></label>
                <div class="ad-control">
                  <input
                    id="ad-handover"
                    v-model="handoverNo"
                    type="text"
                    :class="'ad-input' + (submitted && errors.handoverNo ? ' error' : '')"
                    :disabled="!isAllocated"
                    placeholder="VD: BBCP-2026/001"
                  />
                  <span v-if="submitted && errors.handoverNo" class="ad-error-text">{{ errors.handoverNo }}</span>
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-job">Vị trí công việc</label>
                <div class="ad-control">
                  <input id="ad-job" v-model="jobTitle" type="text" class="ad-input" :disabled="!isAllocated" />
                </div>
              </div>

              <div class="ad-row">
                <label for="ad-workunit">Đơn vị công tác</label>
                <div class="ad-control">
                  <select id="ad-workunit" v-model="workUnit" class="ad-select" :disabled="!isAllocated">
                    <option v-for="u in unitList" :key="u" :value="u">{{ u }}</option>
                  </select>
                </div>
              </div>

              <label class="ad-check-label">
                <input v-model="takenOutside" type="checkbox" :disabled="!isAllocated" />
                <span>Tài sản mang ra ngoài đơn vị</span>
              </label>
            </div>
          </div>
        </section>

        <section :ref="el => setSectionRef('supplier', el)" class="ad-section">
          <h3 class="ad-section-title">Nhà cung cấp bổ sung</h3>
          <div v-if="extraSuppliers.length > 0" class="ad-chip-list">
            <div v-for="sup in extraSuppliers" :key="sup.id" class="ad-inline-entry">
              <input v-model="sup.name" type="text" class="ad-input" placeholder="Tên nhà cung cấp" />
              <input v-model="sup.phone" type="text" class="ad-input" placeholder="Số điện thoại / Liên hệ" />
              <button
                type="button"
                class="icon-button"
                aria-label="Xóa nhà cung cấp"
                @click="extraSuppliers = extraSuppliers.filter(s => s.id !== sup.id)"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </div>
          <div class="ad-empty-action-row">
            <span v-if="extraSuppliers.length === 0" class="ad-empty-italic">Chưa có thông tin nhà cung cấp bổ sung</span>
            <button
              type="button"
              class="ad-outline-link-btn"
              @click="extraSuppliers = [...extraSuppliers, { id: `sup-${Date.now()}`, name: '', phone: '' }]"
            >
              <Plus :size="14" />
              <span>Thêm nhà cung cấp</span>
            </button>
          </div>
        </section>

        <section :ref="el => setSectionRef('attachments', el)" class="ad-section">
          <h3 class="ad-section-title">Tệp đính kèm</h3>
          <div v-if="attachedFiles.length > 0" class="ad-chip-list">
            <div v-for="(fileName, idx) in attachedFiles" :key="`${fileName}-${idx}`" class="ad-file-item">
              <span :style="{ display: 'inline-flex', alignItems: 'center', gap: '8px' }">
                <Paperclip :size="14" color="#0e9a62" />
                <span>{{ fileName }}</span>
              </span>
              <button
                type="button"
                class="icon-button"
                :aria-label="`Xóa tệp ${fileName}`"
                @click="attachedFiles = attachedFiles.filter((_, i) => i !== idx)"
              >
                <X :size="15" />
              </button>
            </div>
          </div>
          <div class="ad-empty-action-row">
            <span v-if="attachedFiles.length === 0" class="ad-empty-italic">Chưa có tài liệu được tải lên</span>
            <button type="button" class="ad-outline-link-btn" @click="$refs.attachInputRef?.click()">
              <FileText :size="14" />
              <span>Thêm tài liệu</span>
            </button>
            <input ref="attachInputRef" type="file" multiple :style="{ display: 'none' }" @change="onAttachFiles" />
          </div>
        </section>

        <section :ref="el => setSectionRef('contracts', el)" class="ad-section">
          <h3 class="ad-section-title">Hợp đồng/Giấy chứng nhận</h3>
          <div v-if="contracts.length > 0" class="ad-chip-list">
            <div v-for="ct in contracts" :key="ct.id" class="ad-inline-entry">
              <input v-model="ct.code" type="text" class="ad-input" placeholder="Số hợp đồng / Giấy chứng nhận" />
              <input v-model="ct.title" type="text" class="ad-input" placeholder="Tên hợp đồng / Nội dung" />
              <button
                type="button"
                class="icon-button"
                aria-label="Xóa hợp đồng"
                @click="contracts = contracts.filter(c => c.id !== ct.id)"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </div>
          <div class="ad-empty-action-row">
            <span v-if="contracts.length === 0" class="ad-empty-italic">Chưa có thông tin hợp đồng/giấy chứng nhận</span>
            <button
              type="button"
              class="ad-outline-link-btn"
              @click="contracts = [...contracts, { id: `ct-${Date.now()}`, code: '', title: '' }]"
            >
              <Plus :size="14" />
              <span>Thêm nhanh hợp đồng/giấy chứng nhận</span>
            </button>
          </div>
        </section>

        <section :ref="el => setSectionRef('other', el)" class="ad-section">
          <h3 class="ad-section-title">Thông tin khác</h3>
          <div v-if="customFields.length > 0" class="ad-chip-list">
            <div v-for="cf in customFields" :key="cf.id" class="ad-inline-entry">
              <input v-model="cf.label" type="text" class="ad-input" placeholder="Tên thông tin tùy chỉnh" />
              <input v-model="cf.val" type="text" class="ad-input" placeholder="Giá trị" />
              <button
                type="button"
                class="icon-button"
                aria-label="Xóa thông tin tùy chỉnh"
                @click="customFields = customFields.filter(x => x.id !== cf.id)"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </div>
          <div class="ad-empty-action-row">
            <span v-if="customFields.length === 0" class="ad-empty-italic">Chưa có thông tin tùy chỉnh</span>
            <button
              type="button"
              class="ad-outline-link-btn"
              @click="customFields = [...customFields, { id: `cf-${Date.now()}`, label: '', val: '' }]"
            >
              <Plus :size="14" />
              <span>Thêm thông tin tùy chỉnh</span>
            </button>
          </div>
        </section>
      </div>
    </div>

    <footer class="ad-footer">
      <button type="button" class="ad-btn-cancel" @click="$emit('close')">Hủy</button>
      <button v-if="mode === 'add'" type="button" class="ad-btn-save-add" @click="submit(true)">
        Lưu và thêm mới
      </button>
      <button type="button" class="ad-btn-save" @click="submit(false)">Lưu</button>
    </footer>
  </div>
</template>
