# Thiết kế nội dung nghiệp vụ — Trang "Bắt đầu sử dụng" AMIS Tài sản

> **PBI nguồn:** 710405 (Bổ sung luồng Bắt đầu sử dụng)
> **Ngày cập nhật:** 2026-12-16 (bản 5: **đồng bộ chuẩn với UI hiện tại trên `/ams/self-study`**)
> **Nguyên tắc UI:**
> - Route trang: `/ams/self-study`, mở từ nút **`Bắt đầu sử dụng`** (không gắn pill tiến độ `0/4`) ở góc phải thanh tab trang **Tổng quan** (`/ams/overview`).
> - Layout tông xanh lá thương hiệu AMIS Tài sản (`#0e9a62`), 2 cột (`67.5%` / `32.5%`): cột trái là accordion **Các bước sử dụng phần mềm** (không phân nhóm con), cột phải gồm 3 khối tài liệu & hỗ trợ.
> - **Cơ chế xem hướng dẫn:** bấm vào ô preview trên card video mở dialog phụ **"Xem phim hướng dẫn"** gồm khung preview video YouTube 16:9 và 2 nút chân trang (**Đọc bài hướng dẫn** · **Hoàn thành**).
> - **Cơ chế tiến độ:** lưu theo **tenant**; hiển thị cho **mọi user**; user đánh dấu hoàn thành bằng circle checkbox ngay trên hàng đầu mỗi video, circle checkbox ở header bước, hoặc nút **Hoàn thành** trong dialog xem phim.

---

## 0. Nguồn thuật ngữ & bản đồ màn hình đích

Toàn bộ tên màn hình / nút / trường / cột được đối chiếu từ UI thực tế của AMIS Tài sản và các màn hình đã triển khai trong mockup:

| Màn hình | Đường dẫn menu | Route hiện tại (Mockup) | Route chuẩn AMIS |
|---|---|---|---|
| Bắt đầu sử dụng | **Tổng quan** → nút **Bắt đầu sử dụng** | `/ams/self-study` | `/ams/self-study` |
| Nhóm tài sản | **Hệ thống → Danh mục → Nhóm tài sản** | `/ams/overview` *(mở popup tạo nhóm)* | `/asset-category` |
| Loại tài sản | **Hệ thống → Danh mục → Loại tài sản** | `/ams/asset-type` | `/ams/asset-type` |
| Vị trí tài sản | **Hệ thống → Danh mục → Vị trí tài sản** | `/ams/location-dictionary` | `/ams/location-dictionary` |
| Tất cả tài sản | **Tài sản → Danh sách tài sản** | `/ams/asset` | `/ams/asset` |

**Lưu ý nghiệp vụ:**
- **"Thêm tài sản" ≠ "Ghi tăng":** trên web, tạo tài sản mới = nút **`Thêm tài sản`** tại **Tất cả tài sản** (`/ams/asset`). **"Ghi tăng"** là thao tác trên tài sản đã có, không dùng để tạo mới.
- **Bước 4 có 3 video tạo tài sản:** (1) **Nhập liệu thủ công tài sản**, (2) **AI thêm mới tài sản**, và (3) **Thêm hàng loạt tài sản theo mã** — hoàn thành 1 trong 3 video đều tính hoàn thành Bước 4.

---

## 1. Cấu trúc các Bước (cột trái — Accordion "Các bước sử dụng phần mềm")

| Bước | Tên bước | Số video | Quy tắc hoàn thành bước |
|---|---|---|---|
| 1 | Bước 1: Khai báo Nhóm tài sản | 1 | Hoàn thành video ở Bước 1 |
| 2 | Bước 2: Khai báo Loại tài sản | 1 | Hoàn thành video ở Bước 2 |
| 3 | Bước 3: Khai báo Vị trí tài sản | 1 | Hoàn thành video ở Bước 3 |
| 4 | Bước 4: Tạo tài sản | 3 | Hoàn thành 1 trong 3 video ở Bước 4 |

**Lý do thứ tự:** Loại tài sản bắt buộc chọn **Nhóm tài sản**; tài sản bắt buộc chọn **Loại tài sản** → không thể đảo thứ tự. Vị trí nên có trước khi tạo tài sản để gắn `Vị trí tài sản`.

