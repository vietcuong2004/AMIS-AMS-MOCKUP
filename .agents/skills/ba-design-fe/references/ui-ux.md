# ui-ux

## UI/UX và Design System

- Ưu tiên mockup, ảnh hoặc nhánh tham chiếu do người dùng chỉ định. Nếu yêu cầu là sửa lỗi, chuyển framework hoặc tái cấu trúc, lấy bản giao diện đã duyệt gần nhất của dự án làm mốc. Với màn hình mới, phối hợp bố cục theo yêu cầu với các mẫu tương đương trong cùng dự án.
- Trước khi chỉnh, xác định các đặc điểm cần giữ hoặc thay đổi ở khung trang, typography, màu, mật độ bảng, thanh công cụ, icon và hộp thoại. Với yêu cầu đổi thiết kế, áp dụng thay đổi vào đúng màn hình hoặc vùng được giao.
- Ưu tiên component dùng chung đã đăng ký trong `src/commons/globalComponents.js`, DevExtreme và `@misa/ui-control`; không tự tạo biến thể trùng chức năng.
- Dùng design tokens cho màu, typography, spacing, radius, shadow, kích thước control và z-index. Đặt global styles/tokens trong `assets/styles/`; style riêng dùng scoped CSS hoặc convention hiện có.
- Ưu tiên token và biến thể có sẵn cho màu, kích thước và khoảng cách. Dùng selector đủ hẹp để thay đổi của một màn hình có phạm vi rõ ràng.
- Với route tải lười, kiểm tra CSS của từng lớp được nạp ngay khi mở URL trực tiếp. Khai báo CSS dùng chung ở entry ứng dụng hoặc import rõ ràng ở nơi sử dụng. Sau khi di chuyển tệp style, kiểm tra lại đường dẫn font, ảnh và icon tính từ vị trí mới.
- Xử lý trạng thái loading, empty, error, disabled, validation, success và quyền truy cập phù hợp. Form có label, thông báo lỗi rõ; thao tác xóa/không thể hoàn tác cần xác nhận theo nghiệp vụ.
- Bảo đảm keyboard navigation, focus, semantic HTML, accessible name và responsive theo yêu cầu thiết kế. Không tự ý thêm chức năng hoặc thay đổi UX ngoài phạm vi.
- Mọi chuỗi UI phải dùng `$t` / `this.$t`; thêm key tại `src/i18ns/vi/` và đồng bộ locale hiện hữu.

### Mốc tham chiếu trong AMIS Tài sản Mockup

- Với màn hình Vue hiện có, ưu tiên giao diện `dev` đã được duyệt. Dùng `main` khi người dùng chỉ định nhánh đó làm mẫu cho phần đang chỉnh.
- Dùng `InterVariable, sans-serif` làm font mặc định của giao diện. Nội dung, menu, nút, trường nhập, ô bảng, thẻ trạng thái và nhãn phụ dùng 14 px. Tiêu đề cấp 1 dùng 20 px và tiêu đề cấp 2 dùng 18 px. Tạo phân cấp còn lại bằng độ đậm, màu và khoảng cách.
- Dùng token `--ui-font-size`, `--ui-title-font-size` và `--ui-title-secondary-font-size` từ `public/assets/typography.css`. Dùng `h1` và `h2` theo cấp tiêu đề. Dùng lớp `.ui-title` hoặc `.ui-title-secondary` khi cần thể hiện cấp chữ tương ứng trên thẻ khác. Khi duyệt giao diện, kiểm tra cỡ chữ thực tế trong DevTools sau khi font tải xong.
- Lấy màu nhấn, khung điều hướng và control chung từ `src/assets/styles/main.scss`. Dựa vào các màn hình Tất cả tài sản, Vị trí tài sản và Kiểm kê để đối chiếu mật độ bảng, ô tìm kiếm, bộ lọc và phân trang.
- Nhãn trục, chú giải, tooltip số liệu biểu đồ và chú thích thống kê của bảng dùng `Helvetica, Arial, sans-serif` cỡ 13 px qua lớp `.data-annotation` trong `public/assets/typography.css`.
- Dùng `src/assets/styles/data-grid.css` cho nội dung ô dữ liệu. Giá trị mặc định có InterVariable 14 px, chiều cao dòng 18 px, màu `#10141B` và chữ số tabular lining. Giá trị ngắn hiển thị trên một dòng. Các cột mô tả dài có thể xuống dòng theo thiết kế.
- Kiểm tra các stylesheet dùng chung tại `src/assets/styles/` cho bảng, danh mục và biểu mẫu đặt xe. Quy trình đặt xe có bố cục chung tại `src/pages/settings/booking-workflow/shared/workflow-layout.css`. Tái sử dụng những phần đang có trong checkout khi làm màn hình tương ứng.


- Component PascalCase (`AssetList.vue`, `MsGrid.vue`); giữ convention store `module-asset.js`, API `AssetAPI.js` trong `src/apis/` (theo ví dụ dự án, không ép camelCase trái ví dụ).
- MỌI HTTP qua `src/apis/`, API kế thừa `BaseAPI`. Component MUST NOT import API hoặc gọi Axios trực tiếp; dispatch Vuex action. `getList` là POST, không phải GET. Kiểm tra contract thực tế trước khi viết.
- Không hardcode text UI; dùng `$t('Section.key')` hoặc `this.$t('Section.key')`; thêm key vào `src/i18ns/vi/` và đồng bộ locale hiện hữu.
- Dialog dùng `messageBox.*` (`showDelete`, `showError`, `showQuestion`...); cấm `window.confirm`, `alert`, `prompt`. Kiểm tra chữ ký thực tế.
- Đọc `src/commons/globalComponents.js` trước khi dùng `ms-*` hoặc base control; kiểm tra mapping, props, events của bộ local hoặc thư viện hiện hữu. Không tự ý migrate hàng loạt.

- SCSS dùng `@use`, không dùng `@import`.
