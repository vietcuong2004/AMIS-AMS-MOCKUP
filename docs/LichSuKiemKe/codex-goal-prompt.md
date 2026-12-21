# GOAL PROMPT — Nhật ký thao tác kiểm kê chi tiết tài sản (ASSET-5699)
## 1. GOAL

Xây dựng tính năng **"Nhật ký thao tác kiểm kê"**: ghi nhận append-only mọi thao tác lên kết quả kiểm kê chi tiết tài sản (ai thao tác, lúc nào, từ kênh nào, đổi trường gì, giá trị cũ → mới) và màn hình xem log để DA/KH truy vết hiện tượng "tài sản chưa kiểm kê tự có kết quả".

**Bối cảnh sự cố (để hiểu requirement, không phải để sửa bug):** khi nhấn "Hoàn thành kiểm kê" với tùy chọn "Ghi nhận ngay số liệu thực tế bằng số liệu sổ sách" (PBI 682184), hệ thống copy số liệu sổ sách cho mọi dòng chưa kiểm kê và gán trên tài khoản người nhấn — KH không truy vết được vì không có log mức dòng tài sản.

## 2. SCOPE

**Phase 1 — LÀM:**
- Kiểm kê **chi tiết theo mã** (`Audit.IsByQuantity = false`, bảng `AuditDetailByDetail`).
- Log các thao tác **ghi/sửa**: nhập/sửa kết quả trên web (`update-audit-asset`), submit kết quả mobile, import kết quả, hoàn thành kiểm kê (kèm tự khớp sổ sách), hủy kiểm kê, kiểm kê lại.
- Hiển thị log trên **Web**.

**Phase 1 — KHÔNG LÀM:**
- Kiểm kê theo số lượng, kiểm kê linh kiện/CCDC (Phase 2).
- Log thao tác xem/đọc (chỉ log ghi/sửa).
- Xem log trên mobile.
- Popup chi tiết 1 bản ghi (expand inline trong grid là đủ).
- Sửa/xóa log — log **append-only, không có UI xóa**.

## 3. DATA MODEL (Backend)

### 3.1. Bảng mới `AuditAssetLog` (Customer DB, append-only)

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `AuditAssetLogID` | bigint PK auto | |
| `AuditID` | int, index | FK `Audit` |
| `AuditDetailID` | bigint, index | FK `AuditDetailByDetail` |
| `AssetID` | int, index | |
| `AssetCode` | varchar(50) | **Snapshot** mã TS lúc thao tác (TS có thể bị sửa sau) |
| `AssetName` | nvarchar(250) | Snapshot |
| `SerialNumber` | varchar(100) | Snapshot, nullable |
| `Action` | int | Enum `AuditLogActionEnum` (mục 3.2) |
| `Source` | int | Enum `AuditLogSourceEnum`: Web=0, Mobile=1, System=2, Import=3 |
| `UserID` | int + `UserName` varchar(100) | **Tài khoản đăng nhập** — ticket yêu cầu rõ "từ tk nào" |
| `EmployeeID` | int + `EmployeeName` nvarchar(150) | Nhân viên thực hiện (mobile submit có sẵn EmployeeID) |
| `ActionDate` | datetime(3) | Thời gian server nhận thao tác — **cột sort chính** |
| `ClientDate` | datetime(3) NULL | Thời gian trên thiết bị mobile (offline) — nullable |
| `OldValues` | json/text NULL | JSON giá trị cũ các trường Thực tế (mục 3.3) |
| `NewValues` | json/text NULL | JSON giá trị mới |
| `IsSummary` | bit + `AffectedAssetCount` int NULL | Dòng tổng hợp hệ thống (VD: "tự khớp sổ sách cho 5 tài sản") |
| `Note` | nvarchar(500) NULL | Ghi chú phát sinh (lý do hủy, tên file import...) |
| `CreatedDate`, `CreatedBy`, `ModifiedBy`, `ModifiedDate` | chuẩn dự án | |