**Bố cục accordion mỗi bước (đã bỏ phân nhóm con):**
- **Header bước:** Icon bước + Tên bước (bên trái) · nhãn **`Đã hoàn thành x/y`** + circle checkbox hoàn thành bước + nút mũi tên thu gọn/mở rộng (bên phải). Mặc định mở Bước 1.
- **Thân bước:** Hiển thị trực tiếp lưới các card video bên trong khung nền xanh nhạt (`#f7fbf9`), **không có dòng tiêu đề phân nhóm con**.

---

## 2. Cấu trúc thẻ video (Card) & danh sách 6 video theo Bước

Mỗi card video gồm **đúng 3 hàng xếp dọc**:

| Hàng | Thành phần hiển thị | Tương tác |
|---|---|---|
| **Hàng 1** | **Circle checkbox** đánh dấu hoàn thành video + **Tên video** (1 dòng) | Bấm circle checkbox để tích/bỏ tích hoàn thành riêng video đó (đồng thời cập nhật trạng thái bước). |
| **Hàng 2** | **Ô preview video 16:9** với nút **Play** ở giữa và nhãn **`Đã xem`** ở góc dưới phải (khi đã xem/hoàn thành) | Bấm vào ô preview để mở dialog phụ **"Xem phim hướng dẫn"**. |
| **Hàng 3** | Nút **`Sử dụng ngay →`** | Điều hướng thẳng tới màn hình/thao tác đích của video đó. |

### Danh sách video theo từng Bước

| Bước | Tên video (Hàng 1) | Đích khi bấm "Sử dụng ngay →" | Link hướng dẫn (nút "Đọc bài hướng dẫn") |
|---|---|---|---|
| Bước 1 | Khai báo nhóm tài sản | **Nhóm tài sản** (mở popup tạo nhóm) | *(chưa có link riêng — mở trang Help tổng)* |
| Bước 2 | Khai báo loại tài sản | **Hệ thống → Loại tài sản** (`/ams/asset-type`) | *(chưa có link riêng — mở trang Help tổng)* |
| Bước 3 | Khai báo vị trí tài sản | **Hệ thống → Vị trí tài sản** (`/ams/location-dictionary`) | *(chưa có link riêng — mở trang Help tổng)* |
| Bước 4 | Nhập liệu thủ công tài sản | **Tài sản → Tất cả tài sản** (`/ams/asset`) → mở dialog full màn hình **Thêm mới tài sản** (`Tự nhập liệu`) | https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi |
| Bước 4 | AI thêm mới tài sản | **Tài sản → Tất cả tài sản** (`/ams/asset`) → mở hộp thoại **AI thêm mới tài sản** | https://helpamis.misa.vn/amis-ams/kb/ai-them-moi-tai-san |
| Bước 4 | Thêm hàng loạt tài sản theo mã | **Tài sản → Tất cả tài sản** (`/ams/asset`) → mở form **Thêm hàng loạt tài sản theo mã** | https://helpamis.misa.vn/amis-ams/kb/them-hang-loat-tai-san-theo-ma |

---

## 3. Dialog phụ "Xem phim hướng dẫn" & kịch bản nội dung từng Bước

### Cấu trúc dialog "Xem phim hướng dẫn" (khi bấm ô preview)

| Vùng | Thành phần | Hành vi |
|---|---|---|
| **Header** | Tiêu đề **`Xem phim hướng dẫn`** (trái) · 2 nút góc phải: **Phóng to / Thu nhỏ** và **Đóng (`×`)** *(không có nút PiP)* | Phóng to toàn khung hoặc đóng dialog. |
| **Thân dialog** | - Nếu đã có video: hiển thị khung player video 16:9.<br>- Nếu **chưa có video**: hiển thị nền xanh nhạt `#e6ecf8` kèm hình minh họa và dòng chữ **`Phim đang được cập nhật`**.<br>+ **Tên video** căn giữa phía dưới. | Bấm phát video (nếu có) sẽ tự đánh dấu video là `Đã xem`. |
| **Footer** (từ trái sang phải) | 1. Nút viền **`Đọc bài hướng dẫn`**<br>2. Nút chính xanh lá **`Hoàn thành`** | - **Đọc bài hướng dẫn:** mở trực tiếp link bài viết hướng dẫn (nếu chưa có link riêng thì mở trang Help tổng `https://helpamis.misa.vn/amis-ams/`) ở tab mới và đánh dấu `Đã xem`.<br>- **Hoàn thành:** đánh dấu hoàn thành video hiện tại (và `Đã xem`) rồi đóng dialog. |

