<script>
import { mapGetters } from 'vuex'
import { ChevronDown, ChevronUp, CircleHelp, Ellipsis, Info, Search, X } from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import { initialAssetGroups, initialAssetTypes } from '@/pages/asset-type/catalog-data.js'
import { initialAssets } from '@/pages/asset/asset-list-data.js'
import { getAuditCopy } from '../audit-copy.js'
import { assetsMatchingSchedule } from '../audit-asset-scope.js'
import { initialAuditRecords } from '../audit-data.js'
import { localDate } from '../operation-log-data.js'

const all = '*'
const distinct = values => [...new Set(values.filter(value => value && value !== '-' && value !== 'Tất cả'))]
const locations = distinct(initialAssets.map(asset => asset.location))
const groups = initialAssetGroups.map(group => group.name)
const types = distinct([...initialAssetTypes.map(type => type.name), ...initialAssets.map(asset => asset.assetType)])
const assetSourceLabels = { all: 'all', inUse: 'inUseSource', unused: 'unusedSource' }

const optionsFor = values => values.map(value => ({ value, label: value }))
const formatDate = date => date.split('-').reverse().join('/')
const withoutAll = values => values.filter(value => value !== all)
const matches = (selection, value) => selection.includes(all) || selection.includes(value)

export default {
  name: 'ScheduleAuditDialog',
  components: {
    ChevronDown,
    ChevronUp,
    CircleHelp,
    Ellipsis,
    Info,
    Search,
    X,
    Dialog,
  },
  props: {
    organization: {
      type: String,
      required: true,
    },
    initialKind: {
      type: String,
      required: true,
    },
  },
  emits: ['close', 'schedule'],
  data() {
    return {
      all,
      id: 'audit-sched-' + Math.random().toString(36).slice(2, 9),
      unit: this.organization,
      date: localDate(),
      kind: this.initialKind,
      source: 'all',
      classification: 'Tất cả',
      selectedAssets: [all],
      selectedLocations: [all],
      selectedGroups: [all],
      selectedTypes: [all],
      customPurpose: null,
      notifyEmployees: false,
      helpOpen: false,
      submitted: false,
      openPicker: null,
      pickerQuery: '',
    }
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
    defaultPurpose() {
      return this.isEnglish
        ? `Inventory count at ${this.unit} through ${formatDate(this.date)}`
        : `Kiểm kê tài sản tại ${this.unit} đến ngày ${formatDate(this.date)}`
    },
    purpose() {
      return this.customPurpose ?? this.defaultPurpose
    },
    scope() {
      return {
        source: this.source,
        classification: this.classification,
        locations: withoutAll(this.selectedLocations),
        groups: withoutAll(this.selectedGroups),
        types: withoutAll(this.selectedTypes),
      }
    },
    scopedAssets() {
      return assetsMatchingSchedule(this.scope)
    },
    chosenAssets() {
      return this.scopedAssets.filter(asset => matches(this.selectedAssets, asset.id))
    },
    unitOptions() {
      return optionsFor(distinct([this.organization, ...initialAuditRecords.map(record => record.unit), ...initialAssets.map(asset => asset.managementUnit)]))
    },
    allOption() {
      return { value: all, label: this.t('all') }
    },
    assetOptions() {
      return [
        this.allOption,
        ...this.scopedAssets.map(asset => ({ value: asset.id, label: asset.code + ' · ' + asset.name })),
      ]
    },
    locationOptions() {
      return [this.allOption, ...optionsFor(locations)]
    },
    groupOptions() {
      return [this.allOption, ...optionsFor(groups)]
    },
    typeOptions() {
      return [this.allOption, ...optionsFor(types)]
    },
    sourceOptions() {
      return Object.keys(assetSourceLabels).map(value => ({
        value,
        label: this.t(assetSourceLabels[value]),
      }))
    },
    classificationOptions() {
      return [
        { value: 'Tất cả', label: this.t('all') },
        { value: 'TSCĐ', label: this.t('fixedAsset') },
        { value: 'CCDC', label: this.t('toolsSupplies') },
      ]
    },
    requiredField() {
      return [
        { values: this.selectedAssets, label: this.t('selectAssets') },
        { values: this.selectedLocations, label: this.t('assetLocation') },
        { values: this.selectedGroups, label: this.t('assetGroup') },
        { values: this.selectedTypes, label: this.t('assetType') },
      ].find(field => !field.values.length)
    },
    error() {
      if (!this.submitted) return ''
      if (this.requiredField) return this.t('requiredSelection') + ' ' + this.requiredField.label
      if (!this.chosenAssets.length) return this.t('noMatchingAssets')
      return ''
    },
  },
  watch: {
    openPicker(val) {
      if (val) this.$nextTick(() => this.$refs.searchInputRef?.focus())
    },
  },
  methods: {
    openDropdown(key) {
      if (this.openPicker === key) {
        this.openPicker = null
        return
      }
      this.pickerQuery = ''
      this.openPicker = key
      this.$nextTick(() => this.$refs.searchInputRef?.focus())
    },
    handlePickerBlur(event, key) {
      const currentTarget = event.currentTarget
      if (this.openPicker === key && !currentTarget.contains(event.relatedTarget)) {
        this.openPicker = null
      }
    },
    handlePickerKeyDown(event, key) {
      if (event.key === 'Escape' && this.openPicker === key) {
        event.preventDefault()
        event.stopPropagation()
        this.openPicker = null
      }
    },
    filterOptions(opts) {
      const q = this.pickerQuery.trim().toLocaleLowerCase()
      if (!q) return opts
      return opts.filter(o => o.label.toLocaleLowerCase().includes(q))
    },
    toggleMulti(current, value) {
      if (value === all) return [all]
      if (current.includes(value)) return current.filter(item => item !== value)
      return [...current.filter(item => item !== all), value]
    },
    schedule() {
      this.submitted = true
      if (this.requiredField || !this.chosenAssets.length || !this.purpose.trim()) return
      const displaySelection = values => (values.includes(all) ? 'Tất cả' : values.join(', '))
      this.$emit('schedule', {
        id: `audit-${crypto.randomUUID()}`,
        createdDate: formatDate(localDate()),
        purpose: this.purpose.trim(),
        toDate: formatDate(this.date),
        unit: this.unit,
        location: displaySelection(this.selectedLocations),
        assetGroup: displaySelection(this.selectedGroups),
        assetType: displaySelection(this.selectedTypes),
        assetClassification: this.classification,
        status: 'Chưa kiểm kê',
        progress: 0,
        syncStatus: '-',
        schedule: {
          ...this.scope,
          kind: this.kind,
          assetIds: this.chosenAssets.map(asset => asset.id),
          notifyEmployees: this.notifyEmployees,
        },
      })
    },
  },
}
</script>