**Quy tắc:**
- 1 lần lưu (1 request) trên 1 dòng kiểm kê = **1 bản ghi log gộp** chứa mọi trường đổi trong `OldValues`/`NewValues` — KHÔNG tách từng trường thành từng bản ghi.
- Thao tác hệ thống tác động nhiều dòng (auto-fill khi hoàn thành, import) = **1 dòng summary** (`IsSummary=1`, `AffectedAssetCount=N`) **+ N dòng chi tiết** liên quan (để expand và filter theo tài sản).
- Log KHÔNG xóa khi xóa đợt kiểm kê (giữ audit trail; xóa đợt cascade 8 bảng hiện có KHÔNG đụng bảng này).
- Mọi thay đổi DB phải có **file changelog SQL idempotent** trong `MISA.AMIS.AMS.ChangeLog/` theo đúng format repo (đọc `MISA.AMIS.AMS.ChangeLog/CLAUDE.md`) — tạo TRƯỚC khi viết code.

### 3.2. Enum `AuditLogActionEnum` (Shared/Constant)

| Giá trị | Tên | Hiển thị |
|---|---|---|
| 1 | `CheckAsset` | Kiểm kê tài sản (lần đầu có kết quả) |
| 2 | `EditCheckAsset` | Sửa kết quả kiểm kê |
| 3 | `AutoFillOnComplete` | Tự khớp sổ sách khi hoàn thành (hệ thống) |
| 4 | `ImportResult` | Import kết quả kiểm kê |
| 5 | `CompleteAudit` | Hoàn thành kiểm kê |
| 6 | `CancelAudit` | Hủy kiểm kê (kèm `Note` = lý do) |
| 7 | `ReAudit` | Kiểm kê lại |
| 8 | `ResetResult` | Xóa kết quả về chưa kiểm kê (nếu có thao tác này) |

⚠️ Verify giá trị enum chưa bị chiếm trước khi thêm (pattern R54: dự đoán 32 nhưng thực tế 33).

### 3.3. Các trường trong `OldValues`/`NewValues` (JSON structured — KHÔNG interpolate text)

Đúng bộ cột "Thực tế" của `AuditDetailByDetail`:

```
QuantityReal            — Số lượng thực tế
QuantityNotUsedReal     — Chưa sử dụng
QuantityGoodReal        — Sử dụng tốt
QuantityBrokenRepairReal — Hỏng cần sửa
QuantityLiquidationReal — Hỏng cần thanh lý
LocationReal            — Vị trí thực tế (lưu cả ID + Code + Name)
AllocationTypeReal      — Đối tượng sử dụng
EmployeeReal            — Nhân viên sử dụng (ID + Code + Name)
OrganizationUnitReal    — Đơn vị sử dụng (ID + Code + Name)
RepresentativeReal      — Người đại diện (ID + Code + Name)
NoteReal                — Ghi chú
StatusAudit             — tình trạng kiểm kê (false→true)
```

Chỉ ghi vào JSON những trường **thực sự thay đổi** (old ≠ new).

### 3.4. Điểm chèn ghi log (Backend)

| Nơi | Ghi gì |
|---|---|
| Service `update-audit-asset` (web sửa tay từng dòng) | `CheckAsset` hoặc `EditCheckAsset`, Source=Web |
| Mobile.Api endpoint submit kết quả kiểm kê (API 17 — `AssetEmployee/audit-sessions/{AuditID}/submit`) | `CheckAsset`/`EditCheckAsset`, Source=Mobile, `ClientDate` = thời gian trên thiết bị nếu có |
| `CompleteAuditAsync` — nhánh tick "ghi nhận theo sổ sách" | 1 dòng summary `AutoFillOnComplete` (Source=System, IsSummary=1, AffectedAssetCount=N) + N dòng chi tiết; và 1 dòng `CompleteAudit` (ai bấm hoàn thành, lúc nào) |
| Import kết quả (`import-result-audit`) | `ImportResult`, Source=Import, summary + chi tiết |
| `CancelAuditByAuditID` | `CancelAudit` + Note=lý do |
| HandleAfterReAudit | `ReAudit` |

Ghi log **cùng transaction** với thao tác chính. Theo rule dự án: audit log ghi JSON structured, không tự build chuỗi text hiển thị trong DB.

