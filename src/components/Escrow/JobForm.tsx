import { useState } from 'react'
import { isAddress } from 'viem'
import { Job, Milestone } from '../../types'

interface Props {
  onSave: (data: Omit<Job, 'id' | 'createdAt' | 'status' | 'totalAmount'>) => void
  onClose: () => void
}

const emptyMilestone = (): Omit<Milestone, 'id' | 'status'> => ({
  title: '',
  description: '',
  amount: 0,
  deadline: '',
  autoReleaseDays: 7,
})

export function JobForm({ onSave, onClose }: Props) {
  const [step, setStep] = useState<1 | 2>(1)
  const [jobTitle, setJobTitle] = useState('')
  const [jobDesc, setJobDesc] = useState('')
  const [freelancerAddr, setFreelancerAddr] = useState('')
  const [freelancerName, setFreelancerName] = useState('')
  const [milestones, setMilestones] = useState([emptyMilestone()])
  const [errors, setErrors] = useState<Record<string, string>>({})

  const totalAmount = milestones.reduce((s, m) => s + (parseFloat(String(m.amount)) || 0), 0)

  function validateStep1() {
    const e: Record<string, string> = {}
    if (!jobTitle.trim()) e.title = 'Job title is required'
    if (!jobDesc.trim())  e.desc  = 'Description is required'
    if (!freelancerName.trim())  e.fname = 'Freelancer name is required'
    if (!isAddress(freelancerAddr)) e.faddr = 'Invalid wallet address (0x...)'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function validateStep2() {
    const e: Record<string, string> = {}
    milestones.forEach((m, i) => {
      if (!m.title.trim()) e[`m${i}_title`] = 'Title required'
      if (!m.amount || m.amount <= 0) e[`m${i}_amount`] = 'Amount must be > 0'
      if (!m.deadline) e[`m${i}_deadline`] = 'Deadline required'
    })
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleNext() {
    if (validateStep1()) setStep(2)
  }

  function handleSubmit() {
    if (!validateStep2()) return
    onSave({
      title: jobTitle.trim(),
      description: jobDesc.trim(),
      freelancerAddress: freelancerAddr as `0x${string}`,
      freelancerName: freelancerName.trim(),
      clientAddress: '0x0000000000000000000000000000000000000000', // filled by page
      milestones: milestones.map(m => ({
        ...m,
        id: crypto.randomUUID(),
        status: 'pending' as const,
        amount: parseFloat(String(m.amount)),
      })),
    })
  }

  function updateMilestone(i: number, key: string, val: string | number) {
    setMilestones(prev => prev.map((m, idx) => idx === i ? { ...m, [key]: val } : m))
  }

  function addMilestone() {
    if (milestones.length >= 6) return
    setMilestones(prev => [...prev, emptyMilestone()])
  }

  function removeMilestone(i: number) {
    if (milestones.length === 1) return
    setMilestones(prev => prev.filter((_, idx) => idx !== i))
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 580 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-title">🔒 Create Escrow Job</div>
            <div className="modal-subtitle">
              {step === 1 ? 'Step 1 of 2 — Job details' : 'Step 2 of 2 — Define milestones'}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Progress bar */}
        <div style={{ padding: '12px 24px 0', display: 'flex', gap: 8 }}>
          <div style={{
            flex: 1, height: 4, borderRadius: 99,
            background: 'var(--primary)', transition: 'all 0.3s',
          }} />
          <div style={{
            flex: 1, height: 4, borderRadius: 99,
            background: step === 2 ? 'var(--primary)' : 'var(--border)',
            transition: 'all 0.3s',
          }} />
        </div>

        <div className="modal-body">
          {step === 1 ? (
            <div className="form-grid gap-4">
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input id="job-title" className={`form-input${errors.title ? ' error' : ''}`}
                  placeholder="e.g. Build landing page" value={jobTitle}
                  onChange={e => setJobTitle(e.target.value)} />
                {errors.title && <span className="form-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea id="job-desc" className={`form-input${errors.desc ? ' error' : ''}`}
                  rows={3} placeholder="Describe the project scope, deliverables, and expectations…"
                  value={jobDesc} onChange={e => setJobDesc(e.target.value)}
                  style={{ resize: 'vertical' }} />
                {errors.desc && <span className="form-error">{errors.desc}</span>}
              </div>

              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Freelancer Name *</label>
                  <input id="job-fname" className={`form-input${errors.fname ? ' error' : ''}`}
                    placeholder="Alice Johnson" value={freelancerName}
                    onChange={e => setFreelancerName(e.target.value)} />
                  {errors.fname && <span className="form-error">{errors.fname}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Freelancer Wallet *</label>
                  <input id="job-faddr" className={`form-input${errors.faddr ? ' error' : ''}`}
                    placeholder="0x..." value={freelancerAddr}
                    onChange={e => setFreelancerAddr(e.target.value)}
                    style={{ fontFamily: 'monospace', fontSize: 12 }} />
                  {errors.faddr && <span className="form-error">{errors.faddr}</span>}
                </div>
              </div>
            </div>
          ) : (
            <div>
              {milestones.map((m, i) => (
                <div key={i} style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--r-lg)',
                  padding: '16px',
                  marginBottom: 12,
                  position: 'relative',
                }}>
                  {/* Milestone number chip */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{
                      background: 'var(--primary-grad)', color: 'white',
                      fontSize: 11, fontWeight: 700,
                      padding: '3px 10px', borderRadius: 99,
                    }}>
                      Milestone {i + 1}
                    </span>
                    {milestones.length > 1 && (
                      <button className="btn btn-danger btn-sm" onClick={() => removeMilestone(i)}>
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="form-grid gap-4">
                    <div className="form-grid form-grid-2">
                      <div className="form-group">
                        <label className="form-label">Milestone Title *</label>
                        <input className={`form-input${errors[`m${i}_title`] ? ' error' : ''}`}
                          placeholder="e.g. Design mockups"
                          value={m.title} onChange={e => updateMilestone(i, 'title', e.target.value)} />
                        {errors[`m${i}_title`] && <span className="form-error">{errors[`m${i}_title`]}</span>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">USDC Amount *</label>
                        <input type="number" min="1" step="0.01"
                          className={`form-input${errors[`m${i}_amount`] ? ' error' : ''}`}
                          placeholder="500"
                          value={m.amount || ''} onChange={e => updateMilestone(i, 'amount', e.target.value)} />
                        {errors[`m${i}_amount`] && <span className="form-error">{errors[`m${i}_amount`]}</span>}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <input className="form-input" placeholder="What should be delivered?"
                        value={m.description} onChange={e => updateMilestone(i, 'description', e.target.value)} />
                    </div>

                    <div className="form-grid form-grid-2">
                      <div className="form-group">
                        <label className="form-label">Deadline *</label>
                        <input type="date" className={`form-input${errors[`m${i}_deadline`] ? ' error' : ''}`}
                          value={m.deadline} onChange={e => updateMilestone(i, 'deadline', e.target.value)} />
                        {errors[`m${i}_deadline`] && <span className="form-error">{errors[`m${i}_deadline`]}</span>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">Auto-Release After (days)</label>
                        <input type="number" min="1" max="30" className="form-input"
                          value={m.autoReleaseDays}
                          onChange={e => updateMilestone(i, 'autoReleaseDays', parseInt(e.target.value) || 7)} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {milestones.length < 6 && (
                <button id="add-milestone-btn" className="btn btn-secondary w-full" onClick={addMilestone}
                  style={{ marginBottom: 12 }}>
                  + Add Milestone
                </button>
              )}

              {/* Total */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px',
                background: 'var(--primary-glow)',
                border: '1px solid rgba(255,110,75,0.2)',
                borderRadius: 'var(--r-md)',
              }}>
                <span style={{ fontWeight: 600, color: 'var(--text-2)', fontSize: 13 }}>Total Escrow Amount</span>
                <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--primary-dark)' }}>
                  ${totalAmount.toLocaleString()} USDC
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {step === 2 ? (
            <>
              <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
              <button id="create-job-btn" className="btn btn-primary" onClick={handleSubmit}>
                🔒 Lock Funds in Escrow
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button id="job-next-btn" className="btn btn-primary" onClick={handleNext}>
                Next → Define Milestones
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
