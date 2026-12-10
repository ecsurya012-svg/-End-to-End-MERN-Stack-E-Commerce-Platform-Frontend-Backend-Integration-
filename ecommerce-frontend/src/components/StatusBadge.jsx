import { statusClass } from '@/utils/format'

export default function StatusBadge({ status }) {
  return <span className={`badge rounded-pill text-bg-${statusClass(status)} status-badge`}>{status}</span>
}
