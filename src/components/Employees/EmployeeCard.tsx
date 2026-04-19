import { Employee } from '../../types'

interface Props {
  employee: Employee
  onPay: (employee: Employee) => void
  onEdit: (employee: Employee) => void
  onDelete: (id: string) => void
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

function shortAddress(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}

function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return s[(v - 20) % 10] || s[v] || s[0]
}

const todayDay = new Date().getDate()

export function EmployeeCard({ employee, onPay, onEdit, onDelete }: Props) {
  const isDueToday = employee.paymentDay === todayDay

  return (
    <div className="employee-card">
      <div className="employee-card-header">
        <div className="employee-avatar">{initials(employee.name)}</div>
        <div className="employee-info">
          <div className="employee-name">{employee.name}</div>
          <div className="employee-position">{employee.position}</div>
          <div className="employee-dept">{employee.department}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
          {isDueToday && <span className="badge badge-amber">⚡ Due Today</span>}
          {employee.autoPayEnabled && <span className="badge badge-cyan">Auto-Pay</span>}
        </div>
      </div>

      {/* Wallet */}
      <div className="employee-card-wallet">
        🔑 {shortAddress(employee.walletAddress)}
      </div>

      {/* Salary */}
      <div className="employee-card-salary">
        <span className="salary-value">${employee.salary.toLocaleString()}</span>
        <span className="salary-unit">USDC</span>
        <span className="salary-period">/ month</span>
      </div>

      {/* Meta badges */}
      <div className="employee-card-meta">
        <span className="badge badge-gray">📅 Day {employee.paymentDay}{ordinal(employee.paymentDay)}</span>
        <span className="badge badge-indigo">🏢 {employee.department}</span>
      </div>

      {/* Actions */}
      <div className="employee-card-actions">
        <button
          id={`pay-${employee.id}`}
          className="btn btn-success btn-sm"
          style={{ flex: 1 }}
          onClick={() => onPay(employee)}
        >
          💸 Pay Now
        </button>
        <button
          id={`edit-${employee.id}`}
          className="btn btn-secondary btn-icon"
          onClick={() => onEdit(employee)}
          title="Edit"
        >
          ✏️
        </button>
        <button
          id={`delete-${employee.id}`}
          className="btn btn-danger btn-icon"
          onClick={() => {
            if (confirm(`Remove ${employee.name} from payroll?`)) onDelete(employee.id)
          }}
          title="Delete"
        >
          🗑
        </button>
      </div>
    </div>
  )
}
