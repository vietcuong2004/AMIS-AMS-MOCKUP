# GOAL — Vẽ mockup UI: Nhật ký nhập kết quả kiểm kê (ASSET-5699)

Vẽ **mockup frontend tĩnh** (không cần backend, không cần lưu dữ liệu) cho tính năng: ghi log thao tác **nhập kết quả kiểm kê chi tiết tài sản**, hiển thị trong **Hệ thống → Nhật ký truy cập** của phần mềm AMIS Tài sản. **Không có màn hình mới** — chỉ vẽ lại 2 màn có sẵn với dữ liệu mới xuất hiện.

## Bối cảnh (1 đoạn)

Khách hàng phản ánh "tài sản chưa kiểm kê tự có kết quả" mà không biết ai nhập. Giải pháp: mỗi lần nhân viên nhập/sửa kết quả kiểm kê (trên web, trên app mobile, hoặc import file) sẽ sinh 1 bản ghi log trong **Nhật ký truy cập** — ai nhập, tài khoản nào, lúc nào, từ kênh nào, tài sản nào, đổi giá trị nào (cũ → mới). Người xem là DA/HCTH/Leader, mở Nhật ký truy cập, lọc theo hành động kiểm kê là truy vết được.

## Cần vẽ 2 màn

### Màn 1 — Danh sách "Nhật ký truy cập" (màn có sẵn, vẽ với dữ liệu kiểm kê)

- Vị trí trong phần mềm: menu trái → **Hệ thống → Nhật ký truy cập**.
- Bố cục giữ nguyên màn chuẩn: thanh bộ lọc phía trên + grid phía dưới.
- **Bộ lọc:** Thời gian · Người dùng · **Hành động** (dropdown có 3 giá trị mới: "Nhập/sửa kết quả kiểm kê", "Nộp kết quả kiểm kê (Mobile)", "Import kết quả kiểm kê") · ô tìm kiếm.
- **Grid — cột:** Thời gian · Người dùng · Hành động · Tham chiếu · Địa chỉ IP.
- **Cột Hành động:** chỉ text thuần — kênh thao tác phân biệt qua tên hành động (Web / Mobile / Import). KHÔNG thêm icon, badge hay cột "Nguồn" riêng.
- **Dữ liệu mẫu (mock):**

| Thời gian | Người dùng | Hành động | Tham chiếu | Địa chỉ IP |
|---|---|---|---|---|
| 18/12/2026 09:15:32 | Tổng Công Đức | Nhập/sửa kết quả kiểm kê (Web) | Kiểm kê TS VP Hà Nội (đến 07/12/2026) — TS-0231, TS-0232 | 10.10.5.31 |
| 18/12/2026 08:30:05 | Nguyễn Văn A | Nộp kết quả kiểm kê (Mobile) | Kiểm kê TS VP Hà Nội (đến 07/12/2026) — 15 tài sản | 113.190.22.7 |
| 16/12/2026 10:00:00 | Trần Thị B | Import kết quả kiểm kê | Kiểm kê TS VP Hà Nội (đến 07/12/2026) — 120 tài sản | 10.10.5.44 |

### Màn 2 — Popup "Chi tiết hành động" (popup có sẵn, vẽ với nội dung bản ghi kiểm kê)

Bấm 1 dòng ở Màn 1 → popup mở ra, các trường:

- **Người dùng:** Tổng Công Đức
- **Hành động:** Nhập/sửa kết quả kiểm kê (Web)
- **Thời gian:** 18/12/2026 09:15:32
- **Tham chiếu:** Kiểm kê TS VP Hà Nội (đến 07/12/2026) — TS-0231, TS-0232
- **Địa chỉ IP:** 10.10.5.31
- **Mô tả** (hộp text): mỗi tài sản 1 dòng, mỗi trường đổi 1 dòng con, dạng `Tên tài sản [Mã]: Trường: giá trị cũ → giá trị mới`; **tối đa 5 dòng, phần còn lại hiện "..." — hover vào hiện tooltip toàn bộ:**

```
Laptop Dell [TS-0231]:
    Vị trí: Tầng 3 → Tầng 5
    Tình trạng: Đang sử dụng → Hỏng cần sửa
Ghế xoay [TS-0232]:
    Số lượng thực tế: 1 → 2
...
```

- Nút **Đóng** ở góc dưới.

## Luồng bấm từng bước (vẽ theo trình tự này)

1. Menu trái → **Hệ thống → Nhật ký truy cập** → hiện Màn 1.
2. Bấm bộ lọc **Hành động** → dropdown 3 giá trị kiểm kê → chọn "Nhập/sửa kết quả kiểm kê" → grid lọc còn đúng dòng đó.
3. Bấm 1 dòng trong grid → hiện Màn 2 (popup Chi tiết hành động).
4. Trong popup, hover vùng "..." của Mô tả → tooltip hiện toàn bộ danh sách thay đổi.
5. Bấm **Đóng** → về Màn 1.

## Yêu cầu hiển thị

- Text tiếng Việt, giao diện phong cách phần mềm quản trị doanh nghiệp Việt Nam (grid dày, header xám nhạt, popup bo góc có tiêu đề).
- Giá trị "cũ" trong Mô tả hiển thị màu xám, giá trị "mới" đậm để dễ đối chiếu.
- Không cần nút bấm mới nào trên các màn kiểm kê — mọi thứ diễn ra trong Nhật ký truy cập.
