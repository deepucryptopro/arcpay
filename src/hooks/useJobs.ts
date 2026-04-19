import { useState, useCallback } from 'react'
import { Job, Milestone, MilestoneStatus } from '../types'

const STORAGE_KEY = 'arc_payroll_jobs'

function load(): Job[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist(jobs: Job[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs))
}

function updateMilestoneStatus(
  jobs: Job[],
  jobId: string,
  milestoneId: string,
  updates: Partial<Milestone>
): Job[] {
  return jobs.map(j => {
    if (j.id !== jobId) return j
    const milestones = j.milestones.map(m =>
      m.id === milestoneId ? { ...m, ...updates } : m
    )
    // Auto-update job status
    const allReleased = milestones.every(m => m.status === 'released')
    const anyDisputed = milestones.some(m => m.status === 'disputed')
    const status = allReleased ? 'completed' : anyDisputed ? 'disputed' : j.status
    return { ...j, milestones, status }
  })
}

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>(load)

  const createJob = useCallback((data: Omit<Job, 'id' | 'createdAt' | 'status' | 'totalAmount'>) => {
    const totalAmount = data.milestones.reduce((s, m) => s + m.amount, 0)
    const job: Job = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: 'active',
      totalAmount,
    }
    setJobs(prev => {
      const next = [job, ...prev]
      persist(next)
      return next
    })
    return job
  }, [])

  const deleteJob = useCallback((jobId: string) => {
    setJobs(prev => {
      const next = prev.filter(j => j.id !== jobId)
      persist(next)
      return next
    })
  }, [])

  /** Freelancer submits work for a milestone */
  const submitMilestone = useCallback((jobId: string, milestoneId: string, note: string) => {
    setJobs(prev => {
      const next = updateMilestoneStatus(prev, jobId, milestoneId, {
        status: 'submitted',
        submissionNote: note,
        submittedAt: new Date().toISOString(),
      })
      persist(next)
      return next
    })
  }, [])

  /** Client approves submitted work (milestone ready for release) */
  const approveMilestone = useCallback((jobId: string, milestoneId: string) => {
    setJobs(prev => {
      const next = updateMilestoneStatus(prev, jobId, milestoneId, { status: 'approved' })
      persist(next)
      return next
    })
  }, [])

  /** Client rejects work with feedback */
  const rejectMilestone = useCallback((jobId: string, milestoneId: string, feedback: string) => {
    setJobs(prev => {
      const next = updateMilestoneStatus(prev, jobId, milestoneId, {
        status: 'rejected',
        rejectionFeedback: feedback,
      })
      persist(next)
      return next
    })
  }, [])

  /** Mark milestone as released after on-chain tx confirmed */
  const markMilestoneReleased = useCallback(
    (jobId: string, milestoneId: string, txHash: `0x${string}`) => {
      setJobs(prev => {
        const next = updateMilestoneStatus(prev, jobId, milestoneId, {
          status: 'released',
          releasedAt: new Date().toISOString(),
          releasedTxHash: txHash,
        })
        persist(next)
        return next
      })
    },
    []
  )

  /** Check if auto-release is available (deadline exceeded) */
  const isAutoReleaseAvailable = useCallback((milestone: Milestone): boolean => {
    if (milestone.status !== 'submitted' && milestone.status !== 'approved') return false
    if (!milestone.submittedAt) return false
    const submitted = new Date(milestone.submittedAt)
    const autoAt = new Date(submitted)
    autoAt.setDate(autoAt.getDate() + milestone.autoReleaseDays)
    return new Date() >= autoAt
  }, [])

  /** Stats derived from all jobs */
  const stats = {
    totalInEscrow: jobs
      .filter(j => j.status === 'active')
      .flatMap(j => j.milestones)
      .filter(m => m.status !== 'released' && m.status !== 'disputed')
      .reduce((s, m) => s + m.amount, 0),
    totalReleased: jobs
      .flatMap(j => j.milestones)
      .filter(m => m.status === 'released')
      .reduce((s, m) => s + m.amount, 0),
    activeJobs: jobs.filter(j => j.status === 'active').length,
    completedJobs: jobs.filter(j => j.status === 'completed').length,
  }

  return {
    jobs,
    createJob,
    deleteJob,
    submitMilestone,
    approveMilestone,
    rejectMilestone,
    markMilestoneReleased,
    isAutoReleaseAvailable,
    stats,
  }
}
