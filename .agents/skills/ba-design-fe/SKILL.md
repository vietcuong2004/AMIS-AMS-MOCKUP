---
name: ba-design-fe
description: Enforce scalable Vue 3 Options API and JavaScript frontend architecture using page-based organization and colocation. Use when initializing, designing, implementing, extending, reviewing, debugging or refactoring Vue frontend projects, routes, pages, components, API integration, state or UI from mockups. Applies to new and existing repositories; enforces the specified stack while preserving existing project conventions unless migration is approved.
---

# BA Design FE

## Mục tiêu và phạm vi

Áp dụng cho mọi nhiệm vụ frontend Vue 3 + JavaScript, kể cả sửa lỗi nhỏ. MUST là bắt buộc; MUST NOT là cấm; SHOULD là ưu tiên có lý do ngoại lệ. Không tự ý mở rộng phạm vi. Nếu yêu cầu hoặc quy định repository xung đột với skill, nêu xung đột và xin xác nhận trước khi thay đổi kiến trúc. Không áp đặt Vue lên dự án dùng framework khác.

## Quy tắc bất biến

- MUST dùng Page-based Architecture + Colocation cho dự án Vue SFC mới. Entry của mỗi route là `src/pages/<page-name>/page.vue` hoặc `src/pages/<domain>/<page-name>/page.vue`.
- JavaScript, SFC `.vue`, Vue 3.5.29, 100% Options API; MUST NOT dùng TypeScript, `<script setup>` hoặc Composition API.
- SCSS dùng `@use`, không dùng `@import`.
- Vite 7.3.1, alias `@` → `src/`, env `VITE_*` qua `import.meta.env`.
- Vue Router 4 (`createRouter`), Vuex 4 (`createStore`), vue-i18n 9 legacy mode (`this.$t`).
- DevExtreme cho grid/chart khi dự án có license/dependency; bộ base control MỚI là local BA FE Foundation trong `starter/src/components/ui/` (KHÔNG phải `@misa/ui-control`). Với dự án cũ đã có `@misa/ui-control`, giữ nguyên và đọc API thật trước khi dùng.
- Event bus mitt, giữ giao diện `EventBusGlobal.$emit/$on/$off`.
- Không tự ý thêm hoặc nâng dependency; giữ lockfile/package manager hiện hữu. Với dự án mới có thể khởi tạo từ `starter/` đi kèm skill; đó là implementation độc lập, không giả làm package nội bộ. Với dự án cũ không tự thay thế hạ tầng hiện có.

- Component PascalCase (`AssetList.vue`, `MsGrid.vue`); giữ convention store `module-asset.js`, API `AssetAPI.js` trong `src/apis/` (theo ví dụ dự án, không ép camelCase trái ví dụ).
- MỌI HTTP qua `src/apis/`, API kế thừa `BaseAPI`. Component MUST NOT import API hoặc gọi Axios trực tiếp; dispatch Vuex action. `getList` là POST, không phải GET. Kiểm tra contract thực tế trước khi viết.
- Không hardcode text UI; dùng `$t('Section.key')` hoặc `this.$t('Section.key')`; thêm key vào `src/i18ns/vi/` và đồng bộ locale hiện hữu.
- Dialog dùng `messageBox.*` (`showDelete`, `showError`, `showQuestion`...); cấm `window.confirm`, `alert`, `prompt`. Với starter dùng chữ ký đã định nghĩa trong `references/foundation-contracts.md`; với dự án cũ kiểm tra chữ ký thực tế.
- Đọc `src/commons/globalComponents.js` trước khi dùng `ms-*` hoặc base control; kiểm tra mapping, props, events của bộ local hoặc package hiện hữu. Không tự ý migrate hàng loạt.

