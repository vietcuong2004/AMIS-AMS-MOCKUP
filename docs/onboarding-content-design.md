# Thiết kế nội dung nghiệp vụ — Dialog "Bắt đầu sử dụng" AMIS Tài sản

> **PBI nguồn:** 710405 (Bổ sung luồng Bắt đầu sử dụng)
> **Ngày cập nhật:** 2026-12-17 (bản 7: **chuyển sang quy chuẩn Modal Dialog "Bắt đầu sử dụng", bỏ trang riêng `/ams/self-study`**)
> **Nguyên tắc UI:**
> - **Hình thức hiển thị:** Mở dưới dạng **Modal Dialog căn giữa màn hình** (`max-width: 1080px`, nền ngoài mờ, không đổi URL sang trang riêng) khi bấm nút **`Bắt đầu sử dụng`** trên thanh tab trang **Tổng quan** (`/ams/overview`) hoặc mục **`Hướng dẫn qua video`** trong menu trợ giúp **`?`**.
> - Layout tông xanh lá thương hiệu AMIS Tài sản (`#0e9a62`), 2 cột trên nền `#f4f6f9`: cột trái là card trắng **Bắt đầu sử dụng** (có thanh tiến độ tổng `%` + accordion 5 bước dạng hàng ngang), cột phải gồm 3 card trắng gọn (**Giới thiệu tổng quan**, **Hướng dẫn sử dụng AMIS Tài sản**, **Kênh hỗ trợ phần mềm**).
> - **Cơ chế xem hướng dẫn:** bấm vào thumbnail video trên từng dòng mở dialog phụ **"Xem phim hướng dẫn"** gồm khung player video 16:9 (hoặc màn hình **"Phim đang được cập nhật"** nếu chưa có video) và 2 nút chân trang (**Đọc bài hướng dẫn** · **Hoàn thành**).
> - **Cơ chế tiến độ:** lưu theo **tenant**; hiển thị cho **mọi user**; user đánh dấu hoàn thành bằng circle checkbox bên phải mỗi dòng video hoặc nút **Hoàn thành** trong dialog xem phim.

---

## 0. Nguồn thuật ngữ & bản đồ màn hình đích

Toàn bộ tên màn hình / nút / trường / cột được đối chiếu từ UI thực tế của AMIS Tài sản, các màn hình đã triển khai trong mockup, và file quét DOM (`.specify/missing-data-testid/*`, `.specify/memory/flow-*.md`):

| Màn hình | Đường dẫn menu | Route hiện tại (Mockup) | Route chuẩn AMIS |
|---|---|---|---|
| Bắt đầu sử dụng | **Tổng quan** → nút **Bắt đầu sử dụng** (hoặc `?` → **Hướng dẫn qua video**) | *(Modal Dialog, không đổi URL)* | *(Modal Dialog)* |
| Cơ cấu tổ chức | **AMIS Hệ thống → Cơ cấu tổ chức** | https://amisapp.misa.vn/system/category/organization | `/system/category/organization` *(AMIS)* / `/organization-unit-dictionary` *(AMS)* |
| Thành viên *(Thêm người dùng)* | **AMIS Hệ thống → Thành viên** | https://amisapp.misa.vn/system/category/member?tab=1 | `/system/category/member?tab=1` *(AMIS)* / `/employee-dictionary` *(AMS)* |
| Phân quyền ứng dụng | **AMIS Hệ thống → Phân quyền ứng dụng** | https://amisapp.misa.vn/system/permission/amis/tenant-apps | `/system/permission/amis/tenant-apps` *(AMIS)* / `/user-dictionary` *(AMS)* |
| Vai trò | **Hệ thống → Vai trò** | `/ams/role` | `/role` |
| Nhóm tài sản | **Hệ thống → Danh mục → Nhóm tài sản** | `/ams/overview` *(mở popup tạo nhóm)* | `/asset-category` |
| Loại tài sản | **Hệ thống → Danh mục → Loại tài sản** | `/ams/asset-type` | `/ams/asset-type` |
| Vị trí tài sản | **Hệ thống → Danh mục → Vị trí tài sản** | `/ams/location-dictionary` | `/ams/location-dictionary` |
| Tất cả tài sản | **Tài sản → Danh sách tài sản** | `/ams/asset` | `/ams/asset` |

