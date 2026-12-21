export type AssetStatus =
  | 'Chưa sử dụng'
  | 'Đang sử dụng'
  | 'Đang sửa chữa'
  | 'Đang bảo dưỡng'
  | 'Đã hỏng'
  | 'Cho mượn nội bộ'
  | 'Đã thanh lý'

export interface AssetRecord {
  id: string
  code: string
  name: string
  contractNo: string
  assetType: string
  quantity: number
  value: number
  status: AssetStatus
  manager: string
  managementUnit: string
  location: string
  receivedDate: string
  syncAccounting: string
  syncStatus: string
  usageTarget: string
  employeeUser: string
  departmentUser: string
  workUnit: string
  representative: string
  firstUsedDate: string
  serialNo: string
  attachedComponents: string
  origin: string
  purchaseDate: string
  depreciationValue: string
  depreciationPeriod: string
  warrantyExpiry: string
  attachments: string
  note?: string
}

export type AssetColumnKey = Exclude<keyof AssetRecord, 'id' | 'note'>

export const assetColumns: readonly { key: AssetColumnKey, label: string, numeric?: boolean, defaultVisible?: boolean }[] = [
  { key: 'code', label: 'Mã tài sản', defaultVisible: true },
  { key: 'name', label: 'Tên tài sản', defaultVisible: true },
  { key: 'contractNo', label: 'Số hợp đồng', defaultVisible: true },
  { key: 'assetType', label: 'Loại tài sản', defaultVisible: true },
  { key: 'quantity', label: 'Số lượng', numeric: true, defaultVisible: true },
  { key: 'value', label: 'Giá trị', numeric: true, defaultVisible: true },
  { key: 'status', label: 'Tình trạng', defaultVisible: true },
  { key: 'manager', label: 'Người quản lý', defaultVisible: true },
  { key: 'managementUnit', label: 'Đơn vị quản lý', defaultVisible: true },
  { key: 'location', label: 'Vị trí tài sản', defaultVisible: true },
  { key: 'receivedDate', label: 'Ngày nhận', defaultVisible: true },
  { key: 'syncAccounting', label: 'Có đồng bộ sang AMIS kế toán', defaultVisible: true },
  { key: 'syncStatus', label: 'Trạng thái đồng bộ sang AMIS Kế toán', defaultVisible: true },
  { key: 'usageTarget', label: 'Đối tượng sử dụng', defaultVisible: true },
  { key: 'employeeUser', label: 'Nhân viên sử dụng', defaultVisible: true },
  { key: 'departmentUser', label: 'Phòng ban sử dụng', defaultVisible: true },
  { key: 'workUnit', label: 'Đơn vị công tác', defaultVisible: true },
  { key: 'representative', label: 'Người đại diện', defaultVisible: true },
  { key: 'firstUsedDate', label: 'Lần đầu sử dụng', defaultVisible: true },
  { key: 'serialNo', label: 'Số serial', defaultVisible: true },
  { key: 'attachedComponents', label: 'Linh kiện đính kèm', defaultVisible: true },
  { key: 'origin', label: 'Nguồn gốc', defaultVisible: true },
  { key: 'purchaseDate', label: 'Ngày mua', defaultVisible: true },
  { key: 'depreciationValue', label: 'Giá trị tính khấu hao/phân bổ', numeric: true, defaultVisible: true },
  { key: 'depreciationPeriod', label: 'Kỳ khấu hao/phân bổ', defaultVisible: true },
  { key: 'warrantyExpiry', label: 'Hạn bảo hành', defaultVisible: true },
  { key: 'attachments', label: 'Thông tin tệp đính kèm', defaultVisible: true },
]

export const assetStatuses: readonly AssetStatus[] = [
  'Chưa sử dụng',
  'Đang sử dụng',
  'Đang sửa chữa',
  'Đang bảo dưỡng',
  'Đã hỏng',
  'Cho mượn nội bộ',
  'Đã thanh lý',
]

