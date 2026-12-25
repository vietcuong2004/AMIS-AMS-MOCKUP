import { quantityFields, references } from './operation-log-data';
export const resultColumns = [
    {
        id: 'quantity',
        label: 'totalQuantity',
        numeric: 'quantity',
        value: (actual)=>String(actual.quantity)
    },
    {
        id: 'actualUnused',
        field: 'unused',
        numeric: 'unused',
        value: (actual)=>String(actual.unused)
    },
    {
        id: 'good',
        label: 'inUse',
        field: 'good',
        numeric: 'good',
        value: (actual)=>String(actual.good)
    },
    {
        id: 'broken',
        label: 'damaged',
        field: 'broken',
        numeric: 'broken',
        value: (actual)=>String(actual.broken)
    },
    {
        id: 'liquidation',
        label: 'disposal',
        field: 'liquidation',
        numeric: 'liquidation',
        value: (actual)=>String(actual.liquidation)
    },
    {
        id: 'lost',
        field: 'lost',
        numeric: 'lost',
        value: (actual)=>String(actual.lost)
    },
    {
        id: 'quality',
        field: 'quality',
        value: (actual)=>actual.quality
    },
    {
        id: 'actualLocationCode',
        value: (actual)=>actual.location?.code ?? ''
    },
    {
        id: 'location',
        label: 'assetLocation',
        field: 'location',
        value: (actual)=>actual.location?.name ?? ''
    },
    {
        id: 'actualAllocation',
        label: 'allocation',
        field: 'allocation',
        value: (actual)=>actual.allocation
    },
    {
        id: 'actualEmployee',
        label: 'employee',
        field: 'employee',
        value: (actual)=>actual.employee?.name ?? ''
    },
    {
        id: 'unit',
        field: 'unit',
        value: (actual)=>actual.unit?.name ?? ''
    },
    {
        id: 'actualRepresentative',
        label: 'representative',
        field: 'representative',
        value: (actual)=>actual.representative?.name ?? ''
    },
    {
        id: 'note',
        field: 'note',
        value: (actual)=>actual.note
    }
];
export function isQuantityField(field) {
    return quantityFields.some((key)=>key === field);
}
export function isReferenceField(field) {
    return Object.hasOwn(references, field);
}
