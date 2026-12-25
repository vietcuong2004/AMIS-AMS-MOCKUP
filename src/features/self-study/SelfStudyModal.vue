<template>
  <div
    class="self-study-backdrop"
    role="presentation"
    @click="event => { if (event.target === event.currentTarget) $emit('close') }"
  >
    <div class="self-study-modal" role="dialog" aria-modal="true" aria-labelledby="ss-modal-title">
      <header class="ss-modal-header">
        <div>
          <h1 id="ss-modal-title">Xin chào, Nguyễn Thị Linh 👋</h1>
          <p>Để có thể bắt đầu sử dụng phần mềm AMIS Tài sản, bạn vui lòng thực hiện theo các bước sau</p>
        </div>
        <button
          type="button"
          class="ss-close-btn"
          aria-label="Đóng hộp thoại Bắt đầu sử dụng"
          title="Đóng"
          @click="$emit('close')"
        >
          <X :size="16" />
        </button>
      </header>

      <div class="ss-modal-body">
        <section class="ss-left-card" aria-label="Bắt đầu sử dụng">
          <div class="ss-left-top">
            <h2>Bắt đầu sử dụng</h2>
            <div class="ss-overall-progress">
              <div class="ss-progress-bar" role="progressbar" aria-label="Tiến độ bắt đầu sử dụng" :aria-valuenow="overallPercent">
                <div class="ss-progress-fill" :style="{ width: `${overallPercent}%` }" />
              </div>
              <span>{{ overallPercent }}%</span>
            </div>
          </div>

          <div class="ss-steps-scroll">
            <div v-for="step in onboardingSteps" :key="step.id" :class="'ss-step-card' + (expandedSteps[step.id] ? ' open' : '')">
              <button
                type="button"
                class="ss-step-head"
                :aria-expanded="Boolean(expandedSteps[step.id])"
                @click="expandedSteps = { ...expandedSteps, [step.id]: !expandedSteps[step.id] }"
              >
                <span class="ss-step-head-left">
                  <span class="ss-step-icon"><component :is="(stepMeta[step.id] || { icon: defaultIcon }).icon" :size="16" /></span>
                  <span class="ss-step-title">{{ step.order }}. <span>{{ step.title.replace(/^Bước \d+: /, '') }}</span></span>
                </span>
                <span class="ss-step-head-right">
                  <span class="ss-step-mini-bar">
                    <span
                      class="ss-step-mini-fill"
                      :style="{
                        width: `${step.lessons.length > 0 ? Math.round((step.lessons.filter(l => completedSet.has(l.id)).length / step.lessons.length) * 100) : 0}%`,
                      }"
                    />
                  </span>
                  <span class="ss-step-count">{{ step.lessons.filter(l => completedSet.has(l.id)).length }}/{{ step.lessons.length }}</span>
                  <ChevronDown :size="14" :class="'ss-step-chevron' + (expandedSteps[step.id] ? ' open' : '')" />
                </span>
              </button>

              <div v-if="expandedSteps[step.id]" class="ss-lesson-list">
                <div v-for="lesson in step.lessons" :key="lesson.id" class="ss-lesson-row">
                  <div class="ss-lesson-info">
                    <span class="ss-lesson-name">{{ lesson.title }}</span>
                    <a
                      v-if="lesson.externalUrl"
                      :href="lesson.externalUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="use-now-btn"
                    >
                      <span>Sử dụng ngay</span>
                      <ArrowRight :size="12" />
                    </a>
                    <button
                      v-else
                      type="button"
                      class="use-now-btn"
                      @click="$emit('useFeature', lesson.routeKey, lesson)"
                    >
                      <span>Sử dụng ngay</span>
                      <ArrowRight :size="12" />
                    </button>
                  </div>

                  <div class="ss-lesson-controls">
                    <button
                      type="button"
                      class="ss-mini-thumb"
                      :aria-label="`Xem phim hướng dẫn ${lesson.title}`"
                      title="Xem phim hướng dẫn"
                      @click="activeLesson = lesson"
                    >
                      <GreenThumbnail :variant="lesson.thumbnailVariant" />
                      <span class="action-hover-image" />
                      <span class="action-open-video">
                        <Play :size="10" fill="currentColor" :style="{ marginLeft: '1px' }" />
                      </span>
                    </button>

                    <span
                      role="checkbox"
                      tabindex="0"
                      :aria-checked="completedSet.has(lesson.id)"
                      :aria-label="completedSet.has(lesson.id) ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'"
                      :title="completedSet.has(lesson.id) ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'"
                      :class="'status-check-circle' + (completedSet.has(lesson.id) ? ' checked' : '')"
                      :style="{ width: '20px', height: '20px' }"
                      @click.stop="toggleLessonComplete(lesson.id)"
                      @keydown.enter.prevent="toggleLessonComplete(lesson.id)"
                      @keydown.space.prevent="toggleLessonComplete(lesson.id)"
                    >
                      <Check :size="12" :stroke-width="2.6" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside class="ss-right-col" aria-label="Tài liệu và kênh hỗ trợ">
          <section class="ss-right-card" aria-labelledby="ss-overview-heading">
            <h3 id="ss-overview-heading">Giới thiệu tổng quan</h3>
            <div class="ss-overview-list">
              <button
                v-for="article in introArticles"
                :key="article.id"
                type="button"
                class="ss-overview-item"
                @click="activeArticle = article"
              >
                <span class="ss-overview-thumb" aria-hidden="true">
                  <img
                    v-if="article.thumbnailUrl && !failedThumbs[article.id]"
                    :src="article.thumbnailUrl"
                    alt=""
                    class="overview-thumb-img"
                    @error="failedThumbs = { ...failedThumbs, [article.id]: true }"
                  />
                  <GreenThumbnail v-else :variant="article.thumbnailVariant" />
                  <span class="action-open-video"><Play :size="10" fill="currentColor" /></span>
                </span>
                <span>{{ article.title }}</span>
              </button>
            </div>
          </section>

          <section class="ss-right-card">
            <h3>Hướng dẫn sử dụng AMIS Tài sản</h3>
            <div class="ss-link-list">
              <button
                type="button"
                class="ss-link-row ss-video-link"
                @click="librarySearch = ''; libraryStatus = 'all'; libraryOpen = true"
              >
                <span class="ss-link-row-left">
                  <span class="ss-row-icon video"><Video :size="14" /></span>
                  <span>Xem phim hướng dẫn</span>
                </span>
                <span class="ss-film-progress">
                  <span class="ss-film-progress-track">
                    <span class="ss-film-progress-fill" :style="{ width: `${viewedPercent}%` }" />
                  </span>
                  <span>{{ viewedCount }}/{{ libraryItems.length }}</span>
                </span>
              </button>

              <a
                href="https://helpamis.misa.vn/amis-ams/"
                target="_blank"
                rel="noopener noreferrer"
                class="ss-link-row"
              >
                <span class="ss-link-row-left">
                  <span class="ss-row-icon book"><BookOpen :size="14" /></span>
                  <span>Xem bài viết hướng dẫn</span>
                </span>
              </a>

              <button
                type="button"
                class="ss-link-row"
                @click="notice = 'Đã mở trang đăng ký khóa đào tạo với giảng viên MISA.'"
              >
                <span class="ss-link-row-left">
                  <span class="ss-row-icon grad"><GraduationCap :size="14" /></span>
                  <span>Học với giảng viên MISA</span>
                </span>
              </button>
            </div>
          </section>

          <section class="ss-right-card">
            <h3>Kênh hỗ trợ phần mềm</h3>
            <div class="ss-link-list">
              <button type="button" class="ss-link-row ss-agent-link" @click="$emit('openAi')">
                <span class="ss-link-row-left">
                  <span class="ss-row-ava"><img src="/assets/icon-agent-ams.webp" alt="" /></span>
                  <span class="ss-agent-label">Chat với Agent Tài sản</span>
                </span>
              </button>
              <button
                type="button"
                class="ss-link-row"
                @click="notice = 'Đã mở Chat với nhân viên hỗ trợ.'"
              >
                <span class="ss-link-row-left">
                  <span class="ss-row-icon chat"><MessageCircle :size="15" /></span>
                  <span>Chat với nhân viên hỗ trợ</span>
                </span>
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>

    <dialog
      v-if="activeLesson"
      ref="guideDialogRef"
      :class="'study-preview-dialog' + (guideMaximized ? ' maximized' : '')"
      @close="activeLesson = null"
    >
      <div class="dialog-head study-preview-head">
        <h2>Xem phim hướng dẫn</h2>
        <div class="study-preview-head-actions">
          <button
            type="button"
            class="icon-button"
            :aria-label="guideMaximized ? 'Thu nhỏ' : 'Phóng to'"
            :title="guideMaximized ? 'Thu nhỏ' : 'Phóng to'"
            @click="guideMaximized = !guideMaximized"
          >
            <Minimize2 v-if="guideMaximized" :size="16" />
            <Maximize2 v-else :size="16" />
          </button>
          <button type="button" class="icon-button" aria-label="Đóng" @click="activeLesson = null">
            <X :size="18" />
          </button>
        </div>
      </div>

      <div class="study-preview-body">
        <div v-if="activeLesson.videoUrl" class="vimeo-player-frame">
          <iframe
            :src="activeLesson.videoUrl"
            :title="activeLesson.title"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          />
        </div>
        <VideoUpdatingIllustration v-else />
        <div class="study-preview-caption">{{ activeLesson.title }}</div>
      </div>

      <div class="dialog-actions study-preview-foot">
        <a
          :href="activeLesson.helpUrl || 'https://helpamis.misa.vn/amis-ams/'"
          target="_blank"
          rel="noopener noreferrer"
          class="button study-help-btn"
          @click="markRead(activeLesson.id)"
        >
          <BookOpen :size="15" />
          <span>Đọc bài hướng dẫn</span>
        </a>
        <button type="button" class="button primary study-complete-btn" @click="markCompleteAndClose(activeLesson)">
          <span>Hoàn thành</span>
        </button>
      </div>
    </dialog>

    <dialog v-if="activeArticle" ref="articleDialogRef" class="study-preview-dialog" @close="activeArticle = null">
      <div class="dialog-head study-preview-head">
        <h2>Xem phim hướng dẫn</h2>
        <button type="button" class="icon-button" aria-label="Đóng" @click="activeArticle = null">
          <X :size="18" />
        </button>
      </div>
      <div class="study-preview-body">
        <div v-if="activeArticle.embedUrl" class="vimeo-player-frame">
          <iframe
            :src="activeArticle.embedUrl"
            :title="activeArticle.title"
            allow="autoplay; fullscreen; picture-in-picture"
            allowfullscreen
          />
        </div>
        <VideoUpdatingIllustration v-else />
        <div class="study-preview-caption">{{ activeArticle.title }}</div>
      </div>
      <div class="dialog-actions study-preview-foot">
        <a
          v-if="activeArticle.helpUrl"
          :href="activeArticle.helpUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="button study-help-btn"
        >
          <BookOpen :size="15" />
          <span>Đọc bài hướng dẫn</span>
        </a>
        <a
          v-if="activeArticle.videoUrl"
          :href="activeArticle.videoUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="button study-help-btn"
        >
          <ExternalLink :size="15" />
          <span>Mở video trên Vimeo</span>
        </a>
        <button type="button" class="button primary study-complete-btn" @click="activeArticle = null">
          Đóng
        </button>
      </div>
    </dialog>

    <dialog
      v-if="libraryOpen"
      ref="libraryDialogRef"
      class="study-library-dialog"
      aria-labelledby="ss-library-title"
      @close="libraryOpen = false"
    >
      <div class="dialog-head library-modal-head">
        <h2 id="ss-library-title">Phim hướng dẫn sử dụng</h2>
        <div class="library-head-progress">
          <div
            class="library-head-track"
            role="progressbar"
            aria-label="Tiến độ xem phim"
            :aria-valuemax="libraryItems.length"
            :aria-valuenow="viewedCount"
          >
            <div class="library-head-fill" :style="{ width: `${viewedPercent}%` }" />
          </div>
          <span>{{ viewedCount }}/{{ libraryItems.length }}</span>
        </div>
        <button type="button" class="icon-button" aria-label="Đóng" @click="libraryOpen = false">
          <X :size="18" />
        </button>
      </div>

      <div class="library-toolbar">
        <label class="library-search">
          <Search :size="16" />
          <input
            v-model="librarySearch"
            type="search"
            placeholder="Tìm kiếm theo tên..."
            aria-label="Tìm kiếm phim hướng dẫn"
          />
        </label>
        <label class="library-status-wrap">
          <span>Trạng thái:</span>
          <select v-model="libraryStatus" aria-label="Lọc theo trạng thái xem">
            <option value="all">Tất cả</option>
            <option value="watched">Đã xem</option>
            <option value="unwatched">Chưa xem</option>
          </select>
          <ChevronDown :size="15" class="library-status-caret" />
        </label>
      </div>

      <div class="library-grid-body">
        <div v-if="filteredLibraryItems.length === 0" class="library-no-results">
          Không tìm thấy phim hướng dẫn phù hợp với điều kiện lọc.
        </div>
        <div v-else class="library-video-grid">
          <div v-for="item in filteredLibraryItems" :key="item.id" class="library-video-card">
            <button
              type="button"
              class="image-step-btn"
              :aria-label="`Xem phim hướng dẫn ${item.title}`"
              @click="openLibraryItem(item)"
            >
              <img
                v-if="'thumbnailUrl' in item && item.thumbnailUrl && !failedThumbs[item.id]"
                :src="item.thumbnailUrl"
                alt=""
                class="overview-thumb-img"
                @error="failedThumbs = { ...failedThumbs, [item.id]: true }"
              />
              <GreenThumbnail v-else :variant="item.thumbnailVariant" />
              <span class="action-hover-image" />
              <span class="action-open-video">
                <Play :size="19" fill="currentColor" />
              </span>
              <span v-if="readSet.has(item.id)" class="status-viewed">Đã xem</span>
            </button>
            <div class="library-card-title">{{ item.title }}</div>
            <a
              v-if="'stepId' in item && item.externalUrl"
              :href="item.externalUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="use-now-btn"
            >
              <span>Sử dụng ngay</span>
              <ArrowRight :size="13" />
            </a>
            <button
              v-else-if="'stepId' in item"
              type="button"
              class="use-now-btn"
              @click="libraryOpen = false; $emit('useFeature', item.routeKey, item)"
            >
              <span>Sử dụng ngay</span>
              <ArrowRight :size="13" />
            </button>
          </div>
        </div>
      </div>
    </dialog>

    <div v-if="notice" class="toast" role="status">
      <Sparkles :size="15" />
      <span>{{ notice }}</span>
      <button type="button" aria-label="Đóng thông báo" @click="notice = ''"><X :size="15" /></button>
    </div>
  </div>
