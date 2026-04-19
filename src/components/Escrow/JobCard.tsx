import { useState } from 'react'
import { Job } from '../../types'

interface Props {
  job: Job
  isSelected: boolean
  onSelect: () => void
  onDelete: () => void
}

const STATUS_BADGE: Record<Job['status'], { label: string; cls: string }> = {
  active:    { label: 'Active',    cls: 'badge-cyan' },
  completed: { label: 'Completed', cls: 'badge-green' },
  disputed:  { label: 'Disputed',  cls: 'badge-danger' },
  cancelled: { label: 'Cancelled', cls: 'badge-gray' },
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

export function JobCard({ job, isSelected, onSelect, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false)

  const releasedCount = job.milestones.filter(m => m.status === 'released').length
  const progress = Math.round((releasedCount / job.milestones.length) * 100)
  const releasedAmount = job.milestones
    .filter(m => m.status === 'released')
    .reduce((s, m) => s + m.amount, 0)
  const { label, cls } = STATUS_BADGE[job.status]

  return (
    <div
      className={`job-card${isSelected ? ' selected' : ''}`}
      onClick={() => { if (!confirming) onSelect() }}
    >
      <div className="job-card-header">
        <div className="job-avatar">{initials(job.freelancerName)}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="job-title">{job.title}</div>
          <div className="job-freelancer">👤 {job.freelancerName}</div>
        </div>
        <span className={`badge ${cls}`}>{label}</span>
      </div>

      {/* Progress bar */}
      <div style={{ margin: '12px 0 8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {releasedCount}/{job.milestones.length} milestones released
          </span>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--primary)' }}>
            {progress}%
          </span>
        </div>
        <div style={{ height: 6, background: 'var(--bg)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${progress}%`,
            background: progress === 100 ? 'var(--success)' : 'var(--primary-grad)',
            borderRadius: 99,
            transition: 'width 0.5s ease',
          }} />
        </div>
      </div>

      {/* Amount row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>
            RELEASED / TOTAL
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--success)' }}>
            ${releasedAmount.toLocaleString()}
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>
              {' '}/ ${job.totalAmount.toLocaleString()} USDC
            </span>
          </div>
        </div>

        {/* Delete — inline confirm instead of window.confirm() */}
        {confirming ? (
          <div
            style={{ display: 'flex', gap: 6, alignItems: 'center' }}
            onClick={e => e.stopPropagation()}
          >
            <span style={{ fontSize: 11, color: 'var(--danger)', fontWeight: 600 }}>
              Delete?
            </span>
            <button
              id={`confirm-delete-${job.id}`}
              className="btn btn-danger btn-sm"
              onClick={e => { e.stopPropagation(); onDelete() }}
            >
              Yes
            </button>
            <button
              id={`cancel-delete-${job.id}`}
              className="btn btn-secondary btn-sm"
              onClick={e => { e.stopPropagation(); setConfirming(false) }}
            >
              No
            </button>
          </div>
        ) : (
          <button
            id={`delete-job-${job.id}`}
            className="btn btn-danger btn-sm"
            title="Delete job"
            onClick={e => { e.stopPropagation(); setConfirming(true) }}
          >
            🗑 Delete
          </button>
        )}
      </div>
    </div>
  )
}
