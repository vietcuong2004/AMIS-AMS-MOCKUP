# Đặc tả yêu cầu nghiệp vụ

## Bổ sung điều kiện lọc Phân loại tài sản (TSCĐ/CCDC) khi lập lịch kiểm kê

**Ngày tạo:** 2026-12-22 **Trạng thái:** Draft **PBI:** 715277 **Vòng phát hành:** R59 **Nền tảng:** Web AMIS Tài sản **Nguồn yêu cầu:** Jira ASSET-5764 — Khách hàng muốn kiểm kê theo phân loại tài sản (TSCĐ, CCDC)

---

## 1. Mục đích

Tài sản trên hệ thống được phân loại **"Là tài sản cố định" / "Là công cụ dụng cụ"** (thông tin **Phân loại tài sản** hiển thị trên chi tiết và danh sách tài sản). Tuy nhiên khi **lập lịch kiểm kê**, người dùng chỉ được chọn phạm vi theo **Nhóm tài sản** và **Loại tài sản** (danh mục), chưa có mục chọn **Phân loại tài sản (TSCĐ/CCDC)**. Do đó mỗi lịch kiểm kê luôn nạp toàn bộ tài sản trộn lẫn cả TSCĐ và CCDC.

Khách hàng muốn kiểm kê riêng từng phân loại (TSCĐ / CCDC) nhưng không có cách thực hiện.

Mục tiêu:

1. Người dùng lập được lịch kiểm kê theo phạm vi **Phân loại tài sản (TSCĐ / CCDC)** — mỗi lịch chỉ chứa và rà soát tài sản thuộc phân loại đã chọn.
2. Cho phép tổ chức **2 lịch kiểm kê TSCĐ và CCDC riêng trong cùng một kỳ**.
3. **Mặc định "Tất cả"** — khách hàng không chọn thì hành vi giữ nguyên như hiện tại, không ảnh hưởng lịch kiểm kê đang dùng.

---

## 2. Yêu cầu khách hàng

### 2.1. Bối cảnh và khó khăn hiện tại

- Trên chi tiết tài sản có thông tin phân loại: radio **"Là tài sản cố định" / "Là công cụ dụng cụ"**; danh sách tài sản hiển thị cột **"Phân loại tài sản"**.
- Form **Lập lịch kiểm kê** hiện chỉ có các điều kiện phạm vi: Nguồn lấy tài sản, Tài sản, Vị trí tài sản, Nhóm tài sản, Loại tài sản — **chưa có Phân loại tài sản**.
- Hệ quả: mỗi lịch kiểm kê phải nạp toàn bộ tài sản; khách hàng muốn kiểm kê riêng TSCĐ hoặc riêng CCDC phải kiểm trộn hoặc tự lọc thủ công khi thực hiện.

### 2.2. Nhu cầu khách hàng

- Khi lập lịch kiểm kê, được chọn phạm vi theo **Phân loại tài sản (TSCĐ / CCDC)**.
- Mỗi lịch kiểm kê chỉ nạp và rà soát tài sản thuộc phân loại đã chọn.
- Có thể lập 2 lịch kiểm kê TSCĐ và CCDC riêng trong cùng một kỳ.

---

## 3. Giải pháp phần mềm

### 3.1. Thêm mục chọn "Phân loại tài sản" trên form Lập lịch kiểm kê

**Vị trí áp dụng:** form **Lập lịch kiểm kê**, áp dụng cho cả **kiểm kê chi tiết (theo mã)** và **kiểm kê theo số lượng**.

| Mục chọn | Giá trị | Mặc định |
|---|---|---|
| **Phân loại tài sản** | Tất cả / TSCĐ / CCDC | **Tất cả** |

- Mục chọn dạng combobox, người dùng chọn 1 trong 3 giá trị.
- Điều kiện này **kết hợp thêm (AND)** với các điều kiện phạm vi hiện có (Nguồn lấy tài sản, Vị trí, Nhóm tài sản, Loại tài sản) — không thay thế.
- **Mặc định "Tất cả":** lịch nạp toàn bộ tài sản như hiện tại — khách hàng đang dùng không bị ảnh hưởng.

### 3.2. Nạp dữ liệu vào lịch theo phân loại

