export const onboardingSteps = [
    {
        id: 'step-1',
        order: 1,
        title: 'Bước 1: Thiết lập ban đầu',
        rationale: 'Đồng bộ dữ liệu nền từ AMIS (Cơ cấu tổ chức, Thành viên, Vị trí công việc) và phân quyền người dùng vào AMIS Tài sản.',
        lessons: [
            {
                id: 'lesson-0-1',
                stepId: 'step-1',
                title: 'Thiết lập cơ cấu tổ chức',
                contentType: 'guide',
                readTimeMinutes: 3,
                duration: null,
                description: 'Thiết lập Cơ cấu tổ chức trên AMIS Hệ thống, đồng bộ sang AMIS Tài sản và chọn Đơn vị quản lý tài sản.',
                routeKey: 'ORG_UNIT',
                routeLabel: 'AMIS Hệ thống → Cơ cấu tổ chức',
                routePath: 'https://amisapp.misa.vn/system/category/organization',
                externalUrl: 'https://amisapp.misa.vn/system/category/organization',
                helpUrl: 'https://helpamis.misa.vn/ac/quan-ly-thong-tin-doanh-nghiep/',
                videoUrl: 'https://www.youtube.com/embed/l6s4kz87yvE',
                thumbnailUrl: 'https://i.ytimg.com/vi/l6s4kz87yvE/mqdefault.jpg',
                thumbnailVariant: 'setup',
                autoCompleteHint: 'Đã đồng bộ Cơ cấu tổ chức và đặt Đơn vị quản lý tài sản',
                guide: {
                    objective: 'Kiểm tra/đồng bộ dữ liệu nền từ AMIS (Cơ cấu tổ chức, Thành viên, Vị trí công việc) và xác lập đơn vị quản lý tài sản — bắt buộc trước khi khai báo danh mục/tạo tài sản.',
                    prerequisites: [
                        'Đã đăng nhập bằng tài khoản quản trị',
                        'AMIS platform đã có sẵn dữ liệu tổ chức/nhân sự'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Menu trái → Hệ thống → Cơ cấu tổ chức (/ams/organization-unit-dictionary)',
                            detail: 'Màn dạng cây hiển thị danh sách đơn vị từ AMIS.'
                        },
                        {
                            order: 2,
                            action: 'Bấm Đồng bộ từ AMIS',
                            detail: 'Cập nhật danh sách đơn vị từ AMIS.'
                        },
                        {
                            order: 3,
                            action: 'Bấm Phân cấp quản lý tài sản → tick đơn vị → bấm Đặt làm đơn vị quản lý',
                            sample: 'Công ty Cổ phần An Phát'
                        },
                        {
                            order: 4,
                            action: 'Menu trái → Hệ thống → Thành viên → bấm Đồng bộ từ AMIS',
                            detail: 'Đồng bộ danh sách nhân viên từ AMIS hệ thống.'
                        },
                        {
                            order: 5,
                            action: 'Menu trái → Hệ thống → Vị trí công việc → bấm Đồng bộ từ AMIS',
                            detail: 'Đồng bộ danh mục vị trí công việc từ AMIS.'
                        }
                    ],
                    expectedResult: 'Cơ cấu tổ chức đã đồng bộ, có ít nhất 1 đơn vị quản lý tài sản; Thành viên và Vị trí công việc hiển thị dữ liệu từ AMIS.',
                    commonIssues: [
                        'Cơ cấu tổ chức / Thành viên / Vị trí công việc chỉ đồng bộ từ AMIS (không có nút Thêm mới).'
                    ],
                    tips: [
                        'Chưa đặt đơn vị quản lý tài sản → khi tạo tài sản sẽ không chọn được Đơn vị quản lý.'
                    ]
                }
            },
            {
                id: 'lesson-0-2',
                stepId: 'step-1',
                title: 'Thêm người dùng vào hệ thống',
                contentType: 'guide',
                readTimeMinutes: 2,
                duration: null,
                description: 'Thêm thành viên/người dùng mới vào hệ thống MISA AMIS trước khi cấp quyền sử dụng ứng dụng.',
                routeKey: 'USER_MANAGEMENT',
                routeLabel: 'AMIS Hệ thống → Thành viên',
                routePath: 'https://amisapp.misa.vn/system/category/member?tab=1',
                externalUrl: 'https://amisapp.misa.vn/system/category/member?tab=1',
                helpUrl: 'https://helpamis.misa.vn/kb/them-thanh-vien-vao-he-thong/',
                videoUrl: '',
                thumbnailVariant: 'users',
                autoCompleteHint: 'Đã thêm người dùng vào hệ thống AMIS',
                guide: {
                    objective: 'Thêm tài khoản thành viên/người dùng vào hệ thống MISA AMIS để đồng bộ sang AMIS Tài sản.',
                    prerequisites: [
                        'Đã thiết lập Cơ cấu tổ chức (Video 1)',
                        'Có quyền Quản trị hệ thống AMIS'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Mở AMIS Hệ thống → Danh mục → Thành viên (https://amisapp.misa.vn/system/category/member?tab=1)'
                        },
                        {
                            order: 2,
                            action: 'Bấm Thêm thành viên và nhập thông tin nhân viên (Họ tên, Email, Đơn vị công tác, Vị trí công việc)'
                        },
                        {
                            order: 3,
                            action: 'Bấm Lưu để thêm thành viên vào hệ thống và kích hoạt tài khoản'
                        }
                    ],
                    expectedResult: 'Người dùng xuất hiện trong danh sách Thành viên trên AMIS Hệ thống và sẵn sàng được phân quyền ứng dụng.',
                    commonIssues: [
                        'Email đã tồn tại hoặc chưa chọn đơn vị công tác → kiểm tra lại thông tin trước khi lưu.'
                    ],
                    tips: [
                        'Có thể nhập khẩu hàng loạt thành viên từ Excel nếu công ty có nhiều nhân sự.'
                    ]
                }
            },
            {
                id: 'lesson-0-3',
                stepId: 'step-1',
                title: 'Phân quyền vào ứng dụng AMIS Tài sản',
                contentType: 'guide',
                readTimeMinutes: 3,
                duration: null,
                description: 'Cấp quyền truy cập ứng dụng AMIS Tài sản, gán Vai trò và phạm vi dữ liệu cho từng người dùng.',
                routeKey: 'USER_MANAGEMENT',
                routeLabel: 'AMIS Hệ thống → Phân quyền ứng dụng',
                routePath: 'https://amisapp.misa.vn/system/permission/amis/tenant-apps',
                externalUrl: 'https://amisapp.misa.vn/system/permission/amis/tenant-apps',
                helpUrl: 'https://helpamis.misa.vn/kb/them-nguoi-dung-vao-nhom-hoac-ung-dung/',
                videoUrl: '',
                thumbnailVariant: 'setup',
                autoCompleteHint: 'Đã phân quyền người dùng vào ứng dụng AMIS Tài sản',
                guide: {
                    objective: 'Cấp quyền truy cập vào ứng dụng AMIS Tài sản và gán Vai trò + Quyền truy cập dữ liệu cho người dùng.',
                    prerequisites: [
                        'Đã thêm người dùng vào hệ thống (Video 2)'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Mở AMIS Hệ thống → Phân quyền ứng dụng (https://amisapp.misa.vn/system/permission/amis/tenant-apps)'
                        },
                        {
                            order: 2,
                            action: 'Chọn ứng dụng AMIS Tài sản và thêm người dùng được phép truy cập'
                        },
                        {
                            order: 3,
                            action: 'Gán Vai trò (VD: ADMIN.QLTS, HR_ASSET) và phạm vi đơn vị quản lý dữ liệu'
                        },
                        {
                            order: 4,
                            action: 'Bấm Lưu / Đồng ý để áp dụng phân quyền'
                        }
                    ],
                    expectedResult: 'Người dùng đăng nhập được vào AMIS Tài sản với đúng vai trò và phạm vi dữ liệu được phân quyền.',
                    commonIssues: [
                        'Người dùng chưa nhìn thấy ứng dụng AMIS Tài sản → kiểm tra lại đã cấp quyền ứng dụng và vai trò chưa.'
                    ],
                    tips: [
                        'Có thể phân quyền nhanh nhiều người vào cùng một vai trò hoặc giới hạn theo Nhóm tài sản trong AMIS Tài sản.'
                    ]
                }
            }
        ]
    },
    {
        id: 'step-2',
        order: 2,
        title: 'Bước 2: Khai báo Nhóm tài sản',
        rationale: 'Loại tài sản bắt buộc thuộc một Nhóm tài sản — phải tạo nhóm trước.',
        lessons: [
            {
                id: 'lesson-1-1',
                stepId: 'step-2',
                title: 'Khai báo nhóm tài sản',
                contentType: 'guide',
                readTimeMinutes: 2,
                duration: null,
                description: 'Tạo Nhóm tài sản để phân loại; mỗi Loại tài sản sau này thuộc một nhóm.',
                routeKey: 'ASSET_CATEGORY',
                routeLabel: 'Tài sản → Nhóm tài sản',
                routePath: 'https://amisapp.misa.vn/ams/asset-category',
                externalUrl: 'https://amisapp.misa.vn/ams/asset-category',
                helpUrl: 'https://helpamis.misa.vn/amis-ams/kb/khai-bao-nhom-tai-san',
                videoUrl: '',
                thumbnailVariant: 'group',
                autoCompleteHint: 'Đã có ít nhất 1 Nhóm tài sản',
                guide: {
                    objective: 'Tạo Nhóm tài sản để phân loại tài sản. Mỗi Loại tài sản (Bài 2) bắt buộc thuộc một Nhóm tài sản, nên phải làm bước này trước.',
                    prerequisites: [
                        'Đã đăng nhập',
                        'Có quyền thêm danh mục'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Menu trái → Tài sản → Nhóm tài sản (URL /asset-category)',
                            detail: 'Mở danh sách Nhóm tài sản; thanh công cụ có Nạp, Lọc, Xuất khẩu, Thiết lập.'
                        },
                        {
                            order: 2,
                            action: 'Bấm nút Thêm nhóm tài sản',
                            detail: 'Mở popup Thêm mới nhóm tài sản.'
                        },
                        {
                            order: 3,
                            action: 'Nhập Tên nhóm tài sản (bắt buộc *)',
                            sample: 'Thiết bị văn phòng'
                        },
                        {
                            order: 4,
                            action: 'Nhập Mã nhóm tài sản (bắt buộc *)',
                            detail: 'Mã không được trùng.',
                            sample: 'TBVP'
                        },
                        {
                            order: 5,
                            action: 'Chọn Thuộc nhóm (combobox cây Mã – Tên)',
                            detail: 'Bỏ trống nếu là nhóm gốc.',
                            sample: 'để trống'
                        },
                        {
                            order: 6,
                            action: 'Bấm Lưu',
                            detail: 'Popup đóng, dòng mới hiện trong danh sách. (Hoặc Lưu và thêm mới để nhập tiếp.)'
                        },
                        {
                            order: 7,
                            action: 'Lặp lại bước 2–6 cho các nhóm khác',
                            sample: 'Máy móc thiết bị, Phương tiện, Công cụ dụng cụ'
                        }
                    ],
                    expectedResult: 'Danh sách Nhóm tài sản có cột Mã nhóm tài sản / Tên nhóm tài sản / Thuộc nhóm / Trạng thái, xuất hiện ≥ 1 dòng vừa tạo.',
                    commonIssues: [
                        'Bỏ trống Tên nhóm tài sản hoặc Mã nhóm tài sản → popup báo lỗi "…không được để trống" và giữ nguyên popup.'
                    ],
                    tips: [
                        'Muốn sửa/xóa: dùng nút Sửa / Xóa ở từng dòng; xóa mở hộp thoại xác nhận Có / Không.',
                        'Đặt tên nhóm theo cách bạn muốn xem thống kê sau này.'
                    ]
                }
            }
        ]
    },
    {
        id: 'step-3',
        order: 3,
        title: 'Bước 3: Khai báo Loại tài sản',
        rationale: 'Loại tài sản bắt buộc chọn Nhóm tài sản đã tạo ở Bước 2.',
        lessons: [
            {
                id: 'lesson-2-1',
                stepId: 'step-3',
                title: 'Khai báo loại tài sản',
                contentType: 'guide',
                readTimeMinutes: 2,
                duration: null,
                description: 'Tạo Loại tài sản (Laptop, Máy in...) và gắn vào Nhóm tài sản.',
                routeKey: 'ASSET_TYPE',
                routeLabel: 'Hệ thống → Loại tài sản',
                routePath: 'https://misajsc.amis.vn/ams/asset-type',
                externalUrl: 'https://misajsc.amis.vn/ams/asset-type',
                helpUrl: 'https://helpamis.misa.vn/amis-ams/kb/khai-bao-loai-tai-san',
                videoUrl: '',
                thumbnailVariant: 'type',
                autoCompleteHint: 'Đã có ít nhất 1 Loại tài sản',
                guide: {
                    objective: 'Tạo Loại tài sản (ví dụ Laptop, Máy in). Mỗi loại bắt buộc chọn Nhóm tài sản đã tạo ở Bài 1.',
                    prerequisites: [
                        'Đã có ít nhất 1 Nhóm tài sản (Bài 1)'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Menu trái → Hệ thống → Loại tài sản (URL /ams/asset-type)',
                            detail: 'Mở danh sách Loại tài sản; ô tìm kiếm "Nhập mã, tên loại tài sản để tìm kiếm".'
                        },
                        {
                            order: 2,
                            action: 'Bấm nút Thêm loại tài sản',
                            detail: 'Mở popup Thêm mới loại tài sản.'
                        },
                        {
                            order: 3,
                            action: 'Nhập Tên loại tài sản (bắt buộc *)',
                            sample: 'Laptop'
                        },
                        {
                            order: 4,
                            action: 'Nhập Mã loại tài sản (bắt buộc *)',
                            detail: 'Mã không được trùng.',
                            sample: 'LAPTOP'
                        },
                        {
                            order: 5,
                            action: 'Chọn Nhóm tài sản (bắt buộc *)',
                            detail: 'Combobox 2 cột Mã / Tên nhóm.',
                            sample: 'Thiết bị văn phòng'
                        },
                        {
                            order: 6,
                            action: '(Tùy chọn) Nhập Ghi chú'
                        },
                        {
                            order: 7,
                            action: 'Chọn Cách quản lý: Quản lý theo mã hoặc Quản lý theo số lượng',
                            detail: 'Vật tư/CCDC chọn Quản lý theo số lượng.',
                            sample: 'Quản lý theo mã'
                        },
                        {
                            order: 8,
                            action: 'Bấm Lưu (hoặc Lưu và thêm mới)',
                            detail: 'Dòng mới hiện trong danh sách.'
                        },
                        {
                            order: 9,
                            action: 'Lặp lại cho các loại khác',
                            sample: 'Máy in, Máy chiếu, Điện thoại bàn'
                        }
                    ],
                    expectedResult: 'Danh sách Loại tài sản có ≥ 1 dòng, thuộc đúng Nhóm tài sản.',
                    commonIssues: [
                        'Thiếu Tên / Mã / Nhóm → popup báo "…không được để trống" (giữ nguyên popup).'
                    ],
                    tips: [
                        'Sửa dòng có thêm checkbox Ngừng sử dụng; ngoài ra có Nhân bản để tạo nhanh loại tương tự.',
                        'Cách quản lý quyết định form tài sản có trường Số lượng / Đơn vị tính hay không.'
                    ]
                }
            }
        ]
    },
    {
        id: 'step-4',
        order: 4,
        title: 'Bước 4: Khai báo Vị trí tài sản',
        rationale: 'Vị trí để biết tài sản đang ở đâu; có thể phân cấp qua trường Thuộc.',
        lessons: [
            {
                id: 'lesson-3-1',
                stepId: 'step-4',
                title: 'Khai báo vị trí tài sản',
                contentType: 'guide',
                readTimeMinutes: 2,
                duration: null,
                description: 'Tạo Vị trí tài sản (tòa nhà → tầng → phòng) để biết tài sản đang ở đâu.',
                routeKey: 'ASSET_LOCATION',
                routeLabel: 'Hệ thống → Vị trí tài sản',
                routePath: 'https://amisapp.misa.vn/ams/location-dictionary',
                externalUrl: 'https://amisapp.misa.vn/ams/location-dictionary',
                helpUrl: 'https://helpamis.misa.vn/amis-ams/kb/vi-tri-tai-san',
                videoUrl: '',
                thumbnailVariant: 'location',
                autoCompleteHint: 'Đã có ít nhất 1 Vị trí tài sản',
                guide: {
                    objective: 'Tạo Vị trí tài sản để biết tài sản đang ở đâu; vị trí có thể phân cấp qua trường Thuộc.',
                    prerequisites: [
                        'Đã đăng nhập'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Menu trái → Hệ thống → Vị trí tài sản (URL /ams/location-dictionary)',
                            detail: 'Mở danh sách Vị trí tài sản; ô tìm kiếm "Tìm kiếm theo mã vị trí, tên vị trí, đơn vị quản lý".'
                        },
                        {
                            order: 2,
                            action: 'Bấm nút Thêm mới',
                            detail: 'Mở popup Thêm mới vị trí (menu phụ có Thêm vị trí, Nhập khẩu).'
                        },
                        {
                            order: 3,
                            action: 'Nhập Tên vị trí (bắt buộc *)',
                            sample: 'Phòng 301'
                        },
                        {
                            order: 4,
                            action: 'Nhập Mã vị trí (bắt buộc *)',
                            detail: 'Mã không được trùng.',
                            sample: 'P301'
                        },
                        {
                            order: 5,
                            action: 'Chọn Thuộc (combobox cây)',
                            detail: 'Bỏ trống nếu là vị trí gốc.',
                            sample: 'Tầng 3'
                        },
                        {
                            order: 6,
                            action: 'Tick Quản lý: Tài sản và/hoặc Vật tư',
                            detail: 'Chọn loại đối tượng quản lý ở vị trí này.',
                            sample: 'tick Tài sản'
                        },
                        {
                            order: 7,
                            action: 'Chọn Đơn vị quản lý (bắt buộc *)',
                            detail: 'Combobox, mặc định theo công ty.',
                            sample: 'Công ty Cổ phần An Phát'
                        },
                        {
                            order: 8,
                            action: '(Tùy chọn) Nhập Ghi chú → bấm Lưu',
                            detail: 'Hoặc Lưu và thêm mới.'
                        },
                        {
                            order: 9,
                            action: 'Lặp lại để dựng cây (cha trước, con sau)',
                            sample: 'Tòa nhà A → Tầng 3 → Phòng 301'
                        }
                    ],
                    expectedResult: 'Danh sách Vị trí tài sản có ≥ 1 vị trí dùng được, phân cấp đúng.',
                    commonIssues: [
                        'Thiếu Tên vị trí / Mã vị trí / Đơn vị quản lý → báo "…không được để trống".'
                    ],
                    tips: [
                        'Sửa dòng có checkbox Ngừng theo dõi (và phần Quản lý bị khóa).',
                        'Xóa vị trí mở hộp thoại xác nhận Có / Không.'
                    ]
                }
            }
        ]
    },
    {
        id: 'step-5',
        order: 5,
        title: 'Bước 5: Tạo tài sản',
        rationale: 'Kết quả của các bước trên — hoàn thành 1 trong 3 video đều tính xong Bước 5.',
        completeIfEither: [
            'lesson-4-1',
            'lesson-4-2',
            'lesson-4-3'
        ],
        lessons: [
            {
                id: 'lesson-4-1',
                stepId: 'step-5',
                title: 'Tự nhập liệu tài sản',
                contentType: 'guide',
                readTimeMinutes: 3,
                duration: null,
                description: 'Khai báo tài sản thủ công: chọn Loại tài sản, nhập Tên, Mã, Ngày mua, Đơn vị quản lý, Người quản lý, Vị trí.',
                routeKey: 'ASSET_LIST',
                routeLabel: 'Tài sản → Tất cả tài sản → Thêm tài sản',
                routePath: '/ams/asset',
                helpUrl: 'https://helpamis.misa.vn/amis-ams/kb/khai-bao-tai-san-moi',
                videoUrl: '',
                thumbnailVariant: 'asset',
                autoCompleteHint: 'Đã có ít nhất 1 tài sản trong Danh sách tài sản',
                guide: {
                    objective: 'Khai báo tài sản đầu tiên theo cách nhập liệu thủ công, gắn Loại tài sản (đã có Nhóm) và Vị trí tài sản.',
                    prerequisites: [
                        'Đã có Loại tài sản (Bài 2)',
                        'Nên có Vị trí tài sản (Bài 3)'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Menu trái → Tài sản → Tất cả tài sản (URL /ams/asset)',
                            detail: 'Mở danh sách tài sản.'
                        },
                        {
                            order: 2,
                            action: 'Bấm nút Thêm tài sản',
                            detail: 'Nút có menu phụ Thêm hàng loạt tài sản theo mã và AI thêm mới tài sản. Mở form thêm tài sản.'
                        },
                        {
                            order: 3,
                            action: 'Chọn Loại tài sản (bắt buộc)',
                            detail: 'Kéo theo Nhóm tài sản tương ứng.',
                            sample: 'Laptop'
                        },
                        {
                            order: 4,
                            action: 'Nhập Tên tài sản (bắt buộc)',
                            sample: 'Laptop Dell Latitude 5440'
                        },
                        {
                            order: 5,
                            action: 'Nhập Mã tài sản',
                            detail: 'Mã không trùng.',
                            sample: 'TS0001'
                        },
                        {
                            order: 6,
                            action: 'Chọn Ngày mua',
                            sample: '01/12/2026'
                        },
                        {
                            order: 7,
                            action: 'Chọn Đơn vị quản lý',
                            detail: 'Lấy từ Cơ cấu tổ chức.',
                            sample: 'Phòng Hành chính'
                        },
                        {
                            order: 8,
                            action: 'Chọn Người quản lý',
                            sample: 'Nguyễn Văn A'
                        },
                        {
                            order: 9,
                            action: 'Chọn Vị trí tài sản',
                            detail: 'Lấy từ danh mục Vị trí (Bài 3).',
                            sample: 'Phòng 301'
                        },
                        {
                            order: 10,
                            action: '(Nếu Loại quản lý theo số lượng) nhập Số lượng, Đơn vị tính, Giá trị',
                            sample: '1 / Cái / 20.000.000'
                        },
                        {
                            order: 11,
                            action: '(Tùy chọn) Nhập Nhà cung cấp, Số hóa đơn, Serial, Ghi chú và mục đính kèm',
                            detail: 'Các mục này nằm trong form chi tiết tài sản.'
                        },
                        {
                            order: 12,
                            action: 'Bấm Lưu',
                            detail: 'Tài sản được tạo ở tình trạng Chưa sử dụng.'
                        },
                        {
                            order: 13,
                            action: 'Kiểm tra ở Danh sách tài sản',
                            detail: 'Tìm mã/tên vừa tạo bằng ô "Nhập tên, mã tài sản để tìm kiếm".'
                        }
                    ],
                    expectedResult: 'Tài sản hiện trong Danh sách tài sản, tình trạng Chưa sử dụng — sẵn sàng cấp phát.',
                    commonIssues: [
                        'Chưa có Loại tài sản → combobox rỗng (quay lại Bài 2).',
                        'Mã tài sản trùng → đổi mã khác.'
                    ],
                    tips: [
                        'Lưu ý phân biệt: Thêm tài sản = tạo mới; Ghi tăng (menu dòng Thêm ▾ → Ghi tăng) = thao tác trên tài sản đã có, không dùng để tạo mới.',
                        'Muốn khai báo nhanh từ hóa đơn/chứng từ hoặc mô tả tự nhiên, dùng Bài 5 (AI thêm mới tài sản).'
                    ]
                }
            },
            {
                id: 'lesson-4-2',
                stepId: 'step-5',
                title: 'AI thêm mới tài sản',
                contentType: 'guide',
                readTimeMinutes: 2,
                duration: null,
                description: 'Dùng trợ lý AI đọc hóa đơn, chứng từ hoặc mô tả tự nhiên để tự động trích xuất thông tin và tạo nhanh tài sản mới.',
                routeKey: 'ASSET_LIST',
                routeLabel: 'Tài sản → Tất cả tài sản → AI thêm mới tài sản',
                routePath: '/ams/asset',
                helpUrl: 'https://helpamis.misa.vn/amis-ams/kb/ai-them-moi-tai-san',
                videoUrl: '',
                thumbnailVariant: 'ai',
                autoCompleteHint: 'Đã thêm mới tài sản bằng AI',
                alternativeTo: 'lesson-4-1',
                guide: {
                    objective: 'Sử dụng AI để nhận diện thông tin từ hóa đơn/chứng từ hoặc câu lệnh mô tả và tự động điền form khai báo tài sản. Hoàn thành Bài 4 hoặc Bài 5 đều tính xong Bước 4.',
                    prerequisites: [
                        'Đã có Nhóm + Loại tài sản (Bài 1–2) để AI tự động ánh xạ đúng danh mục'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Menu trái → Tài sản → Tất cả tài sản (URL /ams/asset)',
                            detail: 'Mở danh sách tài sản.'
                        },
                        {
                            order: 2,
                            action: 'Bấm mũi tên ở nút Thêm tài sản ▾ → chọn AI thêm mới tài sản',
                            detail: 'Mở hộp thoại AI thêm mới tài sản (MISA AVA).'
                        },
                        {
                            order: 3,
                            action: 'Tải lên hóa đơn/chứng từ mua sắm hoặc nhập mô tả tài sản cần tạo',
                            detail: 'Hỗ trợ ảnh, PDF hóa đơn hoặc nhập câu mô tả ngắn gọn.',
                            sample: 'Mua 2 Laptop Dell Latitude 5440 giá 24.500.000đ cho Phòng CNTT'
                        },
                        {
                            order: 4,
                            action: 'Bấm Trích xuất bằng AI',
                            detail: 'AI tự động điền Tên tài sản, Loại tài sản, Số lượng, Giá trị, Ngày mua, Đơn vị quản lý.'
                        },
                        {
                            order: 5,
                            action: 'Rà soát thông tin AI đề xuất và bấm Lưu tài sản',
                            detail: 'Tài sản được tạo ở tình trạng Chưa sử dụng và hiển thị ngay trong danh sách.'
                        }
                    ],
                    expectedResult: 'Tài sản được AI trích xuất và thêm mới thành công vào Danh sách tài sản ở tình trạng Chưa sử dụng.',
                    commonIssues: [
                        'Thông tin Loại tài sản hoặc Đơn vị chưa khớp danh mục → chọn lại trực tiếp trước khi bấm Lưu.'
                    ],
                    tips: [
                        'Phù hợp khi cần nhập nhanh tài sản từ hóa đơn mua hàng mới về mà không phải gõ tay từng trường.'
                    ]
                }
            },
            {
                id: 'lesson-4-3',
                stepId: 'step-5',
                title: 'Thêm hàng loạt tài sản theo mã',
                contentType: 'guide',
                readTimeMinutes: 3,
                duration: null,
                description: 'Tạo cùng lúc nhiều tài sản quản lý theo mã có chung thông tin cơ bản và tự động sinh dãy mã tăng dần.',
                routeKey: 'ASSET_LIST',
                routeLabel: 'Tài sản → Tất cả tài sản → Thêm hàng loạt tài sản theo mã',
                routePath: '/ams/asset',
                helpUrl: 'https://helpamis.misa.vn/amis-ams/kb/them-hang-loat-tai-san-theo-ma',
                videoUrl: '',
                thumbnailVariant: 'batch',
                autoCompleteHint: 'Đã thêm hàng loạt tài sản theo mã',
                alternativeTo: 'lesson-4-1',
                guide: {
                    objective: 'Khai báo đồng loạt nhiều tài sản cùng loại quản lý theo mã trong một lần nhập liệu. Hoàn thành 1 trong 3 bài của Bước 4 đều tính xong Bước 4.',
                    prerequisites: [
                        'Đã có Loại tài sản quản lý theo mã (Bài 2)',
                        'Nên có Vị trí tài sản (Bài 3)'
                    ],
                    steps: [
                        {
                            order: 1,
                            action: 'Menu trái → Tài sản → Tất cả tài sản (URL /ams/asset)',
                            detail: 'Mở danh sách tài sản.'
                        },
                        {
                            order: 2,
                            action: 'Bấm mũi tên ở nút Thêm tài sản ▾ → chọn Thêm hàng loạt tài sản theo mã',
                            detail: 'Mở hộp thoại Thêm hàng loạt tài sản theo mã.'
                        },
                        {
                            order: 3,
                            action: 'Nhập Tên tài sản, Tiền tố mã tài sản, chọn Loại tài sản và Số lượng mã cần sinh',
                            detail: 'Hệ thống tự sinh tuần tự các mã tài sản theo tiền tố.',
                            sample: 'TS-0021 (sinh 5 mã)'
                        },
                        {
                            order: 4,
                            action: 'Nhập thông tin chung: Giá trị, Ngày mua, Đơn vị quản lý, Người quản lý, Vị trí tài sản',
                            sample: 'Kho tổng công ty'
                        },
                        {
                            order: 5,
                            action: 'Bấm Lưu',
                            detail: 'Toàn bộ các tài sản mới được tạo cùng lúc ở tình trạng Chưa sử dụng.'
                        }
                    ],
                    expectedResult: 'Nhiều tài sản mang mã riêng biệt được tạo đồng loạt và hiển thị trong Tất cả tài sản ở tình trạng Chưa sử dụng.',
                    commonIssues: [
                        'Tiền tố mã bị trùng với mã đã tồn tại → đổi tiền tố hoặc số bắt đầu khác.'
                    ],
                    tips: [
                        'Rất nhanh khi công ty mới mua lô thiết bị giống nhau (ví dụ 10 laptop hoặc 20 màn hình) cần quản lý riêng từng mã.'
                    ]
                }
            }
        ]
    }
];
export const introArticles = [
    {
        id: 'intro-1',
        title: 'Giới thiệu tổng quan AMIS Tài sản',
        category: 'AMIS TÀI SẢN',
        videoUrl: 'https://vimeo.com/528255691',
        embedUrl: 'https://player.vimeo.com/video/528255691',
        thumbnailUrl: 'https://helpamis.misa.vn/amis-ams/wp-content/uploads/2026/08/ts1.png',
        thumbnailVariant: 'overview',
        description: 'Giới thiệu tổng quan phần mềm MISA AMIS Tài sản: quản lý tập trung vòng đời tài sản từ ghi tăng, cấp phát đến kiểm kê và thanh lý.'
    },
    {
        id: 'intro-2',
        title: 'Kết nối với AMIS quy trình để xây dựng nhanh quy trình cấp phát, thu hồi tài sản',
        category: 'HƯỚNG DẪN NGHIỆP VỤ',
        videoUrl: 'https://vimeo.com/836409877',
        embedUrl: 'https://player.vimeo.com/video/836409877',
        thumbnailUrl: 'https://helpamis.misa.vn/amis-ams/wp-content/uploads/2026/08/ts2.png',
        thumbnailVariant: 'ecosystem',
        description: 'Hướng dẫn kết nối AMIS Tài sản với AMIS Quy trình để tự động hóa quy trình cấp phát, thu hồi tài sản trong doanh nghiệp.'
    }
];
export const videoLibraryTopics = [
    'Danh mục',
    'Tài sản',
    'Cấp phát - Thu hồi',
    'Điều chuyển',
    'Sửa chữa - Bảo dưỡng',
    'Kiểm kê',
    'Khấu hao',
    'Báo cáo',
    'Ô tô',
    'Mobile'
];
export const SELF_STUDY_STORAGE_KEY = 'amis-ams-self-study-progress:3M78WFJS';
export function loadSelfStudyProgress() {
    try {
        const raw = window.localStorage.getItem(SELF_STUDY_STORAGE_KEY);
        if (!raw) return {
            readIds: [],
            completedIds: [],
            dismissedHints: [],
            badgeDismissed: false
        };
        const parsed = JSON.parse(raw);
        return {
            readIds: Array.isArray(parsed.readIds) ? parsed.readIds : (Array.isArray(parsed.read) ? parsed.read : []),
            completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : (Array.isArray(parsed.done) ? parsed.done : []),
            dismissedHints: Array.isArray(parsed.dismissedHints) ? parsed.dismissedHints : [],
            badgeDismissed: Boolean(parsed.badgeDismissed)
        };
    } catch  {
        return {
            readIds: [],
            completedIds: [],
            dismissedHints: [],
            badgeDismissed: false
        };
    }
}
export function saveSelfStudyProgress(progress) {
    try {
        window.localStorage.setItem(SELF_STUDY_STORAGE_KEY, JSON.stringify(progress));
    } catch  {}
}
export function isStepCompleted(step, completedSet) {
    if (step.completeIfEither && step.completeIfEither.length > 0) {
        return step.completeIfEither.some((id)=>completedSet.has(id));
    }
    return step.lessons.every((lesson)=>completedSet.has(lesson.id));
}
export function countCompletedSteps(completedIds) {
    const set = new Set(completedIds);
    return onboardingSteps.filter((step)=>isStepCompleted(step, set)).length;
}
