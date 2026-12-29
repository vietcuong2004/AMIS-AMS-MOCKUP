<script>
import { mapState } from 'vuex'
import {
  CirclePlay,
  Clock,
  Maximize2,
  Settings,
  Sparkles,
  SquareMinus,
  SquarePlus,
  X,
} from 'lucide-vue-next'
import AiAssistantView from './components/AiAssistantView.vue'
import AvaChatDialog from './components/AvaChatDialog.vue'
import BarChart from './components/BarChart.vue'
import BusinessProcessView from './components/BusinessProcessView.vue'
import ChartModal from './components/ChartModal.vue'
import StackedUnitChart from './components/StackedUnitChart.vue'
import {
  formatTimeNow,
  groupStats,
  kpiItems,
  maintenanceCosts,
  monthlyTrend,
  reminderGroups,
  repairCosts,
} from './overview-data.js'
import './overview.css'

export default {
  name: 'OverviewPage',
  components: {
    CirclePlay,
    Clock,
    Maximize2,
    Settings,
    Sparkles,
    SquareMinus,
    SquarePlus,
    X,
    AiAssistantView,
    AvaChatDialog,
    BarChart,
    BusinessProcessView,
    ChartModal,
    StackedUnitChart,
  },
  data() {
    return {
      groupStats,
      kpiItems,
      monthlyTrend,
      reminderGroups,
      activeTab: 'overview',
      bannerVisible: true,
      avaOpen: false,
      expandedReminders: {},
      openParam: null,
      maximizedChart: null,
      fluctuationPeriod: 'Năm 2026',
      reportDate: '29/12/2026',
      costType: 'repair',
      updatedAt: {
        ...Object.fromEntries(kpiItems.map(item => [item.id, '11:15'])),
        groupStats: '',
        monthlyTrend: '',
        unitUsage: '',
        repairCost: '',
        reminders: '',
      },
    }
  },
  computed: {
    ...mapState('app', ['organization', 'avaChatTrigger', 'aiTabTrigger', 'processAction']),
    activeCostData() {
      return this.costType === 'repair' ? repairCosts : maintenanceCosts
    },
    activeCostTitle() {
      return this.costType === 'repair' ? 'Chi phí sửa chữa tài sản' : 'Chi phí bảo dưỡng tài sản'
    },
  },
  watch: {
    avaChatTrigger(val) {
      if (val > 0) this.avaOpen = true
    },
    aiTabTrigger(val) {
      if (val > 0) this.activeTab = 'ai'
    },
    processAction: {
      immediate: true,
      handler(val) {
        if (val) this.activeTab = 'process'
      },
    },
  },
  methods: {
    startGuide() {
      this.$store.commit('app/SET_SELF_STUDY_OPEN', true)
    },
    reloadCard(id) {
      this.updatedAt = { ...this.updatedAt, [id]: formatTimeNow() }
    },
    toggleReminder(id) {
      this.expandedReminders = {
        ...this.expandedReminders,
        [id]: !this.expandedReminders[id],
      }
    },
  },
}
</script>

