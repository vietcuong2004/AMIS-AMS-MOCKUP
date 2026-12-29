<script>
import { CalendarDays, Clock3, MapPin, Plus, Upload, X } from 'lucide-vue-next'
import TableFieldControl from './TableFieldControl.vue'
import PeoplePicker from '@/components/PeoplePicker.vue'
import { formatDuration, todayKey, tripDuration } from '@/pages/car-management/car-assignment/booking/model.js'
import { choiceTypes, numericTypes } from './workflow-demo.js'
import '@/assets/styles/booking-controls.css'
import { textValue } from './workflow-helpers.js'

const parts = value => (Array.isArray(value) ? value : value ? [value] : [])

export default {
  name: 'FormControls',
  components: {
    CalendarDays,
    Clock3,
    MapPin,
    Plus,
    Upload,
    X,
    TableFieldControl,
    PeoplePicker,
  },
  props: {
    field: {
      type: Object,
      required: true,
    },
    value: {
      type: [String, Array, Number, Boolean],
      default: undefined,
    },
    directory: {
      type: Object,
      required: true,
    },
    editor: {
      type: Boolean,
      required: true,
    },
    minimum: {
      type: Number,
      default: undefined,
    },
    leader: {
      type: String,
      default: undefined,
    },
  },
  emits: ['update'],
  data() {
    return {
      choiceTypes,
      id: 'wf-ctrl-' + Math.random().toString(36).slice(2, 9),
      fileError: '',
      personSearch: '',
      picker: null,
    }
  },
  computed: {
    disabled() {
      return !!this.field.readOnly
    },
    label() {
      return this.field.label
    },
    text() {
      return textValue(this.value ?? '')
    },
    required() {
      return !this.editor && !!this.field.required && !this.disabled
    },
    people() {
      return this.directory.people
    },
    lookup() {
      if (this.field.type === 'vehicle') {
        return Object.fromEntries(this.directory.vehicles.map(vehicle => [vehicle.id, vehicle.name + ' · ' + vehicle.plate]))
      }
      if (['employee', 'driver', 'participants'].includes(this.field.type)) {
        return Object.fromEntries(this.people.map(person => [person.id, person.name]))
      }
      return this.field.options || {}
    },
    times() {
      return Array.isArray(this.value) ? this.value : [todayKey(), '08:30', todayKey(), '17:30']
    },
    tripDurationValue() {
      return tripDuration(this.times[0] + 'T' + this.times[1], this.times[2] + 'T' + this.times[3])
    },
    isSinglePerson() {
      return this.field.id === 'leaderId'
    },
    personIds() {
      return this.isSinglePerson ? (this.text ? [this.text] : []) : parts(this.value)
    },
    chosenPeople() {
      return this.people.filter(person => this.personIds.includes(person.id))
    },
    filteredChosenPeople() {
      return this.chosenPeople.filter(
        person => this.isSinglePerson || person.name.toLowerCase().includes(this.personSearch.toLowerCase()),
      )
    },
    numeric() {
      return numericTypes.includes(this.field.type)
    },
    inputType() {
      if (this.numeric) return 'number'
      if (this.field.type === 'datetime') return 'datetime-local'
      if (['date', 'month', 'time', 'url', 'email'].includes(this.field.type)) return this.field.type
      return 'text'
    },
  },
  methods: {
    parts,
    formatDuration,
    avatarInitials(name) {
      return name.trim().split(/\s+/).slice(-2).map(word => word[0]).join('').toUpperCase()
    },
    onRouteInput(index, v) {
      const curr = parts(this.value)
      this.$emit('update', index === 0 ? [v, curr[1] || ''] : [curr[0] || '', v])
    },
    onTimeInput(index, date) {
      this.$emit(
        'update',
        this.times.map((item, i) =>
          i === index || (index === 0 && i === 2 && (this.times[0] === this.times[2] || date > this.times[2])) ? date : item,
        ),
      )
    },
    onSelectChange(event) {
      const select = event.target
      if (this.field.type === 'multiple') {
        this.$emit('update', Array.from(select.selectedOptions, option => option.value))
      } else {
        this.$emit('update', select.value)
      }
    },
    onFileChange(event) {
      const input = event.currentTarget
      const files = Array.from(input.files || [])
      const types = this.field.accept?.split(',').map(type => type.trim().toLowerCase()).filter(Boolean)
      const invalidType = files.some(file =>
        types?.length
          ? !types.some(type =>
              type.startsWith('.')
                ? file.name.toLowerCase().endsWith(type)
                : type.endsWith('/*')
                ? file.type.startsWith(type.slice(0, -1))
                : file.type === type,
            )
          : this.field.type === 'image' && !file.type.startsWith('image/'),
      )
      if (
        invalidType ||
        files.some(file => this.field.maxMb && file.size > this.field.maxMb * 1024 ** 2) ||
        (this.field.maxFiles && files.length > this.field.maxFiles)
      ) {
        this.fileError = 'Kiểm tra định dạng, dung lượng hoặc số tệp.'
      } else {
        this.fileError = ''
        this.$emit('update', files.map(file => file.name))
      }
      input.value = ''
    },
    onPickerConfirm(next) {
      this.$emit('update', this.isSinglePerson ? next[0] || '' : next)
      this.picker = null
      this.personSearch = ''
    },
  },
}
</script>

