import { createRouter, createWebHistory } from 'vue-router'
import paths from '@/pages/paths.json'
import store from '@/stores'
import messageBox from '@/commons/messageBox'

const routes = [
  {
    path: '/',
    redirect: paths.overview,
  },
  {
    path: paths.overview,
    name: 'overview',
    component: () => import('@/pages/overview/page.vue'),
    meta: { title: 'Tổng quan', shell: true },
  },
  {
    path: paths.asset,
    name: 'asset',
    component: () => import('@/pages/asset/page.vue'),
    meta: { title: 'Tất cả tài sản', shell: true },
  },
  {
    path: paths.assetType,
    name: 'assetType',
    component: () => import('@/pages/asset-type/page.vue'),
    meta: { title: 'Loại tài sản', shell: true },
  },
  {
    path: paths.locationDictionary,
    name: 'locationDictionary',
    component: () => import('@/pages/location-dictionary/page.vue'),
    meta: { title: 'Vị trí tài sản', shell: true },
  },
  {
    path: paths.accessLog,
    name: 'accessLog',
    component: () => import('@/pages/access-log/page.vue'),
    meta: { title: 'Nhật ký truy cập', shell: true },
  },
  {
    path: paths.audit,
    name: 'audit',
    component: () => import('@/pages/audit/page.vue'),
    meta: { title: 'Kiểm kê', shell: true },
  },
  {
    path: paths.calendar,
    name: 'calendar',
    component: () => import('@/pages/car-management/car-assignment/page.vue'),
    meta: { title: 'Phân xe', shell: true },
  },
  {
    path: paths.fleet,
    name: 'fleet',
    component: () => import('@/pages/car-management/car-list/page.vue'),
    meta: { title: 'Danh sách xe', shell: true },
  },
  {
    path: paths.dispatch,
    name: 'dispatch',
    component: () => import('@/pages/car-management/car-assignment/page.vue'),
    meta: { title: 'Chờ điều phối', shell: true, dispatch: true },
  },
  {
    path: paths.settings,
    name: 'settings',
    component: () => import('@/pages/settings/booking-workflow/page.vue'),
    meta: { title: 'Quy trình đặt xe', shell: false },
  },
  {
    path: paths.companySettings,
    name: 'companySettings',
    component: () => import('@/pages/settings/booking-workflow/company/page.vue'),
    meta: { title: 'Đi xe công ty', shell: false },
  },
  {
    path: paths.selfManagedSettings,
    name: 'selfManagedSettings',
    component: () => import('@/pages/settings/booking-workflow/self-managed/page.vue'),
    meta: { title: 'Bộ phận tự túc phương tiện', shell: false },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: paths.overview,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, from) => {
  if (to.fullPath === from.fullPath) return true
  if (store.state.app.unsaved) {
    const confirmed = await messageBox.showQuestion({
      title: 'Thay đổi chưa được lưu',
      message: 'Bỏ các thay đổi chưa lưu?',
      confirmText: 'Rời trang',
      cancelText: 'Ở lại',
    })
    if (!confirmed) return false
    store.commit('app/SET_UNSAVED', false)
  }
  return true
})

router.afterEach(to => {
  const title = to.meta?.title || 'Tổng quan'
  document.title = `amis-ams-mockup · ${title}`
})

export default router