/* Exact 20 rows extracted from draft/AMIS Tài sản.html */
export const initialAssets: AssetRecord[] = [
  {
    id: 'as-1', code: 'TS-0001', name: 'Máy lọc ts', contractNo: '-', assetType: 'Tài sản mới', quantity: 1, value: 0,
    status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', location: 'Hà Nam',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '16/12/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-2', code: 'TS-0002', name: 'Tài sản mới', contractNo: '-', assetType: 'Tài sản mới', quantity: 1, value: 0,
    status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', location: 'Hà Nam',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '16/12/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-3', code: 'TS-0003', name: 'Máy lọc không khí', contractNo: '-', assetType: 'Tài sản mới', quantity: 1, value: 0,
    status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', location: 'Hà Nam',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '16/12/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-4', code: 'GFR-01', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Hưng Yên',
    receivedDate: '-', syncAccounting: '', syncStatus: '-', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '1', origin: '-',
    purchaseDate: '20/11/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-5', code: 'CNTT-BP-01', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đang sửa chữa', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Hưng Yên',
    receivedDate: '-', syncAccounting: '', syncStatus: '-', usageTarget: 'Phòng ban', employeeUser: '-', departmentUser: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    workUnit: '-', representative: '-', firstUsedDate: '20/11/2026', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '20/11/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '2 tệp đính kèm',
  },
  {
    id: 'as-6', code: 'Test1238_07.008', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Cho mượn nội bộ', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', location: 'sdfs',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '10/11/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-7', code: 'Test1238_07.0004', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đã hỏng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', location: 'AN NAM',
    receivedDate: '04/11/2026', syncAccounting: '', syncStatus: 'Đồng bộ lỗi', usageTarget: 'Phòng ban', employeeUser: '-', departmentUser: '(Test) CÔNG TY CỔ PHẦN TEST QTT 123',
    workUnit: '-', representative: '-', firstUsedDate: '04/11/2026', serialNo: '-', attachedComponents: '35', origin: '-',
    purchaseDate: '04/11/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-8', code: 'BP.23202', name: 'BÀN PHÍM', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đang sử dụng', manager: 'Huỳnh Văn Phong', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Đài Bắc',
    receivedDate: '27/11/2026', syncAccounting: '', syncStatus: '-', usageTarget: 'Nhân viên', employeeUser: 'Đăng Thúy', departmentUser: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    workUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', representative: '-', firstUsedDate: '27/11/2026', serialNo: '-', attachedComponents: '5', origin: '-',
    purchaseDate: '02/11/2026', depreciationValue: '-', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-9', code: 'BP.23203', name: 'BÀN PHÍM', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đang sử dụng', manager: 'Huỳnh Văn Phong', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Đài Bắc',
    receivedDate: '27/11/2026', syncAccounting: '', syncStatus: '-', usageTarget: 'Nhân viên', employeeUser: 'Đăng Thúy', departmentUser: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    workUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', representative: '-', firstUsedDate: '27/11/2026', serialNo: '-', attachedComponents: '13', origin: '-',
    purchaseDate: '02/11/2026', depreciationValue: '-', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-10', code: 'KTCT.KTCT.008', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Kho tổng công ty',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '02/11/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '3 tệp đính kèm',
  },
  {
    id: 'as-11', code: 'AN2.AN2.003', name: 'CNTT- Bàn phímv6', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đã hỏng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'sdfs',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: 'an6677', attachedComponents: '', origin: '-',
    purchaseDate: '29/10/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-12', code: 'HN.HN.008', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đã hỏng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Cần thơ',
    receivedDate: '28/10/2026', syncAccounting: '', syncStatus: 'Đồng bộ lỗi', usageTarget: 'Phòng ban', employeeUser: '-', departmentUser: 'Phòng SAN TEST',
    workUnit: '-', representative: '-', firstUsedDate: '28/10/2026', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '28/10/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-13', code: 'DB.DB.005', name: 'CNTT- Bàn phím 27102026', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Đài Bắc',
    receivedDate: '-', syncAccounting: '', syncStatus: '-', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '27/10/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-14', code: 'LA.LA.002', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đang bảo dưỡng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Vĩnh Phúc',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Đồng bộ lỗi', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '26/10/2026', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '26/10/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-15', code: 'THY.3603', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đã thanh lý', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: '-',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '21/10/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-16', code: 'BP.21.10.2026.02', name: 'Bàn phím nhập khẩu 02', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đang sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'An Long',
    receivedDate: '21/10/2026', syncAccounting: '', syncStatus: '-', usageTarget: 'Phòng ban', employeeUser: '-', departmentUser: 'CÔNG TY TNHH KUTA',
    workUnit: '-', representative: '-', firstUsedDate: '21/10/2026', serialNo: 'MÀN HÌNH VI TÍNH (LCD) MSI PRO MP251 E2 24.5 INCH', attachedComponents: '', origin: '-',
    purchaseDate: '21/10/2026', depreciationValue: '-', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-17', code: 'BP.21.10.2026.01', name: 'Bàn phím nhập khẩu 01', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đang sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'An Long',
    receivedDate: '21/10/2026', syncAccounting: '', syncStatus: '-', usageTarget: 'Phòng ban', employeeUser: '-', departmentUser: 'CÔNG TY TNHH KUTA',
    workUnit: '-', representative: '-', firstUsedDate: '21/10/2026', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '21/10/2026', depreciationValue: '-', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-18', code: 'BP.21.10.2026', name: 'Bàn phím nhập khẩu', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đang sử dụng', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'An Long',
    receivedDate: '21/10/2026', syncAccounting: '', syncStatus: '-', usageTarget: 'Phòng ban', employeeUser: '-', departmentUser: 'CÔNG TY TNHH KUTA',
    workUnit: '-', representative: '-', firstUsedDate: '21/10/2026', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '21/10/2026', depreciationValue: '-', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-19', code: 'DB.DB.004', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Đã thanh lý', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: '-',
    receivedDate: '-', syncAccounting: '', syncStatus: '-', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '', origin: '-',
    purchaseDate: '21/10/2026', depreciationValue: '0', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
  {
    id: 'as-20', code: 'KTCT.KTCT.0006', name: 'CNTT- Bàn phím', contractNo: '-', assetType: 'CNTT- Bàn phím', quantity: 1, value: 0,
    status: 'Cho mượn nội bộ', manager: 'Nguyễn Vân Anh ADMIN', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Đài Bắc',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-', departmentUser: '-',
    workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: '-', attachedComponents: '1', origin: '-',
    purchaseDate: '16/10/2026', depreciationValue: '-', depreciationPeriod: '-', warrantyExpiry: '-', attachments: '',
  },
]

export const baseAssetSummary = {
  totalRecords: 942,
  totalAssets: 970,
  totalResidualValue: 3_231_400_793,
  totalAssetValue: 3_514_784_338,
  totalAccumulatedDepreciation: 103_133_831,
}

export const importMenuOptions = [
  'Nhập khẩu tài sản thêm mới',
  'Nhập khẩu cập nhật thông tin tài sản',
  'Nhập khẩu ghi tăng tài sản số lượng',
  'Nhập khẩu tài sản hỏng, đang sửa chữa',
  'Nhập khẩu tài sản thanh lý',
  'Nhập khẩu hợp đồng/giấy chứng nhận',
] as const
