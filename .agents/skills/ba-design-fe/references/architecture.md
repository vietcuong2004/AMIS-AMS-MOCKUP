# architecture

## Stack và kiến trúc

- JavaScript, SFC `.vue`, Vue 3.5.29, 100% Options API; MUST NOT dùng TypeScript, `<script setup>` hoặc Composition API.
- SCSS dùng `@use`, không dùng `@import`.
- Vite 7.3.1, alias `@` → `src/`, env `VITE_*` qua `import.meta.env`.
- Vue Router 4 (`createRouter`), Vuex 4 (`createStore`), vue-i18n 9 legacy mode (`this.$t`).
- DevExtreme cho grid/chart; bộ local BA FE Foundation (starter) hoặc package đã tồn tại trong dự án cũ cho base control; đang migrate từ `ms-*`.
- Event bus mitt, giữ giao diện `EventBusGlobal.$emit/$on/$off`.
- Không tự ý thêm hoặc nâng dependency; giữ lockfile/package manager hiện hữu. Với dự án mới dùng starter local nếu phù hợp; không tuyên bố tương thích package MISA.

Kiến trúc bắt buộc: **Page-based Architecture + Colocation**, mở rộng bằng feature dùng chung. Không chuyển sang module-based, microfrontend hoặc kiến trúc khác nếu chưa được phê duyệt.

```text
src/
├── apis/                  # BaseAPI và API nghiệp vụ
├── assets/
├── commons/               # globalComponents.js, hạ tầng dùng chung
├── components/
├── config/
├── constants/
├── directives/
├── features/
├── i18ns/
│   └── vi/
├── layouts/
├── pages/
│   └── asset/
│       ├── management/
│       │   ├── page.vue
│       │   ├── components/
│       │   ├── utils/
│       │   ├── constants/
│       │   ├── validators/
│       │   └── styles/
│       ├── inventory/
│       │   └── page.vue
│       └── shared/
├── router/
├── services/              # hạ tầng không gọi HTTP ngoài apis
├── stores/                # Vuex; giữ tên thư mục thực tế ở dự án cũ
│   └── modules/
│       └── module-asset.js
├── utils/
├── App.vue
└── main.js
```

Đây là cấu trúc chuẩn đích, không phải yêu cầu tạo thư mục rỗng. Chỉ tạo thư mục/file khi có nhu cầu thực tế.


## Quy tắc tổ chức trang (MUST)

- Mỗi màn hình có route phải nằm tại `src/pages/<page-name>/page.vue` hoặc `src/pages/<domain>/<page-name>/page.vue`.
- `page.vue` là entry component của route; không dùng `index.vue`, `AssetPage.vue` hoặc `page.tsx` thay thế trong dự án Vue SFC mới. Dự án cũ khác convention cần được phê duyệt trước khi migration.
- Tên thư mục phản ánh nghiệp vụ, dùng kebab-case. Không tạo thư mục chung chung như `new`, `temp`, `misc`, `page1`.
- Component, utility, constant, validator và style riêng đặt trong trang; API và Vuex module luôn tập trung.
- `page.vue` chịu trách nhiệm lắp ghép component, kết nối dữ liệu, điều phối sự kiện và trạng thái cấp trang. Không nhồi toàn bộ bảng, form, dialog, logic API và nghiệp vụ phức tạp vào một file.
- Không tách file một cách máy móc: trang đơn giản có thể chỉ cần `page.vue`. Tách khi có trách nhiệm độc lập, logic phức tạp hoặc nhu cầu tái sử dụng.
- Dialog, tab hoặc component con không phải route độc lập thì không tạo `page.vue` riêng.


## Phạm vi tái sử dụng và phụ thuộc

| Phạm vi | Vị trí |
|---|---|
| Một trang | `pages/<page>/...` |
| Nhiều trang cùng phân hệ | `pages/<domain>/shared/...` |
| Nghiệp vụ dùng ở nhiều phân hệ | `features/<feature>/...` |
| UI tổng quát | `components/` |
| Hàm thuần tổng quát | `utils/` |
| Hạ tầng | `services/`, `config/` |

- MUST tìm và tái sử dụng code phù hợp trước khi tạo mới; không sao chép logic hoặc UI tương đương.
- MUST NOT import trực tiếp file nội bộ của trang khác. Chuyển phần thực sự dùng chung về đúng phạm vi trước khi tái sử dụng.
- `pages` có thể phụ thuộc `features`, shared cùng phân hệ và các thư mục dùng chung toàn hệ thống.
- `features` có thể phụ thuộc thành phần dùng chung toàn hệ thống, không phụ thuộc `pages`.
- Shared của phân hệ không phụ thuộc các trang con hoặc shared của phân hệ khác.
- Component/utils dùng chung không phụ thuộc nghiệp vụ riêng; services/config không phụ thuộc UI hoặc router entry.
- Router được phép import entry của trang và layout. Layout không import trang nghiệp vụ trực tiếp.
- Không tạo circular dependency. Feature dùng chung nên công khai interface qua `index.js`; nội bộ feature không import ngược qua barrel của chính nó.
- Dùng alias `@/` cho import từ `src/`, đường dẫn tương đối cho file gần nhau trong cùng trang. Đồng bộ alias Vite và jsconfig.json nếu có.


## Naming convention và quy chuẩn bắt buộc

- Component PascalCase (`AssetList.vue`, `MsGrid.vue`); giữ convention store `module-asset.js`, API `AssetAPI.js` trong `src/apis/` (theo ví dụ dự án, không ép camelCase trái ví dụ).
- MỌI HTTP qua `src/apis/`, API kế thừa `BaseAPI`. Component MUST NOT import API hoặc gọi Axios trực tiếp; dispatch Vuex action. `getList` là POST, không phải GET. Kiểm tra contract thực tế trước khi viết.
- Không hardcode text UI; dùng `$t('Section.key')` hoặc `this.$t('Section.key')`; thêm key vào `src/i18ns/vi/` và đồng bộ locale hiện hữu.
- Dialog dùng `messageBox.*` (`showDelete`, `showError`, `showQuestion`...); cấm `window.confirm`, `alert`, `prompt`. Kiểm tra chữ ký thực tế.
- Đọc `src/commons/globalComponents.js` trước khi dùng `ms-*` hoặc base control; kiểm tra mapping, props, events của bộ local hoặc thư viện hiện hữu. Không tự ý migrate hàng loạt.

Thư mục kebab-case; entry `page.vue`; biến/hàm camelCase; hằng số cố định UPPER_SNAKE_CASE. Utility, validator, test dùng `.js` theo convention repository. Không tạo thư mục types hoặc composables cho dự án mới.