### 3.5. API + SP

- SP mới `Proc_GetAuditAssetLogPaging` (SqlView + đồng bộ 3 project Business/Export/Mobile theo pattern repo): params `v_AuditID`, `v_FromDate`, `v_ToDate`, `v_EmployeeIDs`, `v_Source`, `v_Action`, `v_Search` (mã/tên TS), paging chuẩn `skip/take/sort/filter/columns`.
- Controller + Service mới: `AuditAssetLogController` / `IAuditAssetLogService` — endpoint `POST /AuditAssetLog/get-log` (paging theo pattern repo) + `POST /AuditAssetLog/get-log-export` (export theo bộ lọc + cột hiển thị).
- SP combobox người thao tác: distinct Employee trong log của đợt.

## 4. FRONTEND — CÁC MÀN HÌNH

### 4.0. Sơ đồ vị trí (ngữ cảnh)

```
Menu trái AMIS Tài sản
└─ Phân hệ "Kiểm kê"
   ├─ Danh sách lịch kiểm kê (views/audit/AuditList.vue)
   │    └─ Click 1 phiếu:
   │         ├─ Đang kiểm kê  → popup Nhập liệu kiểm kê (DoingAudit.vue)   ← M0a
   │         └─ Đã hoàn thành → tab "Đã kiểm kê" (DoneAudit.vue)           ← M0b
   ├─ Tổng hợp kiểm kê (AuditSummary*.vue)                                  ← M0c (P2)
   └─ Xử lý chênh lệch (HandleDiffAuditDetail*.vue)                         ← không đụng
```

### 4.1. M0a — Button trên popup "Nhập liệu kiểm kê" (SỬA màn có sẵn)

- **File:** `src/views/audit/DoingAudit.vue` (cùng component cho kế toán kiểm kê và nhân viên tự kiểm kê).
- **Vị trí:** thanh công cụ phía trên grid, cùng nhóm button tiện ích (Nạp, Xuất khẩu, Hoàn thành kiểm kê...).
- **Thêm:** button **"Nhật ký thao tác"** + icon lịch sử (icon `history`/`clock` trong bộ icon dự án).
- **Bấm** → điều hướng sang trang M1 với `AuditID` của đợt đang mở (giữ state popup: quay lại vẫn còn dữ liệu đang nhập — dùng route con/popup overlay theo pattern "Nhật ký vận hành của lái xe" PBI 644432).
- **Phân quyền:** chỉ hiển thị khi user là **Leader đợt** hoặc **ADMIN.QLTS**; member thường không thấy (ẩn hoàn toàn, không disable).

### 4.2. M0b — Button trên tab "Đã kiểm kê" (SỬA màn có sẵn) — **bắt buộc, quan trọng nhất**

- **File:** `src/views/audit/DoneAudit.vue` (tab "Đã kiểm kê" của phiếu đã hoàn thành).
- **Vì sao bắt buộc:** sự cố ASSET-5699 là đợt **ĐÃ hoàn thành** — đây là lúc cần truy vết nhất.
- **Vị trí:** thanh công cụ tab, cùng vị trí tương đối như M0a (nhất quán).
- **Bấm** → mở trang M1. Phân quyền như M0a.

### 4.3. M0c — Màn "Tổng hợp kiểm kê" (SỬA màn có sẵn — P2, làm sau)

- **File:** `src/views/audit/AuditSummary*.vue` (`AuditSummaryDetail.vue`).
- **Vị trí:** tại dòng tổng hợp mỗi đợt, thêm action **"Nhật ký thao tác"** trong nhóm action của dòng.
- **Bấm** → mở M1 với `AuditID` của dòng đó.

### 4.4. M1 — Màn "Nhật ký thao tác kiểm kê" (MÀN MỚI — màn chính)

- **File mới:** `src/views/audit/AuditOperationLog.vue` + API trong `AuditAPI.js` (`getAuditOperationLog`) + route mới (VD `/audit/operation-log/:auditId`).
- **Pattern tham chiếu:** trang "Nhật ký vận hành của lái xe" (PBI 644432 US7) — trang con có nút **Quay lại**, bộ lọc, grid phân trang, Xuất khẩu.

