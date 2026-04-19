import { PaymentRecord } from '../../types'
import { ARC_EXPLORER_URL } from '../../config/constants'

interface Props {
  payments: PaymentRecord[]
}

function shortTx(hash: string) {
  return `${hash.slice(0, 12)}...${hash.slice(-8)}`
}

export function PaymentHistory({ payments }: Props) {
  if (payments.length === 0) {
    return (
      <div className="table-wrap">
        <div className="empty-state">
          <div className="empty-icon">💸</div>
          <div className="empty-title">No payments yet</div>
          <div className="empty-sub">
            Payments you send will appear here with full transaction details.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Employee</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Status</th>
            <th>Transaction</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(p => (
            <tr key={p.id}>
              <td>
                <span style={{ fontFamily: 'monospace', color: 'var(--primary-light)', fontSize: 12 }}>
                  {p.invoiceNumber}
                </span>
              </td>
              <td>
                <div style={{ fontWeight: 600 }}>{p.employeeName}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.employeePosition}</div>
              </td>
              <td>
                <span style={{ fontWeight: 700, color: 'var(--success)' }}>
                  ${p.amount.toLocaleString()} USDC
                </span>
              </td>
              <td>
                <div style={{ fontSize: 13 }}>
                  {new Date(p.date).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric',
                  })}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {new Date(p.date).toLocaleTimeString('en-US', {
                    hour: '2-digit', minute: '2-digit',
                  })}
                </div>
              </td>
              <td>
                <span
                  className={`badge ${
                    p.status === 'success' ? 'badge-green'
                    : p.status === 'failed' ? 'badge-danger'
                    : 'badge-amber'
                  }`}
                >
                  {p.status === 'success' ? '✓ Success' : p.status === 'failed' ? '✕ Failed' : '⏳ Pending'}
                </span>
              </td>
              <td>
                <a
                  className="tx-link"
                  href={`${ARC_EXPLORER_URL}/tx/${p.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {shortTx(p.txHash)} ↗
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