### Kịch bản nghiệp vụ chi tiết theo từng Bước & Video

---

### Bước 1: Khai báo Nhóm tài sản

#### Video: Khai báo nhóm tài sản

- **Link hướng dẫn (Help):** *(chưa cập nhật)*
- **Mục tiêu:** Tạo **Nhóm tài sản** để phân loại tài sản. Mỗi **Loại tài sản** (Bước 2) bắt buộc thuộc một **Nhóm tài sản**, nên phải làm bước này trước.
- **Trước khi bắt đầu:** Đã đăng nhập; có quyền thêm danh mục.

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Menu trái → **Hệ thống** → **Nhóm tài sản** (`/asset-category`) | Mở danh sách Nhóm tài sản; thanh công cụ có `Nạp`, `Lọc`, `Xuất khẩu`, `Thiết lập`. | — |
| 2 | Bấm nút **Thêm nhóm tài sản** | Mở popup **Thêm mới nhóm tài sản**. | — |
| 3 | Nhập **Tên nhóm tài sản** (bắt buộc `*`) | | `Thiết bị văn phòng` |
| 4 | Nhập **Mã nhóm tài sản** (bắt buộc `*`) | Mã không được trùng. | `TBVP` |
| 5 | Chọn **Thuộc nhóm** (combobox cây Mã – Tên) | Bỏ trống nếu là nhóm gốc. | để trống |
| 6 | Bấm **Lưu** | Popup đóng, dòng mới hiện trong danh sách. (Hoặc **Lưu và thêm mới** để nhập tiếp.) | — |
| 7 | Lặp lại bước 2–6 cho các nhóm khác | | `Máy móc thiết bị`, `Phương tiện`, `Công cụ dụng cụ` |

- **Kết quả mong đợi:** Danh sách Nhóm tài sản có cột **Mã nhóm tài sản / Tên nhóm tài sản / Thuộc nhóm / Trạng thái**, xuất hiện ≥ 1 dòng vừa tạo.
- **Lỗi thường gặp & mẹo:**
  - Bỏ trống **Tên nhóm tài sản** hoặc **Mã nhóm tài sản** → popup báo lỗi *"…không được để trống"* và giữ nguyên popup.
  - Sửa/xóa ở từng dòng; xóa mở hộp thoại xác nhận **Có** / **Không**.

---

### Bước 2: Khai báo Loại tài sản

#### Video: Khai báo loại tài sản

- **Link hướng dẫn (Help):** *(chưa cập nhật)*
- **Mục tiêu:** Tạo **Loại tài sản** (ví dụ Laptop, Máy in). Mỗi loại **bắt buộc chọn Nhóm tài sản** đã tạo ở Bước 1.
- **Trước khi bắt đầu:** Đã có ít nhất 1 **Nhóm tài sản** (Bước 1).

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Menu trái → **Hệ thống** → **Loại tài sản** (`/ams/asset-type`) | Mở danh sách Loại tài sản; ô tìm kiếm `Nhập mã, tên loại tài sản để tìm kiếm`. | — |
| 2 | Bấm nút **Thêm loại tài sản** | Mở popup **Thêm mới loại tài sản**. | — |
| 3 | Nhập **Tên loại tài sản** (bắt buộc `*`) | | `Laptop` |
| 4 | Nhập **Mã loại tài sản** (bắt buộc `*`) | Mã không được trùng. | `LAPTOP` |
| 5 | Chọn **Nhóm tài sản** (bắt buộc `*`) | Combobox chọn nhóm hoặc bấm nút **`…`** để mở bảng cây **Nhóm tài sản**. | `Thiết bị văn phòng` |
| 6 | (Tùy chọn) Nhập **Ghi chú** và tải ảnh đại diện | | — |
| 7 | Chọn **Cách quản lý**: `Quản lý theo mã` hoặc `Quản lý theo số lượng` | - Chọn `Quản lý theo mã` → hiện checkbox **Quản lý các tài sản là ô tô**.<br>- Chọn `Quản lý theo số lượng` → hiện tùy chọn **Bảo hành** (`Được bảo hành` / `Không có bảo hành`). | `Quản lý theo mã` |
| 8 | Bấm **Lưu** (hoặc **Lưu và thêm mới**) | Dòng mới hiện trong danh sách. | — |