**Lưu ý nghiệp vụ:**
- **Bước 1 — Thiết lập ban đầu:** gồm 3 video — **(1) Thiết lập cơ cấu tổ chức**, **(2) Thêm người dùng vào hệ thống**, và **(3) Phân quyền vào ứng dụng AMIS Tài sản**. Đây là **điều kiện tiên quyết** cho các bước sau (danh mục tài sản gắn đơn vị quản lý; cấp phát gắn người dùng; tài sản gắn đơn vị/người quản lý).
- **3 màn dữ liệu nền là READ-ONLY, chỉ có nút `Đồng bộ từ AMIS`** — KHÔNG có nút `Thêm mới`: **Cơ cấu tổ chức** (`/organization-unit-dictionary`), **Thành viên** (`/employee-dictionary`), **Vị trí công việc** (`/job-position`). Dữ liệu lấy từ AMIS platform; nghiệp vụ AMS **chỉ đồng bộ và đặt đơn vị quản lý tài sản**.
- Chỉ **Người dùng** (`/user-dictionary`) và **Vai trò** (`/role`) mới có nút **`Thêm mới`**.
- **"Thêm tài sản" ≠ "Ghi tăng":** trên web, tạo tài sản mới = nút **`Thêm tài sản`** tại **Tất cả tài sản** (`/ams/asset`). **"Ghi tăng"** là thao tác trên tài sản đã có, không dùng để tạo mới.
- **Bước 5 (Tạo tài sản) có 3 video:** (1) **Nhập liệu thủ công tài sản**, (2) **AI thêm mới tài sản**, và (3) **Thêm hàng loạt tài sản theo mã** — hoàn thành 1 trong 3 video đều tính hoàn thành Bước 5.

---

## 1. Cấu trúc các Bước (cột trái — Accordion "Các bước sử dụng phần mềm")

| Bước | Tên bước | Số video | Quy tắc hoàn thành bước |
|---|---|---|---|
| 1 | Bước 1: Thiết lập ban đầu | 3 | Hoàn thành cả 3 video ở Bước 1 |
| 2 | Bước 2: Khai báo Nhóm tài sản | 1 | Hoàn thành video ở Bước 2 |
| 3 | Bước 3: Khai báo Loại tài sản | 1 | Hoàn thành video ở Bước 3 |
| 4 | Bước 4: Khai báo Vị trí tài sản | 1 | Hoàn thành video ở Bước 4 |
| 5 | Bước 5: Tạo tài sản | 3 | Hoàn thành 1 trong 3 video ở Bước 5 |

**Lý do thứ tự:** Thiết lập dữ liệu nền (đơn vị, nhân viên, vị trí công việc, người dùng) phải có trước — đơn vị quản lý và người quản lý được dùng khi tạo tài sản, người dùng được dùng khi cấp phát. Sau đó: Loại tài sản bắt buộc chọn **Nhóm tài sản**; tài sản bắt buộc chọn **Loại tài sản** → không thể đảo thứ tự. Vị trí nên có trước khi tạo tài sản để gắn `Vị trí tài sản`.

**Bố cục accordion mỗi bước trong Modal Dialog:**
- **Đầu card trái:** Tiêu đề **`Bắt đầu sử dụng`** (trái) · thanh tiến độ tổng + phần trăm **`XX%`** (phải).
- **Header mỗi bước:** Icon bước + `1. Bước 1: ...` (trái) · thanh tiến độ mini + **`x/y`** + mũi tên thu gọn/mở rộng (phải). Bước đang mở có viền xanh `#0e9a62` và tiêu đề màu xanh lá. Mặc định mở Bước 1.
- **Thân mỗi bước:** Danh sách các **dòng video nằm ngang** (**không** có hàng phân nhóm con).

---

## 2. Cấu trúc dòng video trong từng Bước & danh sách 9 video

Mỗi video bên trong bước được hiển thị gọn trên **1 hàng ngang**:

| Vị trí | Thành phần hiển thị | Tương tác |
|---|---|---|
| **Bên trái** | **Tên video** + nút link **`Sử dụng ngay →`** ngay bên dưới | Bấm **`Sử dụng ngay →`** để đóng dialog và điều hướng thẳng tới màn hình/URL đích. |
| **Bên phải (giữa)** | **Thumbnail video thu gọn** (`66×40px`) có nút **Play** ở giữa | Bấm vào thumbnail để mở dialog phụ **"Xem phim hướng dẫn"**. |
| **Bên phải (ngoài cùng)** | **Circle checkbox** (tròn viền xám khi chưa xong, tròn xanh tích trắng khi hoàn thành) | Bấm để tích/bỏ tích hoàn thành riêng video đó (tự cập nhật tiến độ `x/y` và `%` tổng). |

