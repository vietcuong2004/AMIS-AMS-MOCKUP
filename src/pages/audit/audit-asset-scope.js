import { initialAssets } from '../asset/asset-list-data';
import { initialAssetTypes } from '../asset-type/catalog-data';
const groupForType = new Map(initialAssetTypes.map((type)=>[
        type.name,
        type.group
    ]));
export const assetGroupForType = (type)=>groupForType.get(type);
const sourceStatus = {
    inUse: 'Đang sử dụng',
    unused: 'Chưa sử dụng'
};
export function assetClassificationOf(asset) {
    return asset.value >= 30_000_000 || asset.assetType === 'CAR' ? 'TSCĐ' : 'CCDC';
}
export function assetsMatchingSchedule(scope) {
    return initialAssets.filter((asset)=>(scope.source === 'all' || asset.status === sourceStatus[scope.source]) && (!scope.classification || scope.classification === 'Tất cả' || assetClassificationOf(asset) === scope.classification) && (!scope.locations.length || scope.locations.includes(asset.location)) && (!scope.groups.length || scope.groups.includes(assetGroupForType(asset.assetType) ?? '')) && (!scope.types.length || scope.types.includes(asset.assetType)));
}
