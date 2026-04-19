import { useState } from 'react'
import { useAccount } from 'wagmi'
import { useEmployees } from '../hooks/useEmployees'
import { usePayroll } from '../hooks/usePayroll'
import { useInvoice } from '../hooks/useInvoice'
import { useToast } from '../components/Common/Toast'
import { EmployeeCard } from '../components/Employees/EmployeeCard'
import { EmployeeForm } from '../components/Employees/EmployeeForm'
import { PaymentModal } from '../components/Payments/PaymentModal'
import { Employee } from '../types'

export default function EmployeesPage() {
  const { isConnected } = useAccount()
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useEmployees()
  const { sendPayment, isLoading } = usePayroll()
  const { generateInvoice } = useInvoice()
  const { addToast } = useToast()

  const [showForm, setShowForm] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [payingEmployee, setPayingEmployee] = useState<Employee | null>(null)
  const [search, setSearch] = useState('')

  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.position.toLowerCase().includes(search.toLowerCase()) ||
    e.department.toLowerCase().includes(search.toLowerCase())
  )

  function handleSave(data: Omit<Employee, 'id' | 'createdAt'>) {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, data)
      addToast('success', 'Employee updated', `${data.name}'s details saved.`)
    } else {
      addEmployee(data)
      addToast('success', 'Employee added', `${data.name} has been added to payroll.`)
    }
    setShowForm(false)
    setEditingEmployee(null)
  }

  async function handlePay(employee: Employee) {
    if (!isConnected) {
      addToast('error', 'Wallet not connected', 'Please connect your wallet to send payments.')
      return
    }
    try {
      const record = await sendPayment(employee)
      setPayingEmployee(null)
      addToast('success', 'Payment sent!', `$${employee.salary.toLocaleString()} USDC → ${employee.name}`)
      generateInvoice(record, employee)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction failed'
      addToast('error', 'Payment failed', msg.slice(0, 120))
    }
  }

  return (
    <div>
      {/* Page header */}
      <div className="page-header">
        <div>
          <div className="page-title">Employees</div>
          <div className="page-subtitle">
            {employees.length} team member{employees.length !== 1 ? 's' : ''} on payroll
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              id="employee-search"
              className="search-input"
              placeholder="Search employees…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button
            id="add-employee-btn"
            className="btn btn-primary"
            onClick={() => { setEditingEmployee(null); setShowForm(true) }}
          >
            + Add Employee
          </button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <div className="empty-title">
              {search ? 'No results found' : 'No employees yet'}
            </div>
            <div className="empty-sub">
              {search
                ? `No employees match "${search}"`
                : 'Add your first team member to get started with payroll.'}
            </div>
            {!search && (
              <button
                className="btn btn-primary"
                onClick={() => { setEditingEmployee(null); setShowForm(true) }}
              >
                + Add First Employee
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="employees-grid">
          {filtered.map(emp => (
            <EmployeeCard
              key={emp.id}
              employee={emp}
              onPay={e => setPayingEmployee(e)}
              onEdit={e => { setEditingEmployee(e); setShowForm(true) }}
              onDelete={deleteEmployee}
            />
          ))}
        </div>
      )}

      {/* Forms / Modals */}
      {showForm && (
        <EmployeeForm
          initial={editingEmployee ?? undefined}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingEmployee(null) }}
        />
      )}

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