### Danh sách video theo từng Bước

| Bước | Tên video (Hàng 1) | Đích khi bấm "Sử dụng ngay →" | Link hướng dẫn (nút "Đọc bài hướng dẫn") |
|---|---|---|---|
| Bước 1 | Thiết lập cơ cấu tổ chức | https://amisapp.misa.vn/system/category/organization | https://helpamis.misa.vn/ac/quan-ly-thong-tin-doanh-nghiep/ |
| Bước 1 | Thêm người dùng vào hệ thống | https://amisapp.misa.vn/system/category/member?tab=1 | https://helpamis.misa.vn/kb/them-thanh-vien-vao-he-thong/ |
| Bước 1 | Phân quyền vào ứng dụng AMIS Tài sản | https://amisapp.misa.vn/system/permission/amis/tenant-apps | https://helpamis.misa.vn/kb/them-nguoi-dung-vao-nhom-hoac-ung-dung/ |
| Bước 2 | Khai báo nhóm tài sản | **Nhóm tài sản** (mở popup tạo nhóm) | *(chưa có link riêng — mở trang Help tổng)* |
| Bước 3 | Khai báo loại tài sản | **Hệ thống → Loại tài sản** (`/ams/asset-type`) | *(chưa có link riêng — mở trang Help tổng)* |
| Bước 4 | Khai báo vị trí tài sản | **Hệ thống → Vị trí tài sản** (`/ams/location-dictionary`) | *(chưa có link riêng — mở trang Help tổng)* |
| Bước 5 | Nhập liệu thủ công tài sản | **Tài sản → Tất cả tài sản** (`/ams/asset`) → mở dialog full màn hình **Thêm mới tài sản** (`Tự nhập liệu`) | https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi |
| Bước 5 | AI thêm mới tài sản | **Tài sản → Tất cả tài sản** (`/ams/asset`) → mở hộp thoại **AI thêm mới tài sản** | https://helpamis.misa.vn/amis-ams/kb/ai-them-moi-tai-san |
| Bước 5 | Thêm hàng loạt tài sản theo mã | **Tài sản → Tất cả tài sản** (`/ams/asset`) → mở form **Thêm hàng loạt tài sản theo mã** | https://helpamis.misa.vn/amis-ams/kb/them-hang-loat-tai-san-theo-ma |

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

### Bước 1: Thiết lập ban đầu

> Bước này dựng **dữ liệu nền từ AMIS + tài khoản người dùng AMIS Tài sản**. 3 màn đầu là **read-only, chỉ `Đồng bộ từ AMIS`**; chỉ **Người dùng** và **Vai trò** mới có `Thêm mới`.

#### Video 1: Thiết lập cơ cấu tổ chức

