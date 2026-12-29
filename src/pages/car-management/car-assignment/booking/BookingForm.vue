<script>
import { CalendarDays, ChevronDown, Clock3, Info, MapPin, Plus, Upload, X } from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import PeoplePicker from '@/components/PeoplePicker.vue'
import { addDays, dispatchMethods, formatDuration, matches, message, transportTypes, tripDuration } from './model.js'
import '@/assets/styles/booking-controls.css'
import './booking-form.css'

const allowedImages = ['image/jpeg', 'image/png', 'image/webp']

export default {
  name: 'BookingForm',
  components: {
    CalendarDays,
    ChevronDown,
    Clock3,
    Info,
    MapPin,
    Plus,
    Upload,
    X,
    Dialog,
    PeoplePicker,
  },
  props: {
    start: {
      type: String,
      required: true,
    },
    end: {
      type: String,
      default: undefined,
    },
    people: {
      type: Array,
      required: true,
    },
    requester: {
      type: String,
      required: true,
    },
  },
  emits: ['close', 'save'],
  data() {
    const startDate = this.start.slice(0, 10)
    const startTime = this.start.slice(11)
    const startHour = Number(this.start.slice(11, 13))
    const endDate = this.end?.slice(0, 10) || addDays(startDate, startHour === 23 ? 1 : 0)
    const endTime = this.end?.slice(11) || String((startHour + 1) % 24).padStart(2, '0') + ':' + this.start.slice(14)
    return {
      allowedImages,
      dispatchMethods,
      transportTypes,
      startDate,
      startTime,
      endDate,
      endTime,
      picker: null,
      leaderId: '',
      participantIds: [],
      dispatchMethod: 'company',
      transportType: 'rental',
      participantSearch: '',
      images: [],
      error: '',
      busy: false,
      titleInputEl: null,
    }
  },
  computed: {
    selfManaged() {
      return this.dispatchMethod === 'selfManaged'
    },
    needsRentalReason() {
      return this.selfManaged && this.transportType === 'rental'
    },
    needsApprover() {
      return !this.selfManaged || this.needsRentalReason
    },
    startValue() {
      return this.startDate + 'T' + this.startTime
    },
    endValue() {
      return this.endDate + 'T' + this.endTime
    },
    duration() {
      return tripDuration(this.startValue, this.endValue)
    },
    leader() {
      return this.people.find(person => person.id === this.leaderId)
    },
    participants() {
      return this.people.filter(person => this.participantIds.includes(person.id))
    },
    matchingParticipants() {
      return this.participants.filter(person => matches(this.participantSearch, person.name, person.id))
    },
  },
  mounted() {
    this.titleInputEl = this.$refs.titleRef ?? null
  },
  methods: {
    formatDuration,
    avatarInitials(name) {
      return name.trim().split(/\s+/).slice(-2).map(word => word[0]).join('').toUpperCase()
    },
    encodeImage(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.addEventListener('load', () => resolve({ name: file.name, data: String(reader.result).split(',')[1] }))
        reader.addEventListener('error', () => reject(new Error('Không đọc được ảnh ' + file.name + '.')))
        reader.readAsDataURL(file)
      })
    },
    addImages(files) {
      if (!files.length) return
      if (files.some(file => !allowedImages.includes(file.type) || file.size > 2 * 1024 * 1024)) {
        this.error = 'Chỉ tải ảnh PNG, JPEG hoặc WebP, tối đa 2 MB mỗi ảnh.'
        return
      }
      if (this.images.length + files.length > 3) {
        this.error = 'Chỉ được tải tối đa 3 ảnh.'
        return
      }
      this.images = [...this.images, ...files]
      this.error = ''
    },
    onFileChange(event) {
      const input = event.currentTarget
      this.addImages(Array.from(input.files || []))
      input.value = ''
    },
    onStartDateInput(e) {
      const v = e.target.value
      if (v > this.endDate || this.startDate === this.endDate) this.endDate = v
      this.startDate = v
    },
    async submit(event) {
      const formEl = event.currentTarget
      if (!(this.duration > 0) || !this.leaderId || !this.images.length) {
        this.error = !(this.duration > 0)
          ? 'Giờ kết thúc phải sau giờ khởi hành.'
          : !this.leaderId
          ? 'Vui lòng chọn trưởng đoàn.'
          : 'Vui lòng tải ít nhất một ảnh đính kèm.'
        return
      }
      const fields = Object.fromEntries(new FormData(formEl))
      this.busy = true
      this.error = ''
      try {
        const attachments = await Promise.all(this.images.map(this.encodeImage))
        const saved = await this.$store.dispatch('car/createBooking', {
          ...fields,
          start: this.startValue,
          end: this.endValue,
          leaderId: this.leaderId,
          participantIds: this.participantIds,
          attachments,
        })
        this.$emit('save', saved)
      } catch (err) {
        this.error = message(err)
      } finally {
        this.busy = false
      }
    },
    onConfirmPicker(ids) {
      if (!this.picker) return
      if (this.picker.role === 'leader') {
        const id = ids[0] || ''
        this.leaderId = id
        this.participantIds = this.participantIds.filter(person => person !== id)
      } else {
        this.participantIds = ids
        this.participantSearch = ''
      }
      this.error = ''
      this.picker = null
    },
  },
}
</script>

