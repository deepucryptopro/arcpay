import { useState } from 'react'
import { useWriteContract, usePublicClient, useAccount } from 'wagmi'
import { parseUnits } from 'viem'
import { Job, Milestone } from '../../types'
import { USDC_ADDRESS, USDC_ABI } from '../../config/wagmi'
import { ARC_EXPLORER_URL } from '../../config/constants'
import { useToast } from '../Common/Toast'

interface Props {
  job: Job
  onSubmitMilestone: (milestoneId: string, note: string) => void
  onApproveMilestone: (milestoneId: string) => void
  onRejectMilestone: (milestoneId: string, feedback: string) => void
  onReleaseMilestone: (milestoneId: string, txHash: `0x${string}`) => void
  isAutoReleaseAvailable: (m: Milestone) => boolean
}

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   color: 'var(--text-muted)', bg: 'var(--bg)',          icon: '⏳' },
  submitted: { label: 'Submitted', color: '#d97706',           bg: 'var(--warning-bg)',  icon: '📬' },
  approved:  { label: 'Approved',  color: '#0a9490',           bg: 'var(--accent-glow)', icon: '✅' },
  released:  { label: 'Released',  color: 'var(--success)',    bg: 'var(--success-bg)',  icon: '💸' },
  rejected:  { label: 'Rejected',  color: 'var(--danger)',     bg: 'var(--danger-bg)',   icon: '✕' },
  disputed:  { label: 'Disputed',  color: 'var(--danger)',     bg: 'var(--danger-bg)',   icon: '⚠️' },
}

function shortAddr(addr: string) {
  return `${addr.slice(0, 8)}...${addr.slice(-6)}`
}

