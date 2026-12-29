<template>
  <template v-if="isStandalonePage">
    <router-view />
  </template>

  <div v-else :class="'amis-shell' + (navCollapsed ? ' nav-collapsed' : '') + (dockCollapsed ? ' dock-collapsed' : '')">
    <header class="topbar">
      <div class="breadcrumbs">
        <button class="top-action" aria-label="Menu ứng dụng" :aria-expanded="launcherOpen" @click="launcherOpen = !launcherOpen">
          <Grip :size="22" />
        </button>
        <img src="/assets/amis-ams-logo.svg" alt="" class="module-logo" />
        <strong class="ui-title">Tài sản</strong>
        <div ref="orgPicker" class="org-picker">
          <button
            type="button"
            class="org-trigger"
            :aria-expanded="orgMenuOpen"
            :title="organization"
            @click="toggleOrgMenu"
          >
            <Building2 :size="14" class="org-prefix-icon" />
            <span>{{ organization }}</span>
            <ChevronDown :size="15" />
          </button>
          <div v-if="orgMenuOpen" class="org-dropdown" role="listbox" aria-label="Chọn đơn vị">
            <button
              v-for="item in organizations"
              :key="item"
              type="button"
              role="option"
              :aria-selected="item === organization"
              @click="selectOrganization(item)"
            >
              {{ item }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="launcherOpen" class="launcher">
        <button class="button" @click="goRoute('overview')">Tổng quan</button>
        <button class="button" @click="goRoute('asset')">Tất cả tài sản</button>
        <button class="button" @click="goRoute('calendar')">Lịch đội xe</button>
        <button class="button" @click="goRoute('fleet')">Danh sách xe</button>
      </div>

      <div class="top-tools">
        <Wrench :size="18" />
        <span class="top-badge-wrap" title="Chợ ứng dụng">
          <span class="top-tool-store"><ShoppingCart :size="17" /></span>
          <em class="top-badge">2</em>
        </span>
        <button
          type="button"
          class="top-action top-ava-btn"
          aria-label="Trợ lý số AVA Tài sản"
          title="Trợ lý số AVA Tài sản"
          @click="setAvaDrawerOpen(!avaDrawerOpen)"
        >
          <img src="/assets/icon-agent-ams.webp" alt="AVA Tài sản" />
        </button>
        <button
          type="button"
          class="top-action dispatch-notification-trigger top-badge-wrap"
          aria-label="Thông báo chuyến xe"
          @click="openDispatch(true)"
        >
          <Bell :size="20" />
          <em class="top-badge">1</em>
        </button>

        <div ref="helpMenu" class="header-help">
          <button
            ref="helpTrigger"
            type="button"
            class="top-action help-trigger"
            aria-label="Trợ giúp"
            title="Trợ giúp"
            :aria-expanded="helpOpen"
            :aria-controls="helpOpen ? 'header-help-dropdown' : undefined"
            @click="toggleHelp"
          >
            <CircleHelp :size="20" />
          </button>
          <div v-if="helpOpen" id="header-help-dropdown" class="help-dropdown" role="dialog" aria-label="Trợ giúp">
            <div class="help-group">
              <h2>Trợ giúp</h2>
              <a
                href="https://helpamis.misa.vn/amis-ams/"
                target="_blank"
                rel="noopener noreferrer"
                class="help-item"
                @click="helpOpen = false"
              >
                <span class="help-icon-plain"><CircleHelp :size="18" /></span>
                <span>Hướng dẫn sử dụng (F1)</span>
              </a>
            </div>
            <div class="help-group">
              <h2>Kênh hỗ trợ</h2>
              <button
                type="button"
                class="help-item"
                @click="helpOpen = false; setNotice('Đang mở Chat trực tuyến với nhân viên hỗ trợ MISA.')"
              >
                <span class="help-icon-badge green"><Bot :size="14" /></span>
                <span>Chat trực tuyến</span>
              </button>
              <button
                type="button"
                class="help-item"
                @click="helpOpen = false; setAvaDrawerOpen(true)"
              >
                <span class="help-icon-ava"><img src="/assets/icon-agent-ams.webp" alt="" /></span>
                <span>Chat với AVA</span>
              </button>
              <a
                href="https://www.facebook.com/groups/hotroamis/"
                target="_blank"
                rel="noopener noreferrer"
                class="help-item"
                @click="helpOpen = false"
              >
                <span class="help-icon-badge blue"><Users :size="14" /></span>
                <span>Cộng đồng MISA</span>
              </a>
            </div>
            <div class="help-group">
              <h2>Đào tạo</h2>
              <button
                type="button"
                class="help-item"
                @click="helpOpen = false; setSelfStudyOpen(true)"
              >
                <span class="help-icon-plain"><Video :size="18" /></span>
                <span>Hướng dẫn qua video</span>
              </button>
            </div>
          </div>
        </div>

        <Ellipsis :size="21" />
        <div ref="settings" class="header-settings">
          <button
            ref="settingsTrigger"
            type="button"
            class="top-action settings-trigger"
            title="Thiết lập"
            aria-label="Thiết lập"
            :aria-expanded="settingsOpen"
            @click="toggleSettings"
          >
            <Settings :size="20" />
          </button>
        </div>

        <div ref="accountMenu" class="header-account">
          <button
            ref="accountTrigger"
            type="button"
            class="avatar team-avatar account-trigger"
            title="Nguyễn Vân Anh ADMIN"
            aria-label="Nguyễn Vân Anh ADMIN"
            :aria-expanded="accountOpen"
            :aria-controls="accountOpen ? 'header-account-dropdown' : undefined"
            @click="toggleAccount"
          >
            <UserRound :size="17" />
          </button>

          <div v-if="accountOpen" id="header-account-dropdown" class="account-dropdown" role="dialog" aria-label="Thông tin tài khoản">
            <div class="account-profile">
              <span class="account-avatar-lg" aria-hidden="true">
                <UserRound :size="28" />
              </span>
              <div class="account-name">Nguyễn Vân Anh ADMIN</div>
              <div class="account-email">nvanhtest1@gmail.com</div>
            </div>

            <button
              type="button"
              class="account-org-btn"
              :title="organization"
              @click="accountOpen = false; languageMenuOpen = false; orgMenuOpen = true"
            >
              <Building2 :size="16" />
              <span>{{ organization }}</span>
              <ChevronRight :size="15" />
            </button>

            <div class="account-menu-list">
              <button
                type="button"
                class="account-menu-item"
                @click="accountOpen = false; setNotice('Đang mở màn hình Đổi mật khẩu.')"
              >
                <span class="account-menu-icon"><KeyRound :size="16" /></span>
                <span class="account-menu-label">Đổi mật khẩu</span>
              </button>
              <button
                type="button"
                class="account-menu-item"
                @click="accountOpen = false; setNotice('Đang mở màn hình Xác thực số điện thoại.')"
              >
                <span class="account-menu-icon"><UserCheck :size="16" /></span>
                <span class="account-menu-label">Xác thực số điện thoại</span>
              </button>
              <button
                type="button"
                class="account-menu-item"
                @click="accountOpen = false; setNotice('Đang mở Thiết lập tài khoản.')"
              >
                <span class="account-menu-icon"><CircleUser :size="16" /></span>
                <span class="account-menu-label">Thiết lập tài khoản</span>
              </button>
              <button
                type="button"
                class="account-menu-item"
                @click="accountOpen = false; setNotice('Đang mở Thiết lập bảo mật.')"
              >
                <span class="account-menu-icon"><ShieldCheck :size="16" /></span>
                <span class="account-menu-label">Thiết lập bảo mật</span>
              </button>

              <div class="account-lang-wrap">
                <button
                  type="button"
                  :class="'account-menu-item' + (languageMenuOpen ? ' active' : '')"
                  :aria-expanded="languageMenuOpen"
                  aria-haspopup="menu"
                  @click="languageMenuOpen = !languageMenuOpen"
                >
                  <span class="account-menu-icon"><FlagIcon :lang="language" /></span>
                  <span class="account-menu-label">
                    Ngôn ngữ: {{ currentLangLabel }}
                  </span>
                  <ChevronDown :size="15" class="account-menu-caret" />
                </button>

                <div v-if="languageMenuOpen" class="account-lang-submenu" role="menu" aria-label="Chọn ngôn ngữ">
                  <button
                    v-for="opt in languageOptions"
                    :key="opt.id"
                    type="button"
                    role="menuitemradio"
                    :aria-checked="language === opt.id"
                    class="account-lang-option"
                    @click="selectLanguage(opt)"
                  >
                    <span class="account-menu-icon"><FlagIcon :lang="opt.id" /></span>
                    <span>{{ opt.label }}</span>
                    <Check v-if="language === opt.id" :size="15" class="account-lang-check" />
                  </button>
                </div>
              </div>
            </div>

            <div class="account-divider" />

            <button
              type="button"
              class="account-logout-btn"
              @click="accountOpen = false; languageMenuOpen = false; setNotice('Đã đăng xuất phiên làm việc (demo).')"
            >
              <LogOut :size="16" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <aside class="rail">
      <nav aria-label="Tài sản" @scroll="carMenuTop = null; assetMenuTop = null">
        <button
          v-for="[label, Icon, nested, badge] in sections"
          :key="label"
          :ref="el => setSectionRef(label, el)"
          type="button"
          :class="'rail-button' + (isSectionSelected(label) ? ' selected' : '')"
          :disabled="!isSectionEnabled(label)"
          :aria-current="(label === 'Tổng quan' || label === 'Kiểm kê') && isSectionSelected(label) ? 'page' : undefined"
          :aria-expanded="label === 'Tài sản' ? assetMenuOpen : label === 'Quản lý ô tô' ? carMenuOpen : label === 'Hệ thống' ? systemMenuOpen : undefined"
          :aria-controls="label === 'Tài sản' && assetMenuOpen ? 'asset-menu' : label === 'Quản lý ô tô' && carMenuOpen ? 'car-management-menu' : label === 'Hệ thống' && systemMenuOpen ? 'system-menu' : undefined"
          :aria-haspopup="label === 'Tài sản' || label === 'Quản lý ô tô' || label === 'Hệ thống' ? 'dialog' : undefined"
          :aria-label="label"
          :title="label"
          @click="handleSectionClick(label, $event)"
        >
          <component :is="Icon" :size="17" />
          <span class="rail-label">{{ label }}</span>
          <em v-if="badge > 0" class="rail-badge">{{ badge }}</em>
          <ChevronRight v-if="nested" :class="'rail-chevron' + (badge > 0 ? ' after-badge' : '')" :size="14" />
        </button>
      </nav>

      <div
        v-if="assetMenuOpen"
        id="asset-menu"
        ref="assetMenu"
        class="car-management-menu asset-submenu"
        role="dialog"
        aria-label="Tài sản"
        :style="{ top: 'clamp(8px, ' + assetMenuTop + 'px, 100dvh - 280px)' }"
      >
        <button
          v-for="item in assetMenuItems"
          :key="item.label"
          type="button"
          :disabled="!item.destination"
          :aria-current="item.destination && pageName === item.destination ? 'page' : undefined"
          @click="selectAssetMenuItem(item)"
        >
          {{ item.label }}
        </button>
      </div>

      <div v-if="systemMenuOpen" id="system-menu" ref="systemMenu" class="car-management-menu system-menu" role="dialog" aria-label="Hệ thống">
        <section v-for="group in systemMenuGroups" :key="group.title">
          <h2>{{ group.title }}</h2>
          <button
            v-for="item in group.items"
            :key="item.label"
            type="button"
            :disabled="!item.destination"
            :aria-current="item.destination && pageName === item.destination ? 'page' : undefined"
            @click="selectSystemMenuItem(item)"
          >
            {{ item.label }}
          </button>
        </section>
      </div>

      <div
        v-if="carMenuOpen"
        id="car-management-menu"
        ref="carMenu"
        class="car-management-menu"
        role="dialog"
        aria-label="Quản lý ô tô"
        :style="{ top: 'clamp(8px, ' + carMenuTop + 'px, 100dvh - 156px)' }"
      >
        <section v-for="[group, label, destination] in carMenuItems" :key="destination">
          <h2>{{ group }}</h2>
          <button
            type="button"
            :aria-current="(pageName === 'fleet' ? 'fleet' : 'calendar') === destination ? 'page' : undefined"
            @click="selectCarMenuItem(destination)"
          >
            {{ label }}
          </button>
        </section>
      </div>

      <button
        class="collapse-button"
        :aria-label="navCollapsed ? 'Mở menu trái' : 'Thu gọn menu trái'"
        @click="navCollapsed = !navCollapsed; carMenuTop = null"
      >
        <PanelLeftClose :size="17" />
      </button>
    </aside>

    <aside class="app-dock" aria-label="Thanh công cụ">
      <div v-if="!dockCollapsed" class="dock-items" aria-hidden="true">
        <span v-for="(Icon, index) in shortcuts" :key="index" class="dock-icon">
          <component :is="Icon" :size="15" />
        </span>
        <Settings class="dock-settings" :size="19" />
      </div>
      <button
        class="collapse-button"
        :aria-label="dockCollapsed ? 'Hiện thanh công cụ' : 'Thu gọn thanh công cụ'"
        @click="dockCollapsed = !dockCollapsed"
      >
        <ChevronRight :size="16" />
      </button>
    </aside>

    <div class="app-shell">
      <main :class="pageName !== 'fleet' ? 'calendar-page' : ''">
        <router-view />
        <SelfStudyModal
          v-if="selfStudyOpen"
          @close="setSelfStudyOpen(false)"
          @use-feature="handleSelfStudyFeature"
          @open-ai="setAvaDrawerOpen(true)"
        />
      </main>
    </div>

    <AvaDrawer :open="avaDrawerOpen" @close="setAvaDrawerOpen(false)" />
    <CustomizeInterfaceDrawer :open="settingsOpen" @close="settingsOpen = false" @saved="setNotice" />
    <LanguageHeaderGuideDialog
      :open="langGuideDialog !== null"
      :dialog-lang="langGuideDialog || 'vi'"
      @reset-default-now="handleResetDefaultNow"
      @close="handleCloseLangGuide"
    />

    <div v-if="notice" class="toast" role="status">
      {{ notice }}
      <button aria-label="Đóng thông báo" @click="setNotice('')"><X :size="16" /></button>
    </div>
  </div>

  <MessageBoxDialog />
</template>

<script>
import { mapActions, mapGetters, mapMutations, mapState } from 'vuex'
import {
  Archive,
  ArrowLeftRight,
  Bell,
  Bike,
  Bot,
  Box,
  Building2,
  Cable,
  CalendarDays,
  CarFront,
  ChartPie,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CircleUser,
  ClipboardCheck,
  ClipboardList,
  Ellipsis,
  Grid2X2,
  Grip,
  History,
  Inbox,
  KeyRound,
  LogOut,
  Mail,
  MessageCircle,
  PanelLeftClose,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  SquareCheck,
  Trash2,
  TriangleAlert,
  UserCheck,
  UserRound,
  Users,
  Video,
  Wrench,
  X,
} from 'lucide-vue-next'
import AvaDrawer from '@/components/AvaDrawer.vue'
import CustomizeInterfaceDrawer from '@/components/CustomizeInterfaceDrawer.vue'
import LanguageHeaderGuideDialog from '@/components/LanguageHeaderGuideDialog.vue'
import MessageBoxDialog from '@/components/MessageBoxDialog.vue'
import SelfStudyModal from '@/features/self-study/SelfStudyModal.vue'
import { createDomTranslator } from '@/services/domTranslator'

const HIDE_LANG_HEADER_GUIDE_KEY = 'amis-ams-hide-lang-header-guide'

const SECTIONS = [
  ['Tổng quan', Grid2X2, false, 0],
  ['Tài sản', Box, true, 0],
  ['Quản lý ô tô', CarFront, true, 0],
  ['Tài sản chờ', Box, false, 0],
  ['Vật tư - Linh kiện', Cable, true, 0],
  ['Cấp phát - Thu hồi', UserRound, false, 0],
  ['Điều chuyển tài sản', ArrowLeftRight, true, 14],
  ['Sửa chữa', Wrench, true, 0],
  ['Bảo dưỡng', Bike, true, 0],
  ['Mất - Hủy - Thanh lý', TriangleAlert, false, 0],
  ['Việc cần làm', SquareCheck, false, 27],
  ['Kiểm kê', Inbox, false, 0],
  ['Kiểm đếm', Box, false, 0],
  ['Kiểm tra hàng ngày', ClipboardCheck, false, 0],
  ['Khấu hao - Phân bổ', History, true, 0],
  ['Báo cáo', ChartPie, false, 0],
  ['Quá trình sử dụng', History, false, 0],
  ['Hệ thống', Settings, true, 0],
  ['Thùng rác', Trash2, true, 0],
]

const ASSET_MENU_ITEMS = [
  { label: 'Danh sách tài sản', destination: 'asset' },
  { label: 'Danh sách bộ tài sản' },
  { label: 'Tài sản cho thuê' },
  { label: 'Tài sản cho mượn' },
  { label: 'Tài sản đi thuê' },
  { label: 'Tài sản mang ra ngoài đơn vị' },
]

const SYSTEM_MENU_GROUPS = [
  {
    title: 'Danh mục',
    items: [
      { label: 'Loại tài sản', destination: 'assetType' },
      { label: 'Nhóm tài sản' },
      { label: 'Loại linh kiện' },
      { label: 'Cơ cấu tổ chức' },
      { label: 'Vị trí công việc' },
      { label: 'Vị trí tài sản', destination: 'locationDictionary' },
      { label: 'Nhà cung cấp' },
      { label: 'Khách hàng' },
      { label: 'Định mức cấp phát' },
      { label: 'Mẫu văn bản' },
      { label: 'Thành viên' },
      { label: 'Đơn hàng' },
    ],
  },
  {
    title: 'Thiết lập hệ thống',
    items: [
      { label: 'Ẩn/hiện phân hệ' },
      { label: 'Trường mở rộng' },
      { label: 'Quản lý người dùng' },
      { label: 'Vai trò' },
      { label: 'Nhật ký truy cập', destination: 'accessLog' },
      { label: 'Kết nối' },
      { label: 'Thông tin tùy chỉnh' },
      { label: 'Tùy chọn' },
    ],
  },
]

const LANGUAGE_OPTIONS = [
  { id: 'vi', label: 'Việt Nam' },
  { id: 'en', label: 'English' },
  { id: 'other', label: 'Các ngôn ngữ khác' },
]

const CAR_MENU_ITEMS = [
  ['Tổng quan', 'Danh sách xe', 'fleet'],
  ['Vận hành', 'Phân xe', 'calendar'],
]

const SHORTCUTS = [MessageCircle, CalendarDays, Mail, Archive, ClipboardList, UserRound, History, Sparkles, MessageCircle]

export default {
  name: 'App',
  components: {
    Archive,
    ArrowLeftRight,
    Bell,
    Bike,
    Bot,
    Box,
    Building2,
    Cable,
    CalendarDays,
    CarFront,
    ChartPie,
    Check,
    ChevronDown,
    ChevronRight,
    CircleHelp,
    CircleUser,
    ClipboardCheck,
    ClipboardList,
    Ellipsis,
    Grid2X2,
    Grip,
    History,
    Inbox,
    KeyRound,
    LogOut,
    Mail,
    MessageCircle,
    PanelLeftClose,
    Settings,
    ShieldCheck,
    ShoppingCart,
    Sparkles,
    SquareCheck,
    Trash2,
    TriangleAlert,
    UserCheck,
    UserRound,
    Users,
    Video,
    Wrench,
    X,
    AvaDrawer,
    CustomizeInterfaceDrawer,
    LanguageHeaderGuideDialog,
    MessageBoxDialog,
    SelfStudyModal,
  },
  data() {
    return {
      sections: SECTIONS,
      assetMenuItems: ASSET_MENU_ITEMS,
      systemMenuGroups: SYSTEM_MENU_GROUPS,
      languageOptions: LANGUAGE_OPTIONS,
      carMenuItems: CAR_MENU_ITEMS,
      shortcuts: SHORTCUTS,
      navCollapsed: false,
      dockCollapsed: false,
      launcherOpen: false,
      helpOpen: false,
      settingsOpen: false,
      accountOpen: false,
      languageMenuOpen: false,
      langGuideDialog: null,
      orgMenuOpen: false,
      carMenuTop: null,
      assetMenuTop: null,
      systemMenuOpen: false,
      assetMenuTrigger: null,
      carMenuTrigger: null,
      systemMenuTrigger: null,
      noticeTimer: null,
      domTranslator: createDomTranslator(),
    }
  },
  computed: {
    ...mapState('app', [
      'language',
      'headerLanguage',
      'organization',
      'organizations',
      'notice',
      'avaDrawerOpen',
      'selfStudyOpen',
    ]),
    ...mapGetters('app', ['tText']),
    pageName() {
      return this.$route.name || 'overview'
    },
    isStandalonePage() {
      return this.$route.meta?.shell === false
    },
    carMenuOpen() {
      return this.carMenuTop !== null
    },
    assetMenuOpen() {
      return this.assetMenuTop !== null
    },
    currentLangLabel() {
      return this.languageOptions.find(opt => opt.id === this.language)?.label || ''
    },
  },
  watch: {
    language: {
      immediate: true,
      handler(val) {
        this.$i18n.locale = val === 'en' ? 'en' : 'vi'
        this.$nextTick(() => this.domTranslator.apply(this.language, this.headerLanguage))
      },
    },
    headerLanguage() {
      this.$nextTick(() => this.domTranslator.apply(this.language, this.headerLanguage))
    },
    notice(val) {
      window.clearTimeout(this.noticeTimer)
      if (!val) return
      this.noticeTimer = window.setTimeout(() => {
        this.setNotice('')
      }, 4000)
    },
    carMenuOpen(open) {
      if (open) {
        this.$nextTick(() => this.$refs.carMenu?.querySelector('[aria-current="page"]')?.focus())
      }
    },
  },
  mounted() {
    document.addEventListener('pointerdown', this.onDocPointerDown)
    document.addEventListener('keydown', this.onDocKeyDown)
    window.addEventListener('resize', this.onWinResize)
    this.fetchCarState()
    this.domTranslator.apply(this.language, this.headerLanguage)
  },
  beforeUnmount() {
    window.clearTimeout(this.noticeTimer)
    document.removeEventListener('pointerdown', this.onDocPointerDown)
    document.removeEventListener('keydown', this.onDocKeyDown)
    window.removeEventListener('resize', this.onWinResize)
    this.domTranslator.stop()
  },
  methods: {
    ...mapMutations('app', {
      setOrganization: 'SET_ORGANIZATION',
      setNotice: 'SET_NOTICE',
      setAvaDrawerOpen: 'SET_AVA_DRAWER_OPEN',
      setSelfStudyOpen: 'SET_SELF_STUDY_OPEN',
      setProcessAction: 'SET_PROCESS_ACTION',
      setAssetAction: 'SET_ASSET_ACTION',
    }),
    ...mapActions('app', ['setLanguage', 'syncHeaderLanguage']),
    ...mapActions('car', {
      fetchCarState: 'fetchState',
    }),
    setSectionRef(label, el) {
      if (label === 'Tài sản') this.assetMenuTrigger = el
      else if (label === 'Quản lý ô tô') this.carMenuTrigger = el
      else if (label === 'Hệ thống') this.systemMenuTrigger = el
    },
    onDocPointerDown(event) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (this.orgMenuOpen && !this.$refs.orgPicker?.contains(target)) this.orgMenuOpen = false
      if (this.helpOpen && !this.$refs.helpMenu?.contains(target)) this.helpOpen = false
      if (this.accountOpen && !this.$refs.accountMenu?.contains(target)) {
        this.languageMenuOpen = false
        this.accountOpen = false
      }
      if (this.settingsOpen && !this.$refs.settings?.contains(target)) this.settingsOpen = false
      if (this.assetMenuOpen && !this.$refs.assetMenu?.contains(target) && !this.assetMenuTrigger?.contains(target)) {
        this.assetMenuTop = null
      }
      if (this.systemMenuOpen && !this.$refs.systemMenu?.contains(target) && !this.systemMenuTrigger?.contains(target)) {
        this.systemMenuOpen = false
      }
      if (this.carMenuOpen && !this.$refs.carMenu?.contains(target) && !this.carMenuTrigger?.contains(target)) {
        this.carMenuTop = null
      }
    },
    onDocKeyDown(event) {
      if (event.key !== 'Escape') return
      if (this.orgMenuOpen) this.orgMenuOpen = false
      if (this.helpOpen) {
        this.helpOpen = false
        this.$refs.helpTrigger?.focus()
      }
      if (this.accountOpen) {
        if (this.languageMenuOpen) {
          this.languageMenuOpen = false
          return
        }
        this.accountOpen = false
        this.$refs.accountTrigger?.focus()
      }
      if (this.settingsOpen) {
        this.settingsOpen = false
        this.$refs.settingsTrigger?.focus()
      }
      if (this.assetMenuOpen) {
        this.assetMenuTop = null
        this.assetMenuTrigger?.focus()
      }
      if (this.systemMenuOpen) {
        this.systemMenuOpen = false
        this.systemMenuTrigger?.focus()
      }
      if (this.carMenuOpen) {
        this.carMenuTop = null
        this.carMenuTrigger?.focus()
      }
    },
    onWinResize() {
      this.assetMenuTop = null
      this.carMenuTop = null
    },
    toggleOrgMenu() {
      this.orgMenuOpen = !this.orgMenuOpen
      this.launcherOpen = false
      this.settingsOpen = false
    },
    selectOrganization(item) {
      this.setOrganization(item)
      this.orgMenuOpen = false
    },
    toggleHelp() {
      this.launcherOpen = false
      this.orgMenuOpen = false
      this.settingsOpen = false
      this.carMenuTop = null
      this.assetMenuTop = null
      this.systemMenuOpen = false
      this.helpOpen = !this.helpOpen
    },
    toggleSettings() {
      this.launcherOpen = false
      this.orgMenuOpen = false
      this.helpOpen = false
      this.accountOpen = false
      this.languageMenuOpen = false
      this.carMenuTop = null
      this.assetMenuTop = null
      this.systemMenuOpen = false
      this.settingsOpen = !this.settingsOpen
    },
    toggleAccount() {
      this.launcherOpen = false
      this.orgMenuOpen = false
      this.helpOpen = false
      this.settingsOpen = false
      this.carMenuTop = null
      this.assetMenuTop = null
      this.systemMenuOpen = false
      if (this.accountOpen) this.languageMenuOpen = false
      this.accountOpen = !this.accountOpen
    },
    goRoute(name) {
      this.$router.push({ name })
      this.launcherOpen = false
    },
    openDispatch(notifications = false) {
      this.$router.push({
        name: 'dispatch',
        query: notifications ? { notifications: '1' } : undefined,
      })
    },
    isSectionEnabled(label) {
      return label === 'Tổng quan' || label === 'Tài sản' || label === 'Kiểm kê' || label === 'Quản lý ô tô' || label === 'Hệ thống'
    },
    isSectionSelected(label) {
      if (label === 'Tổng quan') return this.pageName === 'overview'
      if (label === 'Tài sản') return this.pageName === 'asset'
      if (label === 'Kiểm kê') return this.pageName === 'audit'
      if (label === 'Hệ thống') return ['assetType', 'locationDictionary', 'accessLog'].includes(this.pageName)
      if (label === 'Quản lý ô tô') return ['calendar', 'fleet', 'dispatch'].includes(this.pageName)
      return false
    },
    handleSectionClick(label, event) {
      if (label === 'Tổng quan') {
        this.$router.push({ name: 'overview' })
        this.assetMenuTop = null
        this.carMenuTop = null
        this.systemMenuOpen = false
        this.launcherOpen = false
      } else if (label === 'Kiểm kê') {
        this.$router.push({ name: 'audit' })
        this.assetMenuTop = null
        this.carMenuTop = null
        this.systemMenuOpen = false
        this.launcherOpen = false
      } else if (label === 'Tài sản') {
        const top = event.currentTarget.getBoundingClientRect().top
        this.assetMenuTop = this.assetMenuTop === null ? top : null
        this.carMenuTop = null
        this.systemMenuOpen = false
        this.launcherOpen = false
      } else if (label === 'Quản lý ô tô') {
        const top = event.currentTarget.getBoundingClientRect().top
        this.carMenuTop = this.carMenuTop === null ? top : null
        this.assetMenuTop = null
        this.systemMenuOpen = false
        this.launcherOpen = false
      } else if (label === 'Hệ thống') {
        this.systemMenuOpen = !this.systemMenuOpen
        this.assetMenuTop = null
        this.carMenuTop = null
        this.launcherOpen = false
      }
    },
    selectAssetMenuItem(item) {
      if (!item.destination) return
      this.setAssetAction(null)
      this.$router.push({ name: item.destination })
      this.assetMenuTop = null
      this.assetMenuTrigger?.focus()
    },
    selectSystemMenuItem(item) {
      if (!item.destination) return
      this.$router.push({ name: item.destination })
      this.systemMenuOpen = false
      this.systemMenuTrigger?.focus()
    },
    selectCarMenuItem(destination) {
      this.$router.push({ name: destination })
      this.carMenuTop = null
      this.carMenuTrigger?.focus()
    },
    selectLanguage(opt) {
      const prevLang = this.language
      this.setLanguage(opt.id)
      this.languageMenuOpen = false
      if (opt.id === 'other') {
        this.setNotice(this.tText('Hiện tại hệ thống hỗ trợ chuyển đổi Tiếng Việt và English.'))
        return
      }
      if ((prevLang === 'vi' && opt.id === 'en') || (prevLang === 'en' && opt.id === 'vi')) {
        let hidden = false
        try {
          hidden = localStorage.getItem(HIDE_LANG_HEADER_GUIDE_KEY) === 'true'
        } catch {
          // ignore
        }
        if (!hidden) {
          this.accountOpen = false
          this.langGuideDialog = prevLang === 'vi' ? 'vi' : 'en'
        }
      }
      this.setNotice(opt.id === 'en' ? 'Switched language to: English' : `Đã chuyển ngôn ngữ sang: ${opt.label}`)
    },
    handleResetDefaultNow(dontShowAgain) {
      if (dontShowAgain) {
        try {
          localStorage.setItem(HIDE_LANG_HEADER_GUIDE_KEY, 'true')
        } catch {
          // ignore
        }
      }
      try {
        localStorage.removeItem('amis-ams-interface-columns:v1')
      } catch {
        // ignore
      }
      this.syncHeaderLanguage()
      this.langGuideDialog = null
      this.setNotice(
        this.language === 'en' ? 'Default layout restored in the new language.' : 'Đã lấy mẫu ngầm định theo ngôn ngữ mới.',
      )
    },
    handleCloseLangGuide(dontShowAgain) {
      if (dontShowAgain) {
        try {
          localStorage.setItem(HIDE_LANG_HEADER_GUIDE_KEY, 'true')
        } catch {
          // ignore
        }
      }
      this.langGuideDialog = null
    },
    handleSelfStudyFeature(routeKey, lesson) {
      this.setSelfStudyOpen(false)
      if (routeKey === 'ORG_UNIT' || routeKey === 'USER_MANAGEMENT') {
        this.setNotice(`Đang mở ${lesson.routeLabel} (${lesson.routePath})`)
        this.systemMenuOpen = true
        this.$router.push({ name: 'overview' })
        return
      }
      if (routeKey === 'ASSET_TYPE') {
        this.$router.push({ name: 'assetType' })
        return
      }
      if (routeKey === 'ASSET_LOCATION') {
        this.$router.push({ name: 'locationDictionary' })
        return
      }
      if (routeKey === 'ASSET_LIST') {
        const kind = lesson.id === 'lesson-4-2' ? 'ai' : lesson.id === 'lesson-4-3' ? 'batch' : 'add'
        this.setAssetAction({ key: Date.now(), kind })
        this.$router.push({ name: 'asset' })
        return
      }
      this.setProcessAction({ key: Date.now(), modal: 'group' })
      this.setNotice(`Đang mở ${lesson.routeLabel} (${lesson.routePath})`)
      this.$router.push({ name: 'overview' })
    },
  },
}
</script>