- **Link sử dụng ngay:** https://amisapp.misa.vn/system/category/organization
- **Link video (YouTube):** https://www.youtube.com/embed/l6s4kz87yvE?si=9xjEFhuY692GG8Lb
- **Link hướng dẫn (Help):** https://helpamis.misa.vn/ac/quan-ly-thong-tin-doanh-nghiep/
- **Mục tiêu:** Kiểm tra/đồng bộ dữ liệu nền từ AMIS (**Cơ cấu tổ chức**, **Thành viên**, **Vị trí công việc**) và xác lập **đơn vị quản lý tài sản** — bắt buộc trước khi khai báo danh mục/tạo tài sản.
- **Trước khi bắt đầu:** Đã đăng nhập bằng tài khoản quản trị; AMIS platform đã có sẵn dữ liệu tổ chức/nhân sự.

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Menu trái → **Hệ thống → Cơ cấu tổ chức** (`/ams/organization-unit-dictionary`) | Màn dạng **cây**; combobox trạng thái mặc định `Đang theo dõi`; ô tìm kiếm `Tìm kiếm cơ cấu tổ chức`; cột `Mã đơn vị`, `Tên đơn vị`, `Tên viết tắt`, `Thuộc`, `Địa chỉ`, `Là đơn vị quản lý`, `Trạng thái`. | — |
| 2 | Bấm **Đồng bộ từ AMIS** | Cập nhật danh sách đơn vị từ AMIS (chạy trực tiếp, không mở popup). | — |
| 3 | Bấm **Phân cấp quản lý tài sản** | Mở popup **Khai báo đơn vị quản lý tài sản** (Tìm kiếm, combobox **Cấp tổ chức**; grid: checkbox, `Tên đơn vị`, `Mã đơn vị`, `Cấp tổ chức`, `Thuộc đơn vị`, `Trạng thái`). | — |
| 4 | Tick chọn (các) đơn vị sẽ **quản lý tài sản** | Có thể lọc theo **Cấp tổ chức** để tìm nhanh. | `Công ty Cổ phần An Phát` |
| 5 | Bấm **Đặt làm đơn vị quản lý** | Lưu đơn vị quản lý. Nếu chưa chọn → báo *"Bạn chưa chọn đơn vị là đơn vị quản lý"* + `Đóng`. | — |
| 6 | Menu trái → **Hệ thống → Thành viên** (`/ams/employee-dictionary`) | Danh sách nhân viên (read-only); cột `Họ và tên`, `SĐT`, `Email cá nhân`, `Giới tính`, `Mã NV`, `Email công ty`, `Đơn vị công tác`, `Vị trí công việc`, `Loại thành viên`, `Trạng thái`... | — |
| 7 | Bấm **Đồng bộ từ AMIS** | Hiện thông báo *"Hệ thống sẽ thực hiện đồng bộ dữ liệu từ AMIS hệ thống và thông báo lại kết quả sau khi hoàn thành!"* → bấm **Đóng**. | — |
| 8 | Menu trái → **Hệ thống → Vị trí công việc** (`/ams/job-position`) | Danh sách vị trí công việc (read-only). | — |
| 9 | Bấm **Đồng bộ từ AMIS** | Cập nhật danh mục vị trí công việc từ AMIS. | — |
| 10 | Menu trái → **Hệ thống → Quản lý người dùng** (`/ams/user-dictionary`) | Màn **Quản lý người dùng** — điểm vào để thêm người dùng (chi tiết ở Video 2). Có thể bấm **Đồng bộ từ AMIS** (title `Đồng bộ từ AMIS hệ thống`) để kéo người dùng có sẵn. | — |

- **Kết quả mong đợi:**
  - Cơ cấu tổ chức đã đồng bộ và **có ít nhất 1 đơn vị được đặt làm đơn vị quản lý tài sản**.
  - Danh sách **Thành viên** và **Vị trí công việc** đã đồng bộ, hiển thị dữ liệu nhân sự từ AMIS.
- **Lỗi thường gặp & mẹo:**
  - Cơ cấu tổ chức/Thành viên/Vị trí công việc **không có nút Thêm mới** — nếu thiếu dữ liệu phải bổ sung trên **AMIS platform** rồi bấm **Đồng bộ từ AMIS** lại.
  - Chưa **đặt đơn vị quản lý tài sản** → khi tạo tài sản sẽ không chọn được `Đơn vị quản lý`.

---

#### Video 2: Thêm người dùng vào hệ thống

- **Link sử dụng ngay:** https://amisapp.misa.vn/system/category/member?tab=1
- **Link hướng dẫn (Help):** https://helpamis.misa.vn/kb/them-thanh-vien-vao-he-thong/
- **Mục tiêu:** Thêm thành viên/người dùng mới vào hệ thống MISA AMIS để đồng bộ sang AMIS Tài sản và sẵn sàng phân quyền ứng dụng.
- **Trước khi bắt đầu:** Đã thiết lập **Cơ cấu tổ chức** (Video 1) và có quyền Quản trị hệ thống AMIS.

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Mở **AMIS Hệ thống → Danh mục → Thành viên** (`https://amisapp.misa.vn/system/category/member?tab=1`) | Mở danh sách thành viên toàn hệ thống. | — |
| 2 | Bấm **Thêm thành viên** | Mở form thêm thành viên mới (hoặc nhập khẩu từ Excel). | — |
| 3 | Nhập thông tin nhân viên: **Họ và tên**, **Email**, **Đơn vị công tác**, **Vị trí công việc** | Gắn đúng đơn vị đã thiết lập ở Video 1. | `Nguyễn Văn A` |
| 4 | Bấm **Lưu** | Lưu và kích hoạt tài khoản người dùng trên hệ thống MISA AMIS. | — |

- **Kết quả mong đợi:** Người dùng xuất hiện trong danh sách **Thành viên** trên AMIS Hệ thống và có thể đồng bộ sang AMIS Tài sản.
- **Lỗi thường gặp & mẹo:**
  - Email đã tồn tại hoặc bỏ trống trường bắt buộc → kiểm tra lại trước khi lưu.