#### 4.4.1. Bố cục

```
← Quay lại   Nhật ký thao tác — Đợt kiểm kê: Kiểm kê TS tại VP Hà Nội (đến 07/12/2026)
──────────────────────────────────────────────────────────────────────────────
[Thời gian ▾]  [Người thao tác ▾]  [Nguồn ▾]  [Tìm mã/tên tài sản...]
                                              [Nạp]  [Xuất khẩu]
──────────────────────────────────────────────────────────────────────────────
Grid phân trang (mặc định 20 dòng/page, sort Thời gian GIẢM DẦN)
```

#### 4.4.2. Cột grid — trường thông tin & cách hiển thị

| # | Cột | Dữ liệu | Cách hiển thị |
|---|---|---|---|
| 1 | **Thời gian** | `ActionDate` | `dd/MM/yyyy HH:mm:ss`; tooltip hiện `ClientDate` nếu khác (mobile offline) |
| 2 | **Người thao tác** | `EmployeeName` + `UserName` | Tên nhân viên; tooltip/secondary line hiện **tài khoản** (`UserName`) — ticket đòi "từ tk nào" |
| 3 | **Nguồn** | `Source` | **Badge 4 giá trị:** Web / Mobile / Import / Hệ thống (màu theo design system, VD Hệ thống = xám, Mobile = xanh) |
| 4 | **Hành động** | `Action` | Nhãn enum mục 3.2 |
| 5 | **Mã tài sản** | `AssetCode` | **Hyperlink** → mở form chi tiết tài sản (drilldown chuẩn dự án); dòng summary hệ thống hiển thị `(N tài sản)` + nút **▸ expand** |
| 6 | **Tên tài sản** | `AssetName` | Text thường |
| 7 | **Chi tiết thay đổi** | `OldValues`/`NewValues` | Mỗi dòng: `Tên trường: giá trị cũ → giá trị mới`; **giới hạn 2 dòng** + "Xem thêm" expand toàn bộ; giá trị cũ màu xám, giá trị mới đậm |
| 8 | **Ghi chú** | `Note` | Text thường, rỗng thì để trống |

#### 4.4.3. Bộ lọc

| Bộ lọc | Dữ liệu | Mặc định |
|---|---|---|
| Thời gian | Date-range, chọn nhanh Hôm nay/Tuần này/Tháng này/Tùy chọn | **Khoảng thời gian của đợt kiểm kê** |
| Người thao tác | Combobox multi — distinct người đã thao tác trong đợt | Tất cả |
| Nguồn | Multi: Web/Mobile/Import/Hệ thống | Tất cả |
| Tìm kiếm | Ô search theo mã + tên tài sản | — |

Nút **Nạp** (reload theo filter), nút **Xuất khẩu** (Excel theo bộ lọc + cột đang hiển thị — để DA có bằng chứng gửi KH).

#### 4.4.4. Dòng expand "Hệ thống" (M1-1 — điểm giải thích trực tiếp hiện tượng "tự nhảy kết quả")

Dòng summary (`IsSummary=1`, VD "Hoàn thành kiểm kê — tự khớp sổ sách cho 5 dòng chưa kiểm kê"):
- Bấm **▸** → expand inline hiển thị sub-grid danh sách N tài sản bị ảnh hưởng: `AssetCode` (hyperlink), `AssetName`, các trường đã đổi (old → new).
- KHÔNG làm popup riêng.

#### 4.4.5. Trạng thái UI

| Trạng thái | Hiển thị |
|---|---|
| Trống | "Đợt kiểm kê chưa có thao tác nào được ghi nhận" (empty state chuẩn) |
| Không quyền | Button M0a/M0b **ẩn hoàn toàn** (không disable) |
| Loading | Skeleton grid chuẩn |
| Dòng dài | Cột Chi tiết thay đổi clamp 2 dòng + "Xem thêm" |

#### 4.4.6. i18n

