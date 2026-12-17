# AMIS Tài sản Mockup

Bản demo mô phỏng các màn hình của AMIS Tài sản, từ tổng quan và hướng dẫn ban đầu đến quản lý danh mục tài sản, đặt xe và điều phối chuyến đi. Dự án dùng React, TypeScript và Vite cho giao diện, cùng Node.js cho API khi chạy trên máy.

**[Mở bản demo trên Vercel](https://amis-ams-mockup.vercel.app/)**

## Các màn hình chính

| Màn hình | Có thể thử |
|---|---|
| [Tổng quan](https://amis-ams-mockup.vercel.app/ams/overview) | Xem chỉ số, biểu đồ và quy trình quản lý tài sản. |
| [Bắt đầu sử dụng](https://amis-ams-mockup.vercel.app/ams/self-study) | Xem hướng dẫn theo 5 bước, từ thiết lập ban đầu đến tạo tài sản. Mở video hoặc bài viết và đánh dấu tiến độ. |
| [Tất cả tài sản](https://amis-ams-mockup.vercel.app/ams/asset) | Tìm kiếm, lọc danh sách và thử thêm tài sản bằng nhập liệu thủ công, tạo hàng loạt theo mã hoặc mô phỏng trích xuất bằng AI. |
| [Loại tài sản](https://amis-ams-mockup.vercel.app/ams/asset-type) và [Vị trí tài sản](https://amis-ams-mockup.vercel.app/ams/location-dictionary) | Khai báo danh mục loại tài sản và thiết lập cây vị trí. |
| [Phân xe](https://amis-ams-mockup.vercel.app/ams/car-management/car-assignment) và [Danh sách xe](https://amis-ams-mockup.vercel.app/ams/car-management/car-list) | Xem lịch ngày, tuần, tháng, lọc theo xe hoặc trạng thái và tạo yêu cầu đặt xe. |
| [Chờ điều phối](https://amis-ams-mockup.vercel.app/ams/car-management/car-assignment/dispatch) | Thử tiếp nhận, phê duyệt, phân xe, bàn giao và trả xe theo các vai trò mẫu. Luồng 4A dùng xe công ty. Luồng 4B hỗ trợ xe công cộng hoặc đề nghị thuê xe dịch vụ. |
| [Quy trình đặt xe](https://amis-ams-mockup.vercel.app/ams/settings/booking-workflow) | Xem và thử chỉnh biểu mẫu, các bước và chức năng của quy trình đi xe công ty hoặc bộ phận tự túc phương tiện. |

## Chạy trên máy

Dùng Node.js 22.12 trở lên.

```bash
npm ci
npm run dev
```

Mở [trang Tổng quan](http://127.0.0.1:3000/ams/overview). Có thể đổi cổng qua biến môi trường `PORT`.

| Lệnh | Công dụng |
|---|---|
| `npm test` | Chạy kiểm thử API cho các luồng đặt xe. |
| `npm run build` | Kiểm tra kiểu TypeScript và tạo bản build dùng API Node.js. |
| `npm start` | Phục vụ bản build từ `dist/` và chạy API Node.js. |
| `npm run build:demo` | Tạo bản demo tĩnh dùng cho Vercel. |

## Dữ liệu và triển khai

- **Vercel** chạy `npm run build:demo` theo [vercel.json](vercel.json). Đơn đặt xe và ảnh đính kèm được lưu trong IndexedDB của từng trình duyệt.
- **Bản Node.js** khởi tạo chuyến đi mẫu và lưu đơn trong `data/bookings.json`. Dùng `FLEET_DATA_FILE` để đổi đường dẫn lưu. Lịch dùng múi giờ Việt Nam.
- Tiến độ hướng dẫn và cấu hình quy trình được lưu trên từng trình duyệt. Các vai trò đặt xe dùng dữ liệu mẫu. Đăng nhập và phân quyền AMIS nằm ngoài phạm vi bản demo.

## Cấu trúc mã nguồn

- [`src/app/`](src/app/) chứa điểm khởi chạy, khung giao diện và CSS toàn ứng dụng.
- [`src/pages/`](src/pages/) tổ chức theo đường dẫn sau `/ams/`. Mỗi màn hình có một `page.tsx`.
- [`src/pages/car-management/car-assignment/booking/`](src/pages/car-management/car-assignment/booking/) chứa biểu mẫu và logic đặt xe dùng chung cho Phân xe và Danh sách xe.
- [`server/`](server/) chứa API và nghiệp vụ đặt xe. [`test/`](test/) chứa kiểm thử API.
