export type AuditStatus = 'Chưa kiểm kê' | 'Đang kiểm kê' | 'Đã kiểm kê' | 'Đã hủy'

export type AuditKind = 'detail' | 'quantity'
export type AuditAssetSource = 'all' | 'inUse' | 'unused'

export interface AuditSchedule {
  kind: AuditKind
  source: AuditAssetSource
  assetIds: string[]
  locations: string[]
  groups: string[]
  types: string[]
  notifyEmployees: boolean
}

export interface AuditParticipant {
  code: string
  name: string
  unit: string
  role: 'leader' | 'member'
}

export interface AuditRecord {
  id: string
  createdDate: string
  purpose: string
  toDate: string
  unit: string
  location: string
  assetGroup: string
  assetType: string
  status: AuditStatus
  progress: number
  syncStatus: string
  schedule?: AuditSchedule
  preparedAssetIds?: string[]
  participants?: AuditParticipant[]
}

export const initialAuditRecords: AuditRecord[] = [
  {
    id: 'audit-1',
    createdDate: '17/12/2026',
    purpose: 'Kiểm kê tài sản tại Công Ty Thương mại Dịch vụ Đông Phong (Test G1) đến ngày 17/12/2026',
    toDate: '17/12/2026',
    unit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    location: 'Tất cả',
    assetGroup: 'Đồ dùng văn phòng',
    assetType: 'xe rác',
    status: 'Đang kiểm kê',
    progress: 0,
    syncStatus: '-',
  },
  {
    id: 'audit-2',
    createdDate: '14/12/2026',
    purpose: 'Kiểm kê tài sản tại Công Ty Thương mại Dịch vụ Đông Phong (Test G1) đến ngày 14/12/2026',
    toDate: '14/12/2026',
    unit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đang kiểm kê',
    progress: 0,
    syncStatus: '-',
  },
  {
    id: 'audit-3',
    createdDate: '06/11/2026',
    purpose: 'Kiểm kê tài sản tại Đơn vị Hùng 1 đến ngày 06/11/2026',
    toDate: '06/11/2026',
    unit: 'Đơn vị Hùng 1',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đang kiểm kê',
    progress: 0,
    syncStatus: '-',
  },
  {
    id: 'audit-4',
    createdDate: '06/11/2026',
    purpose: 'Kiểm kê tài sản tại Đơn vị Ptluyen 1 đến ngày 06/11/2026',
    toDate: '06/11/2026',
    unit: 'Đơn vị Ptluyen 1',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đang kiểm kê',
    progress: 0,
    syncStatus: '-',
  },
  {
    id: 'audit-5',
    createdDate: '06/11/2026',
    purpose: 'Kiểm kê tài sản tại KHO Yên Nghĩa đến ngày 06/11/2026',
    toDate: '06/11/2026',
    unit: 'KHO Yên Nghĩa',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Chưa kiểm kê',
    progress: 0,
    syncStatus: '-',
  },
  {
    id: 'audit-6',
    createdDate: '05/11/2026',
    purpose: 'Kiểm kê tài sản tại ĐƠN VỊ PDMANH 1 2 3 4 5 6 7 đến ngày 05/11/2026',
    toDate: '05/11/2026',
    unit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đang kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-7',
    createdDate: '21/09/2026',
    purpose: 'Kiểm kê tài sản tại Cơ cấu dtkien HN 1a đến ngày 21/09/2026',
    toDate: '21/09/2026',
    unit: 'Cơ cấu dtkien HN 1a',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: '-',
  },
  {
    id: 'audit-8',
    createdDate: '21/09/2026',
    purpose: 'Kiểm kê tài sản tại Cơ cấu dtkien HN 1a đến ngày 21/09/2026',
    toDate: '21/09/2026',
    unit: 'Cơ cấu dtkien HN 1a',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: '-',
  },
  {
    id: 'audit-9',
    createdDate: '21/09/2026',
    purpose: 'Kiểm kê tài sản tại Đơn vị Ptluyen 1 đến ngày 21/09/2026',
    toDate: '21/09/2026',
    unit: 'Đơn vị Ptluyen 1',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: '-',
  },
  {
    id: 'audit-10',
    createdDate: '21/09/2026',
    purpose: 'Kiểm kê tài sản tại uuuu test cập nhật đổi misacode đến ngày 21/09/2026',
    toDate: '21/09/2026',
    unit: 'uuuu test cập nhật đổi misacode',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: '-',
  },
  {
    id: 'audit-11',
    createdDate: '14/09/2026',
    purpose: 'Kiểm kê tài sản tại Đơn vị PDMANH 1 1 đến ngày 14/09/2026',
    toDate: '14/09/2026',
    unit: 'Đơn vị PDMANH 1 1',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-12',
    createdDate: '09/09/2026',
    purpose: 'quang ngu',
    toDate: '09/09/2026',
    unit: 'Văn phòng Test Đồng bộ',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-13',
    createdDate: '12/08/2026',
    purpose: 'Kiểm kê tài sản tại Đơn vị PDMANH 1 1 đến ngày 12/08/2026',
    toDate: '12/08/2026',
    unit: 'Đơn vị PDMANH 1 1',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-14',
    createdDate: '12/08/2026',
    purpose: 'Kiểm kê tài sản tại ĐƠN VỊ PDMANH 1 2 3 4 5 6 7 đến ngày 12/08/2026',
    toDate: '12/08/2026',
    unit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
    location: '-',
    assetGroup: '-',
    assetType: '-',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-15',
    createdDate: '12/08/2026',
    purpose: 'Kiểm kê tài sản tại Văn phòng Test Đồng bộ đến ngày 12/08/2026',
    toDate: '12/08/2026',
    unit: 'Văn phòng Test Đồng bộ',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-16',
    createdDate: '03/08/2026',
    purpose: 'Kiểm kê tài sản tại ĐƠN VỊ PDMANH 1 2 3 4 5 6 7 đến ngày 30/07/2026',
    toDate: '30/07/2026',
    unit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
    location: 'Tất cả',
    assetGroup: 'Tất cả',
    assetType: 'Tất cả',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-17',
    createdDate: '09/06/2026',
    purpose: 'Kiểm kê tài sản tại Công Ty Thương mại & Dịch vụ Đông Phong (Test G1) đến ngày 09/06/2026',
    toDate: '09/06/2026',
    unit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    location: 'Tất cả',
    assetGroup: 'Đồ dùng văn phòng',
    assetType: 'TS theo số lượng',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: '-',
  },
  {
    id: 'audit-18',
    createdDate: '-',
    purpose: 'Kiểm kê tài sản tại 00 Công ty Thương mại & Dịch vụ Đông Phong (Test) đến ngày 05/02/2026',
    toDate: '05/02/2026',
    unit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    location: '-',
    assetGroup: '-',
    assetType: '-',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-19',
    createdDate: '30/12/2025',
    purpose: 'Kiểm kê tài sản tại 00 Công ty Thương mại & Dịch vụ Đông Phong (Test) đến ngày 30/12/2025',
    toDate: '30/12/2025',
    unit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    location: '-',
    assetGroup: '-',
    assetType: '-',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: 'Đồng bộ lỗi',
  },
  {
    id: 'audit-20',
    createdDate: '03/12/2025',
    purpose: 'Kiểm kê tài sản tại 00 Công ty Thương mại & Dịch vụ Đông Phong (Test) đến ngày 03/12/2025',
    toDate: '03/12/2025',
    unit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    location: 'Tất cả',
    assetGroup: 'Thảm',
    assetType: 'Thảm ngủ trưa vp',
    status: 'Đã kiểm kê',
    progress: 100,
    syncStatus: '-',
  },
]