- **Nạp lần đầu** khi lập lịch: hệ thống chỉ nạp vào lịch những tài sản thuộc phân loại đã chọn.
- **Cập nhật dữ liệu mới nhất** trong lúc lịch đang mở (đưa tài sản mới phát sinh vào lịch): tài sản đưa vào cũng phải đúng phân loại đã chọn — tránh lịch TSCĐ bị nạp thêm tài sản CCDC giữa chừng.
- **Kiểm kê theo số lượng:** các dòng tổng hợp số lượng phải chỉ đếm tài sản thuộc phân loại đã chọn trong từng nhóm (một nhóm có cả TSCĐ lẫn CCDC thì số lượng phải tách đúng theo phân loại).

### 3.3. Kiểm tra trùng lịch theo phân loại

Bổ sung điều kiện phân loại vào kiểm tra trùng lịch hiện có (tránh một tài sản bị kiểm 2 lần trong kỳ):

| Trường hợp | Xử lý |
|---|---|
| Lịch TSCĐ + lịch CCDC cùng kỳ, phạm vi khác điều kiện giao nhau | **Cho phép** — đúng use case khách hàng |
| Lịch "Tất cả" + lịch TSCĐ (hoặc CCDC) cùng kỳ, phạm vi giao nhau | **Vẫn cảnh báo trùng** như quy tắc hiện tại (tập tài sản giao nhau) |
| 2 lịch cùng phân loại, cùng kỳ, phạm vi giao nhau | **Vẫn cảnh báo trùng** như hiện tại |

### 3.4. Khóa điều kiện sau khi lịch bắt đầu

- Lịch **chưa bắt đầu kiểm kê:** được chọn/sửa phân loại như các điều kiện phạm vi khác.
- Lịch **đã bắt đầu kiểm kê: không cho đổi** phân loại (thống nhất cách khóa các điều kiện phạm vi hiện có).
- Form xem lại/sửa lịch đã lưu hiển thị giá trị phân loại đã chọn.

### 3.5. Hiển thị trên danh sách lịch kiểm kê

- Trên **danh sách lịch kiểm kê chi tiết** và **danh sách kiểm kê số lượng** hiển thị thêm cột **"Phân loại tài sản"** để người dùng rà soát phạm vi từng lịch (đặt cạnh cột "Nhóm tài sản"/"Loại tài sản" hiện có).
- **Xuất khẩu Excel** danh sách lịch bao gồm cột này theo cấu hình hiển thị.

### 3.6. Phạm vi ảnh hưởng

**Bị ảnh hưởng (cập nhật theo):**

- Nạp dữ liệu vào lịch: nạp lần đầu + cập nhật dữ liệu mới nhất (cả kiểm kê theo mã và theo số lượng).
- Kiểm tra trùng lịch: quy tắc mới theo phân loại (mục 3.3).
- Danh sách lịch kiểm kê (2 danh sách) + xuất khẩu Excel: cột hiển thị mới.
- Form xem lại/sửa lịch đã lưu: hiển thị + khóa theo trạng thái.
- **Nhân bản lịch kiểm kê:** bản sao giữ nguyên phân loại đã chọn.
- **Lịch định kỳ:** kỳ tiếp theo sinh ra kế thừa phân loại đã chọn.
- **Nhập khẩu lịch kiểm kê:** template phải có cột Phân loại tài sản.
- **Hoàn thành kiểm kê + tự ghi số liệu chưa kiểm kê** (tick opt-in): logic không đổi, chỉ tự ghi cho tài sản thuộc phân loại đã chọn.

**Không thay đổi:**

- Thực hiện kiểm kê trên Web/Mobile (làm theo dữ liệu lịch đã lọc).
- **Tài sản ngoài danh sách:** khi kiểm kê quét thấy tài sản không thuộc lịch (kể cả khác phân loại) → vẫn ghi nhận "tài sản ngoài danh sách" như hiện tại (giữ hành vi phát hiện thừa).
- Xử lý chênh lệch, biên bản xử lý chênh lệch, tổng hợp kiểm kê, biên bản kiểm kê in.
- Đồng bộ AMIS Kế toán.
- Kiểm kê lại, hủy/xóa lịch kiểm kê.
- Phân quyền kiểm kê.
- Kiểm kê vật tư / linh kiện (module riêng).