export function MilestonePanel({
  job,
  onSubmitMilestone,
  onApproveMilestone,
  onRejectMilestone,
  onReleaseMilestone,
  isAutoReleaseAvailable,
}: Props) {
  const { addToast } = useToast()
  const { writeContractAsync } = useWriteContract()
  const publicClient = usePublicClient()
  const { isConnected } = useAccount()

  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [submissionNote, setSubmissionNote] = useState('')
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectFeedback, setRejectFeedback] = useState('')
  const [releasingId, setReleasingId] = useState<string | null>(null)

  async function handleRelease(milestone: Milestone) {
    if (!isConnected) {
      addToast('error', 'Wallet not connected', 'Connect your wallet to release payment.')
      return
    }
    if (!publicClient) return
    setReleasingId(milestone.id)
    try {
      // USDC ERC-20 on Arc: always 6 decimals
      const amount = parseUnits(milestone.amount.toString(), 6)
      const hash = await writeContractAsync({
        address: USDC_ADDRESS,
        abi: USDC_ABI,
        functionName: 'transfer',
        args: [job.freelancerAddress, amount],
      })
      addToast('info', 'Transaction submitted', 'Waiting for confirmation…')
      const receipt = await publicClient.waitForTransactionReceipt({ hash })
      onReleaseMilestone(milestone.id, receipt.transactionHash)
      addToast('success', 'Payment released! 💸', `$${milestone.amount.toLocaleString()} USDC sent to ${job.freelancerName}`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction failed'
      addToast('error', 'Release failed', msg.slice(0, 100))
    } finally {
      setReleasingId(null)
    }
  }

  const totalInEscrow = job.milestones
    .filter(m => m.status !== 'released')
    .reduce((s, m) => s + m.amount, 0)

  return (
    <div className="milestone-panel">
      {/* Job header */}
      <div className="milestone-panel-header">
        <div style={{ flex: 1. }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>
            {job.title}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6 }}>
            {job.description}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
            <span className="badge badge-gray">👤 {job.freelancerName}</span>
            <span className="badge badge-gray" style={{ fontFamily: 'monospace', fontSize: 9 }}>
              {shortAddr(job.freelancerAddress)}
            </span>
            <span className="badge badge-coral">
              🔒 ${totalInEscrow.toLocaleString()} locked
            </span>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 24px 24px', overflowY: 'auto', flex: 1 }}>
        {/* Milestones */}
        {job.milestones.map((m, idx) => {
          const cfg = STATUS_CONFIG[m.status]
          const autoAvail = isAutoReleaseAvailable(m)
          const isReleasing = releasingId === m.id
          const isSubmitting = submittingId === m.id
          const isRejecting = rejectingId === m.id

          return (
            <div key={m.id} className="milestone-item">
              {/* Left indicator line */}
              <div className="milestone-number">
                <div className="milestone-dot" style={{ background: cfg.color }}>
                  <span>{cfg.icon}</span>
                </div>
                {idx < job.milestones.length - 1 && <div className="milestone-connector" />}
              </div>

              <div className="milestone-content" style={{ background: cfg.bg }}>
                {/* Header row */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>
                      M{idx + 1}: {m.title}
                    </div>
                    {m.description && (
                      <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>
                        {m.description}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--success)' }}>
                      ${m.amount.toLocaleString()}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>USDC</div>
                  </div>
                </div>

                {/* Meta */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <span className="badge badge-gray">
                    📅 Due {new Date(m.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span className="badge" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}33` }}>
                    {cfg.label}
                  </span>
                  {autoAvail && (
                    <span className="badge badge-amber">⚡ Auto-release available</span>
                  )}
                </div>

                {/* Submission note */}
                {m.submissionNote && (
                  <div style={{
                    background: 'white', border: '1px solid var(--border)',
                    borderRadius: 'var(--r-sm)', padding: '8px 12px',
                    fontSize: 12, color: 'var(--text)', marginBottom: 10,
                  }}>
                    <div style={{ fontWeight: 600, fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>
                      FREELANCER NOTE
                    </div>
                    {m.submissionNote}
                  </div>
                )}

                {/* Rejection feedback */}
                {m.rejectionFeedback && (
                  <div style={{
                    background: 'var(--danger-bg)', border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: 'var(--r-sm)', padding: '8px 12px',
                    fontSize: 12, color: 'var(--danger)', marginBottom: 10,
                  }}>
                    <div style={{ fontWeight: 600, fontSize: 11, marginBottom: 2 }}>CLIENT FEEDBACK</div>
                    {m.rejectionFeedback}
                  </div>
                )}

                {/* TX hash */}
                {m.releasedTxHash && (
                  <a
                    href={`${ARC_EXPLORER_URL}/tx/${m.releasedTxHash}`}
                    target="_blank" rel="noopener noreferrer"
                    className="tx-link"
                    style={{ fontSize: 11, marginBottom: 10, display: 'flex' }}
                  >
                    ↗ View on Arc Explorer: {m.releasedTxHash.slice(0, 18)}…
                  </a>
                )}

                {/* ── Action area ── */}
                {/* FREELANCER: Submit work */}
                {(m.status === 'pending' || m.status === 'rejected') && (
                  isSubmitting ? (
                    <div>
                      <textarea
                        className="form-input"
                        rows={2}
                        placeholder="Describe what you've delivered…"
                        value={submissionNote}
                        onChange={e => setSubmissionNote(e.target.value)}
                        style={{ marginBottom: 8, resize: 'none' }}
                        autoFocus
                      />
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-primary btn-sm"
                          onClick={() => {
                            onSubmitMilestone(m.id, submissionNote)
                            setSubmittingId(null)
                            setSubmissionNote('')
                          }}>
                          📬 Submit Work
                        </button>
                        <button className="btn btn-secondary btn-sm"
                          onClick={() => { setSubmittingId(null); setSubmissionNote('') }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        id={`submit-work-${m.id}`}
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSubmittingId(m.id)}
                      >
                        📬 Submit Work <span style={{ fontSize: 10, opacity: 0.7 }}>(Freelancer)</span>
                      </button>
                    </div>
                  )
                )}

                {/* CLIENT: Approve or Reject */}
                {m.status === 'submitted' && (
                  isRejecting ? (
                    <div>
                      <input
                        className="form-input"
                        placeholder="Provide feedback on what needs to be revised…"
                        value={rejectFeedback}
                        onChange={e => setRejectFeedback(e.target.value)}
                        style={{ marginBottom: 8 }}
                        autoFocus
                      />
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-danger btn-sm"
                          onClick={() => {
                            onRejectMilestone(m.id, rejectFeedback)
                            setRejectingId(null)
                            setRejectFeedback('')
                          }}>
                          Send Rejection
                        </button>
                        <button className="btn btn-secondary btn-sm"
                          onClick={() => { setRejectingId(null); setRejectFeedback('') }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center' }}>
                        Client review:
                      </span>
                      <button
                        id={`approve-${m.id}`}
                        className="btn btn-success btn-sm"
                        onClick={() => onApproveMilestone(m.id)}
                      >
                        ✓ Approve
                      </button>
                      <button
                        id={`reject-${m.id}`}
                        className="btn btn-danger btn-sm"
                        onClick={() => setRejectingId(m.id)}
                      >
                        ✕ Reject
                      </button>
                      {autoAvail && (
                        <button className="btn btn-primary btn-sm"
                          onClick={() => onApproveMilestone(m.id)}>
                          ⚡ Auto-release
                        </button>
                      )}
                    </div>
                  )
                )}

                {/* CLIENT: Release Payment */}
                {m.status === 'approved' && (
                  <button
                    id={`release-${m.id}`}
                    className="btn btn-primary"
                    onClick={() => handleRelease(m)}
                    disabled={isReleasing}
                    style={{ width: '100%' }}
                  >
                    {isReleasing ? (
                      <><div className="spinner" /> Sending…</>
                    ) : (
                      <>💸 Release ${m.amount.toLocaleString()} USDC to {job.freelancerName}</>
                    )}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
