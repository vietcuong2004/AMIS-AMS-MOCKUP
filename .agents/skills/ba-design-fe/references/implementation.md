# Implementation

## Stack bắt buộc

- JavaScript, SFC `.vue`, Vue 3.5.29, 100% Options API; MUST NOT dùng TypeScript, `<script setup>` hoặc Composition API.
- SCSS dùng `@use`, không dùng `@import`.
- Vite 7.3.1, alias `@` → `src/`, env `VITE_*` qua `import.meta.env`.
- Vue Router 4 (`createRouter`), Vuex 4 (`createStore`), vue-i18n 9 legacy mode (`this.$t`).
- DevExtreme cho grid/chart; bộ local BA FE Foundation (starter) hoặc package đã tồn tại trong dự án cũ cho base control; đang migrate từ `ms-*`.
- Event bus mitt, giữ giao diện `EventBusGlobal.$emit/$on/$off`.
- Không tự ý thêm hoặc nâng dependency; giữ lockfile/package manager hiện hữu. Với dự án mới dùng starter local nếu phù hợp; không tuyên bố tương thích package MISA.

## Quy chuẩn code

- Component PascalCase (`AssetList.vue`, `MsGrid.vue`); giữ convention store `module-asset.js`, API `AssetAPI.js` trong `src/apis/` (theo ví dụ dự án, không ép camelCase trái ví dụ).
- MỌI HTTP qua `src/apis/`, API kế thừa `BaseAPI`. Component MUST NOT import API hoặc gọi Axios trực tiếp; dispatch Vuex action. `getList` là POST, không phải GET. Kiểm tra contract thực tế trước khi viết.
- Không hardcode text UI; dùng `$t('Section.key')` hoặc `this.$t('Section.key')`; thêm key vào `src/i18ns/vi/` và đồng bộ locale hiện hữu.
- Dialog dùng `messageBox.*` (`showDelete`, `showError`, `showQuestion`...); cấm `window.confirm`, `alert`, `prompt`. Kiểm tra chữ ký thực tế.
- Đọc `src/commons/globalComponents.js` trước khi dùng `ms-*` hoặc base control; kiểm tra mapping, props, events của bộ local hoặc thư viện hiện hữu. Không tự ý migrate hàng loạt.

## Options API và Vuex

- Dùng `export default` với `data()`, `computed`, `methods`, `watch`, `props`, `emits` và lifecycle Options API. Không mutate props. Local state nằm trong data; dữ liệu dẫn xuất trong computed.
- Vuex module quản lý state nghiệp vụ dùng chung; action xử lý bất đồng bộ và gọi API, mutation cập nhật state đồng bộ. Theo namespace hiện hữu; không mutate state trực tiếp. Không đưa trạng thái popup cục bộ vào Vuex nếu không cần.
- Luồng bắt buộc: page/component → Vuex action → API kế thừa BaseAPI → backend. Không tạo HTTP client thứ hai hoặc bypass BaseAPI.
- Kiểm tra request/response, loading/error, race condition, contract backend. Không bịa endpoint, chữ ký BaseAPI hoặc dữ liệu thật. Mock phải được đánh dấu và không giả làm tích hợp thật.
- mitt phải giữ facade EventBusGlobal; đăng ký và hủy listener bằng cùng handler trong lifecycle thích hợp (`beforeUnmount`); dọn timer/subscription.

## Router và bảo mật

- Vue Router 4, route name duy nhất, lazy load `() => import('@/pages/.../page.vue')`; đăng ký route rõ ràng, không giả định file tự tạo route.
- Giữ auth/permission guard, URL, layout và 404 hiện hữu. Không tự đổi quyền.
- Không đưa secret vào VITE_*; không log dữ liệu nhạy cảm, không render HTML không tin cậy. Backend phải thực thi quyền.