- MUST đặt component, validator, constant, utility và style riêng trong thư mục trang; API tập trung tại `src/apis/`, state nghiệp vụ dùng Vuex module tập trung theo convention repository. `page.vue` điều phối màn hình.
- MUST tìm code và design system hiện có trước khi tạo mới. Không tạo thư mục rỗng hoặc abstraction chưa cần thiết.
- MUST đặt phần dùng chung trong cùng phân hệ tại `pages/<domain>/shared/`; nghiệp vụ xuyên phân hệ tại `features/`; UI tổng quát tại `components/`; logic tổng quát tại `utils/`; hạ tầng tại `services/`, `config/`.
- MUST NOT import nội bộ trang khác, tạo circular dependency hoặc để tầng dùng chung phụ thuộc vào trang. Router là ngoại lệ được import entry trang.
- MUST NOT tự ý đổi route, stack, dependency, API contract, thiết kế, dữ liệu nghiệp vụ hoặc migration dự án cũ. Nếu dự án hiện hữu khác stack, báo xung đột và xin duyệt trước khi migration.
- MUST kiểm tra dữ liệu đầu vào và contract; không bịa API, không đưa secret vào frontend.
- MUST bám mockup và design system; xử lý trạng thái UI và accessibility phù hợp.
- MUST bảo toàn thay đổi của người dùng và kiểm tra kết quả thực tế trước khi báo hoàn thành.

## Quy trình thực thi

1. **Inspect:** đọc hướng dẫn repository, README, package.json, lockfile, cấu hình, router, các file liên quan; kiểm tra git status nếu có Git. Không đọc hoặc in secret. Xác định dự án mới hay hiện hữu.
2. **Load references:** đọc `references/architecture.md` và `references/workflows.md` trước mọi thay đổi code. Đọc `references/implementation.md` khi liên quan Vue, JavaScript, state, API, router hoặc bảo mật; đọc `references/ui-ux.md` khi liên quan giao diện. Với nhiệm vụ chỉ review, đọc các tài liệu tương ứng phạm vi review.
3. **Plan:** xác định route, file cần tạo/sửa, phạm vi tái sử dụng, dependency, tiêu chí nghiệm thu. Nếu dự án cũ khác chuẩn, ưu tiên tương thích và thay đổi nhỏ; không migration ngầm. Chỉ hỏi khi có xung đột hoặc thiếu thông tin thiết yếu.
4. **Implement:** thực hiện trong phạm vi đã xác định, tuân thủ toàn bộ quy tắc liên quan. Nếu chỉ được yêu cầu phân tích/thiết kế, không sửa code.
5. **Verify:** đọc `references/quality-gate.md`; kiểm tra diff, import, route, kiểm tra JavaScript, lint, test và build phù hợp. Với thay đổi UI, kiểm tra trên trình duyệt nếu có công cụ và môi trường chạy được; không tuyên bố đã kiểm tra nếu chưa thực hiện. Không tự sửa lỗi không liên quan để ép kiểm tra pass.
6. **Report:** nêu thay đổi, file chính, kết quả kiểm tra thực tế, blocker, ngoại lệ và quyết định cần xác nhận. Không tuyên bố hoàn thành nếu tiêu chí nghiệm thu chưa đạt.

## Cây thư mục tối thiểu

```text
src/
├── pages/
│   └── dashboard/
│       └── page.vue
├── router/
├── App.vue
└── main.js
```

Bổ sung `assets/`, `components/`, `config/`, `constants/`, `directives/`, `features/`, `layouts/`, `i18ns/`, `services/`, `stores/`, `apis/`, `commons/`, `utils/` và thư mục nội bộ trang khi có nhu cầu. Cây đầy đủ và naming convention nằm trong tài liệu kiến trúc.

## Điều hướng tài liệu

| Tài liệu | Nội dung |
|---|---|
| [Architecture](references/architecture.md) | Stack, cây thư mục, page entry, phạm vi tái sử dụng, import, naming |
| [Workflows](references/workflows.md) | Khởi tạo mới, phát triển dự án cũ, kiểm tra trước khi code |
| [Implementation](references/implementation.md) | Vue, JavaScript, state, router, API, bảo mật |
| [UI/UX](references/ui-ux.md) | Mockup, design tokens, component, accessibility, i18n |
| [Quality gate](references/quality-gate.md) | Kiểm thử, checklist, báo cáo |

Các reference là quy định bắt buộc trong phạm vi áp dụng, không chỉ là ví dụ tham khảo. Nếu không đọc được tài liệu cần thiết, báo rõ hạn chế thay vì giả định nội dung.

## Bộ nền tảng đi kèm

- `starter/` là mã nguồn thực thi mẫu cho dự án mới, không phải thư viện MISA. Đọc `references/foundation-contracts.md` trước khi dùng BaseAPI, messageBox hoặc `ms-*`.
- Không copy đè `starter/` lên dự án cũ; chỉ tích hợp phần được duyệt sau khi khảo sát.