---

#### Video 3: Phân quyền vào ứng dụng AMIS Tài sản

- **Link sử dụng ngay:** https://amisapp.misa.vn/system/permission/amis/tenant-apps
- **Link hướng dẫn (Help):** https://helpamis.misa.vn/kb/them-nguoi-dung-vao-nhom-hoac-ung-dung/
- **Mục tiêu:** Cấp quyền truy cập ứng dụng **AMIS Tài sản** cho người dùng và gán **Vai trò + Quyền được truy cập dữ liệu** (+ giới hạn theo **Nhóm tài sản** nếu cần).
- **Trước khi bắt đầu:** Đã có **Thành viên** (Video 2) và ít nhất 1 **Vai trò** (vd `ADMIN.QLTS`, `HR_ASSET`, `HR_AUDIT`). Nếu chưa có vai trò phù hợp → tạo ở màn **Vai trò** (xem mục "Cách khác").

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Mở **AMIS Hệ thống → Phân quyền ứng dụng** (`https://amisapp.misa.vn/system/permission/amis/tenant-apps`) | Chọn ứng dụng **AMIS Tài sản** để cấp quyền cho người dùng (hoặc vào **Hệ thống → Quản lý người dùng** trong AMS). | — |
| 2 | Bấm **Thêm người dùng** / **Thêm mới** | Chọn 1 hoặc nhiều nhân viên cần cấp quyền vào AMIS Tài sản. | chọn `Nguyễn Văn A` |
| 3 | Chọn **Vai trò** (bắt buộc `*`) | Combobox tìm kiếm vai trò. Nếu chưa có vai trò mong muốn → bấm link **Thêm vai trò**. | `HR_ASSET` |
| 4 | Chọn **Quyền được truy cập dữ liệu** (bắt buộc `*`) | Combobox mở **cây đơn vị** (Mã · Đơn vị quản lý · Trực thuộc) — chọn đơn vị người dùng được quản lý dữ liệu. | `Công ty Cổ phần An Phát` |
| 5 | (Tùy chọn) Tick **Nhóm tài sản** để giới hạn theo nhóm | Bật → nhập/chọn tên nhóm; không tick → mặc định **Tất cả**. | bỏ tick = Tất cả |
| 6 | Bấm **Lưu** / **Đồng ý** | Lưu phân quyền truy cập ứng dụng AMIS Tài sản. | — |
| 7 | Kiểm tra: bấm vào dòng người dùng | Xem mục **Thông tin quyền hạn**: `Tên vai trò` · `Được quyền truy cập dữ liệu` · `Nhóm tài sản`. | — |

**Cách khác — Phân quyền từ màn Vai trò (khi muốn gán nhiều người vào 1 vai trò):**
- Menu trái → **Hệ thống → Vai trò** (`/ams/role`) → màn **Vai trò quyền hạn** (tìm kiếm `Tìm kiếm vai trò quyền hạn`).
- Tại dòng vai trò → bấm **Phân quyền người dùng** → popup **Phân quyền**: mỗi dòng gồm `Người dùng *` (combobox) + `Quyền được truy cập dữ liệu *` (chọn nhiều) + checkbox `Nhóm tài sản` (bật → nhập tên nhóm; tắt → `Tất cả`) + `Xóa`; bấm **Thêm người dùng** để thêm dòng → **Đồng ý**.
- **Tạo vai trò mới:** bấm **Thêm mới** → popup **Thêm vai trò**: `Mã vai trò *`, `Tên vai trò *`, `Mô tả` + 4 nhóm phân quyền (**Phân quyền nghiệp vụ**, **Tổng quan - báo cáo**, **Danh mục**, **Hệ thống**), mỗi dòng có checkbox + **Chọn quyền** (`Toàn quyền` / `Xem` / `Sửa` / `Xóa` / `Ghi tăng` / `In tem` / `Trường thông tin khác`) → **Lưu**.

- **Kết quả mong đợi:** Người dùng xuất hiện trong danh sách **Quản lý người dùng** và đăng nhập được AMIS Tài sản với đúng vai trò/quyền dữ liệu đã gán.
- **Lỗi thường gặp & mẹo:**
  - Bỏ trống **Vai trò** hoặc **Quyền được truy cập dữ liệu** ở Bước 2 → không lưu được (trường bắt buộc `*`).
  - Muốn thu hồi/đổi quyền: sửa tại màn **Vai trò → Phân quyền người dùng** hoặc sửa lại ở popup chi tiết người dùng.

