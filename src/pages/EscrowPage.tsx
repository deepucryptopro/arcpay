import { useState } from 'react'
import { useAccount } from 'wagmi'
import { useJobs } from '../hooks/useJobs'
import { useToast } from '../components/Common/Toast'
import { JobForm } from '../components/Escrow/JobForm'
import { JobCard } from '../components/Escrow/JobCard'
import { MilestonePanel } from '../components/Escrow/MilestonePanel'
import { Job } from '../types'

export default function EscrowPage() {
  const { address } = useAccount()
  const { addToast } = useToast()
  const {
    jobs, createJob, deleteJob,
    submitMilestone, approveMilestone, rejectMilestone, markMilestoneReleased,
    isAutoReleaseAvailable, stats,
  } = useJobs()

  const [showForm, setShowForm] = useState(false)
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const selectedJob = jobs.find(j => j.id === selectedJobId) ?? null

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.freelancerName.toLowerCase().includes(search.toLowerCase())
  )

  function handleCreate(data: Omit<Job, 'id' | 'createdAt' | 'status' | 'totalAmount'>) {
    const job = createJob({
      ...data,
      clientAddress: address ?? '0x0000000000000000000000000000000000000000',
    })
    setShowForm(false)
    setSelectedJobId(job.id)
    addToast('success', 'Job created!', `"${job.title}" locked $${job.totalAmount.toLocaleString()} in escrow.`)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">🔒 Escrow Jobs</div>
          <div className="page-subtitle">
            Trustless milestone-based payments for freelancers on Arc
          </div>
        </div>
        <button id="create-job-open-btn" className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Create Job
        </button>
      </div>

      {/* Stats strip */}
      <div className="escrow-stats">
        <div className="escrow-stat">
          <div className="escrow-stat-label">In Escrow</div>
          <div className="escrow-stat-value" style={{ color: 'var(--primary)' }}>
            ${stats.totalInEscrow.toLocaleString()} USDC
          </div>
        </div>
        <div className="escrow-stat-divider" />
        <div className="escrow-stat">
          <div className="escrow-stat-label">Total Released</div>
          <div className="escrow-stat-value" style={{ color: 'var(--success)' }}>
            ${stats.totalReleased.toLocaleString()} USDC
          </div>
        </div>
        <div className="escrow-stat-divider" />
        <div className="escrow-stat">
          <div className="escrow-stat-label">Active Jobs</div>
          <div className="escrow-stat-value">{stats.activeJobs}</div>
        </div>
        <div className="escrow-stat-divider" />
        <div className="escrow-stat">
          <div className="escrow-stat-label">Completed</div>
          <div className="escrow-stat-value" style={{ color: 'var(--success)' }}>
            {stats.completedJobs}
          </div>
        </div>
      </div>

      {/* Two-panel layout */}
      <div className="escrow-layout">
        {/* Left: job list */}
        <div className="escrow-list">
          <div className="search-bar" style={{ marginBottom: 12 }}>
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              style={{ width: '100%' }}
              placeholder="Search jobs…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>🔒</div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, color: 'var(--text)' }}>
                {search ? 'No results' : 'No escrow jobs yet'}
              </div>
              <div style={{ fontSize: 12 }}>
                {search ? `No jobs match "${search}"` : 'Create a job to lock funds and start working with freelancers.'}
              </div>
              {!search && (
                <button className="btn btn-primary btn-sm" style={{ marginTop: 14 }}
                  onClick={() => setShowForm(true)}>
                  + Create First Job
                </button>
              )}
            </div>
          ) : (
            filtered.map(job => (
              <JobCard
                key={job.id}
                job={job}
                isSelected={selectedJobId === job.id}
                onSelect={() => setSelectedJobId(job.id)}
                onDelete={() => {
                  deleteJob(job.id)
                  if (selectedJobId === job.id) setSelectedJobId(null)
                  addToast('info', 'Job deleted', `"${job.title}" removed.`)
                }}
              />
            ))
          )}
        </div>

        {/* Right: milestone detail */}
        <div className="escrow-detail">
          {selectedJob ? (
            <MilestonePanel
              job={selectedJob}
              onSubmitMilestone={(mid, note) => {
                submitMilestone(selectedJob.id, mid, note)
                addToast('info', 'Work submitted', 'Waiting for client review.')
              }}
              onApproveMilestone={mid => {
                approveMilestone(selectedJob.id, mid)
                addToast('success', 'Milestone approved', 'Ready to release payment.')
              }}
              onRejectMilestone={(mid, feedback) => {
                rejectMilestone(selectedJob.id, mid, feedback)
                addToast('warning', 'Milestone rejected', 'Feedback sent to freelancer.')
              }}
              onReleaseMilestone={(mid, txHash) => {
                markMilestoneReleased(selectedJob.id, mid, txHash)
              }}
              isAutoReleaseAvailable={isAutoReleaseAvailable}
            />
          ) : (
            <div className="escrow-empty-panel">
              <div style={{ fontSize: 56, marginBottom: 16, opacity: 0.3 }}>🔒</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 6 }}>
                Select a job
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Click a job on the left to view its milestones and take actions.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create job modal */}
      {showForm && (
        <JobForm
          onSave={handleCreate}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  )
}