- **Kết quả mong đợi:** Danh sách Loại tài sản có ≥ 1 dòng, thuộc đúng **Nhóm tài sản**.
- **Lỗi thường gặp & mẹo:**
  - Thiếu **Tên / Mã / Nhóm** → popup báo *"…không được để trống"*.
  - Có thể dùng nút **Nhân bản** trên từng dòng để tạo nhanh loại tài sản tương tự.

---

### Bước 3: Khai báo Vị trí tài sản

#### Video: Khai báo vị trí tài sản

- **Link hướng dẫn (Help):** *(chưa cập nhật)*
- **Mục tiêu:** Tạo **Vị trí tài sản** để biết tài sản đang ở đâu; vị trí có thể phân cấp qua trường **Thuộc**.
- **Trước khi bắt đầu:** Đã đăng nhập.

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Menu trái → **Hệ thống** → **Vị trí tài sản** (`/ams/location-dictionary`) | Mở danh sách Vị trí tài sản; ô tìm kiếm `Tìm kiếm theo mã vị trí, tên vị trí, đơn vị quản lý`. | — |
| 2 | Bấm nút **Thêm mới** | Mở popup **Thêm mới vị trí** (menu phụ có `Thêm vị trí`, `Nhập khẩu`). | — |
| 3 | Nhập **Tên vị trí** (bắt buộc `*`) | | `Phòng 301` |
| 4 | Nhập **Mã vị trí** (bắt buộc `*`) | Mã không được trùng. | `P301` |
| 5 | Chọn **Thuộc** (combobox cây) | Bỏ trống nếu là vị trí gốc. | `Tầng 3` |
| 6 | Tick **Quản lý**: `Tài sản` và/hoặc `Vật tư` | Chọn loại đối tượng quản lý ở vị trí này. | tick `Tài sản` |
| 7 | Chọn **Đơn vị quản lý** (bắt buộc `*`) | Combobox, mặc định theo công ty. | `Công ty Cổ phần An Phát` |
| 8 | (Tùy chọn) Nhập **Ghi chú** → bấm **Lưu** | (Hoặc **Lưu và thêm mới**.) | — |
| 9 | Lặp lại để dựng cây (cha trước, con sau) | | `Tòa nhà A` → `Tầng 3` → `Phòng 301` |

- **Kết quả mong đợi:** Danh sách Vị trí tài sản có ≥ 1 vị trí dùng được, phân cấp đúng.
- **Lỗi thường gặp & mẹo:**
  - Thiếu **Tên vị trí / Mã vị trí / Đơn vị quản lý** → báo *"…không được để trống"*.

---

### Bước 4: Tạo tài sản

#### Video 1: Nhập liệu thủ công tài sản

- **Link hướng dẫn (Help):** https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi
- **Mục tiêu:** Khai báo tài sản đầu tiên theo cách nhập liệu thủ công, gắn **Loại tài sản** (đã có **Nhóm**) và **Vị trí tài sản**.
- **Trước khi bắt đầu:** Đã có **Loại tài sản** (Bước 2); nên có **Vị trí tài sản** (Bước 3).

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Menu trái → **Tài sản** → **Danh sách tài sản** (`/ams/asset`) | Mở danh sách tài sản. | — |
| 2 | Bấm nút **Thêm tài sản** → chọn **Tự nhập liệu** | Menu gồm `Tự nhập liệu`, `AI thêm mới tài sản`, `Thêm hàng loạt tài sản theo mã`. Mở dialog full màn hình **Thêm mới tài sản**. | — |
| 3 | Chọn **Loại tài sản** (bắt buộc `*`) | Kéo theo **Nhóm tài sản** tương ứng. | `Laptop` |
| 4 | Nhập **Tên tài sản** (bắt buộc `*`) | | `Laptop Dell Latitude 5440` |
| 5 | Nhập **Mã tài sản** (bắt buộc `*`) | Mã không trùng. | `TS-0021` |
| 6 | Chọn **Ngày mua**, **Đơn vị quản lý**, **Người quản lý**, **Vị trí tài sản** | Lấy từ danh mục Cơ cấu tổ chức và Vị trí (Bước 3). | `16/12/2026`, `Kho tổng công ty` |
| 7 | Nhập **Số lượng**, **Giá trị** và thông tin tùy chọn (`Số serial`, `Số hợp đồng`, `Ghi chú`) | | `1`, `24.500.000` |
| 8 | Bấm **Lưu** (hoặc **Lưu và thêm mới**) | Tài sản được tạo ở tình trạng **Chưa sử dụng**. | — |
| 9 | Kiểm tra ở **Tất cả tài sản** | Tìm mã/tên vừa tạo bằng ô `Nhập tên, mã tài sản để tìm kiếm`. | — |

