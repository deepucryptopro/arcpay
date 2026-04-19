import { PaymentRecord, Employee } from '../../types'

interface Props {
  payment: PaymentRecord
  employee?: Employee
  onDownload: () => void
}

export function InvoiceCard({ payment, employee, onDownload }: Props) {
  const dateStr = new Date(payment.date).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  })

  return (
    <div className="invoice-card">
      <div className="invoice-header">
        <span className="invoice-number">{payment.invoiceNumber}</span>
        <span
          className={`badge ${
            payment.status === 'success' ? 'badge-green'
            : payment.status === 'failed'  ? 'badge-danger'
            : 'badge-amber'
          }`}
        >
          {payment.status === 'success' ? '✓ Paid' : payment.status === 'failed' ? '✕ Failed' : '⏳'}
        </span>
      </div>

      <div className="invoice-amount">${payment.amount.toLocaleString()} USDC</div>

      <div className="invoice-meta">
        <div className="invoice-employee">{payment.employeeName}</div>
        <div className="invoice-date">{payment.employeePosition} · {dateStr}</div>
      </div>

      <div style={{
        padding: '10px 12px',
        background: 'var(--bg-2)',
        borderRadius: 'var(--r-sm)',
        fontSize: 10,
        color: 'var(--text-muted)',
        fontFamily: 'monospace',
        wordBreak: 'break-all',
      }}>
        {payment.txHash.slice(0, 26)}...
      </div>

      <button
        id={`download-invoice-${payment.id}`}
        className="btn btn-secondary btn-sm w-full"
        onClick={onDownload}
        disabled={!employee}
      >
        📄 Download PDF Invoice
      </button>
    </div>
  )
}