<template>
  <h3 v-if="field.type === 'heading'">{{ label }}</h3>
  <p v-else-if="field.type === 'guidance'">{{ field.help || label }}</p>
  <hr v-else-if="field.type === 'divider'" />
  <template v-else-if="field.type === 'template'">
    <a v-if="/^https?:\/\//i.test(field.value || '')" :href="field.value" target="_blank" rel="noreferrer">{{ label }}</a>
    <span v-else>{{ label }}</span>
  </template>
  <template v-else>
    <TableFieldControl
      v-if="field.type === 'table'"
      :field="field"
      :value="value"
      @update="v => $emit('update', v)"
    />

    <output v-else-if="field.type === 'formula'" :aria-label="label" class="wf-formula-result">
      {{ text || '—' }}
    </output>

    <div v-else-if="field.type === 'route'" class="booking-route">
      <label v-for="(name, index) in ['Điểm đi', 'Điểm đến']" :key="name">
        <MapPin v-if="index" :size="17" class="route-destination" aria-hidden="true" />
        <span v-else class="route-origin" aria-hidden="true" />
        <input
          class="booking-input"
          :disabled="disabled"
          :aria-label="name"
          :aria-describedby="field.help ? id : undefined"
          :placeholder="name"
          :maxlength="160"
          :required="required"
          :value="parts(value)[index] || ''"
          @input="onRouteInput(index, $event.target.value)"
        />
      </label>
    </div>

    <template v-else-if="field.type === 'tripTime'">
      <div class="booking-times">
        <label v-for="(name, index) in ['Ngày đi', 'Giờ đi', 'Ngày về', 'Giờ về']" :key="name" class="booking-clock">
          <input
            class="booking-input"
            :disabled="disabled"
            :type="index % 2 ? 'time' : 'date'"
            :required="required"
            :aria-label="name"
            :aria-describedby="field.help ? id : undefined"
            :value="times[index] || ''"
            @input="onTimeInput(index, $event.target.value)"
          />
          <Clock3 v-if="index % 2" :size="15" aria-hidden="true" />
          <CalendarDays v-else :size="15" aria-hidden="true" />
        </label>
      </div>
      <p class="booking-duration">Tổng thời gian: {{ tripDurationValue > 0 ? formatDuration(tripDurationValue) : '—' }}</p>
    </template>

    <span v-else-if="field.type === 'requester'" class="booking-requester">
      <span class="booking-avatar" aria-hidden="true">{{ avatarInitials(directory.requester) }}</span>
      {{ directory.requester }}
    </span>

    <textarea
      v-else-if="field.type === 'textarea'"
      class="booking-input"
      :disabled="disabled"
      :aria-label="label"
      :aria-describedby="field.help ? id : undefined"
      :required="required"
      :placeholder="field.placeholder"
      :maxlength="field.maxLength"
      rows="3"
      :value="text"
      @input="$emit('update', $event.target.value)"
    />

    <template v-else-if="field.id === 'leaderId' || field.type === 'participants'">
      <input
        v-if="!isSinglePerson"
        v-model="personSearch"
        class="booking-input"
        type="search"
        aria-label="Tìm người tham gia"
        placeholder="Tìm người tham gia..."
      />
      <div v-for="person in filteredChosenPeople" :key="person.id" class="booking-selected-person">
        <span class="booking-avatar" aria-hidden="true">{{ avatarInitials(person.name) }}</span>
        {{ person.name }}
        <button
          type="button"
          :disabled="disabled"
          :aria-label="'Xóa ' + person.name"
          @click="$emit('update', isSinglePerson ? '' : personIds.filter(pid => pid !== person.id))"
        >
          <X :size="14" />
        </button>
      </div>
      <button
        type="button"
        class="booking-add-person"
        :disabled="disabled"
        :aria-label="'Chọn ' + label.toLowerCase()"
        @click="picker = { role: isSinglePerson ? 'leader' : 'participants', trigger: $event.currentTarget }"
      >
        <Plus :size="17" />{{ isSinglePerson && personIds.length ? 'Đổi người' : 'Thêm người' }}
      </button>
      <PeoplePicker
        v-if="picker"
        :picker="picker"
        :people="isSinglePerson ? people : people.filter(person => person.id !== leader)"
        :initial="personIds"
        :query="isSinglePerson ? '' : personSearch"
        @close="picker = null"
        @confirm="onPickerConfirm"
      />
    </template>

    <select
      v-else-if="choiceTypes.includes(field.type) || ['employee', 'driver', 'vehicle'].includes(field.type)"
      class="booking-input"
      :disabled="disabled"
      :aria-label="label"
      :aria-describedby="field.help ? id : undefined"
      :required="required"
      :multiple="field.type === 'multiple'"
      :value="field.type === 'multiple' ? parts(value) : text"
      @change="onSelectChange"
    >
      <option v-if="field.type !== 'multiple'" value="">{{ field.placeholder || 'Chọn...' }}</option>
      <option v-for="[optId, name] in Object.entries(lookup)" :key="optId" :value="optId">{{ name }}</option>
    </select>

    <input
      v-else-if="field.type === 'checkbox'"
      type="checkbox"
      :aria-label="label"
      :required="required"
      :checked="text === 'yes'"
      :disabled="disabled"
      @change="$emit('update', $event.target.checked ? 'yes' : 'no')"
    />

    <template v-else-if="field.type === 'image' || field.type === 'file'">
      <input
        ref="uploadRef"
        type="file"
        hidden
        :aria-label="label"
        :accept="field.accept || (field.type === 'image' ? 'image/*' : undefined)"
        :multiple="field.maxFiles !== 1"
        @change="onFileChange"
      />
      <button class="button booking-upload" type="button" :disabled="disabled" @click="$refs.uploadRef?.click()">
        <Upload :size="15" />{{ field.type === 'image' ? 'Tải ảnh lên' : 'Tải tệp lên' }}
      </button>
      <small v-if="text" class="wf-file-names">{{ text }}</small>
      <p v-if="fileError" class="form-error" role="alert">{{ fileError }}</p>
    </template>

    <input
      v-else
      class="booking-input"
      :disabled="disabled"
      :aria-label="label"
      :aria-describedby="field.help ? id : undefined"
      :type="inputType"
      :placeholder="field.placeholder"
      :required="required"
      :value="text"
      :maxlength="field.maxLength"
      :min="minimum ?? field.min"
      :max="field.max"
      :step="numeric && (field.type === 'decimal' || field.type === 'km') ? '0.1' : undefined"
      @input="$emit('update', $event.target.value)"
    />

    <small v-if="field.help" :id="id" class="wf-help">{{ field.help }}</small>
  </template>
</template>
