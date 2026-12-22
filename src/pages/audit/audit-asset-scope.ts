import { initialAssets, type AssetRecord } from '../asset/asset-list-data'
import { initialAssetTypes } from '../asset-type/catalog-data'
import type { AuditSchedule } from './audit-data'

const groupForType = new Map(initialAssetTypes.map(type => [type.name, type.group]))
export const assetGroupForType = (type: string) => groupForType.get(type)
const sourceStatus = { inUse: 'Đang sử dụng', unused: 'Chưa sử dụng' } as const

export function assetClassificationOf(asset: AssetRecord): 'TSCĐ' | 'CCDC' {
  return asset.value >= 30_000_000 || asset.assetType === 'CAR' ? 'TSCĐ' : 'CCDC'
}

type Scope = Pick<AuditSchedule, 'source' | 'classification' | 'locations' | 'groups' | 'types'>

export function assetsMatchingSchedule(scope: Scope) {
  return initialAssets.filter(asset =>
    (scope.source === 'all' || asset.status === sourceStatus[scope.source])
    && (!scope.classification || scope.classification === 'Tất cả' || assetClassificationOf(asset) === scope.classification)
    && (!scope.locations.length || scope.locations.includes(asset.location))
    && (!scope.groups.length || scope.groups.includes(assetGroupForType(asset.assetType) ?? ''))
    && (!scope.types.length || scope.types.includes(asset.assetType)))
}
