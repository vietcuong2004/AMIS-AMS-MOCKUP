import { initialAssets } from '../asset/asset-list-data'
import { initialAssetTypes } from '../asset-type/catalog-data'
import type { AuditSchedule } from './audit-data'

const groupForType = new Map(initialAssetTypes.map(type => [type.name, type.group]))
export const assetGroupForType = (type: string) => groupForType.get(type)
const sourceStatus = { inUse: 'Đang sử dụng', unused: 'Chưa sử dụng' } as const

type Scope = Pick<AuditSchedule, 'source' | 'locations' | 'groups' | 'types'>

export function assetsMatchingSchedule(scope: Scope) {
  return initialAssets.filter(asset =>
    (scope.source === 'all' || asset.status === sourceStatus[scope.source])
    && (!scope.locations.length || scope.locations.includes(asset.location))
    && (!scope.groups.length || scope.groups.includes(assetGroupForType(asset.assetType) ?? ''))
    && (!scope.types.length || scope.types.includes(asset.assetType)))
}
