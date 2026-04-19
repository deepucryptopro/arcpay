import { Employee } from '../../types'

interface Props {
  employees: Employee[]
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function PayrollCalendar({ employees }: Props) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const today = now.getDate()

  const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const firstDay = new Date(year, month, 1).getDay()
  const totalDays = new Date(year, month + 1, 0).getDate()

  // Map day → employees due on that day
  const payMap = new Map<number, Employee[]>()
  employees.forEach(e => {
    const day = e.paymentDay
    if (day >= 1 && day <= totalDays) {
      const list = payMap.get(day) ?? []
      list.push(e)
      payMap.set(day, list)
    }
  })

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ]

  // Pad to complete weeks
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div className="calendar-card">
      <div className="calendar-header">
        <span className="calendar-title">📅 Payment Calendar</span>
        <span className="badge badge-indigo">{monthName}</span>
      </div>

      <div className="calendar-grid">
        {DAYS.map(d => (
          <div key={d} className="cal-day-header">{d}</div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} className="cal-day other-month" />

          const isToday = day === today
          const payCandidates = payMap.get(day)
          const hasPayment = payCandidates && payCandidates.length > 0

          return (
            <div
              key={day}
              className={[
                'cal-day',
                isToday     ? 'today'       : '',
                hasPayment  ? 'has-payment' : '',
              ].join(' ')}
              title={hasPayment ? payCandidates.map(e => e.name).join(', ') : undefined}
            >
              {day}
              {hasPayment && <div className="cal-dot" />}
            </div>
          )
        })}
      </div>

      {employees.length === 0 && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
          Add employees to see payment dates highlighted
        </p>
      )}
    </div>
  )
}
