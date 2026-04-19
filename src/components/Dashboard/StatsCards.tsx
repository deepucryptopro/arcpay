interface Props {
  totalEmployees: number
  nextPayDay: number | null
  totalPaidThisMonth: number
  dueToday: number
}

export function StatsCards({ totalEmployees, nextPayDay, totalPaidThisMonth, dueToday }: Props) {
  const nextPayLabel = nextPayDay !== null
    ? `Day ${nextPayDay} of this month`
    : 'No upcoming payments'

  return (
    <div className="stats-grid">
      <div className="stat-card indigo">
        <div className="stat-icon indigo">👥</div>
        <div className="stat-label">Total Employees</div>
        <div className="stat-value">{totalEmployees}</div>
        <div className="stat-sub">Active team members</div>
      </div>

      <div className="stat-card cyan">
        <div className="stat-icon cyan">📅</div>
        <div className="stat-label">Next Pay Date</div>
        <div className="stat-value" style={{ fontSize: nextPayDay !== null ? 28 : 16 }}>
          {nextPayDay !== null ? `${nextPayDay}${ordinal(nextPayDay)}` : '—'}
        </div>
        <div className="stat-sub">{nextPayLabel}</div>
      </div>

      <div className="stat-card green">
        <div className="stat-icon green">💰</div>
        <div className="stat-label">Paid This Month</div>
        <div className="stat-value green">
          ${totalPaidThisMonth.toLocaleString()}
        </div>
        <div className="stat-sub">USDC disbursed</div>
      </div>

      <div className="stat-card amber">
        <div className="stat-icon amber">⚡</div>
        <div className="stat-label">Due Today</div>
        <div className="stat-value" style={{ color: dueToday > 0 ? 'var(--warning)' : undefined }}>
          {dueToday}
        </div>
        <div className="stat-sub">{dueToday > 0 ? 'Payments pending' : 'All clear'}</div>
      </div>
    </div>
  )
}

function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return s[(v - 20) % 10] || s[v] || s[0]
}
