# ui-ux

## UI/UX và Design System

- MUST bám thiết kế/mockup được cung cấp và design system hiện có; không tự ý đổi layout, màu, font, spacing, icon, hành vi hoặc nội dung nghiệp vụ.
- Ưu tiên component dùng chung đã đăng ký trong `src/commons/globalComponents.js`, DevExtreme và `@misa/ui-control`; không tự tạo biến thể trùng chức năng.
- Dùng design tokens cho màu, typography, spacing, radius, shadow, kích thước control và z-index. Đặt global styles/tokens trong `assets/styles/`; style riêng dùng scoped CSS hoặc convention hiện có.
- Không hardcode lặp lại giá trị thiết kế, không lạm dụng `!important`, inline style hoặc selector global gây ảnh hưởng trang khác.
- Xử lý trạng thái loading, empty, error, disabled, validation, success và quyền truy cập phù hợp. Form có label, thông báo lỗi rõ; thao tác xóa/không thể hoàn tác cần xác nhận theo nghiệp vụ.
- Bảo đảm keyboard navigation, focus, semantic HTML, accessible name và responsive theo yêu cầu thiết kế. Không tự ý thêm chức năng hoặc thay đổi UX ngoài phạm vi.
- Mọi chuỗi UI phải dùng `$t` / `this.$t`; thêm key tại `src/i18ns/vi/` và đồng bộ locale hiện hữu.


- Component PascalCase (`AssetList.vue`, `MsGrid.vue`); giữ convention store `module-asset.js`, API `AssetAPI.js` trong `src/apis/` (theo ví dụ dự án, không ép camelCase trái ví dụ).
- MỌI HTTP qua `src/apis/`, API kế thừa `BaseAPI`. Component MUST NOT import API hoặc gọi Axios trực tiếp; dispatch Vuex action. `getList` là POST, không phải GET. Kiểm tra contract thực tế trước khi viết.
- Không hardcode text UI; dùng `$t('Section.key')` hoặc `this.$t('Section.key')`; thêm key vào `src/i18ns/vi/` và đồng bộ locale hiện hữu.
- Dialog dùng `messageBox.*` (`showDelete`, `showError`, `showQuestion`...); cấm `window.confirm`, `alert`, `prompt`. Kiểm tra chữ ký thực tế.
- Đọc `src/commons/globalComponents.js` trước khi dùng `ms-*` hoặc base control; kiểm tra mapping, props, events của bộ local hoặc thư viện hiện hữu. Không tự ý migrate hàng loạt.

- SCSS dùng `@use`, không dùng `@import`.
