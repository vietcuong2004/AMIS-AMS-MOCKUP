<script>
import { CarFront, Clock3, MapPin, UserRound } from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import StatusBadge from './StatusBadge.vue'
import { browserDemo, dispatchMethods, message, statusLabel, timestamp, transportTypes } from './model.js'

export default {
  name: 'BookingDialog',
  components: {
    CarFront,
    Clock3,
    MapPin,
    UserRound,
    Dialog,
    StatusBadge,
  },
  props: {
    item: {
      type: Object,
      required: true,
    },
    vehicles: {
      type: Array,
      required: true,
    },
    people: {
      type: Array,
      required: true,
    },
    role: {
      type: String,
      default: undefined,
    },
    actor: {
      type: String,
      default: undefined,
    },
  },
  emits: ['close', 'save'],
  data() {
    return {
      browserDemo,
      dispatchMethods,
      transportTypes,
      error: '',
      busy: false,
      selectedAction: null,
      transport: '',
    }
  },
  computed: {
    vehicle() {
      return this.vehicles.find(v => v.id === this.item.vehicleId)
    },
    approver() {
      return this.item.status === 'rentalPending'
        ? this.item.rentalApprover || this.item.approver
        : this.item.approver
    },
    assignedActor() {
      return this.role === 'approver' ? this.approver : this.role === 'driver' ? this.item.driver : undefined
    },
    actions() {
      return (this.item.actions || []).filter(
        action => action.role === this.role && (!this.assignedActor || this.assignedActor === this.actor),
      )
    },
    choosingTransport() {
      return (
        this.item.status === 'self' &&
        this.actions.some(action => action.id === 'publicTransport' || action.id === 'requestRental')
      )
    },
    transportAction() {
      return this.actions.find(action =>
        this.transport === 'public'
          ? action.id === 'publicTransport'
          : this.transport === 'rental' && action.id === 'requestRental',
      )
    },
  },
  methods: {
    statusLabel,
    timestamp,
    defaultSelectedPerson(selectedId) {
      return this.people.some(person => person.id === selectedId) ? selectedId : ''
    },
    async apply(action, fields = {}) {
      this.busy = true
      this.error = ''
      try {
        const saved = await this.$store.dispatch('car/updateBooking', {
          id: this.item.id,
          payload: {
            action: action.id,
            role: this.role,
            actor: this.actor,
            revision: this.item.revision,
            ...fields,
          },
        })
        this.$emit('save', saved)
      } catch (err) {
        this.error = message(err)
      } finally {
        this.busy = false
      }
    },
    submitTransport(event) {
      if (!this.transportAction) return
      const form = event.currentTarget
      void this.apply(this.transportAction, Object.fromEntries(new FormData(form)))
    },
    submitAction(event) {
      if (!this.selectedAction) return
      const form = event.currentTarget
      void this.apply(this.selectedAction, Object.fromEntries(new FormData(form)))
    },
    downloadDemo(imageId, imageName) {
      void import('./demo-bookings.js')
        .then(({ downloadDemoAttachment }) => downloadDemoAttachment(this.item.id, imageId, imageName))
        .catch(err => {
          this.error = message(err)
        })
    },
    onTransportChange(e) {
      this.transport = e.target.value
      this.error = ''
    },
    onActionClick(action) {
      if (action.form) {
        this.selectedAction = action
        this.error = ''
      } else {
        void this.apply(action)
      }
    },
  },
}
</script>

