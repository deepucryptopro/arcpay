import { useState } from 'react'
import { usePayroll } from '../hooks/usePayroll'
import { PaymentHistory } from '../components/Payments/PaymentHistory'

export default function PaymentsPage() {
  const { payments, getTotalPaidThisMonth } = usePayroll()
  const [filter, setFilter] = useState<'all' | 'success' | 'failed'>('all')

  const filtered = payments.filter(p => filter === 'all' || p.status === filter)
  const totalThisMonth = getTotalPaidThisMonth()
  const successCount = payments.filter(p => p.status === 'success').length

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Payment History</div>
          <div className="page-subtitle">
            {payments.length} total transaction{payments.length !== 1 ? 's' : ''} ·{' '}
            ${totalThisMonth.toLocaleString()} USDC disbursed this month
          </div>
        </div>
      </div>

      {/* Summary pills */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div className="card" style={{ padding: '14px 20px', flex: 1 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>
            TOTAL SENT
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--success)' }}>
            ${payments.filter(p => p.status === 'success').reduce((s, p) => s + p.amount, 0).toLocaleString()} USDC
          </div>
        </div>
        <div className="card" style={{ padding: '14px 20px', flex: 1 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>
            SUCCESSFUL
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)' }}>
            {successCount} / {payments.length}
          </div>
        </div>
        <div className="card" style={{ padding: '14px 20px', flex: 1 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>
            THIS MONTH
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary-light)' }}>
            ${totalThisMonth.toLocaleString()} USDC
          </div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {(['all', 'success', 'failed'] as const).map(f => (
          <button
            key={f}
            id={`filter-${f}`}
            className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : f === 'success' ? '✓ Successful' : '✕ Failed'}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)', alignSelf: 'center' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <PaymentHistory payments={filtered} />
    </div>
  )
}