---

### Bước 2: Khai báo Nhóm tài sản

#### Video: Khai báo nhóm tài sản

- **Link hướng dẫn (Help):** *(chưa cập nhật)*
- **Mục tiêu:** Tạo **Nhóm tài sản** để phân loại tài sản. Mỗi **Loại tài sản** (Bước 3) bắt buộc thuộc một **Nhóm tài sản**, nên phải làm bước này trước.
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

### Bước 3: Khai báo Loại tài sản

#### Video: Khai báo loại tài sản

- **Link hướng dẫn (Help):** *(chưa cập nhật)*
- **Mục tiêu:** Tạo **Loại tài sản** (ví dụ Laptop, Máy in). Mỗi loại **bắt buộc chọn Nhóm tài sản** đã tạo ở Bước 2.
- **Trước khi bắt đầu:** Đã có ít nhất 1 **Nhóm tài sản** (Bước 2).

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

### Bước 4: Khai báo Vị trí tài sản

#### Video: Khai báo vị trí tài sản

- **Link hướng dẫn (Help):** *(chưa cập nhật)*
- **Mục tiêu:** Tạo **Vị trí tài sản** để biết tài sản đang ở đâu; vị trí có thể phân cấp qua trường **Thuộc**.
- **Trước khi bắt đầu:** Đã đăng nhập; đã có đơn vị quản lý (Bước 1).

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

### Bước 5: Tạo tài sản

#### Video 1: Nhập liệu thủ công tài sản

- **Link hướng dẫn (Help):** https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi
- **Mục tiêu:** Khai báo tài sản đầu tiên theo cách nhập liệu thủ công, gắn **Loại tài sản** (đã có **Nhóm**) và **Vị trí tài sản**.
- **Trước khi bắt đầu:** Đã có **Đơn vị quản lý** (Bước 1), **Loại tài sản** (Bước 3); nên có **Vị trí tài sản** (Bước 4).

| Thứ tự | Thao tác trên giao diện | Chi tiết | Ví dụ |
|---|---|---|---|
| 1 | Menu trái → **Tài sản** → **Danh sách tài sản** (`/ams/asset`) | Mở danh sách tài sản. | — |
| 2 | Bấm nút **Thêm tài sản** → chọn **Tự nhập liệu** | Menu gồm `Tự nhập liệu`, `AI thêm mới tài sản`, `Thêm hàng loạt tài sản theo mã`. Mở dialog full màn hình **Thêm mới tài sản**. | — |
| 3 | Chọn **Loại tài sản** (bắt buộc `*`) | Kéo theo **Nhóm tài sản** tương ứng. | `Laptop` |
| 4 | Nhập **Tên tài sản** (bắt buộc `*`) | | `Laptop Dell Latitude 5440` |
| 5 | Nhập **Mã tài sản** (bắt buộc `*`) | Mã không trùng. | `TS-0021` |
| 6 | Chọn **Ngày mua**, **Đơn vị quản lý**, **Người quản lý**, **Vị trí tài sản** | Lấy từ danh mục Cơ cấu tổ chức (Bước 1) và Vị trí (Bước 4). | `16/12/2026`, `Kho tổng công ty` |
| 7 | Nhập **Số lượng**, **Giá trị** và thông tin tùy chọn (`Số serial`, `Số hợp đồng`, `Ghi chú`) | | `1`, `24.500.000` |
| 8 | Bấm **Lưu** (hoặc **Lưu và thêm mới**) | Tài sản được tạo ở tình trạng **Chưa sử dụng**. | — |
| 9 | Kiểm tra ở **Tất cả tài sản** | Tìm mã/tên vừa tạo bằng ô `Nhập tên, mã tài sản để tìm kiếm`. | — |

- **Kết quả mong đợi:** Tài sản hiện trong **Tất cả tài sản**, tình trạng **Chưa sử dụng** — sẵn sàng cấp phát.
- **Lỗi thường gặp & mẹo:**
  - Chưa có **Loại tài sản** → combobox thiếu dữ liệu (quay lại Bước 3).
  - **Mã tài sản** trùng → đổi mã khác.
  - Muốn khai báo nhanh từ hóa đơn/chứng từ hoặc câu mô tả tự nhiên → xem Video 2 (**AI thêm mới tài sản**).

---

#### Video 2: AI thêm mới tài sản