- **Kết quả mong đợi:** Tài sản hiện trong **Tất cả tài sản**, tình trạng **Chưa sử dụng** — sẵn sàng cấp phát.
- **Lỗi thường gặp & mẹo:**
  - Chưa có **Loại tài sản** → combobox thiếu dữ liệu (quay lại Bước 2).
  - **Mã tài sản** trùng → đổi mã khác.
  - Muốn khai báo nhanh từ hóa đơn/chứng từ hoặc câu mô tả tự nhiên → xem Video 2 (**AI thêm mới tài sản**).

---

#### Video 2: AI thêm mới tài sản

- **Link hướng dẫn (Help):** https://helpamis.misa.vn/amis-ams/kb/ai-them-moi-tai-san
- **Mục tiêu:** Dùng trợ lý AI đọc hóa đơn, chứng từ mua sắm hoặc câu mô tả tự nhiên để tự động điền và tạo nhanh tài sản mới. Hoàn thành **1 trong 3 video của Bước 4** đều tính xong Bước 4.
- **Trước khi bắt đầu:** Đã có **Nhóm + Loại tài sản** (Bước 1–2) để AI ánh xạ chính xác vào danh mục.

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Menu trái → **Tài sản** → **Danh sách tài sản** (`/ams/asset`) | Mở danh sách tài sản. | — |
| 2 | Bấm mũi tên ở nút **Thêm tài sản ▾** → chọn **AI thêm mới tài sản** | Mở hộp thoại **AI thêm mới tài sản** (MISA AVA). | — |
| 3 | Tải lên hóa đơn/chứng từ hoặc nhập mô tả tài sản cần thêm mới | Hỗ trợ mô tả tự nhiên hoặc chứng từ mua sắm. | `Mua mới 1 Laptop Dell Latitude 5440 giá 24.500.000đ cho Phòng Hành chính, vị trí Kho tổng công ty` |
| 4 | Bấm **Trích xuất bằng AI** | AI tự động điền Tên tài sản, Loại tài sản, Số lượng, Giá trị, Đơn vị quản lý, Vị trí tài sản. | — |
| 5 | Rà soát bảng thông tin AI đề xuất và bấm **Lưu tài sản** | Tài sản được tạo ở tình trạng **Chưa sử dụng** và hiển thị ngay trong danh sách. | — |

- **Kết quả mong đợi:** Tài sản được AI trích xuất và thêm mới thành công vào **Tất cả tài sản** với tình trạng **Chưa sử dụng**.
- **Lỗi thường gặp & mẹo:**
  - Thông tin Loại tài sản hoặc Đơn vị chưa khớp danh mục → chỉnh lại trước khi bấm **Lưu tài sản**.

---

#### Video 3: Thêm hàng loạt tài sản theo mã

- **Link hướng dẫn (Help):** https://helpamis.misa.vn/amis-ams/kb/them-hang-loat-tai-san-theo-ma
- **Mục tiêu:** Tạo đồng loạt nhiều tài sản cùng loại quản lý theo mã trong một lần nhập liệu với dãy mã sinh tự động. Hoàn thành **1 trong 3 video của Bước 4** đều tính xong Bước 4.
- **Trước khi bắt đầu:** Đã có **Loại tài sản** quản lý theo mã (Bước 2); nên có **Vị trí tài sản** (Bước 3).

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Menu trái → **Tài sản** → **Danh sách tài sản** (`/ams/asset`) | Mở danh sách tài sản. | — |
| 2 | Bấm mũi tên ở nút **Thêm tài sản ▾** → chọn **Thêm hàng loạt tài sản theo mã** | Mở hộp thoại **Thêm hàng loạt tài sản theo mã**. | — |
| 3 | Nhập **Tên tài sản**, **Tiền tố mã tài sản**, chọn **Loại tài sản** và **Số lượng mã cần sinh** | Hệ thống tự động sinh dãy mã tăng dần theo tiền tố. | `TS-0021` (sinh `5` mã) |
| 4 | Nhập các thông tin dùng chung: **Giá trị**, **Ngày mua**, **Đơn vị quản lý**, **Người quản lý**, **Vị trí tài sản** | Áp dụng chung cho toàn bộ tài sản trong lô. | `Kho tổng công ty` |
| 5 | Bấm **Lưu** | Toàn bộ các tài sản được tạo đồng loạt ở tình trạng **Chưa sử dụng**. | — |

