export interface Employee {
  id: string
  name: string
  position: string
  department: string
  walletAddress: `0x${string}`
  salary: number         // human-readable USDC (e.g. 3000 = $3,000 USDC)
  paymentDay: number     // day of month 1–31
  autoPayEnabled: boolean
  createdAt: string
  email?: string
}

export interface PaymentRecord {
  id: string
  employeeId: string
  employeeName: string
  employeePosition: string
  employeeWallet: `0x${string}`
  amount: number             // human-readable USDC
  txHash: `0x${string}`
  date: string               // ISO string
  invoiceNumber: string      // e.g. INV-2026-0001
  status: 'success' | 'failed' | 'pending'
}

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastMessage {
  id: string
  type: ToastType
  title: string
  message?: string
}

export type Page = 'dashboard' | 'employees' | 'payments' | 'invoices' | 'escrow'

/* ── Escrow / Freelance Jobs ──────────────────────── */
export type MilestoneStatus = 'pending' | 'submitted' | 'approved' | 'released' | 'rejected' | 'disputed'

export interface Milestone {
  id: string
  title: string
  description: string
  amount: number          // human-readable USDC
  deadline: string        // ISO date string (YYYY-MM-DD)
  autoReleaseDays: number // days after submission before auto-release is available
  status: MilestoneStatus
  submissionNote?: string
  submittedAt?: string
  rejectionFeedback?: string
  releasedAt?: string
  releasedTxHash?: `0x${string}`
}

export type JobStatus = 'active' | 'completed' | 'cancelled' | 'disputed'

export interface Job {
  id: string
  title: string
  description: string
  clientAddress: `0x${string}`
  freelancerAddress: `0x${string}`
  freelancerName: string
  totalAmount: number     // sum of milestone amounts
  milestones: Milestone[]
  status: JobStatus
  createdAt: string
}
