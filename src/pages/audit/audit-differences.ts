import type { AssetRecord } from '../asset/asset-list-data'
import { blankActual, bookActual, type Actual, type Results } from './operation-log-data'

function assetDifference(asset: AssetRecord, actual: Actual) {
  const book = bookActual(asset)
  return {
    quantity: actual.quantity - book.quantity,
    assignment: actual.allocation !== book.allocation || actual.employee?.id !== book.employee?.id ||
      actual.unit?.id !== book.unit?.id || actual.representative?.id !== book.representative?.id,
    location: actual.location?.id !== book.location?.id,
    condition: actual.unused !== book.unused || actual.good !== book.good || actual.broken !== book.broken ||
      actual.liquidation !== book.liquidation || actual.lost !== book.lost || actual.quality !== book.quality,
  }
}

export function hasAuditDifference(asset: AssetRecord, actual: Actual = blankActual) {
  return Object.values(assetDifference(asset, actual)).some(Boolean)
}

export function auditDifferences(assets: AssetRecord[], results: Results, completed: boolean) {
  const totals = { quantity: 0, quantityDelta: 0, assignment: 0, location: 0, condition: 0 }
  for (const asset of assets) {
    const actual = results[asset.id]
    if (!actual?.checked && !completed) continue
    const change = assetDifference(asset, actual ?? blankActual)
    totals.quantity += Number(change.quantity !== 0)
    totals.quantityDelta += change.quantity
    totals.assignment += Number(change.assignment)
    totals.location += Number(change.location)
    totals.condition += Number(change.condition)
  }
  return totals
}
