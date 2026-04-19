import { Employee } from '../../types'

interface Props {
  employee: Employee
  isLoading: boolean
  onConfirm: () => void
  onClose: () => void
}

function shortAddress(addr: string) {
  return `${addr.slice(0, 10)}...${addr.slice(-8)}`
}

export function PaymentModal({ employee, isLoading, onConfirm, onClose }: Props) {
  return (
    <div className="modal-overlay" onClick={!isLoading ? onClose : undefined}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="modal-title">Confirm Payment</div>
            <div className="modal-subtitle">
              This will submit a USDC transfer on Arc Testnet
            </div>
          </div>
          {!isLoading && (
            <button className="modal-close" onClick={onClose}>✕</button>
          )}
        </div>

        <div className="modal-body">
          {/* Amount */}
          <div style={{
            textAlign: 'center',
            padding: '24px 0',
            borderBottom: '1px solid var(--border)',
            marginBottom: 20,
          }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
              USDC to send
            </div>
            <div className="payment-amount-large">
              ${employee.salary.toLocaleString()}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              USDC · 6 decimals (Arc ERC-20)
            </div>
          </div>

          {/* Details */}
          <div>
            <div className="payment-detail-row">
              <span className="payment-detail-label">Employee</span>
              <span className="payment-detail-value">{employee.name}</span>
            </div>
            <div className="payment-detail-row">
              <span className="payment-detail-label">Position</span>
              <span className="payment-detail-value">{employee.position}</span>
            </div>
            <div className="payment-detail-row">
              <span className="payment-detail-label">Department</span>
              <span className="payment-detail-value">{employee.department}</span>
            </div>
            <div className="payment-detail-row">
              <span className="payment-detail-label">Recipient Wallet</span>
              <span
                className="payment-detail-value"
                style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--primary-light)' }}
              >
                {shortAddress(employee.walletAddress)}
              </span>
            </div>
            <div className="payment-detail-row">
              <span className="payment-detail-label">Network</span>
              <span className="payment-detail-value">
                <span className="badge badge-green" style={{ padding: '2px 8px' }}>
                  ● Arc Testnet
                </span>
              </span>
            </div>
            <div className="payment-detail-row">
              <span className="payment-detail-label">Gas Token</span>
              <span className="payment-detail-value" style={{ color: 'var(--accent)' }}>
                USDC (no ETH needed)
              </span>
            </div>
          </div>

          {/* Warning */}
          <div className="alert-banner warning" style={{ marginTop: 18, marginBottom: 0 }}>
            <span className="alert-icon">⚠️</span>
            <div className="alert-text">
              <div className="alert-title">Confirm in your wallet</div>
              <div className="alert-sub">MetaMask will prompt you to approve this transaction.</div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            id="confirm-payment-btn"
            className="btn btn-success"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <><div className="spinner" /> Processing…</>
            ) : (
              <>💸 Send ${employee.salary.toLocaleString()} USDC</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
