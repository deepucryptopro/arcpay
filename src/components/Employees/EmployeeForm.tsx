import { useState } from 'react'
import { Employee } from '../../types'
import { isAddress } from 'viem'

interface Props {
  initial?: Partial<Employee>
  onSave: (data: Omit<Employee, 'id' | 'createdAt'>) => void
  onClose: () => void
}

const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'Finance', 'Operations', 'HR', 'Legal', 'Other']

export function EmployeeForm({ initial, onSave, onClose }: Props) {
  const [form, setForm] = useState({
    name:           initial?.name ?? '',
    position:       initial?.position ?? '',
    department:     initial?.department ?? '',
    email:          initial?.email ?? '',
    walletAddress:  initial?.walletAddress ?? '',
    salary:         initial?.salary?.toString() ?? '',
    paymentDay:     initial?.paymentDay?.toString() ?? '1',
    autoPayEnabled: initial?.autoPayEnabled ?? false,
  })
  const [errors, setErrors] = useState<Partial<typeof form>>({})

  function validate(): boolean {
    const e: Partial<typeof form> = {}
    if (!form.name.trim())            e.name = 'Name is required'
    if (!form.position.trim())        e.position = 'Position is required'
    if (!form.department)             e.department = 'Department is required'
    if (!isAddress(form.walletAddress)) e.walletAddress = 'Invalid Ethereum address (0x...)'
    const sal = parseFloat(form.salary)
    if (isNaN(sal) || sal <= 0)       e.salary = 'Enter a valid USDC amount'
    const day = parseInt(form.paymentDay)
    if (isNaN(day) || day < 1 || day > 31) e.paymentDay = 'Day must be 1–31'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    if (!validate()) return
    onSave({
      name:           form.name.trim(),
      position:       form.position.trim(),
      department:     form.department,
      email:          form.email.trim() || undefined,
      walletAddress:  form.walletAddress as `0x${string}`,
      salary:         parseFloat(form.salary),
      paymentDay:     parseInt(form.paymentDay),
      autoPayEnabled: form.autoPayEnabled,
    })
  }

  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [key]: e.target.value }))

  const isEdit = !!initial?.id

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-title">{isEdit ? 'Edit Employee' : 'Add Employee'}</div>
            <div className="modal-subtitle">
              {isEdit ? 'Update employee payment details' : 'Add a new team member to payroll'}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid gap-4">
              {/* Row 1: Name + Position */}
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    id="emp-name"
                    className={`form-input${errors.name ? ' error' : ''}`}
                    placeholder="Jane Smith"
                    value={form.name}
                    onChange={set('name')}
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Position *</label>
                  <input
                    id="emp-position"
                    className={`form-input${errors.position ? ' error' : ''}`}
                    placeholder="Senior Engineer"
                    value={form.position}
                    onChange={set('position')}
                  />
                  {errors.position && <span className="form-error">{errors.position}</span>}
                </div>
              </div>

              {/* Row 2: Department + Email */}
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Department *</label>
                  <select
                    id="emp-department"
                    className={`form-select${errors.department ? ' error' : ''}`}
                    value={form.department}
                    onChange={set('department')}
                  >
                    <option value="">Select department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors.department && <span className="form-error">{errors.department}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email (optional)</label>
                  <input
                    id="emp-email"
                    type="email"
                    className="form-input"
                    placeholder="jane@company.com"
                    value={form.email}
                    onChange={set('email')}
                  />
                </div>
              </div>

              {/* Wallet address */}
              <div className="form-group">
                <label className="form-label">Wallet Address (USDC recipient) *</label>
                <input
                  id="emp-wallet"
                  className={`form-input${errors.walletAddress ? ' error' : ''}`}
                  placeholder="0x..."
                  value={form.walletAddress}
                  onChange={set('walletAddress')}
                  style={{ fontFamily: 'monospace', fontSize: 12 }}
                />
                {errors.walletAddress && <span className="form-error">{errors.walletAddress}</span>}
              </div>

              {/* Salary + Payment day */}
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Monthly Salary (USDC) *</label>
                  <input
                    id="emp-salary"
                    type="number"
                    min="1"
                    step="0.01"
                    className={`form-input${errors.salary ? ' error' : ''}`}
                    placeholder="5000"
                    value={form.salary}
                    onChange={set('salary')}
                  />
                  {errors.salary && <span className="form-error">{errors.salary}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Day of Month *</label>
                  <input
                    id="emp-pay-day"
                    type="number"
                    min="1"
                    max="31"
                    className={`form-input${errors.paymentDay ? ' error' : ''}`}
                    placeholder="1"
                    value={form.paymentDay}
                    onChange={set('paymentDay')}
                  />
                  {errors.paymentDay && <span className="form-error">{errors.paymentDay}</span>}
                </div>
              </div>

              {/* Auto-pay toggle */}
              <div className="toggle-wrapper">
                <div className="toggle-info">
                  <span className="toggle-label">⚡ Auto-Pay</span>
                  <span className="toggle-desc">
                    Automatically prompt payment on the scheduled date when app opens
                  </span>
                </div>
                <label className="toggle">
                  <input
                    id="emp-autopay"
                    type="checkbox"
                    checked={form.autoPayEnabled}
                    onChange={e => setForm(p => ({ ...p, autoPayEnabled: e.target.checked }))}
                  />
                  <div className="toggle-track" />
                  <div className="toggle-thumb" />
                </label>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" id="emp-save-btn" className="btn btn-primary">
              {isEdit ? '✓ Save Changes' : '+ Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
