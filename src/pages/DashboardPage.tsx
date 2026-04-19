import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { useEmployees } from '../hooks/useEmployees'
import { usePayroll } from '../hooks/usePayroll'
import { useInvoice } from '../hooks/useInvoice'
import { useToast } from '../components/Common/Toast'
import { StatsCards } from '../components/Dashboard/StatsCards'
import { PayrollCalendar } from '../components/Dashboard/PayrollCalendar'
import { PaymentModal } from '../components/Payments/PaymentModal'
import { ArcLogo } from '../components/Layout/Sidebar'
import { Employee } from '../types'

export default function DashboardPage() {
  const { isConnected } = useAccount()
  const { employees, getDueToday, getNextPayDate } = useEmployees()
  const { sendPayment, isLoading, getTotalPaidThisMonth, payments } = usePayroll()
  const { generateInvoice } = useInvoice()
  const { addToast } = useToast()

  const [payingEmployee, setPayingEmployee] = useState<Employee | null>(null)
  const [autoBannerDismissed, setAutoBannerDismissed] = useState(false)

  const dueToday = getDueToday()
  const nextPayDay = getNextPayDate()
  const totalPaid = getTotalPaidThisMonth()
  const autoPayDue = dueToday.filter(e => e.autoPayEnabled)

  useEffect(() => {
    if (autoPayDue.length > 0 && !autoBannerDismissed) {
      addToast('warning', '⚡ Auto-Pay Due', `${autoPayDue.length} employee(s) scheduled for today.`)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handlePay(employee: Employee) {
    if (!isConnected) {
      addToast('error', 'Wallet not connected', 'Connect your wallet first to send payments.')
      return
    }
    try {
      const record = await sendPayment(employee)
      setPayingEmployee(null)
      addToast('success', 'Payment sent!', `$${employee.salary.toLocaleString()} USDC → ${employee.name}`)
      generateInvoice(record, employee)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction failed'
      addToast('error', 'Payment failed', msg.slice(0, 100))
    }
  }

  return (
    <div>
      {/* ── Hero heading ── */}
      <div className="dashboard-hero">
        <div className="hero-logo">
          <ArcLogo size={56} />
        </div>
        <div>
          <div className="hero-title">ARC PAYROLL</div>
          <div className="hero-sub">
            {employees.length > 0
              ? `Managing ${employees.length} employee${employees.length !== 1 ? 's' : ''} · ${dueToday.length} due today`
              : 'Get started by adding your first employee'}
          </div>
        </div>
      </div>

      {/* Stats */}
      <StatsCards
        totalEmployees={employees.length}
        nextPayDay={nextPayDay}
        totalPaidThisMonth={totalPaid}
        dueToday={dueToday.length}
      />

      {/* Due today alert */}
      {dueToday.length > 0 && !autoBannerDismissed && (
        <div className="alert-banner warning">
          <span className="alert-icon">⚡</span>
          <div className="alert-text">
            <div className="alert-title">{dueToday.length} Payment{dueToday.length !== 1 ? 's' : ''} Due Today</div>
            <div className="alert-sub">{dueToday.map(e => e.name).join(', ')}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {dueToday.map(e => (
              <button key={e.id} className="btn btn-primary btn-sm" onClick={() => setPayingEmployee(e)}>
                Pay {e.name.split(' ')[0]}
              </button>
            ))}
            <button className="btn btn-secondary btn-sm" onClick={() => setAutoBannerDismissed(true)}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Connect wallet nudge */}
      {!isConnected && (
        <div className="alert-banner success">
          <span className="alert-icon">🔗</span>
          <div className="alert-text">
            <div className="alert-title">Connect your wallet to enable payments</div>
            <div className="alert-sub">Use the Connect Wallet button in the top-right to get started.</div>
          </div>
        </div>
      )}

      {/* Main grid */}
      <div className="dashboard-grid">
        {/* Recent payments */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 18, color: 'var(--text)' }}>
            📊 Recent Payments
          </div>
          {payments.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 0' }}>
              {/* Money illustration */}
              <div style={{ marginBottom: 12 }}>
                <svg width="80" height="70" viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <ellipse cx="40" cy="55" rx="28" ry="8" fill="#ffe4d6" />
                  {/* Stack of bills */}
                  <rect x="10" y="38" width="60" height="20" rx="4" fill="#ffcba8" />
                  <rect x="12" y="32" width="60" height="20" rx="4" fill="#ffb394" />
                  <rect x="14" y="26" width="60" height="20" rx="4" fill="#ff9d7a" />
                  <rect x="16" y="20" width="58" height="20" rx="4" fill="#ff8762" />
                  {/* Dollar sign */}
                  <text x="38" y="34" fontSize="12" fill="white" fontWeight="700" fontFamily="sans-serif">$</text>
                  {/* Hand */}
                  <path d="M30 38 Q28 20 35 14 Q38 10 42 14 Q46 10 50 14 Q54 10 56 16 Q58 10 62 16 L62 38" fill="#ffb08a" stroke="#ff8d6f" strokeWidth="1.5"/>
                </svg>
              </div>
              <div className="empty-sub">No payments yet. Pay your first employee to see history here.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {payments.slice(0, 5).map(p => (
                <div key={p.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: 'var(--bg)',
                  borderRadius: 'var(--r-md)',
                  border: '1px solid var(--border)',
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{p.employeeName}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      {' · '}{p.invoiceNumber}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontWeight: 700, color: 'var(--success)' }}>
                      ${p.amount.toLocaleString()} USDC
                    </span>
                    <span className={`badge ${p.status === 'success' ? 'badge-green' : 'badge-danger'}`}>
                      {p.status === 'success' ? '✓' : '✕'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Calendar */}
        <PayrollCalendar employees={employees} />
      </div>

      {payingEmployee && (
        <PaymentModal
          employee={payingEmployee}
          isLoading={isLoading}
          onConfirm={() => handlePay(payingEmployee)}
          onClose={() => !isLoading && setPayingEmployee(null)}
        />
      )}
    </div>
  )
}