Toàn bộ label dùng resource i18n theo quy tắc repo (module audit hiện có) — KHÔNG hardcode text tiếng Việt. Key đề xuất: `i18nAudit.OperationLog.*`.

## 5. LUỒNG BẤM TỪNG BƯỚC (user journey — dùng để test)

### Journey A — DA/HCTH truy vết sự cố (kịch bản ticket)
1. Menu trái → phân hệ **Kiểm kê** → danh sách lịch kiểm kê.
2. Click phiếu kiểm kê trạng thái **"Đã hoàn thành"** → mở tab "Đã kiểm kê" (DoneAudit).
3. Bấm button **"Nhật ký thao tác"** trên thanh công cụ → mở trang M1.
4. Lọc **Nguồn = "Hệ thống"** (hoặc search mã 1 tài sản KH phản ánh).
5. Đọc dòng "Hoàn thành — tự khớp sổ sách cho N dòng" → thấy ai bấm, tài khoản nào, lúc mấy giờ.
6. Bấm **▸ expand** → xem danh sách N tài sản bị ảnh hưởng.
7. Bấm **Xuất khẩu** → Excel gửi khách hàng.

### Journey B — Leader theo dõi tiến độ (đang kiểm kê)
1. Danh sách lịch kiểm kê → click phiếu **"Đang kiểm kê"** → popup Nhập liệu kiểm kê (DoingAudit).
2. Bấm **"Nhật ký thao tác"** → M1.
3. Xem ai đã quét/nhập gì, lúc nào, từ mobile hay web → phát hiện nhập sai sớm.

### Journey C — Từ Tổng hợp kiểm kê (P2)
1. Phân hệ Kiểm kê → **Tổng hợp kiểm kê**.
2. Tại dòng của 1 đợt → bấm action **"Nhật ký thao tác"** → M1 của đợt đó.

## 6. QUY TẮC DỰ ÁN PHẢI TUÂN THỦ (tóm tắt — chi tiết đọc CLAUDE.md repo tương ứng)

1. **Changelog SQL bắt buộc** trong `MISA.AMIS.AMS.ChangeLog/` trước khi code — idempotent, đúng naming convention.
2. **i18n bắt buộc** — không hardcode text hiển thị.
3. **Naming convention FE/BE** theo CLAUDE.md repo; component dùng thư viện `@misa/ui-control` (ms-*) — KHÔNG tự viết control trừ khi chưa có.
4. Dialog/confirm dùng `messageBox.*`, không dùng `window.confirm`.
5. Audit log JSON structured, không xóa được.
6. SP mới phải đồng bộ đủ các project SqlView theo cấu trúc repo (Business/Export/Mobile).
7. Grid phân trang chuẩn dự án; Summary tính ở backend nếu cần (FE chỉ thấy 1 page).

## 7. ACCEPTANCE CRITERIA

1. Sửa kết quả kiểm kê 1 tài sản trên web → log có 1 bản ghi: đúng tài khoản + thời gian + Source=Web + các trường old→new khớp.
2. Submit kết quả từ mobile → log Source=Mobile, có ClientDate.
3. Hoàn thành đợt CÓ tick "ghi nhận theo sổ sách" → log 1 dòng summary `AutoFillOnComplete` (N dòng) + N dòng chi tiết + 1 dòng `CompleteAudit`.
4. Hoàn thành KHÔNG tick → chỉ dòng `CompleteAudit`.
5. Import kết quả → log `ImportResult` summary + chi tiết.
6. Hủy kiểm kê → log `CancelAudit` kèm lý do.
7. Vào M1 từ cả 3 điểm M0a/M0b/M0c đều mở đúng log của đợt.
8. Lọc theo từng bộ lọc + search mã/tên TS hoạt động; sort thời gian giảm dần.
9. Expand dòng hệ thống ra đúng N tài sản; mã TS bấm vào mở chi tiết tài sản.
10. Xuất khẩu Excel đúng bộ lọc + cột hiển thị.
11. Leader/ADMIN.QLTS thấy đủ; member thường không thấy button; log không thể xóa từ UI.
12. Empty state, loading, i18n (VN+EN), không console error.