<template>
  <Dialog :title="item.title" subtitle="Chi tiết chuyến đi" :busy="busy" @close="$emit('close')">
    <div class="dialog-body detail">
      <StatusBadge :status="item.status" :label="statusLabel(item.status, role)" />
      <dl>
        <div><dt><UserRound :size="15" /> Người đặt</dt><dd>{{ item.requester }}</dd></div>
        <div><dt><Clock3 :size="15" /> Khởi hành</dt><dd>{{ timestamp(item.start) }}</dd></div>
        <div><dt><Clock3 :size="15" /> Kết thúc dự kiến</dt><dd>{{ timestamp(item.end) }}</dd></div>
        <div><dt><MapPin :size="15" /> Lộ trình</dt><dd>{{ item.origin }} → {{ item.destination }}</dd></div>
        <div v-if="vehicle"><dt><CarFront :size="15" /> Xe và tài xế</dt><dd>{{ vehicle.name }} · {{ vehicle.plate }} / {{ item.driver }}</dd></div>
        <div v-if="item.passengers"><dt>Người đi cùng</dt><dd>{{ item.passengers }}</dd></div>
        <div v-if="item.notes"><dt>Ghi chú</dt><dd>{{ item.notes }}</dd></div>
        <div><dt>HCTH điều phối xe</dt><dd>{{ item.coordinator }}</dd></div>
        <div v-if="item.purpose"><dt>Mục đích</dt><dd>{{ item.purpose }}</dd></div>
        <div v-if="item.requestedDispatchMethod"><dt>Hình thức đề xuất</dt><dd>{{ dispatchMethods[item.requestedDispatchMethod] }}</dd></div>
        <div v-if="item.requestedTransportType"><dt>Loại phương tiện đề xuất</dt><dd>{{ transportTypes[item.requestedTransportType] }}</dd></div>
        <div v-if="item.requestedRentalReason"><dt>Giải trình lý do thuê xe</dt><dd>{{ item.requestedRentalReason }}</dd></div>
        <div v-if="item.suggestedApprover"><dt>Người phê duyệt đề xuất</dt><dd>{{ item.suggestedApprover }}</dd></div>
        <div v-if="item.dispatchMethod"><dt>Hình thức điều phối</dt><dd>{{ dispatchMethods[item.dispatchMethod] }}</dd></div>
        <div v-if="item.approver"><dt>Người phê duyệt</dt><dd>{{ item.approver }}</dd></div>
        <div v-if="item.rejectionReason"><dt>Lý do từ chối điều phối</dt><dd>{{ item.rejectionReason }}</dd></div>
        <div v-if="item.rentalApprover"><dt>Người duyệt thuê xe</dt><dd>{{ item.rentalApprover }}</dd></div>
        <div v-if="item.rentalReason"><dt>Lý do thuê xe</dt><dd>{{ item.rentalReason }}</dd></div>
        <div v-if="item.rentalVehicle">
          <dt>Xe dịch vụ</dt>
          <dd>{{ [item.rentalVehicle, item.rentalPlate, item.rentalDriver].filter(Boolean).join(' · ') }}</dd>
        </div>
        <div v-if="item.startKm !== undefined"><dt>Km đầu</dt><dd>{{ item.startKm }}</dd></div>
        <div v-if="item.endKm !== undefined"><dt>Km cuối</dt><dd>{{ item.endKm }}</dd></div>
        <div v-if="item.tripCost !== undefined"><dt>Chi phí phát sinh</dt><dd>{{ item.tripCost.toLocaleString('vi-VN') }} ₫</dd></div>
        <div v-if="item.returnCondition"><dt>Tình trạng xe khi trả</dt><dd>{{ item.returnCondition }}</dd></div>
        <div v-if="item.driverRating !== undefined"><dt>Đánh giá tài xế</dt><dd>{{ item.driverRating }}/5 sao</dd></div>
        <div v-if="item.leader"><dt>Trưởng đoàn</dt><dd>{{ item.leader }}</dd></div>
        <div v-if="item.participants?.length"><dt>Người tham gia</dt><dd>{{ item.participants.join(', ') }}</dd></div>
        <div v-if="item.attachments?.length">
          <dt>Ảnh đính kèm</dt>
          <dd class="detail-attachments">
            <template v-for="image in item.attachments" :key="image.id">
              <button v-if="browserDemo" class="button" type="button" @click="downloadDemo(image.id, image.name)">
                {{ image.name }}
              </button>
              <a v-else :href="'/api/bookings/' + item.id + '/attachments/' + image.id" target="_blank" rel="noreferrer">
                {{ image.name }}
              </a>
            </template>
          </dd>
        </div>
      </dl>

      <form v-if="choosingTransport" class="assignment" @submit.prevent="submitTransport">
        <h3>Chọn loại phương tiện</h3>
        <div class="fields">
          <label class="span-two">
            Loại phương tiện
            <select
              aria-label="Loại phương tiện"
              required
              :value="transport"
              :disabled="busy"
              @change="onTransportChange"
            >
              <option value="">Chọn loại phương tiện</option>
              <option value="public">Xe công cộng</option>
              <option value="rental">Thuê xe dịch vụ</option>
            </select>
          </label>
          <template v-if="transport === 'rental'">
            <label>
              Người phê duyệt thuê xe dịch vụ
              <select
                name="rentalApproverId"
                aria-label="Người phê duyệt thuê xe dịch vụ"
                required
                :value="defaultSelectedPerson(item.suggestedApproverId)"
              >
                <option value="" disabled>Chọn người phê duyệt thuê xe dịch vụ</option>
                <option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}</option>
              </select>
            </label>
            <label class="span-two">
              Giải trình lý do
              <textarea name="rentalReason" :value="item.requestedRentalReason" required :maxlength="500" />
            </label>
          </template>
        </div>
        <button v-if="transportAction" class="button primary" type="submit" :disabled="busy">
          {{ transport === 'public' ? 'Gửi HCTH' : 'Gửi phê duyệt' }}
        </button>
      </form>

      <form v-if="selectedAction?.form" class="assignment" @submit.prevent="submitAction">
        <h3>{{ selectedAction.label }}</h3>
        <div class="fields">
          <template v-if="selectedAction.form === 'companyApprover'">
            <label>
              Người phê duyệt
              <select name="approverId" aria-label="Người phê duyệt" required :value="defaultSelectedPerson(item.suggestedApproverId)">
                <option value="" disabled>Chọn người phê duyệt</option>
                <option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}</option>
              </select>
            </label>
          </template>
          <template v-else-if="selectedAction.form === 'reason'">
            <label class="span-two">Lý do từ chối<textarea name="reason" required :maxlength="500" /></label>
          </template>
          <template v-else-if="selectedAction.form === 'assignment'">
            <label>
              Phương tiện
              <select name="vehicleId" required value="">
                <option value="" disabled>Chọn xe</option>
                <option v-for="v in vehicles" :key="v.id" :value="v.id">{{ v.name }} · {{ v.plate }}</option>
              </select>
            </label>
            <label>
              Tài xế
              <select name="driverId" aria-label="Tài xế" required value="">
                <option value="" disabled>Chọn tài xế</option>
                <option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}</option>
              </select>
            </label>
          </template>
          <template v-else-if="selectedAction.form === 'startKm'">
            <label>Km đầu<input name="startKm" type="number" min="0" step="0.1" required /></label>
          </template>
          <template v-else-if="selectedAction.form === 'finishDrive'">
            <label>Km cuối<input name="endKm" type="number" :min="item.startKm ?? 0" step="0.1" required /></label>
            <label>Chi phí phát sinh (đồng)<input name="tripCost" type="number" min="0" value="0" required /></label>
          </template>
          <template v-else-if="selectedAction.form === 'returnVehicle'">
            <label class="span-two">Tình trạng xe khi trả<textarea name="returnCondition" required :maxlength="500" /></label>
            <label>
              Đánh giá tài xế
              <select name="driverRating" required value="">
                <option value="" disabled>Chọn số sao</option>
                <option v-for="val in [1, 2, 3, 4, 5]" :key="val" :value="val">{{ val }} sao</option>
              </select>
            </label>
          </template>
          <template v-else-if="selectedAction.form === 'rentalRequest'">
            <label>
              Người phê duyệt thuê xe dịch vụ
              <select
                name="rentalApproverId"
                aria-label="Người phê duyệt thuê xe dịch vụ"
                required
                :value="defaultSelectedPerson(item.suggestedApproverId)"
              >
                <option value="" disabled>Chọn người phê duyệt thuê xe dịch vụ</option>
                <option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}</option>
              </select>
            </label>
            <label class="span-two">
              Giải trình lý do
              <textarea name="rentalReason" :value="item.requestedRentalReason" required :maxlength="500" />
            </label>
          </template>
          <template v-else-if="selectedAction.form === 'rentalDetails'">
            <label>Tên xe dịch vụ<input name="rentalVehicle" required :maxlength="160" /></label>
            <label>Biển số xe dịch vụ<input name="rentalPlate" required :maxlength="160" /></label>
            <label>Tài xế xe dịch vụ<input name="rentalDriver" :maxlength="160" /></label>
          </template>
        </div>
        <button class="button" type="button" :disabled="busy" @click="selectedAction = null; error = ''">
          Quay lại
        </button>
        {{ ' ' }}
        <button :class="'button ' + (selectedAction.danger ? 'danger' : 'primary')" :disabled="busy">
          {{ selectedAction.label }}
        </button>
      </form>

      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    </div>

    <footer class="dialog-actions">
      <button class="button" :disabled="busy" @click="$emit('close')">Đóng</button>
      <template v-if="!choosingTransport && !selectedAction">
        <button
          v-for="action in actions"
          :key="action.id"
          type="button"
          :class="'button ' + (action.danger ? 'danger' : action.id === item.requestedDispatchMethod ? 'primary' : '')"
          :disabled="busy"
          @click="onActionClick(action)"
        >
          {{ action.label }}
        </button>
      </template>
    </footer>
  </Dialog>
</template>