<template>
  <Dialog :title="t('scheduleTitle')" class-name="audit-schedule-dialog" :close-label="t('close')" @close="$emit('close')">
    <template #headerActions>
      <button
        type="button"
        class="icon-button audit-schedule-help"
        :aria-label="t('help')"
        :aria-expanded="helpOpen"
        :aria-controls="helpOpen ? id + '-help' : undefined"
        @click="helpOpen = !helpOpen"
      >
        <CircleHelp :size="18" />
      </button>
    </template>

    <form data-no-translate @submit.prevent="schedule">
      <div class="dialog-body audit-schedule-fields">
        <p v-if="helpOpen" :id="id + '-help'" class="audit-schedule-guidance">{{ t('scheduleHelp') }}</p>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-unit'">
            {{ t('countUnit') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </label>
          <div
            class="audit-schedule-picker"
            @focusout="handlePickerBlur($event, 'unit')"
            @keydown="handlePickerKeyDown($event, 'unit')"
          >
            <div class="audit-schedule-picker-control">
              <button
                :id="id + '-unit'"
                type="button"
                class="audit-schedule-picker-trigger"
                :aria-label="t('countUnit')"
                :aria-expanded="openPicker === 'unit'"
                @click="openDropdown('unit')"
              >
                <span>{{ unitOptions.find(o => o.value === unit)?.label ?? t('choose') }}</span>
                <ChevronDown :size="15" />
              </button>
              <button
                type="button"
                class="audit-schedule-browse"
                :aria-label="t('choose') + ' · ' + t('countUnit')"
                :aria-expanded="openPicker === 'unit'"
                @click="openPicker === 'unit' ? $refs.searchInputRef?.focus() : openDropdown('unit')"
              >
                <Ellipsis :size="17" />
              </button>
            </div>
            <div v-if="openPicker === 'unit'" class="audit-schedule-options" role="group" :aria-label="t('countUnit')">
              <label class="audit-schedule-search">
                <Search :size="14" />
                <input
                  ref="searchInputRef"
                  v-model="pickerQuery"
                  :aria-label="t('searchOptions')"
                  :placeholder="t('searchOptions')"
                />
              </label>
              <div class="audit-schedule-option-list">
                <button
                  v-for="option in filterOptions(unitOptions)"
                  :key="option.value"
                  type="button"
                  :aria-pressed="unit === option.value"
                  @click="unit = option.value; openPicker = null"
                >
                  {{ option.label }}
                </button>
                <p v-if="!filterOptions(unitOptions).length">{{ t('noOptions') }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-date'">
            {{ t('to') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </label>
          <input :id="id + '-date'" v-model="date" class="audit-schedule-date" type="date" required />
        </div>

        <div class="audit-schedule-row">
          <span :id="id + '-kind'" class="audit-schedule-label">
            {{ t('countKind') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </span>
          <div class="audit-schedule-kinds" role="radiogroup" :aria-labelledby="id + '-kind'">
            <label v-for="value in ['detail', 'quantity']" :key="value">
              <input v-model="kind" type="radio" name="kind" :value="value" />
              <span>{{ t(value === 'detail' ? 'detailKind' : 'quantityKind') }}</span>
              <Info :size="15" role="img" :aria-label="t(value === 'detail' ? 'detailHelp' : 'quantityHelp')">
                <title>{{ t(value === 'detail' ? 'detailHelp' : 'quantityHelp') }}</title>
              </Info>
            </label>
          </div>
        </div>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-source'">
            {{ t('assetSource') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </label>
          <div
            class="audit-schedule-picker"
            @focusout="handlePickerBlur($event, 'source')"
            @keydown="handlePickerKeyDown($event, 'source')"
          >
            <div :class="'audit-schedule-picker-control' + (openPicker === 'source' ? ' open' : '')">
              <button
                :id="id + '-source'"
                type="button"
                class="audit-schedule-picker-trigger"
                :aria-label="t('assetSource')"
                :aria-expanded="openPicker === 'source'"
                aria-haspopup="listbox"
                @click="openDropdown('source')"
              >
                <span>{{ sourceOptions.find(o => o.value === source)?.label ?? '' }}</span>
                <ChevronUp v-if="openPicker === 'source'" :size="15" />
                <ChevronDown v-else :size="15" />
              </button>
            </div>
            <div v-if="openPicker === 'source'" class="audit-select-menu" role="listbox" :aria-label="t('assetSource')">
              <button
                v-for="option in sourceOptions"
                :key="option.value"
                type="button"
                role="option"
                :aria-selected="option.value === source"
                :class="'audit-select-option' + (option.value === source ? ' selected' : '')"
                @click="source = option.value; selectedAssets = [all]; openPicker = null"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-assets'">
            {{ t('selectAssets') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </label>
          <div
            class="audit-schedule-picker"
            @focusout="handlePickerBlur($event, 'assets')"
            @keydown="handlePickerKeyDown($event, 'assets')"
          >
            <div :class="'audit-schedule-picker-control' + (submitted && !selectedAssets.length ? ' invalid' : '')">
              <div v-if="selectedAssets.length > 0" class="audit-schedule-chips">
                <span v-for="val in selectedAssets" :key="val" class="audit-schedule-chip">
                  <span :title="assetOptions.find(o => o.value === val)?.label ?? val">
                    {{ assetOptions.find(o => o.value === val)?.label ?? val }}
                  </span>
                  <button
                    type="button"
                    :aria-label="t('removeSelection') + ' ' + (assetOptions.find(o => o.value === val)?.label ?? val)"
                    @click="selectedAssets = selectedAssets.filter(item => item !== val)"
                  >
                    <X :size="13" />
                  </button>
                </span>
              </div>
              <button
                :id="id + '-assets'"
                type="button"
                class="audit-schedule-picker-trigger"
                :aria-label="t('selectAssets')"
                :aria-expanded="openPicker === 'assets'"
                :aria-invalid="(submitted && !selectedAssets.length) || undefined"
                @click="openDropdown('assets')"
              >
                <span v-if="selectedAssets.length === 0">{{ t('choose') }}</span>
                <ChevronDown :size="15" />
              </button>
            </div>
            <div v-if="openPicker === 'assets'" class="audit-schedule-options" role="group" :aria-label="t('selectAssets')">
              <label class="audit-schedule-search">
                <Search :size="14" />
                <input ref="searchInputRef" v-model="pickerQuery" :aria-label="t('searchOptions')" :placeholder="t('searchOptions')" />
              </label>
              <div class="audit-schedule-option-list">
                <label v-for="option in filterOptions(assetOptions)" :key="option.value">
                  <input
                    type="checkbox"
                    :checked="selectedAssets.includes(option.value)"
                    @change="selectedAssets = toggleMulti(selectedAssets, option.value)"
                  />
                  {{ option.label }}
                </label>
                <p v-if="!filterOptions(assetOptions).length">{{ t('noOptions') }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-locations'">
            {{ t('assetLocation') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </label>
          <div
            class="audit-schedule-picker"
            @focusout="handlePickerBlur($event, 'locations')"
            @keydown="handlePickerKeyDown($event, 'locations')"
          >
            <div :class="'audit-schedule-picker-control' + (submitted && !selectedLocations.length ? ' invalid' : '')">
              <div v-if="selectedLocations.length > 0" class="audit-schedule-chips">
                <span v-for="val in selectedLocations" :key="val" class="audit-schedule-chip">
                  <span :title="locationOptions.find(o => o.value === val)?.label ?? val">
                    {{ locationOptions.find(o => o.value === val)?.label ?? val }}
                  </span>
                  <button
                    type="button"
                    :aria-label="t('removeSelection') + ' ' + (locationOptions.find(o => o.value === val)?.label ?? val)"
                    @click="selectedLocations = selectedLocations.filter(item => item !== val); selectedAssets = [all]"
                  >
                    <X :size="13" />
                  </button>
                </span>
              </div>
              <button
                :id="id + '-locations'"
                type="button"
                class="audit-schedule-picker-trigger"
                :aria-label="t('assetLocation')"
                :aria-expanded="openPicker === 'locations'"
                :aria-invalid="(submitted && !selectedLocations.length) || undefined"
                @click="openDropdown('locations')"
              >
                <span v-if="selectedLocations.length === 0">{{ t('choose') }}</span>
                <ChevronDown :size="15" />
              </button>
              <button
                type="button"
                class="audit-schedule-browse"
                :aria-label="t('choose') + ' · ' + t('assetLocation')"
                :aria-expanded="openPicker === 'locations'"
                @click="openPicker === 'locations' ? $refs.searchInputRef?.focus() : openDropdown('locations')"
              >
                <Ellipsis :size="17" />
              </button>
            </div>
            <div v-if="openPicker === 'locations'" class="audit-schedule-options" role="group" :aria-label="t('assetLocation')">
              <label class="audit-schedule-search">
                <Search :size="14" />
                <input ref="searchInputRef" v-model="pickerQuery" :aria-label="t('searchOptions')" :placeholder="t('searchOptions')" />
              </label>
              <div class="audit-schedule-option-list">
                <label v-for="option in filterOptions(locationOptions)" :key="option.value">
                  <input
                    type="checkbox"
                    :checked="selectedLocations.includes(option.value)"
                    @change="selectedLocations = toggleMulti(selectedLocations, option.value); selectedAssets = [all]"
                  />
                  {{ option.label }}
                </label>
                <p v-if="!filterOptions(locationOptions).length">{{ t('noOptions') }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-groups'">
            {{ t('assetGroup') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </label>
          <div
            class="audit-schedule-picker"
            @focusout="handlePickerBlur($event, 'groups')"
            @keydown="handlePickerKeyDown($event, 'groups')"
          >
            <div :class="'audit-schedule-picker-control' + (submitted && !selectedGroups.length ? ' invalid' : '')">
              <div v-if="selectedGroups.length > 0" class="audit-schedule-chips">
                <span v-for="val in selectedGroups" :key="val" class="audit-schedule-chip">
                  <span :title="groupOptions.find(o => o.value === val)?.label ?? val">
                    {{ groupOptions.find(o => o.value === val)?.label ?? val }}
                  </span>
                  <button
                    type="button"
                    :aria-label="t('removeSelection') + ' ' + (groupOptions.find(o => o.value === val)?.label ?? val)"
                    @click="selectedGroups = selectedGroups.filter(item => item !== val); selectedAssets = [all]"
                  >
                    <X :size="13" />
                  </button>
                </span>
              </div>
              <button
                :id="id + '-groups'"
                type="button"
                class="audit-schedule-picker-trigger"
                :aria-label="t('assetGroup')"
                :aria-expanded="openPicker === 'groups'"
                :aria-invalid="(submitted && !selectedGroups.length) || undefined"
                @click="openDropdown('groups')"
              >
                <span v-if="selectedGroups.length === 0">{{ t('choose') }}</span>
                <ChevronDown :size="15" />
              </button>
              <button
                type="button"
                class="audit-schedule-browse"
                :aria-label="t('choose') + ' · ' + t('assetGroup')"
                :aria-expanded="openPicker === 'groups'"
                @click="openPicker === 'groups' ? $refs.searchInputRef?.focus() : openDropdown('groups')"
              >
                <Ellipsis :size="17" />
              </button>
            </div>
            <div v-if="openPicker === 'groups'" class="audit-schedule-options" role="group" :aria-label="t('assetGroup')">
              <label class="audit-schedule-search">
                <Search :size="14" />
                <input ref="searchInputRef" v-model="pickerQuery" :aria-label="t('searchOptions')" :placeholder="t('searchOptions')" />
              </label>
              <div class="audit-schedule-option-list">
                <label v-for="option in filterOptions(groupOptions)" :key="option.value">
                  <input
                    type="checkbox"
                    :checked="selectedGroups.includes(option.value)"
                    @change="selectedGroups = toggleMulti(selectedGroups, option.value); selectedAssets = [all]"
                  />
                  {{ option.label }}
                </label>
                <p v-if="!filterOptions(groupOptions).length">{{ t('noOptions') }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-types'">
            {{ t('assetType') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </label>
          <div
            class="audit-schedule-picker"
            @focusout="handlePickerBlur($event, 'types')"
            @keydown="handlePickerKeyDown($event, 'types')"
          >
            <div :class="'audit-schedule-picker-control' + (submitted && !selectedTypes.length ? ' invalid' : '')">
              <div v-if="selectedTypes.length > 0" class="audit-schedule-chips">
                <span v-for="val in selectedTypes" :key="val" class="audit-schedule-chip">
                  <span :title="typeOptions.find(o => o.value === val)?.label ?? val">
                    {{ typeOptions.find(o => o.value === val)?.label ?? val }}
                  </span>
                  <button
                    type="button"
                    :aria-label="t('removeSelection') + ' ' + (typeOptions.find(o => o.value === val)?.label ?? val)"
                    @click="selectedTypes = selectedTypes.filter(item => item !== val); selectedAssets = [all]"
                  >
                    <X :size="13" />
                  </button>
                </span>
              </div>
              <button
                :id="id + '-types'"
                type="button"
                class="audit-schedule-picker-trigger"
                :aria-label="t('assetType')"
                :aria-expanded="openPicker === 'types'"
                :aria-invalid="(submitted && !selectedTypes.length) || undefined"
                @click="openDropdown('types')"
              >
                <span v-if="selectedTypes.length === 0">{{ t('choose') }}</span>
                <ChevronDown :size="15" />
              </button>
              <button
                type="button"
                class="audit-schedule-browse"
                :aria-label="t('choose') + ' · ' + t('assetType')"
                :aria-expanded="openPicker === 'types'"
                @click="openPicker === 'types' ? $refs.searchInputRef?.focus() : openDropdown('types')"
              >
                <Ellipsis :size="17" />
              </button>
            </div>
            <div v-if="openPicker === 'types'" class="audit-schedule-options" role="group" :aria-label="t('assetType')">
              <label class="audit-schedule-search">
                <Search :size="14" />
                <input ref="searchInputRef" v-model="pickerQuery" :aria-label="t('searchOptions')" :placeholder="t('searchOptions')" />
              </label>
              <div class="audit-schedule-option-list">
                <label v-for="option in filterOptions(typeOptions)" :key="option.value">
                  <input
                    type="checkbox"
                    :checked="selectedTypes.includes(option.value)"
                    @change="selectedTypes = toggleMulti(selectedTypes, option.value); selectedAssets = [all]"
                  />
                  {{ option.label }}
                </label>
                <p v-if="!filterOptions(typeOptions).length">{{ t('noOptions') }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-class'">
            {{ t('assetClassification') }}
          </label>
          <div
            class="audit-schedule-picker"
            @focusout="handlePickerBlur($event, 'classification')"
            @keydown="handlePickerKeyDown($event, 'classification')"
          >
            <div :class="'audit-schedule-picker-control' + (openPicker === 'classification' ? ' open' : '')">
              <button
                :id="id + '-class'"
                type="button"
                class="audit-schedule-picker-trigger"
                :aria-label="t('assetClassification')"
                :aria-expanded="openPicker === 'classification'"
                aria-haspopup="listbox"
                @click="openDropdown('classification')"
              >
                <span>{{ classificationOptions.find(o => o.value === classification)?.label ?? '' }}</span>
                <ChevronUp v-if="openPicker === 'classification'" :size="15" />
                <ChevronDown v-else :size="15" />
              </button>
            </div>
            <div v-if="openPicker === 'classification'" class="audit-select-menu" role="listbox" :aria-label="t('assetClassification')">
              <button
                v-for="option in classificationOptions"
                :key="option.value"
                type="button"
                role="option"
                :aria-selected="option.value === classification"
                :class="'audit-select-option' + (option.value === classification ? ' selected' : '')"
                @click="classification = option.value; selectedAssets = [all]; openPicker = null"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="audit-schedule-row">
          <label class="audit-schedule-label" :for="id + '-purpose'">
            {{ t('purpose') }} <span class="audit-schedule-required" aria-hidden="true">*</span>
          </label>
          <input
            :id="id + '-purpose'"
            type="text"
            required
            pattern=".*\S.*"
            :title="purpose"
            :value="purpose"
            @input="customPurpose = $event.target.value"
          />
        </div>

        <label class="audit-schedule-notify">
          <input v-model="notifyEmployees" type="checkbox" />{{ t('notifyEmployees') }}
        </label>
        <p v-if="error" class="audit-schedule-error" role="alert">{{ error }}</p>
      </div>

      <div class="dialog-actions">
        <button type="button" class="button" @click="$emit('close')">{{ t('dismiss') }}</button>
        <button type="submit" class="button primary">{{ t('scheduleSubmit') }}</button>
      </div>
    </form>
  </Dialog>
</template>
