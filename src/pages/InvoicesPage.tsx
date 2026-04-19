import { usePayroll } from '../hooks/usePayroll'
import { useEmployees } from '../hooks/useEmployees'
import { useInvoice } from '../hooks/useInvoice'
import { useToast } from '../components/Common/Toast'
import { InvoiceCard } from '../components/Invoices/InvoiceCard'

export default function InvoicesPage() {
  const { payments } = usePayroll()
  const { getEmployeeById } = useEmployees()
  const { generateInvoice } = useInvoice()
  const { addToast } = useToast()

  function handleDownload(paymentId: string) {
    const payment = payments.find(p => p.id === paymentId)
    if (!payment) return
    const employee = getEmployeeById(payment.employeeId)
    if (!employee) {
      addToast('error', 'Employee not found', 'Employee data may have been deleted.')
      return
    }
    generateInvoice(payment, employee)
    addToast('success', 'Invoice downloaded', `${payment.invoiceNumber} saved to your device.`)
  }

  const successPayments = payments.filter(p => p.status === 'success')

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Invoices</div>
          <div className="page-subtitle">
            {successPayments.length} invoice{successPayments.length !== 1 ? 's' : ''} · Download PDF for any payment
          </div>
        </div>
      </div>

      {successPayments.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <div className="empty-title">No invoices yet</div>
            <div className="empty-sub">
              Invoices are automatically generated for each successful USDC payment. Send your first payroll to get started.
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Total banner */}
          <div className="alert-banner success" style={{ marginBottom: 24 }}>
            <span className="alert-icon">📊</span>
            <div className="alert-text">
              <div className="alert-title">
                ${successPayments.reduce((s, p) => s + p.amount, 0).toLocaleString()} USDC total disbursed
              </div>
              <div className="alert-sub">
                {successPayments.length} invoices · All payments confirmed on Arc Testnet
              </div>
            </div>
          </div>

          <div className="invoices-grid">
            {successPayments.map(payment => (
              <InvoiceCard
                key={payment.id}
                payment={payment}
                employee={getEmployeeById(payment.employeeId)}
                onDownload={() => handleDownload(payment.id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
