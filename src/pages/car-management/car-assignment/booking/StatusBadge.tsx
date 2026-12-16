import { statuses, type Status } from './model'

export function StatusBadge({ status, label }: { status: Status, label?: string }) {
  return <span className={'status ' + status}><i />{label ?? statuses[status]}</span>
}
