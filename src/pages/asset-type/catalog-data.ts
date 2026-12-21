export type ManagementMode = 'Quản lý theo mã' | 'Quản lý theo số lượng'
export type WarrantyMode = 'Được bảo hành' | 'Không có bảo hành'
export type TrackingStatus = 'Đang theo dõi' | 'Ngừng sử dụng'

export interface AssetTypeRow {
  id: string
  code: string
  name: string
  group: string
  managementMode: ManagementMode
  isCarAsset?: boolean
  warrantyMode?: WarrantyMode
  imageUrl?: string
  quantity: number
  unused: number
  inUse: number
  repairMaintenance: number
  lostDisposed: number
  broken: number
  status: TrackingStatus
  note?: string
}

export interface AssetGroupItem {
  id: string
  code: string
  name: string
  parentCode: string
  parentId?: string
}

export const initialAssetGroups: AssetGroupItem[] = [
  { id: 'grp-ddvp', code: 'ĐDVP', name: 'Đồ dùng văn phòng', parentCode: 'ĐDVP' },
  { id: 'grp-dgd', code: 'DGD', name: 'Đồ gia dụng', parentCode: 'DGD' },
  { id: 'grp-gn', code: 'GN', name: 'Ghế nhựa', parentCode: 'GN' },
  { id: 'grp-hq', code: 'HQ', name: 'Hoa quả', parentCode: 'HQ' },
  { id: 'grp-kdtm', code: 'KDTM', name: 'Kiểm đếm theo mã', parentCode: 'KDTM' },
  { id: 'grp-l', code: 'L', name: 'lqnhat', parentCode: 'L' },
  { id: 'grp-l1', code: 'L1', name: 'lqnhat1', parentCode: 'L1', parentId: 'grp-l' },
  { id: 'grp-mm', code: 'MM', name: 'Máy móc', parentCode: 'MM' },
  { id: 'grp-nsl', code: 'NSL', name: 'NHóm số lượng', parentCode: 'NSL' },
  { id: 'grp-ptvt', code: 'PTVT', name: 'Phương tiện vận tải', parentCode: 'PTVT' },
  { id: 'grp-tbvp', code: 'TBVP', name: 'Thiết bị văn phòng', parentCode: 'TBVP' },
  { id: 'grp-tscn', code: 'TSCN', name: 'Tài sản cá nhân', parentCode: 'TSCN' },
  { id: 'grp-ghe', code: 'GHE', name: 'Ghế', parentCode: 'GHE' },
  { id: 'grp-kk', code: 'KK', name: 'Nhóm TS Test kiểm kê', parentCode: 'KK' },
  { id: 'grp-tshc', code: 'TSHC', name: 'Tài sản hành chính', parentCode: 'TSHC' },
  { id: 'grp-cntt', code: 'CNTT', name: 'Thiết bị CNTT', parentCode: 'CNTT' },
  { id: 'grp-ccdc', code: 'CCDC', name: 'Công cụ dụng cụ', parentCode: 'CCDC' },
  { id: 'grp-vtlk', code: 'VTLK', name: 'Vật tư linh kiện', parentCode: 'VTLK' },
  { id: 'grp-tbyt', code: 'TBYT', name: 'Thiết bị y tế', parentCode: 'TBYT' },
  { id: 'grp-khac', code: 'KHAC', name: 'Nhóm tài sản khác', parentCode: 'KHAC' },
]