- **Kết quả mong đợi:** Nhiều tài sản mang mã riêng biệt được thêm mới cùng lúc trong **Tất cả tài sản** ở tình trạng **Chưa sử dụng**.
- **Lỗi thường gặp & mẹo:**
  - Tiền tố mã bị trùng với mã đã tồn tại → đổi sang tiền tố khác.
  - Rất phù hợp khi mới mua lô thiết bị giống nhau (ví dụ 10 laptop, 20 màn hình) cần theo dõi riêng từng mã.

---

## 4. Các khối cột phải

### Khối 1 — Giới thiệu tổng quan (3 mục nằm ngang: ảnh trái + tiêu đề phải)

| Mục | Danh mục | Liên kết (Video / Help) | Hành vi hiện tại |
|---|---|---|---|
| Giới thiệu tổng quan Quản lý Tài Sản | AMIS TÀI SẢN | Video: https://vimeo.com/528255691 | Hiển thị ảnh thumbnail (`ts1.png`), bấm mở dialog nhúng player Vimeo trực tiếp. |
| Kết nối với AMIS quy trình để xây dựng nhanh quy trình cấp phát, thu hồi tài sản | HƯỚNG DẪN NGHIỆP VỤ | Video: https://vimeo.com/836409877 | Hiển thị ảnh thumbnail (`ts2.png`), bấm mở dialog nhúng player Vimeo trực tiếp. |
| Kết nối giữa AMIS Tài sản với các ứng dụng khác | KẾT NỐI HỆ SINH THÁI | Help: https://helpamis.misa.vn/amis-ams/kb/ket-noi-voi-cac-ung-dung-misa-amis | Chưa có video → mở dialog **"Phim đang được cập nhật"** kèm nút **Đọc bài hướng dẫn** tới link Help. |

### Khối 2 — Hướng dẫn sử dụng AMIS Tài sản (2 ô song song)

| Ô | Nội dung |
|---|---|
| **Trái — Phim hướng dẫn** | Ô trạng thái **`Đang cập nhật`** + thanh tiến độ **`Đã xem 0/0 phim`**. Bấm vào mở dialog kho phim theo 10 chủ đề (`Danh mục`, `Tài sản`, `Cấp phát - Thu hồi`, `Điều chuyển`, `Sửa chữa - Bảo dưỡng`, `Kiểm kê`, `Khấu hao`, `Báo cáo`, `Ô tô`, `Mobile`). |
| **Phải — mục 1** | **Xem bài viết hướng dẫn** → nút **`Xem ngay`** → mở https://helpamis.misa.vn/amis-ams/ ở tab mới. |
| **Phải — mục 2** | **Học với giảng viên MISA** → nút **`Đăng ký`**. |

### Khối 3 — Các kênh hỗ trợ sử dụng

| Kênh | Mô tả ngắn | Hành vi hiện tại |
|---|---|---|
| **Trợ lý số MISA AVA** | Hỏi đáp nghiệp vụ 24/7 ngay trên phần mềm. | Điều hướng về `/ams/overview` và mở tab **Trợ lý AI**. |
| **Chat với nhân viên hỗ trợ** | Chat trực tiếp với CSKH MISA trong giờ hành chính. | Hiển thị thông báo mở kênh hỗ trợ. |
| **Diễn đàn MISA** | Tra cứu và hỏi đáp cùng cộng đồng người dùng. | Mở https://forum.misa.vn/ ở tab mới. |
| **Cộng đồng hỗ trợ MISA AMIS** | Tham gia nhóm cộng đồng người dùng AMIS. | Mở https://www.facebook.com/groups/hotroamis/ ở tab mới. |

---

## 5. Cơ chế tiến độ hoàn thành