</template>

<script>
import {
  ArrowRight,
  BookOpen,
  Box,
  Check,
  ChevronDown,
  ExternalLink,
  Folder,
  GraduationCap,
  MapPin,
  Maximize2,
  MessageCircle,
  Minimize2,
  Play,
  Plus,
  Search,
  Settings,
  Sparkles,
  Tag,
  Video,
  X,
} from 'lucide-vue-next'
import GreenThumbnail from './GreenThumbnail.vue'
import VideoUpdatingIllustration from './VideoUpdatingIllustration.vue'
import {
  introArticles,
  loadSelfStudyProgress,
  onboardingSteps,
  saveSelfStudyProgress,
} from './self-study-data'
import './self-study.css'

const STEP_META = {
  'step-1': { icon: Settings },
  'step-2': { icon: Folder },
  'step-3': { icon: Tag },
  'step-4': { icon: MapPin },
  'step-5': { icon: Plus },
}

export default {
  name: 'SelfStudyModal',
  components: {
    ArrowRight,
    BookOpen,
    Box,
    Check,
    ChevronDown,
    ExternalLink,
    Folder,
    GraduationCap,
    MapPin,
    Maximize2,
    MessageCircle,
    Minimize2,
    Play,
    Plus,
    Search,
    Settings,
    Sparkles,
    Tag,
    Video,
    X,
    GreenThumbnail,
    VideoUpdatingIllustration,
  },
  emits: ['close', 'useFeature', 'openAi', 'progressChange'],
  data() {
    return {
      onboardingSteps,
      introArticles,
      stepMeta: STEP_META,
      defaultIcon: Box,
      expandedSteps: {},
      progress: loadSelfStudyProgress(),
      activeLesson: null,
      guideMaximized: false,
      activeArticle: null,
      failedThumbs: {},
      libraryOpen: false,
      librarySearch: '',
      libraryStatus: 'all',
      notice: '',
      noticeTimer: null,
    }
  },
  computed: {
    readSet() {
      return new Set(this.progress.readIds)
    },
    completedSet() {
      return new Set(this.progress.completedIds)
    },
    allLessons() {
      return this.onboardingSteps.flatMap(step => step.lessons)
    },
    libraryItems() {
      return [...this.allLessons, ...this.introArticles]
    },
    viewedCount() {
      return this.libraryItems.filter(item => this.readSet.has(item.id)).length
    },
    viewedPercent() {
      return Math.round((this.viewedCount / this.libraryItems.length) * 100)
    },
    completedLessonsCount() {
      return this.allLessons.filter(l => this.completedSet.has(l.id)).length
    },
    overallPercent() {
      return this.allLessons.length > 0 ? Math.round((this.completedLessonsCount / this.allLessons.length) * 100) : 0
    },
    filteredLibraryItems() {
      const q = this.librarySearch.trim().toLowerCase()
      return this.libraryItems.filter(item => {
        const watched = this.readSet.has(item.id)
        if (this.libraryStatus === 'watched' && !watched) return false
        if (this.libraryStatus === 'unwatched' && watched) return false
        return item.title.toLowerCase().includes(q)
      })
    },
  },
  watch: {
    notice(val) {
      window.clearTimeout(this.noticeTimer)
      if (!val) return
      this.noticeTimer = window.setTimeout(() => {
        this.notice = ''
      }, 3200)
    },
    activeLesson(val) {
      if (val) {
        this.guideMaximized = false
        if (val.videoUrl) this.markRead(val.id)
        this.$nextTick(() => {
          if (this.$refs.guideDialogRef && !this.$refs.guideDialogRef.open) this.$refs.guideDialogRef.showModal()
        })
      }
    },
    activeArticle(val) {
      if (val) {
        if (val.embedUrl) this.markRead(val.id)
        this.$nextTick(() => {
          if (this.$refs.articleDialogRef && !this.$refs.articleDialogRef.open) this.$refs.articleDialogRef.showModal()
        })
      }
    },
    libraryOpen(val) {
      if (val) {
        this.$nextTick(() => {
          if (this.$refs.libraryDialogRef && !this.$refs.libraryDialogRef.open) this.$refs.libraryDialogRef.showModal()
        })
      }
    },
  },
  mounted() {
    document.addEventListener('keydown', this.onKeyDown)
  },
  beforeUnmount() {
    window.clearTimeout(this.noticeTimer)
    document.removeEventListener('keydown', this.onKeyDown)
  },
  methods: {
    onKeyDown(event) {
      if (event.key === 'Escape' && !this.activeLesson && !this.activeArticle && !this.libraryOpen) {
        this.$emit('close')
      }
    },
    updateProgress(updater) {
      const next = updater(this.progress)
      this.progress = next
      saveSelfStudyProgress(next)
      this.$emit('progressChange', next)
    },
    markRead(lessonId) {
      this.updateProgress(current =>
        current.readIds.includes(lessonId) ? current : { ...current, readIds: [...current.readIds, lessonId] },
      )
    },
    markCompleteAndClose(lesson) {
      this.updateProgress(current => ({
        ...current,
        completedIds: current.completedIds.includes(lesson.id) ? current.completedIds : [...current.completedIds, lesson.id],
        readIds: current.readIds.includes(lesson.id) ? current.readIds : [...current.readIds, lesson.id],
      }))
      this.activeLesson = null
      this.notice = `Đã hoàn thành "${lesson.title}".`
    },
    toggleLessonComplete(lessonId) {
      this.updateProgress(current => {
        const exists = current.completedIds.includes(lessonId)
        if (exists) {
          return {
            ...current,
            completedIds: current.completedIds.filter(id => id !== lessonId),
          }
        }
        return {
          ...current,
          completedIds: [...current.completedIds, lessonId],
          readIds: current.readIds.includes(lessonId) ? current.readIds : [...current.readIds, lessonId],
        }
      })
    },
    openLibraryItem(item) {
      if ('stepId' in item) this.activeLesson = item
      else this.activeArticle = item
    },
  },
}
</script>