- **Link hướng dẫn (Help):** https://helpamis.misa.vn/amis-ams/kb/ai-them-moi-tai-san
- **Mục tiêu:** Dùng trợ lý AI đọc hóa đơn, chứng từ mua sắm hoặc câu mô tả tự nhiên để tự động điền và tạo nhanh tài sản mới. Hoàn thành **1 trong 3 video của Bước 5** đều tính xong Bước 5.
- **Trước khi bắt đầu:** Đã có **Nhóm + Loại tài sản** (Bước 2–3) để AI ánh xạ chính xác vào danh mục.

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
- **Mục tiêu:** Tạo đồng loạt nhiều tài sản cùng loại quản lý theo mã trong một lần nhập liệu với dãy mã sinh tự động. Hoàn thành **1 trong 3 video của Bước 5** đều tính xong Bước 5.
- **Trước khi bắt đầu:** Đã có **Loại tài sản** quản lý theo mã (Bước 3); nên có **Vị trí tài sản** (Bước 4).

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

### Khối 2 — Hướng dẫn sử dụng AMIS Tài sản (danh sách 3 dòng gọn)

| Dòng | Nội dung & hành vi |
|---|---|
| **1. Xem phim hướng dẫn** | Icon video + nhãn **`Xem phim hướng dẫn`** + thanh tiến độ mini & **`x/9`** ở bên phải. Bấm vào mở dialog **Phim hướng dẫn sử dụng** (tab theo Bước, ô tìm kiếm, lọc trạng thái `Tất cả trạng thái` / `Chưa xem` / `Đã xem`). |
| **2. Xem bài viết hướng dẫn** | Icon sách + nhãn **`Xem bài viết hướng dẫn`** → mở https://helpamis.misa.vn/amis-ams/ ở tab mới. |
| **3. Học với giảng viên MISA** | Icon mũ tốt nghiệp + nhãn **`Học với giảng viên MISA`** → mở trang đăng ký đào tạo. |

### Khối 3 — Kênh hỗ trợ phần mềm

| Kênh | Hành vi hiện tại |
|---|---|
| **Trợ lý số MISA AVA** | Mở dialog trượt bên phải (**AVA Tài sản**) để chat trực tiếp với AVA. |
| **Chat với nhân viên hỗ trợ** | Hiển thị thông báo mở kênh hỗ trợ. |
| **Diễn đàn MISA** | Mở https://forum.misa.vn/ ở tab mới. |
| **Cộng đồng hỗ trợ MISA AMIS** | Mở https://www.facebook.com/groups/hotroamis/ ở tab mới. |

---

## 5. Cơ chế tiến độ hoàn thành

| Quy tắc | Chi tiết |
|---|---|
| Phạm vi lưu | Theo **tenant** (`localStorage` key `amis-ams-self-study-progress:3M78WFJS` trên mockup) — hiển thị cho mọi user. |
| Đánh dấu hoàn thành video | 3 cách: (1) tích circle checkbox ở **Hàng 1** của từng card video, (2) bấm nút **`Hoàn thành`** trong dialog `Xem phim hướng dẫn` (tự đóng dialog sau khi hoàn thành), hoặc (3) tích circle checkbox trên header bước để đánh dấu cả bước. |
| Nhãn `Đã xem` | Tự động hiện ở góc dưới phải ô preview khi user bấm phát video, bấm **Đọc bài hướng dẫn** (có link help) hoặc đánh dấu hoàn thành video. |
| Bước 1 | Cần hoàn thành **cả 3 video** (`Thiết lập cơ cấu tổ chức`, `Thêm người dùng vào hệ thống`, `Phân quyền vào ứng dụng AMIS Tài sản`) để hoàn thành Bước 1. |
| Bước 5 | Hoàn thành **Video 1 (Nhập liệu thủ công tài sản)**, **Video 2 (AI thêm mới tài sản)** hoặc **Video 3 (Thêm hàng loạt tài sản theo mã)** đều tính hoàn thành Bước 5 (`completeIfEither`). |
| Hiển thị trên nút "Bắt đầu sử dụng" | Chỉ hiển thị icon Play + nhãn **`Bắt đầu sử dụng`** ở góc phải thanh tab Tổng quan, **không hiển thị pill tiến độ**. |

---

## 6. Bảng tổng hợp liên kết theo dõi

### 6.1. Liên kết theo từng Bước & Video (Cột trái)