<template>
  <div class="overview-container">
    <div class="overview-tabs">
      <div class="overview-tab-list" role="tablist" aria-label="Phân mục tổng quan">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'ai'"
          :class="'overview-tab overview-tab-ai' + (activeTab === 'ai' ? ' active' : '')"
          @click="activeTab = 'ai'"
        >
          <Sparkles :size="15" class="overview-tab-ai-icon" />
          <span class="overview-tab-ai-label">Trợ lý AI</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'overview'"
          :class="'overview-tab' + (activeTab === 'overview' ? ' active' : '')"
          @click="activeTab = 'overview'"
        >
          <span>Tổng quan</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'process'"
          :class="'overview-tab' + (activeTab === 'process' ? ' active' : '')"
          @click="activeTab = 'process'"
        >
          <span>Quy trình nghiệp vụ</span>
          <span class="overview-tab-badge">Mới</span>
        </button>
      </div>

      <button type="button" class="overview-start-btn" aria-label="Bắt đầu sử dụng" @click="startGuide">
        <CirclePlay :size="16" />
        <span>Bắt đầu sử dụng</span>
      </button>
    </div>

    <div v-if="activeTab === 'overview'" class="overview-page">
      <h1 class="overview-heading">Tổng quan thống kê tài sản</h1>

      <section v-if="bannerVisible" class="ava-banner" aria-label="Tóm tắt từ AVA Tài sản">
        <button
          type="button"
          class="ava-close"
          aria-label="Đóng thông báo AVA"
          @click="bannerVisible = false"
        >
          <X :size="16" />
        </button>
        <div class="ava-avatar-col">
          <img src="/assets/icon-agent-ams.webp" alt="AVA Tài sản" class="ava-avatar-img" />
        </div>
        <div class="ava-content">
          <p>
            Chào <b>chị Nguyễn Vân Anh ADMIN</b>,
          </p>
          <p>
            Tính đến hiện tại, đơn vị đang quản lý tổng cộng <b>998 tài sản</b> với tổng giá trị
            <b>3,5 tỷ đồng</b>, trải rộng trên các nhóm trạng thái sử dụng khác nhau.
          </p>
          <p>
            Tháng này, tổng tài sản đã mua thêm <b>77 tài sản</b> (tương đương <b>7.72%</b> tổng tài sản), trong
            đó biến động chủ yếu đến từ loại <b>Bát</b>.
          </p>
          <p>
            Đồng thời, công ty ghi nhận <b>6 tài sản</b> bị mất, hủy, thanh lý (tương đương <b>0.60%</b> tổng tài
            sản), cần rà soát để giảm thất thoát.
          </p>
          <div class="ava-actions">
            <button type="button" class="ava-chat-button" @click="avaOpen = true">
              <Sparkles :size="15" />
              <span>Chat ngay với AVA Tài sản</span>
            </button>
          </div>
        </div>
      </section>

      <section class="overview-kpi-grid" aria-label="Chỉ số tổng quan tài sản">
        <article v-for="item in kpiItems" :key="item.id" class="kpi-card">
          <div class="kpi-head">
            <span :class="'kpi-icon ' + item.tone">
              <component :is="item.icon" :size="17" />
            </span>
            <h2 class="kpi-title">{{ item.title }}</h2>
          </div>
          <div class="kpi-metric">
            <div class="kpi-value-row">
              <strong class="kpi-value">{{ item.value }}</strong>
              <span class="kpi-unit">tỷ đồng</span>
            </div>
            <div class="kpi-count">{{ item.count }}</div>
          </div>
          <div class="kpi-foot">
            <Clock :size="14" />
            <span class="data-annotation">Số liệu tính đến {{ updatedAt[item.id] }}</span>
            <button type="button" class="kpi-reload" @click="reloadCard(item.id)">
              Tải lại
            </button>
          </div>
        </article>
      </section>

      <section class="overview-charts-grid overview-primary-charts" aria-label="Biểu đồ thống kê tài sản">
        <article class="chart-card">
          <div class="chart-header-row">
            <div class="chart-head">
              <h2>Thống kê tài sản</h2>
              <p class="data-annotation">{{ organization }}, theo Nhóm tài sản - Đến ngày {{ reportDate }}</p>
            </div>
            <div :class="'chart-actions' + (openParam === 'groupStats' ? ' open' : '')">
              <button
                type="button"
                class="chart-action-btn"
                title="Tham số"
                aria-label="Tham số biểu đồ Thống kê tài sản"
                @click="openParam = openParam === 'groupStats' ? null : 'groupStats'"
              >
                <Settings :size="16" />
              </button>
              <button
                type="button"
                class="chart-action-btn"
                title="Phóng to"
                aria-label="Phóng to biểu đồ Thống kê tài sản"
                @click="maximizedChart = 'groupStats'"
              >
                <Maximize2 :size="15" />
              </button>
            </div>
          </div>
          <div v-if="openParam === 'groupStats'" class="param-popover">
            <div class="param-popover-head">
              <span>Tham số</span>
              <button type="button" class="icon-button" aria-label="Đóng" @click="openParam = null">
                <X :size="16" />
              </button>
            </div>
            <div class="param-popover-body">
              <div class="param-field">
                <label>Đơn vị quản lý <em>*</em></label>
                <select :value="organization"><option>{{ organization }}</option></select>
              </div>
              <div class="param-field">
                <label>Thống kê theo <em>*</em></label>
                <select value="Nhóm tài sản"><option>Nhóm tài sản</option><option>Loại tài sản</option></select>
              </div>
            </div>
            <div class="param-popover-foot">
              <button type="button" class="button" @click="openParam = null">Hủy</button>
              <button type="button" class="button primary" @click="openParam = null">Lưu</button>
            </div>
          </div>
          <BarChart
            :data="groupStats"
            :max-value="800"
            :ticks="[0, 200, 400, 600, 800]"
            :bar-width="88"
            :height="334"
            soft
            ariaLabel="Biểu đồ thống kê tài sản theo nhóm tài sản"
          />
          <div class="chart-footer-row">
            <div class="kpi-foot">
              <Clock :size="14" />
              <span class="data-annotation">Số liệu tính đến{{ updatedAt.groupStats ? ' ' + updatedAt.groupStats : '' }}</span>
              <button type="button" class="kpi-reload" @click="reloadCard('groupStats')">
                Tải lại
              </button>
            </div>
            <button type="button" class="btn-see-more" @click="maximizedChart = 'groupStats'">
              Xem thêm
            </button>
          </div>
        </article>

        <article class="chart-card">
          <div class="chart-header-row">
            <div class="chart-head">
              <h2>Biến động tài sản</h2>
              <p class="data-annotation">{{ organization }}, {{ fluctuationPeriod }}</p>
            </div>
            <div :class="'chart-actions' + (openParam === 'monthlyTrend' ? ' open' : '')">
              <button
                type="button"
                class="chart-action-btn"
                title="Tham số"
                aria-label="Tham số biểu đồ Biến động tài sản"
                @click="openParam = openParam === 'monthlyTrend' ? null : 'monthlyTrend'"
              >
                <Settings :size="16" />
              </button>
              <button
                type="button"
                class="chart-action-btn"
                title="Phóng to"
                aria-label="Phóng to biểu đồ Biến động tài sản"
                @click="maximizedChart = 'monthlyTrend'"
              >
                <Maximize2 :size="15" />
              </button>
            </div>
          </div>
          <div v-if="openParam === 'monthlyTrend'" class="param-popover">
            <div class="param-popover-head">
              <span>Tham số</span>
              <button type="button" class="icon-button" aria-label="Đóng" @click="openParam = null">
                <X :size="16" />
              </button>
            </div>
            <div class="param-popover-body">
              <div class="param-field">
                <label>Kỳ báo cáo <em>*</em></label>
                <select v-model="fluctuationPeriod">
                  <option value="Năm 2026">Năm 2026</option>
                  <option value="Năm 2025">Năm 2025</option>
                </select>
              </div>
              <div class="param-field">
                <label>Đơn vị quản lý <em>*</em></label>
                <select :value="organization"><option>{{ organization }}</option></select>
              </div>
              <div class="param-field">
                <label>Nhóm tài sản</label>
                <select value="Tất cả"><option>Tất cả</option><option>Đồ dùng văn phòng</option><option>Thiết bị văn phòng</option></select>
              </div>
            </div>
            <div class="param-popover-foot">
              <button type="button" class="button" @click="openParam = null">Hủy</button>
              <button type="button" class="button primary" @click="openParam = null">Lưu</button>
            </div>
          </div>
          <BarChart
            :data="monthlyTrend"
            :max-value="1000"
            :ticks="[0, 200, 400, 600, 800, 1000]"
            :bar-width="36"
            :height="334"
            ariaLabel="Biểu đồ biến động tài sản năm 2026"
          />
          <div class="chart-footer-row">
            <div class="kpi-foot">
              <Clock :size="14" />
              <span class="data-annotation">Số liệu tính đến{{ updatedAt.monthlyTrend ? ' ' + updatedAt.monthlyTrend : '' }}</span>
              <button type="button" class="kpi-reload" @click="reloadCard('monthlyTrend')">
                Tải lại
              </button>
            </div>
            <button type="button" class="btn-see-more" @click="maximizedChart = 'monthlyTrend'">
              Xem thêm
            </button>
          </div>
        </article>
      </section>

      <section class="chart-card" aria-label="Tổng hợp tình hình sử dụng tài sản theo đơn vị quản lý">
        <div class="chart-header-row">
          <div class="chart-head">
            <h2>Tổng hợp tình hình sử dụng tài sản theo đơn vị quản lý</h2>
            <p class="data-annotation">{{ organization }}</p>
          </div>
          <div :class="'chart-actions' + (openParam === 'unitUsage' ? ' open' : '')">
            <button
              type="button"
              class="chart-action-btn"
              title="Tham số"
              aria-label="Tham số biểu đồ tình hình sử dụng theo đơn vị"
              @click="openParam = openParam === 'unitUsage' ? null : 'unitUsage'"
            >
              <Settings :size="16" />
            </button>
            <button
              type="button"
              class="chart-action-btn"
              title="Phóng to"
              aria-label="Phóng to biểu đồ tình hình sử dụng theo đơn vị"
              @click="maximizedChart = 'unitUsage'"
            >
              <Maximize2 :size="15" />
            </button>
          </div>
        </div>
        <div v-if="openParam === 'unitUsage'" class="param-popover">
          <div class="param-popover-head">
            <span>Tham số</span>
            <button type="button" class="icon-button" aria-label="Đóng" @click="openParam = null">
              <X :size="16" />
            </button>
          </div>
          <div class="param-popover-body">
            <div class="param-field">
              <label>Đơn vị quản lý <em>*</em></label>
              <select :value="organization"><option>{{ organization }}</option></select>
            </div>
            <div class="param-field">
              <label>Thống kê theo <em>*</em></label>
              <select value="Số lượng"><option>Số lượng</option><option>Nguyên giá</option></select>
            </div>
            <div class="param-field">
              <label>Tình trạng <em>*</em></label>
              <select value="Tất cả"><option>Tất cả</option><option>Đang sử dụng</option><option>Chưa sử dụng</option></select>
            </div>
          </div>
          <div class="param-popover-foot">
            <button type="button" class="button" @click="openParam = null">Hủy</button>
            <button type="button" class="button primary" @click="openParam = null">Lưu</button>
          </div>
        </div>
        <StackedUnitChart />
        <div class="chart-footer-row">
          <div class="kpi-foot">
            <Clock :size="14" />
            <span class="data-annotation">Số liệu tính đến{{ updatedAt.unitUsage ? ' ' + updatedAt.unitUsage : '' }}</span>
            <button type="button" class="kpi-reload" @click="reloadCard('unitUsage')">
              Tải lại
            </button>
          </div>
          <button type="button" class="btn-see-more" @click="maximizedChart = 'unitUsage'">
            Xem thêm
          </button>
        </div>
      </section>

      <section class="overview-charts-grid" aria-label="Chi phí sửa chữa và nhắc việc">
        <article class="chart-card">
          <div class="chart-header-row">
            <div class="chart-head">
              <h2>{{ activeCostTitle }}</h2>
              <p class="data-annotation">{{ organization }}, Năm 2026</p>
            </div>
            <div :class="'chart-actions' + (openParam === 'repairCost' ? ' open' : '')">
              <button
                type="button"
                class="chart-action-btn"
                title="Tham số"
                aria-label="Tham số biểu đồ chi phí sửa chữa"
                @click="openParam = openParam === 'repairCost' ? null : 'repairCost'"
              >
                <Settings :size="16" />
              </button>
              <button
                type="button"
                class="chart-action-btn"
                title="Phóng to"
                aria-label="Phóng to biểu đồ chi phí sửa chữa"
                @click="maximizedChart = 'repairCost'"
              >
                <Maximize2 :size="15" />
              </button>
            </div>
          </div>
          <div v-if="openParam === 'repairCost'" class="param-popover">
            <div class="param-popover-head">
              <span>Tham số</span>
              <button type="button" class="icon-button" aria-label="Đóng" @click="openParam = null">
                <X :size="16" />
              </button>
            </div>
            <div class="param-popover-body">
              <div class="param-radios">
                <label>
                  <input v-model="costType" type="radio" name="costType" value="repair" />
                  <span>Chi phí sửa chữa</span>
                </label>
                <label>
                  <input v-model="costType" type="radio" name="costType" value="maintenance" />
                  <span>Chi phí bảo dưỡng</span>
                </label>
              </div>
              <div class="param-field">
                <label>Thời gian <em>*</em></label>
                <select value="Năm 2026"><option>Năm 2026</option><option>Năm 2025</option></select>
              </div>
              <div class="param-field">
                <label>Đơn vị quản lý <em>*</em></label>
                <select :value="organization"><option>{{ organization }}</option></select>
              </div>
            </div>
            <div class="param-popover-foot">
              <button type="button" class="button" @click="openParam = null">Hủy</button>
              <button type="button" class="button primary" @click="openParam = null">Lưu</button>
            </div>
          </div>
          <BarChart
            :data="activeCostData"
            :max-value="8"
            :ticks="[0, 2, 4, 6, 8]"
            :bar-width="26"
            soft
            unit="triệu đồng"
            ariaLabel="Biểu đồ chi phí sửa chữa tài sản năm 2026"
          />
          <div class="chart-footer-row">
            <div class="kpi-foot">
              <Clock :size="14" />
              <span class="data-annotation">Số liệu tính đến{{ updatedAt.repairCost ? ' ' + updatedAt.repairCost : '' }}</span>
              <button type="button" class="kpi-reload" @click="reloadCard('repairCost')">
                Tải lại
              </button>
            </div>
            <button type="button" class="btn-see-more" @click="maximizedChart = 'repairCost'">
              Xem thêm
            </button>
          </div>
        </article>

        <article class="chart-card reminder-card">
          <div class="chart-head">
            <h2>Nhắc việc</h2>
          </div>
          <div class="reminder-list">
            <div v-for="group in reminderGroups" :key="group.id" class="reminder-row">
              <button
                type="button"
                class="reminder-trigger"
                :aria-expanded="Boolean(expandedReminders[group.id])"
                @click="toggleReminder(group.id)"
              >
                <SquareMinus v-if="expandedReminders[group.id]" :size="15" />
                <SquarePlus v-else :size="15" />
                <span class="reminder-label">{{ group.label }}</span>
                <span class="reminder-badge">{{ group.count }}</span>
              </button>
              <div v-if="expandedReminders[group.id]" class="reminder-details">
                <ul v-if="group.items.length > 0">
                  <li v-for="text in group.items" :key="text">{{ text }}</li>
                </ul>
                <p v-else>Không có công việc nào.</p>
              </div>
            </div>
          </div>
          <div class="kpi-foot reminder-foot">
            <Clock :size="14" />
            <span class="data-annotation">Số liệu tính đến{{ updatedAt.reminders ? ' ' + updatedAt.reminders : '' }}</span>
            <button type="button" class="kpi-reload" @click="reloadCard('reminders')">
              Tải lại
            </button>
          </div>
        </article>
      </section>
    </div>

    <BusinessProcessView
      v-else-if="activeTab === 'process'"
      :initial-modal="processAction"
      @start-guide="startGuide"
    />

    <AiAssistantView v-else :organization="organization" />

    <ChartModal
      v-if="maximizedChart === 'groupStats'"
      title="Thống kê tài sản"
      :subtitle="`${organization}, theo Nhóm tài sản - Đến ngày ${reportDate}`"
      @close="maximizedChart = null"
    >
      <BarChart :data="groupStats" :max-value="800" :ticks="[0, 200, 400, 600, 800]" :bar-width="88" soft ariaLabel="Thống kê tài sản phóng to" />
    </ChartModal>

    <ChartModal
      v-if="maximizedChart === 'monthlyTrend'"
      title="Biến động tài sản"
      :subtitle="`${organization}, ${fluctuationPeriod}`"
      @close="maximizedChart = null"
    >
      <BarChart :data="monthlyTrend" :max-value="1000" :ticks="[0, 200, 400, 600, 800, 1000]" :bar-width="36" ariaLabel="Biến động tài sản phóng to" />
    </ChartModal>

    <ChartModal
      v-if="maximizedChart === 'unitUsage'"
      title="Tổng hợp tình hình sử dụng tài sản theo đơn vị quản lý"
      :subtitle="organization"
      @close="maximizedChart = null"
    >
      <StackedUnitChart />
    </ChartModal>

    <ChartModal
      v-if="maximizedChart === 'repairCost'"
      title="Chi phí sửa chữa tài sản"
      :subtitle="`${organization}, Năm 2026`"
      @close="maximizedChart = null"
    >
      <BarChart :data="activeCostData" :max-value="8" :ticks="[0, 2, 4, 6, 8]" :bar-width="30" soft unit="triệu đồng" ariaLabel="Chi phí sửa chữa phóng to" />
    </ChartModal>

    <AvaChatDialog v-if="avaOpen" @close="avaOpen = false" />
  </div>
</template>
