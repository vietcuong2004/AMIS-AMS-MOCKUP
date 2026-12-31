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
                      :class="{ complete: step.lessons.every(lesson => completedSet.has(lesson.id)) }"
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
                <div v-for="(lesson, index) in step.lessons" :key="lesson.id" class="ss-lesson-row" :class="{ 'ss-lesson-highlight': step.id === 'step-1' && index === 1 }">
                  <button
                    type="button"
                    role="checkbox"
                    class="status-check-circle"
                    :class="{ checked: completedSet.has(lesson.id) }"
                    :aria-checked="completedSet.has(lesson.id)"
                    :aria-label="$t('SelfStudy.CompleteLesson', { title: lesson.title })"
                    @click="toggleLessonComplete(lesson.id)"
                  >
                    <Check :size="10" :stroke-width="2.6" />
                  </button>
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

                  <button
                    v-if="lesson.videoUrl"
                    type="button"
                    class="ss-mini-thumb"
                    :style="videoThumbnailStyle(lesson)"
                    :aria-label="`Xem phim hướng dẫn ${lesson.title}`"
                    title="Xem phim hướng dẫn"
                    @click="activeVideo = lesson"
                  >
                    <span class="ss-play-icon" aria-hidden="true"><Play :size="12" fill="currentColor" /></span>
                  </button>
                  <a
                    v-else
                    :href="lesson.helpUrl || defaultHelpUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="ss-read-guide"
                    @click="markRead(lesson.id)"
                  >
                    <BookOpen :size="13" aria-hidden="true" />
                    <span>{{ $t('SelfStudy.ReadGuide') }}</span>
                  </a>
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
                @click="activeVideo = article"
              >
                <span class="ss-overview-title">{{ $t(`SelfStudy.Intro.${article.id}`) }}</span>
                <span class="ss-overview-thumb" :style="videoThumbnailStyle(article)" aria-hidden="true">
                  <span class="ss-play-icon"><Play :size="12" fill="currentColor" /></span>
                </span>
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
            </div>
          </section>

          <section class="ss-right-card">
            <h3>Kênh hỗ trợ phần mềm</h3>
            <div class="ss-link-list">
              <button type="button" class="ss-link-row ss-agent-link" @click="$emit('openAi')">
                <span class="ss-link-row-left">
                  <img class="ss-row-ava" src="/assets/icon-agent-ams.webp" alt="" />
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
      v-if="activeVideo"
      ref="previewDialog"
      class="ss-media-preview"
      :class="{ maximized: previewMaximized }"
      aria-labelledby="ss-preview-title"
      @cancel.prevent="activeVideo = null"
      @close="activeVideo = null"
    >
      <div class="ss-preview-header">
        <h2 id="ss-preview-title">Xem phim hướng dẫn</h2>
        <div class="ss-preview-header-actions">
          <button
            type="button"
            class="ss-preview-icon"
            :aria-label="previewMaximized ? 'Thu nhỏ' : 'Phóng to'"
            :title="previewMaximized ? 'Thu nhỏ' : 'Phóng to'"
            @click="previewMaximized = !previewMaximized"
          >
            <Minimize2 v-if="previewMaximized" :size="16" />
            <Maximize2 v-else :size="16" />
          </button>
          <button type="button" class="ss-preview-icon" aria-label="Đóng" @click="activeVideo = null">
            <X :size="16" />
          </button>
        </div>
      </div>

      <div class="ss-preview-body">
        <div class="ss-preview-media">
          <div v-if="previewSrc" class="ss-preview-player">
            <iframe
              :src="previewSrc"
              :title="activeVideo.title"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            />
          </div>
          <button
            v-else
            type="button"
            class="ss-video-poster ss-preview-poster"
            :aria-label="$t('SelfStudy.PlayVideo', { title: activeVideo.title })"
            @click="playPreview"
          >
            <img
              v-if="activeVideo.thumbnailUrl"
              :key="activeVideo.thumbnailUrl"
              :src="activeVideo.thumbnailUrl"
              class="ss-preview-thumbnail"
              alt=""
              hidden
              @load="$event.currentTarget.hidden = false"
            />
            <span class="ss-play-icon" aria-hidden="true"><Play :size="20" fill="currentColor" /></span>
          </button>
        </div>
        <div class="ss-preview-meta">
          <h3>{{ activeVideo.title }}</h3>
          <div class="ss-video-actions">
            <span class="ss-video-status" :class="{ watched: readSet.has(activeVideo.id) }">
              {{ $t(readSet.has(activeVideo.id) ? 'SelfStudy.Watched' : 'SelfStudy.Unwatched') }}
            </span>
            <a
              v-if="activeVideo.externalUrl"
              :href="activeVideo.externalUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="use-now-btn"
            >
              <span>Sử dụng ngay</span><ArrowRight :size="13" />
            </a>
            <button v-else-if="activeVideo.stepId" type="button" class="use-now-btn" @click="useLesson(activeVideo)">
              <span>Sử dụng ngay</span><ArrowRight :size="13" />
            </button>
          </div>
        </div>
      </div>

      <div class="ss-preview-footer">
        <a
          v-if="activeVideo.helpUrl"
          :href="activeVideo.helpUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="ss-preview-button"
          @click="markRead(activeVideo.id)"
        >{{ $t('SelfStudy.ReadGuide') }}</a>
        <button
          type="button"
          class="ss-preview-button primary"
          @click="markCompleteAndClose(activeVideo)"
        >{{ $t('SelfStudy.Complete') }}</button>
      </div>
    </dialog>

    <dialog
      v-if="libraryOpen"
      ref="libraryDialogRef"
      class="study-library-dialog"
      aria-labelledby="ss-library-title"
      @cancel.prevent="libraryOpen = false"
      @close="libraryOpen = false"
    >
      <div class="dialog-head library-modal-head">
        <h2 id="ss-library-title">Phim hướng dẫn sử dụng</h2>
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
        <div
          class="library-progress"
          role="progressbar"
          :aria-label="$t('SelfStudy.VideoProgress')"
          :aria-valuemax="libraryItems.length"
          :aria-valuenow="viewedCount"
        >
          <span class="library-progress-track">
            <span class="library-progress-fill" :style="{ width: `${viewedPercent}%` }" />
          </span>
          <span aria-hidden="true">{{ viewedCount }}/{{ libraryItems.length }}</span>
        </div>
      </div>

      <div class="library-grid-body">
        <div v-if="filteredLibraryItems.length === 0" class="library-no-results">
          Không tìm thấy phim hướng dẫn phù hợp với điều kiện lọc.
        </div>
        <div v-else class="library-video-grid">
          <div v-for="item in filteredLibraryItems" :key="item.id" class="library-video-card">
            <button
              type="button"
              class="ss-video-poster"
              :style="videoThumbnailStyle(item)"
              :aria-label="$t('SelfStudy.PlayVideo', { title: item.title })"
              @click="activeVideo = item"
            >
              <span class="ss-play-icon" aria-hidden="true"><Play :size="20" fill="currentColor" /></span>
            </button>
            <div class="library-card-title">{{ item.title }}</div>
            <div class="ss-video-actions">
              <span class="ss-video-status" :class="{ watched: readSet.has(item.id) }">
                {{ $t(readSet.has(item.id) ? 'SelfStudy.Watched' : 'SelfStudy.Unwatched') }}
              </span>
              <a
                v-if="item.externalUrl"
                :href="item.externalUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="use-now-btn"
              >
                <span>Sử dụng ngay</span><ArrowRight :size="13" />
              </a>
              <button v-else-if="item.stepId" type="button" class="use-now-btn" @click="useLesson(item)">
                <span>Sử dụng ngay</span><ArrowRight :size="13" />
              </button>
            </div>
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
  Folder,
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
    Folder,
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
  },
  emits: ['close', 'useFeature', 'openAi', 'progressChange'],
  data() {
    return {
      onboardingSteps,
      introArticles,
      stepMeta: STEP_META,
      defaultIcon: Box,
      defaultHelpUrl: 'https://helpamis.misa.vn/amis-ams/',
      expandedSteps: { 'step-1': true },
      progress: loadSelfStudyProgress(),
      activeVideo: null,
      previewSrc: '',
      previewMaximized: false,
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
      const organizationLesson = this.allLessons.filter(lesson => lesson.id === 'lesson-0-1')
      return [...this.introArticles, ...organizationLesson].filter(item => item.videoUrl || item.embedUrl)
    },
    viewedCount() {
      return this.libraryItems.filter(item => this.readSet.has(item.id)).length
    },
    viewedPercent() {
      return this.libraryItems.length ? Math.round((this.viewedCount / this.libraryItems.length) * 100) : 0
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
    activeVideo(video) {
      this.previewSrc = ''
      this.previewMaximized = false
      if (video) this.$nextTick(() => this.$refs.previewDialog?.showModal())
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
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()

      if (this.activeVideo) this.activeVideo = null
      else if (this.libraryOpen) this.libraryOpen = false
      else this.$emit('close')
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
    markCompleteAndClose(video) {
      if (video.stepId) {
        this.updateProgress(current => ({
          ...current,
          completedIds: current.completedIds.includes(video.id) ? current.completedIds : [...current.completedIds, video.id],
          readIds: current.readIds.includes(video.id) ? current.readIds : [...current.readIds, video.id],
        }))
      } else {
        this.markRead(video.id)
      }
      this.activeVideo = null
      this.notice = `Đã hoàn thành "${video.title}".`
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
    videoThumbnailStyle(video) {
      return video.thumbnailUrl ? { '--ss-video-thumbnail': `url("${video.thumbnailUrl}")` } : null
    },
    playPreview() {
      const video = this.activeVideo
      const url = new URL(video.embedUrl || video.videoUrl)
      url.searchParams.set('autoplay', '1')
      this.previewSrc = url.href
      this.markRead(video.id)
      this.$nextTick(() => this.$refs.previewDialog?.querySelector('iframe')?.focus())
    },
    useLesson(lesson) {
      this.activeVideo = null
      this.libraryOpen = false
      this.$emit('useFeature', lesson.routeKey, lesson)
    },
  },
}
</script>
