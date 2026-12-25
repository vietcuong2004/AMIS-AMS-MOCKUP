export const ACCESS_LOG_ACTION_OPTIONS = [
    'Nhập/sửa kết quả kiểm kê',
    'Nộp kết quả kiểm kê (Mobile)',
    'Import kết quả kiểm kê',
    'Thêm mới tài sản',
    'Đăng nhập hệ thống'
];
export const initialAccessLogs = [
    {
        id: 'log-1',
        time: '18/12/2026 09:15:32',
        user: 'Tổng Công Đức',
        action: 'Nhập/sửa kết quả kiểm kê (Web)',
        actionFilterKey: 'Nhập/sửa kết quả kiểm kê',
        reference: 'Kiểm kê TS VP Hà Nội (đến 07/12/2026) — TS-0231, TS-0232',
        ip: '10.10.5.31',
        assetChanges: [
            {
                assetName: 'Laptop Dell',
                assetCode: 'TS-0231',
                changes: [
                    {
                        field: 'Vị trí',
                        oldValue: 'Tầng 3',
                        newValue: 'Tầng 5'
                    },
                    {
                        field: 'Tình trạng',
                        oldValue: 'Đang sử dụng',
                        newValue: 'Hỏng cần sửa'
                    }
                ]
            },
            {
                assetName: 'Ghế xoay',
                assetCode: 'TS-0232',
                changes: [
                    {
                        field: 'Số lượng thực tế',
                        oldValue: '1',
                        newValue: '2'
                    },
                    {
                        field: 'Người sử dụng',
                        oldValue: 'Nguyễn Văn B',
                        newValue: 'Lê Thị C'
                    }
                ]
            }
        ]
    },
    {
        id: 'log-2',
        time: '18/12/2026 08:30:05',
        user: 'Nguyễn Văn A',
        action: 'Nộp kết quả kiểm kê (Mobile)',
        actionFilterKey: 'Nộp kết quả kiểm kê (Mobile)',
        reference: 'Kiểm kê TS VP Hà Nội (đến 07/12/2026) — 15 tài sản',
        ip: '113.190.22.7',
        assetChanges: [
            {
                assetName: 'Màn hình Dell 24 inch',
                assetCode: 'TS-0104',
                changes: [
                    {
                        field: 'Tình trạng',
                        oldValue: 'Chưa kiểm kê',
                        newValue: 'Sử dụng tốt'
                    },
                    {
                        field: 'Vị trí',
                        oldValue: 'Phòng Kế toán',
                        newValue: 'Phòng Hành chính'
                    }
                ]
            },
            {
                assetName: 'Bàn làm việc gỗ',
                assetCode: 'TS-0105',
                changes: [
                    {
                        field: 'Số lượng thực tế',
                        oldValue: '0',
                        newValue: '1'
                    }
                ]
            },
            {
                assetName: 'Máy in HP LaserJet',
                assetCode: 'TS-0106',
                changes: [
                    {
                        field: 'Tình trạng',
                        oldValue: 'Đang sử dụng',
                        newValue: 'Hỏng cần sửa'
                    }
                ]
            }
        ]
    },
    {
        id: 'log-3',
        time: '16/12/2026 10:00:00',
        user: 'Trần Thị B',
        action: 'Import kết quả kiểm kê',
        actionFilterKey: 'Import kết quả kiểm kê',
        reference: 'Kiểm kê TS VP Hà Nội (đến 07/12/2026) — 120 tài sản',
        ip: '10.10.5.44',
        assetChanges: [
            {
                assetName: 'Laptop Lenovo ThinkPad',
                assetCode: 'TS-0011',
                changes: [
                    {
                        field: 'Tình trạng',
                        oldValue: 'Chưa kiểm kê',
                        newValue: 'Sử dụng tốt'
                    },
                    {
                        field: 'Số lượng thực tế',
                        oldValue: '0',
                        newValue: '1'
                    }
                ]
            },
            {
                assetName: 'Tủ hồ sơ 3 ngăn',
                assetCode: 'TS-0012',
                changes: [
                    {
                        field: 'Vị trí',
                        oldValue: 'Tầng 2',
                        newValue: 'Tầng 4'
                    },
                    {
                        field: 'Ghi chú',
                        oldValue: 'Trống',
                        newValue: 'Đã dán tem kiểm kê'
                    }
                ]
            }
        ]
    },
    {
        id: 'log-4',
        time: '15/12/2026 16:42:10',
        user: 'Nguyễn Vân Anh ADMIN',
        action: 'Thêm mới tài sản',
        actionFilterKey: 'Thêm mới tài sản',
        reference: 'Laptop Dell Latitude 5440 (TS-0891)',
        ip: '10.10.5.12',
        plainDescription: 'Thêm mới tài sản Laptop Dell Latitude 5440 [TS-0891] vào đơn vị Công Ty Thương mại Dịch vụ Đông Phong (Test G1).'
    },
    {
        id: 'log-5',
        time: '15/12/2026 08:05:19',
        user: 'Nguyễn Vân Anh ADMIN',
        action: 'Đăng nhập hệ thống',
        actionFilterKey: 'Đăng nhập hệ thống',
        reference: 'Phiên làm việc Web AMIS Tài sản',
        ip: '10.10.5.12',
        plainDescription: 'Đăng nhập thành công vào hệ thống AMIS Tài sản từ trình duyệt Chrome trên Windows.'
    }
];
