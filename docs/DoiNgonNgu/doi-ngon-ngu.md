# Đặc tả yêu cầu nghiệp vụ

## Bổ sung thông báo khi tiêu đề cột không đồng bộ lúc chuyển đổi ngôn ngữ tiếng Việt và tiếng Anh

**Ngày tạo:** 2026-12-18 **Trạng thái:** Draft **PBI:** 714254 **Vòng phát hành:** R59 **Platform:** Web AMIS Tài sản **Tham khảo:** Jira ASSET-5676 — KH: CÔNG TY TNHH S.F. EXPRESS

---

Link figma: *(chưa có)*

## 1. Mục đích

Bổ sung **dialog hướng dẫn** giúp người dùng biết cách cập nhật tiêu đề cột theo ngôn ngữ mới **mỗi khi chuyển đổi ngôn ngữ**, để:

1. Người dùng chủ động hiểu nguyên nhân và có cách xử lý ngay, tránh hiểu nhầm phần mềm chưa hỗ trợ tiếng Anh.
2. Không phải tự mò thao tác "Lấy mẫu ngầm định" trong Tùy chỉnh giao diện.
3. Hạn chế ảnh hưởng tới khách hàng có môi trường quốc tế / đang demo bằng tiếng Anh.

---

## 2. Yêu cầu khách hàng

### 2.1. Khó khăn hiện tại

- Khi người dùng chuyển đổi ngôn ngữ sang tiếng Anh thì tiêu đề các cột vẫn giữ tiếng Việt do layout tùy chỉnh đang lưu tiêu đề theo ngôn ngữ cũ.
- Người dùng muốn đổi được phải tự vào **Tùy chỉnh giao diện → Lấy mẫu mặc định**, dễ hiểu nhầm là phần mềm chưa hỗ trợ tiếng Anh (ảnh hưởng khách hàng có môi trường quốc tế/demo).

### 2.2. Nhu cầu

- KH muốn khi chuyển đổi ngôn ngữ, tiêu đề các cột tự động hiển thị đúng theo ngôn ngữ mới, không phải thao tác lấy lại mẫu mặc định, hoặc có thông báo/hướng dẫn khách hàng đổi tiêu đề về tiếng anh.

---

## 3. Giải pháp phần mềm

### 3.1. Nguyên nhân và định hướng

- **Nguyên nhân:** khi đổi ngôn ngữ, nếu giao diện danh sách trước đó đã được tùy chỉnh (ẩn/hiện, độ rộng, thứ tự, cố định cột) khác mặc định thì **tiêu đề cột không tự cập nhật** sang ngôn ngữ mới, vẫn hiển thị theo ngôn ngữ cũ.
- **Định hướng:** không thể đổi tiêu đề tự động; bổ sung **dialog hướng dẫn người dùng thao tác lấy mẫu giao diện ngầm định** khi tiêu đề cột không cập nhật theo ngôn ngữ mới.

### 3.2. Thời điểm và tần suất hiển thị dialog

- **Khi nào hiển thị:** mỗi khi người dùng **chuyển đổi ngôn ngữ giữa tiếng Việt và tiếng Anh** (bấm vào avatar → chọn ngôn ngữ **Tiếng Việt / Tiếng Anh**).
- **Tần suất:** hiển thị **mỗi lần đổi ngôn ngữ**, trừ khi người dùng đã tích "Không hiển thị lại".

### 3.3. Nội dung dialog

Dialog hiển thị theo **ngôn ngữ của giao diện tại thời điểm chuyển**: đổi Việt → Anh thì dialog hiển thị **tiếng Việt**; đổi Anh → Việt thì dialog hiển thị **tiếng Anh**. Nội dung từng ngôn ngữ như sau:

| Thành phần | Khi đổi Việt → Anh (dialog hiển thị tiếng Việt) | Khi đổi Anh → Việt (dialog hiển thị tiếng Anh) |
|---|---|---|
| **Tiêu đề** | "Cập nhật tiêu đề cột theo ngôn ngữ mới" | "Update column headers to the new language" |
| **Dòng 1** | "Bạn vừa chuyển sang **Tiếng Anh**." | "You have just switched to **Vietnamese**." |
| **Dòng 2** | "Để tiêu đề các cột hiển thị đúng ngôn ngữ mới, bạn vui lòng thực hiện như sau:" | "To display column headers in the new language, please do the following:" |
| **Bước 1** | "1. Chọn **Thiết lập** (icon bánh răng ở đầu danh sách)." | "1. Select **Setting** (the gear icon at the top of the list)." |
| **Bước 2** | "2. Trong dialog **Tùy chỉnh giao diện** vừa hiện, chọn **Lấy mẫu ngầm định**." | "2. In the **Layout config** dialog, select **Get default layout**." |
| **Lưu ý** | "Lưu ý: Lấy mẫu ngầm định sẽ đưa giao diện danh sách về mặc định; các thiết lập ẩn/hiện, độ rộng, thứ tự cột bạn đã chỉnh trước đó sẽ trở về như ban đầu." | "Note: Get default layout will reset the list to its default layout; your column visibility, width, and order settings will return to the original." |
| **Checkbox** | "Không hiển thị lại thông báo này" — mặc định **không tích** | "Do not show this message again" — **unchecked** by default |
| **Nút chính** | "Lấy mẫu ngầm định ngay" | "Get default layout now" |
| **Nút phụ** | "Đóng" | "Close" |

### 3.4. Nút trong dialog

| Nút | Hành vi |
|---|---|
| **Lấy mẫu ngầm định ngay / Get default layout now** | Thực hiện ngay trong dialog: đưa danh sách về **mẫu mặc định** để tiêu đề cột hiển thị đúng ngôn ngữ đã chọn; sau đó đóng dialog. |
| **Đóng / Close** | Đóng dialog, không thay đổi gì; người dùng tự thao tác lại sau. |

### 3.5. Phạm vi áp dụng

- Áp dụng trên **Web AMIS Tài sản** (dialog hiển thị khi người dùng chuyển đổi ngôn ngữ); thao tác **Lấy mẫu ngầm định** áp dụng cho các màn hình danh sách có chức năng Tùy chỉnh giao diện.
- Không áp dụng cho Mobile (không có tùy chỉnh cột).

---