| Bước | Video | Link điều hướng ("Sử dụng ngay →") | Link bài viết hướng dẫn (Help) | Link video (YouTube) | Trạng thái |
|---|---|---|---|---|---|
| Bước 1 | Thiết lập cơ cấu tổ chức | https://amisapp.misa.vn/system/category/organization | https://helpamis.misa.vn/ac/quan-ly-thong-tin-doanh-nghiep/ | https://www.youtube.com/embed/l6s4kz87yvE?si=9xjEFhuY692GG8Lb | Đủ link (Đích, Help, Video) |
| Bước 1 | Thêm người dùng vào hệ thống | https://amisapp.misa.vn/system/category/member?tab=1 | https://helpamis.misa.vn/kb/them-thanh-vien-vao-he-thong/ | *(chưa cập nhật)* | Đã có link Đích & Help |
| Bước 1 | Phân quyền vào ứng dụng AMIS Tài sản | https://amisapp.misa.vn/system/permission/amis/tenant-apps | https://helpamis.misa.vn/kb/them-nguoi-dung-vao-nhom-hoac-ung-dung/ | *(chưa cập nhật)* | Đã có link Đích & Help |
| Bước 2 | Khai báo nhóm tài sản | `/asset-category` | *(chưa cập nhật)* | *(chưa cập nhật)* | Cần bổ sung link |
| Bước 3 | Khai báo loại tài sản | `/ams/asset-type` *(Hệ thống → Loại tài sản)* | *(chưa cập nhật)* | *(chưa cập nhật)* | Cần bổ sung link |
| Bước 4 | Khai báo vị trí tài sản | `/ams/location-dictionary` *(Hệ thống → Vị trí tài sản)* | *(chưa cập nhật)* | *(chưa cập nhật)* | Cần bổ sung link |
| Bước 5 | Nhập liệu thủ công tài sản | `/ams/asset` *(mở Thêm tài sản → Tự nhập liệu)* | https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi | *(chưa cập nhật)* | Đã có link Help |
| Bước 5 | AI thêm mới tài sản | `/ams/asset` *(mở AI thêm mới tài sản)* | https://helpamis.misa.vn/amis-ams/kb/ai-them-moi-tai-san | *(chưa cập nhật)* | Đã có link Help |
| Bước 5 | Thêm hàng loạt tài sản theo mã | `/ams/asset` *(mở Thêm hàng loạt tài sản theo mã)* | https://helpamis.misa.vn/amis-ams/kb/them-hang-loat-tai-san-theo-ma | *(chưa cập nhật)* | Đã có link Help |

### 6.2. Liên kết tài liệu & kênh hỗ trợ (Cột phải)

| Khối | Mục | Đích / Liên kết | Trạng thái |
|---|---|---|---|
| Giới thiệu tổng quan | Giới thiệu tổng quan Quản lý Tài Sản | https://vimeo.com/528255691 | Đã gắn video Vimeo |
| Giới thiệu tổng quan | Kết nối với AMIS quy trình để xây dựng nhanh quy trình cấp phát, thu hồi tài sản | https://vimeo.com/836409877 | Đã gắn video Vimeo |
| Giới thiệu tổng quan | Kết nối giữa AMIS Tài sản với các ứng dụng khác | https://helpamis.misa.vn/amis-ams/kb/ket-noi-voi-cac-ung-dung-misa-amis | Đã gắn link Help (chưa có video) |
| Hướng dẫn sử dụng | Phim hướng dẫn | *(kho phim đang cập nhật)* | Cần bổ sung link |
| Hướng dẫn sử dụng | Xem bài viết hướng dẫn (**Xem ngay**) | https://helpamis.misa.vn/amis-ams/ | Đã gắn |
| Hướng dẫn sử dụng | Học với giảng viên MISA (**Đăng ký**) | *(chưa cập nhật link đăng ký đào tạo)* | Cần bổ sung link |
| Các kênh hỗ trợ | Trợ lý số MISA AVA | Nội bộ: mở dialog chat **AVA Tài sản** bên phải | Đã gắn |
| Các kênh hỗ trợ | Chat với nhân viên hỗ trợ | *(chưa cập nhật link CSKH)* | Cần bổ sung link |
| Các kênh hỗ trợ | Diễn đàn MISA | https://forum.misa.vn/ | Đã gắn |
| Các kênh hỗ trợ | Cộng đồng hỗ trợ MISA AMIS | https://www.facebook.com/groups/hotroamis/ | Đã gắn |
