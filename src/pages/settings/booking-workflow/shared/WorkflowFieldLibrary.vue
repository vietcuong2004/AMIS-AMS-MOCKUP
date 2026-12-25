<script>
import {
  AlignLeft,
  ArrowDownToLine,
  Building2,
  CalendarDays,
  CalendarRange,
  ChartNoAxesColumnIncreasing,
  Hash,
  Image,
  Link,
  ListChecks,
  ListFilter,
  Percent,
  RectangleEllipsis,
  Search,
  SquareCheck,
  UserRound,
  Wallet,
  X,
} from 'lucide-vue-next'
import { libraryFieldTypes } from './workflow-demo.js'

const fieldIcons = {
  text: 'RectangleEllipsis',
  textarea: 'AlignLeft',
  select: 'ListFilter',
  multiple: 'ListChecks',
  date: 'CalendarDays',
  month: 'CalendarRange',
  number: 'Hash',
  decimal: 'ChartNoAxesColumnIncreasing',
  money: 'Wallet',
  percent: 'Percent',
  checkbox: 'SquareCheck',
  url: 'Link',
  employee: 'UserRound',
  organization: 'Building2',
  file: 'ArrowDownToLine',
  image: 'Image',
}

const normalize = text =>
  text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')

export default {
  name: 'WorkflowFieldLibrary',
  components: {
    AlignLeft,
    ArrowDownToLine,
    Building2,
    CalendarDays,
    CalendarRange,
    ChartNoAxesColumnIncreasing,
    Hash,
    Image,
    Link,
    ListChecks,
    ListFilter,
    Percent,
    RectangleEllipsis,
    Search,
    SquareCheck,
    UserRound,
    Wallet,
    X,
  },
  props: {
    search: {
      type: String,
      required: true,
    },
  },
  emits: ['search', 'add', 'dragStart', 'dragEnd'],
  data() {
    return {
      fieldIcons,
    }
  },
  computed: {
    fields() {
      const q = normalize(this.search.trim())
      return Object.entries(libraryFieldTypes).filter(([, label]) => normalize(label).includes(q))
    },
  },
}
</script>

<template>
  <label class="search wf-search">
    <Search :size="16" aria-hidden="true" />
    <input
      type="search"
      aria-label="Tìm kiếm trường"
      placeholder="Tìm kiếm trường"
      :value="search"
      @input="$emit('search', $event.target.value)"
    />
    <button v-if="search" type="button" aria-label="Xóa tìm kiếm trường" @click="$emit('search', '')">
      <X :size="15" />
    </button>
  </label>

  <section v-if="fields.length" class="wf-library" aria-label="Biểu mẫu nhập liệu">
    <ul>
      <li v-for="[type, label] in fields" :key="type">
        <button
          type="button"
          class="wf-library-item"
          draggable="true"
          @dragstart="$emit('dragStart', $event, type)"
          @dragend="$emit('dragEnd')"
          @click="$emit('add', type)"
        >
          <component :is="fieldIcons[type]" class="wf-library-icon" :size="16" aria-hidden="true" />
          <span>{{ label }}</span>
        </button>
      </li>
    </ul>
  </section>
  <p v-else class="wf-empty wf-library-empty" role="status">Không tìm thấy loại trường phù hợp.</p>
</template>
