# quality-gate

## Chất lượng và kiểm thử

- Không để code chết, import thừa, console debug, TODO thay cho chức năng bắt buộc hoặc mock giả làm dữ liệu thật.
- Không sửa test chỉ để che lỗi; không tắt lint để build qua.
- Bổ sung hoặc cập nhật test cho logic nghiệp vụ, component hoặc luồng quan trọng bị thay đổi. Test colocated hoặc `tests/` theo convention repository; không duy trì hai bộ test trùng nhau.
- Chạy các script thực sự tồn tại trong package.json: lint, unit test, build và E2E phù hợp phạm vi. Dùng đúng package manager của repository.
- Kiểm tra route, import, UI, loading/error/empty state và các luồng liên quan. Ghi rõ bước nào thiếu môi trường hoặc công cụ để kiểm chứng.
- Với thay đổi UI, khi có trình duyệt, mở trực tiếp route được chỉnh trong tab mới rồi kiểm tra điều hướng trong ứng dụng. Với thay đổi font hoặc CSS dùng chung, kiểm tra thêm ít nhất một màn hình sử dụng phần đó.
- Khi đối chiếu layout, dùng cùng viewport, dữ liệu và trạng thái với giao diện tham chiếu. Kiểm tra font thực tế đã tải, khoảng cách, căn lề, cuộn và các control nổi sau tương tác. Chọn thêm một kích thước nhỏ phù hợp nếu chỉnh bố cục responsive.


## Checklist bắt buộc trước khi hoàn thành

- [ ] Đúng yêu cầu và phạm vi; không có thay đổi ngoài nhiệm vụ.
- [ ] Route entry và file mới đặt đúng vị trí, đúng naming convention.
- [ ] Không import chéo trang, circular dependency hoặc code trùng lặp không cần thiết.
- [ ] UI bám thiết kế, dùng component/tokens hiện có, đủ trạng thái cần thiết.
- [ ] JavaScript Options API, Vuex, API và xử lý lỗi đúng quy tắc.
- [ ] Không lộ secret, không làm suy yếu phân quyền hoặc kiểm tra dữ liệu.
- [ ] Đã chạy các kiểm tra phù hợp hoặc ghi rõ kiểm tra chưa thực hiện và lý do.
- [ ] Không ghi đè thay đổi của người dùng.

- [ ] Không thêm TypeScript, Composition API, Pinia hoặc SCSS @import.
- [ ] HTTP qua Vuex action và BaseAPI; getList POST.
- [ ] i18n đầy đủ, dialog messageBox, control đã đối chiếu globalComponents.js.
- [ ] EventBusGlobal giữ facade và dọn listener.

Báo cáo cuối cùng phải nêu: nội dung đã thực hiện, file chính đã thay đổi, kết quả kiểm tra thực tế, hạn chế/blocker, ngoại lệ hoặc quyết định cần người dùng xác nhận. Không tuyên bố hoàn thành nếu còn lỗi ngăn cản tiêu chí nghiệm thu.

**Nguyên tắc cuối cùng:** Code thuộc trang nào đặt tại trang đó. Chỉ đưa ra ngoài khi có trách nhiệm độc lập hoặc nhu cầu tái sử dụng thực sự. Giữ kiến trúc nhất quán, tránh overengineering và không tự ý mở rộng phạm vi.