/* First 20 rows match the exact screenshots row-for-row; 25 extra rows complete Tổng số: 45 */
export const initialAssetTypes: AssetTypeRow[] = [
  { id: 'at-1', code: 'BAT', name: 'Bát', group: 'Máy móc', managementMode: 'Quản lý theo số lượng', quantity: 30, unused: 24, inUse: 6, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-2', code: 'BBA', name: 'Bàn', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo số lượng', quantity: 1, unused: 1, inUse: 0, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-3', code: 'BN', name: 'bình nước', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 568, unused: 383, inUse: 70, repairMaintenance: 50, lostDisposed: 38, broken: 10, status: 'Đang theo dõi' },
  { id: 'at-4', code: 'BP', name: 'CNTT- Bàn phím', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 299, unused: 147, inUse: 68, repairMaintenance: 36, lostDisposed: 34, broken: 6, status: 'Đang theo dõi' },
  { id: 'at-5', code: 'BT', name: 'Bút', group: 'Đồ gia dụng', managementMode: 'Quản lý theo mã', quantity: 10, unused: 2, inUse: 4, repairMaintenance: 3, lostDisposed: 1, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-6', code: 'C', name: 'CPU', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo số lượng', quantity: 0, unused: 0, inUse: 0, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-7', code: 'CAR', name: 'CAR', group: 'Phương tiện vận tải', managementMode: 'Quản lý theo mã', quantity: 14, unused: 10, inUse: 2, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-8', code: 'CCDC', name: 'Công cụ dụng cụ', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 100, unused: 53, inUse: 16, repairMaintenance: 3, lostDisposed: 7, broken: 3, status: 'Đang theo dõi' },
  { id: 'at-9', code: 'CHAO', name: 'Chao', group: 'Nhóm TS Test kiểm kê', managementMode: 'Quản lý theo mã', quantity: 2, unused: 2, inUse: 0, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-10', code: 'CX', name: 'Cây xanh', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 24, unused: 17, inUse: 3, repairMaintenance: 3, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-11', code: 'GGD', name: 'Ghế giám đốc', group: 'Ghế', managementMode: 'Quản lý theo mã', quantity: 170, unused: 126, inUse: 31, repairMaintenance: 8, lostDisposed: 5, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-12', code: 'GN', name: 'Ghế nhựa', group: 'Ghế nhựa', managementMode: 'Quản lý theo số lượng', quantity: 0, unused: 0, inUse: 0, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-13', code: 'GNV', name: 'Ghế nhân viên', group: 'Ghế', managementMode: 'Quản lý theo mã', quantity: 83, unused: 46, inUse: 25, repairMaintenance: 4, lostDisposed: 3, broken: 1, status: 'Đang theo dõi' },
  { id: 'at-14', code: 'H', name: 'hộp', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 0, unused: 0, inUse: 0, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-15', code: 'HN', name: 'Hộp nhựa', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 3, unused: 1, inUse: 1, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-16', code: 'HOA', name: 'hoa', group: 'Hoa quả', managementMode: 'Quản lý theo mã', quantity: 0, unused: 0, inUse: 0, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-17', code: 'HQC.COM.25', name: 'Máy tính bàn (COM)', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 33, unused: 8, inUse: 12, repairMaintenance: 2, lostDisposed: 10, broken: 1, status: 'Đang theo dõi' },
  { id: 'at-18', code: 'HTNV', name: 'Hộc tủ nhân viên', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 33, unused: 19, inUse: 12, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-19', code: 'KK1', name: 'Kiểm kê 1', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 2, unused: 1, inUse: 0, repairMaintenance: 1, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-20', code: 'KK2', name: 'Kiểm kê 2', group: 'Máy móc', managementMode: 'Quản lý theo mã', quantity: 2, unused: 1, inUse: 1, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-21', code: 'LAPTOP', name: 'Laptop', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 42, unused: 11, inUse: 28, repairMaintenance: 2, lostDisposed: 1, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-22', code: 'MH', name: 'Màn hình máy tính', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 38, unused: 9, inUse: 26, repairMaintenance: 2, lostDisposed: 0, broken: 1, status: 'Đang theo dõi' },
  { id: 'at-23', code: 'MI', name: 'Máy in', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 12, unused: 2, inUse: 8, repairMaintenance: 1, lostDisposed: 0, broken: 1, status: 'Đang theo dõi' },
  { id: 'at-24', code: 'MC', name: 'Máy chiếu', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 8, unused: 3, inUse: 4, repairMaintenance: 1, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-25', code: 'DH', name: 'Điều hòa', group: 'Máy móc', managementMode: 'Quản lý theo mã', quantity: 18, unused: 2, inUse: 15, repairMaintenance: 1, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-26', code: 'TL', name: 'Tủ lạnh', group: 'Đồ gia dụng', managementMode: 'Quản lý theo mã', quantity: 5, unused: 1, inUse: 4, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-27', code: 'LVS', name: 'Lò vi sóng', group: 'Đồ gia dụng', managementMode: 'Quản lý theo mã', quantity: 4, unused: 1, inUse: 3, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-28', code: 'DTB', name: 'Điện thoại bàn', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 26, unused: 6, inUse: 19, repairMaintenance: 1, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-29', code: 'WIFI', name: 'Bộ phát Wifi', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 15, unused: 3, inUse: 11, repairMaintenance: 1, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-30', code: 'CAM', name: 'Camera giám sát', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 20, unused: 2, inUse: 18, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-31', code: 'THS', name: 'Tủ hồ sơ', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 29, unused: 7, inUse: 22, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-32', code: 'BH', name: 'Bàn họp', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 6, unused: 1, inUse: 5, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-33', code: 'CHUOT', name: 'Chuột không dây', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo số lượng', quantity: 64, unused: 20, inUse: 41, repairMaintenance: 0, lostDisposed: 2, broken: 1, status: 'Đang theo dõi' },
  { id: 'at-34', code: 'TN', name: 'Tai nghe văn phòng', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo số lượng', quantity: 19, unused: 5, inUse: 13, repairMaintenance: 0, lostDisposed: 1, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-35', code: 'UPS', name: 'Bộ lưu điện UPS', group: 'Máy móc', managementMode: 'Quản lý theo mã', quantity: 9, unused: 2, inUse: 6, repairMaintenance: 1, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-36', code: 'SCAN', name: 'Máy quét tài liệu', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 4, unused: 1, inUse: 3, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-37', code: 'TV', name: 'Tivi phòng họp', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 5, unused: 1, inUse: 4, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-38', code: 'LOA', name: 'Loa hội nghị', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 7, unused: 2, inUse: 5, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-39', code: 'MCC', name: 'Máy chấm công', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 3, unused: 0, inUse: 3, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-40', code: 'XM', name: 'Xe máy công vụ', group: 'Phương tiện vận tải', managementMode: 'Quản lý theo mã', quantity: 6, unused: 1, inUse: 5, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-41', code: 'QUAT', name: 'Quạt đứng', group: 'Đồ gia dụng', managementMode: 'Quản lý theo số lượng', quantity: 16, unused: 4, inUse: 11, repairMaintenance: 1, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-42', code: 'BHT', name: 'Bảng viết kính', group: 'Đồ dùng văn phòng', managementMode: 'Quản lý theo mã', quantity: 11, unused: 2, inUse: 9, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-43', code: 'MAYPHA', name: 'Máy pha cà phê', group: 'Đồ gia dụng', managementMode: 'Quản lý theo mã', quantity: 2, unused: 0, inUse: 2, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-44', code: 'KETSAT', name: 'Két sắt văn phòng', group: 'Tài sản hành chính', managementMode: 'Quản lý theo mã', quantity: 3, unused: 0, inUse: 3, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
  { id: 'at-45', code: 'MAYHUI', name: 'Máy hủy tài liệu', group: 'Thiết bị văn phòng', managementMode: 'Quản lý theo mã', quantity: 4, unused: 1, inUse: 3, repairMaintenance: 0, lostDisposed: 0, broken: 0, status: 'Đang theo dõi' },
]