<template>
  <Dialog title="Đặt xe" class-name="booking-create" :busy="busy" :initial-focus-el="titleInputEl" @close="$emit('close')">
    <form class="booking-form" @submit.prevent="submit">
      <div class="booking-form-content">
        <section class="booking-main">
          <input
            ref="titleRef"
            class="booking-title"
            name="title"
            aria-label="Tiêu đề chuyến đi"
            placeholder="Nhập tiêu đề"
            required
            :maxlength="160"
          />
          <div class="booking-fields">
            <div class="booking-row">
              <span class="booking-label">Người đặt xe</span>
              <span class="booking-requester">
                <span class="booking-avatar" aria-hidden="true">{{ avatarInitials(requester) }}</span>
                {{ requester }}
              </span>
            </div>

            <div class="booking-row booking-row-top">
              <span class="booking-label">Lộ trình<span aria-hidden="true" class="booking-required">*</span></span>
              <div class="booking-route">
                <label>
                  <span class="route-origin" aria-hidden="true" />
                  <input class="booking-input" name="origin" aria-label="Điểm đi" placeholder="Điểm đi" required :maxlength="160" />
                </label>
                <label>
                  <MapPin :size="17" class="route-destination" aria-hidden="true" />
                  <input class="booking-input" name="destination" aria-label="Điểm đến" placeholder="Điểm đến" required :maxlength="160" />
                </label>
              </div>
            </div>

            <label class="booking-row">
              <span class="booking-label">Mục đích</span>
              <input class="booking-input" name="purpose" placeholder="Mục đích chuyến đi" :maxlength="500" />
            </label>

            <div class="booking-row booking-row-top">
              <span class="booking-label">Thời gian<span aria-hidden="true" class="booking-required">*</span></span>
              <div>
                <div class="booking-times">
                  <label class="booking-clock">
                    <input
                      class="booking-input"
                      type="date"
                      lang="vi"
                      aria-label="Ngày đi"
                      :value="startDate"
                      required
                      @input="onStartDateInput"
                    />
                    <CalendarDays :size="15" aria-hidden="true" />
                  </label>
                  <label class="booking-clock">
                    <input v-model="startTime" class="booking-input" type="time" lang="vi" aria-label="Giờ đi" required />
                    <Clock3 :size="15" aria-hidden="true" />
                  </label>
                  <span class="booking-time-separator" aria-hidden="true">–</span>
                  <label class="booking-clock">
                    <input v-model="endDate" class="booking-input" type="date" lang="vi" aria-label="Ngày về" required />
                    <CalendarDays :size="15" aria-hidden="true" />
                  </label>
                  <label class="booking-clock">
                    <input v-model="endTime" class="booking-input" type="time" lang="vi" aria-label="Giờ về" required />
                    <Clock3 :size="15" aria-hidden="true" />
                  </label>
                </div>
                <div class="booking-duration" aria-live="polite">
                  Tổng thời gian: {{ duration > 0 ? formatDuration(duration) : '—' }}
                </div>
              </div>
            </div>

            <label class="booking-row">
              <span class="booking-label">HCTH điều phối xe<span aria-hidden="true" class="booking-required">*</span></span>
              <span class="booking-select">
                <select class="booking-input" name="coordinatorId" aria-label="HCTH điều phối xe" required value="">
                  <option value="" disabled>Chọn HCTH điều phối xe</option>
                  <option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}</option>
                </select>
                <ChevronDown :size="14" aria-hidden="true" />
              </span>
            </label>

            <label class="booking-row">
              <span class="booking-label">Hình thức điều phối<span aria-hidden="true" class="booking-required">*</span></span>
              <span class="booking-select">
                <select
                  v-model="dispatchMethod"
                  class="booking-input"
                  name="requestedDispatchMethod"
                  aria-label="Hình thức điều phối"
                  required
                >
                  <option v-for="[value, label] in Object.entries(dispatchMethods)" :key="value" :value="value">{{ label }}</option>
                </select>
                <ChevronDown :size="14" aria-hidden="true" />
              </span>
            </label>

            <label v-if="selfManaged" class="booking-row">
              <span class="booking-label">Loại phương tiện<span aria-hidden="true" class="booking-required">*</span></span>
              <span class="booking-select">
                <select
                  v-model="transportType"
                  class="booking-input"
                  name="requestedTransportType"
                  aria-label="Loại phương tiện"
                  required
                >
                  <option v-for="[value, label] in Object.entries(transportTypes)" :key="value" :value="value">{{ label }}</option>
                </select>
                <ChevronDown :size="14" aria-hidden="true" />
              </span>
            </label>

            <label v-if="needsApprover" class="booking-row">
              <span class="booking-label">Người phê duyệt<span aria-hidden="true" class="booking-required">*</span></span>
              <span class="booking-select">
                <select class="booking-input" name="suggestedApproverId" aria-label="Người phê duyệt" value="" required>
                  <option value="">Chọn người phê duyệt</option>
                  <option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}</option>
                </select>
                <ChevronDown :size="14" aria-hidden="true" />
              </span>
            </label>

            <label v-if="needsRentalReason" class="booking-row booking-row-top">
              <span class="booking-label">Giải trình lý do<span aria-hidden="true" class="booking-required">*</span></span>
              <textarea
                class="booking-input booking-notes"
                name="requestedRentalReason"
                aria-label="Giải trình lý do"
                placeholder="Nhập giải trình lý do thuê xe dịch vụ"
                rows="3"
                :maxlength="500"
                required
              />
            </label>

            <div class="booking-row booking-row-top">
              <span class="booking-label">Ảnh đính kèm<span aria-hidden="true" class="booking-required">*</span></span>
              <div class="booking-attachments">
                <input
                  ref="uploadRef"
                  type="file"
                  aria-label="Ảnh đính kèm"
                  :accept="allowedImages.join(',')"
                  multiple
                  hidden
                  @change="onFileChange"
                />
                <button class="button booking-upload" type="button" @click="$refs.uploadRef?.click()">
                  <Upload :size="15" /> Tải ảnh lên
                </button>
                <span v-for="(file, index) in images" :key="file.name + index" class="booking-file">
                  <span>{{ file.name }}</span>
                  <button
                    type="button"
                    :aria-label="'Xóa ảnh ' + file.name"
                    @click="images = images.filter((_, i) => i !== index)"
                  >
                    <X :size="14" />
                  </button>
                </span>
              </div>
            </div>

            <p v-if="error" class="form-error" role="alert">{{ error }}</p>
          </div>
        </section>

        <aside class="booking-people">
          <section>
            <h3>
              Trưởng đoàn<span aria-hidden="true" class="booking-required">*</span>
              <Info :size="15" aria-label="Chọn một người làm trưởng đoàn" />
            </h3>
            <div v-if="leader" class="booking-selected-person">
              <span class="booking-avatar" aria-hidden="true">{{ avatarInitials(leader.name) }}</span>
              {{ leader.name }}
              <button type="button" aria-label="Xóa trưởng đoàn" @click="leaderId = ''">
                <X :size="14" />
              </button>
            </div>
            <button
              class="booking-add-person"
              type="button"
              @click="picker = { role: 'leader', trigger: $event.currentTarget }"
            >
              <Plus :size="18" />{{ leader ? 'Đổi người' : 'Thêm người' }}
            </button>
          </section>

          <section>
            <h3>Người tham gia</h3>
            <input
              v-model="participantSearch"
              class="booking-input"
              aria-label="Tìm người tham gia"
              placeholder="Tìm người tham gia..."
            />
            <div v-for="person in matchingParticipants" :key="person.id" class="booking-selected-person">
              <span class="booking-avatar" aria-hidden="true">{{ avatarInitials(person.name) }}</span>
              {{ person.name }}
              <button
                type="button"
                :aria-label="'Xóa ' + person.name"
                @click="participantIds = participantIds.filter(id => id !== person.id)"
              >
                <X :size="14" />
              </button>
            </div>
            <button
              class="booking-add-person"
              type="button"
              @click="picker = { role: 'participants', trigger: $event.currentTarget }"
            >
              <Plus :size="18" /> Thêm người
            </button>
          </section>
        </aside>
      </div>

      <footer class="dialog-actions">
        <button type="button" class="button" :disabled="busy" @click="$emit('close')">Đóng</button>
        <button type="submit" class="button primary" :disabled="busy">
          {{ busy ? 'Đang gửi…' : needsApprover ? 'Gửi phê duyệt' : 'Gửi' }}
        </button>
      </footer>
    </form>

    <PeoplePicker
      v-if="picker"
      :picker="picker"
      :people="picker.role === 'leader' ? people : people.filter(person => person.id !== leaderId)"
      :initial="picker.role === 'leader' ? (leaderId ? [leaderId] : []) : participantIds"
      :query="picker.role === 'leader' ? '' : participantSearch"
      @close="picker = null"
      @confirm="onConfirmPicker"
    />
  </Dialog>
</template>