| Quy tắc | Chi tiết |
|---|---|
| Phạm vi lưu | Theo **tenant** (`localStorage` key `amis-ams-self-study-progress:3M78WFJS` trên mockup) — hiển thị cho mọi user. |
| Đánh dấu hoàn thành video | 3 cách: (1) tích circle checkbox ở **Hàng 1** của từng card video, (2) bấm nút **`Hoàn thành`** trong dialog `Xem phim hướng dẫn` (tự đóng dialog sau khi hoàn thành), hoặc (3) tích circle checkbox trên header bước để đánh dấu cả bước. |
| Nhãn `Đã xem` | Tự động hiện ở góc dưới phải ô preview khi user bấm phát video, bấm **Đọc bài hướng dẫn** (có link help) hoặc đánh dấu hoàn thành video. |
| Bước 4 | Hoàn thành **Video 1 (Nhập liệu thủ công tài sản)**, **Video 2 (AI thêm mới tài sản)** hoặc **Video 3 (Thêm hàng loạt tài sản theo mã)** đều tính hoàn thành Bước 4 (`completeIfEither`). |
| Hiển thị trên nút "Bắt đầu sử dụng" | Chỉ hiển thị icon Play + nhãn **`Bắt đầu sử dụng`** ở góc phải thanh tab Tổng quan, **không hiển thị pill `0/4`**. |

---

## 6. Bảng tổng hợp liên kết theo dõi

### 6.1. Liên kết theo từng Bước & Video (Cột trái)

| Bước | Video | Link điều hướng ("Sử dụng ngay →") | Link bài viết hướng dẫn (Help) | Link video (YouTube) | Trạng thái |
|---|---|---|---|---|---|
| Bước 1 | Khai báo nhóm tài sản | `/asset-category` | *(chưa cập nhật)* | *(chưa cập nhật)* | Cần bổ sung link |
| Bước 2 | Khai báo loại tài sản | `/ams/asset-type` *(Hệ thống → Loại tài sản)* | *(chưa cập nhật)* | *(chưa cập nhật)* | Cần bổ sung link |
| Bước 3 | Khai báo vị trí tài sản | `/ams/location-dictionary` *(Hệ thống → Vị trí tài sản)* | *(chưa cập nhật)* | *(chưa cập nhật)* | Cần bổ sung link |
| Bước 4 | Nhập liệu thủ công tài sản | `/ams/asset` *(mở Thêm tài sản → Tự nhập liệu)* | https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi | *(chưa cập nhật)* | Đã có link Help |
| Bước 4 | AI thêm mới tài sản | `/ams/asset` *(mở AI thêm mới tài sản)* | https://helpamis.misa.vn/amis-ams/kb/ai-them-moi-tai-san | *(chưa cập nhật)* | Đã có link Help |
| Bước 4 | Thêm hàng loạt tài sản theo mã | `/ams/asset` *(mở Thêm hàng loạt tài sản theo mã)* | https://helpamis.misa.vn/amis-ams/kb/them-hang-loat-tai-san-theo-ma | *(chưa cập nhật)* | Đã có link Help |

### 6.2. Liên kết tài liệu & kênh hỗ trợ (Cột phải)

| Khối | Mục | Đích / Liên kết | Trạng thái |
|---|---|---|---|
| Giới thiệu tổng quan | Giới thiệu tổng quan Quản lý Tài Sản | https://vimeo.com/528255691 | Đã gắn video Vimeo |
| Giới thiệu tổng quan | Kết nối với AMIS quy trình để xây dựng nhanh quy trình cấp phát, thu hồi tài sản | https://vimeo.com/836409877 | Đã gắn video Vimeo |
| Giới thiệu tổng quan | Kết nối giữa AMIS Tài sản với các ứng dụng khác | https://helpamis.misa.vn/amis-ams/kb/ket-noi-voi-cac-ung-dung-misa-amis | Đã gắn link Help (chưa có video) |
| Hướng dẫn sử dụng | Phim hướng dẫn | *(kho phim đang cập nhật)* | Cần bổ sung link |
| Hướng dẫn sử dụng | Xem bài viết hướng dẫn (**Xem ngay**) | https://helpamis.misa.vn/amis-ams/ | Đã gắn |
| Hướng dẫn sử dụng | Học với giảng viên MISA (**Đăng ký**) | *(chưa cập nhật link đăng ký đào tạo)* | Cần bổ sung link |
| Các kênh hỗ trợ | Trợ lý số MISA AVA | Nội bộ: `/ams/overview` *(tab Trợ lý AI)* | Đã gắn |
| Các kênh hỗ trợ | Chat với nhân viên hỗ trợ | *(chưa cập nhật link CSKH)* | Cần bổ sung link |
| Các kênh hỗ trợ | Diễn đàn MISA | https://forum.misa.vn/ | Đã gắn |
| Các kênh hỗ trợ | Cộng đồng hỗ trợ MISA AMIS | https://www.facebook.com/groups/hotroamis/ | Đã gắn |
