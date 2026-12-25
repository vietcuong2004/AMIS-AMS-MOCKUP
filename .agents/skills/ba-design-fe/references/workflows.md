# workflows

## Quy trình trước khi viết code

- MUST đọc README, RULES.md, hướng dẫn agent của repository, package.json, lockfile, cấu hình Vite, router và các file liên quan.
- MUST kiểm tra cấu trúc hiện tại, component dùng chung, design tokens, BaseAPI, Vuex store, globalComponents.js, messageBox, i18n và convention trước khi tạo file mới.
- MUST xác định trang cần sửa, phạm vi tái sử dụng, các phụ thuộc và tiêu chí hoàn thành.
- MUST giữ nguyên các thay đổi có sẵn của người dùng; không ghi đè hoặc revert code ngoài phạm vi.
- Với dự án cũ: ưu tiên thay đổi nhỏ, tương thích ngược; không di chuyển hàng loạt file, đổi route, đổi thư viện hoặc chuẩn hóa toàn bộ dự án nếu chưa được yêu cầu. Nếu cấu trúc cũ khác chuẩn, áp dụng chuẩn cho phần mới khi tương thích; nếu không, báo phương án chuyển đổi và xin xác nhận.


## Quy trình khởi tạo dự án mới

1. Khởi tạo Vue SFC JavaScript, không chọn TypeScript/Pinia; cấu hình đúng phiên bản stack trong architecture.md, Vuex 4 và i18n legacy. Không dùng mặc định Composition API của scaffold.
2. Thiết lập Vite alias, SCSS @use, scripts lint/test/build và .env.example không chứa secret.
3. Tạo bộ khung page-based tối thiểu, router, Vuex, i18ns/vi, commons và apis khi cần. Kiểm tra nguồn BaseAPI, messageBox, globalComponents và package nội bộ; nếu thiếu, báo blocker, không tự bịa implementation tương thích.
4. Tạo page.vue Options API, đăng ký route, kiểm tra chạy/build.
5. Ghi README hướng dẫn cài đặt, chạy, build, test và thêm trang.

## Quy trình phát triển dự án hiện hữu

1. Xác định cấu trúc và convention thực tế, không giả định dự án đã tuân thủ tài liệu này.
2. Tìm trang, feature, component, API và test liên quan; đánh giá tác động.
3. Thực hiện thay đổi nhỏ nhất đáp ứng yêu cầu, ưu tiên colocation và tái sử dụng.
4. Không tự ý migration kiến trúc, đổi package manager, nâng dependency, đổi API contract hoặc sửa file không liên quan.
5. Kiểm thử và báo cáo các điểm chưa phù hợp chuẩn. Đề xuất migration riêng nếu cần, không thực hiện ngầm.

