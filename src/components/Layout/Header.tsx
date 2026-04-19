import { useLocation } from 'react-router-dom'
import { ConnectKitButton } from 'connectkit'
import { useAccount, useReadContract } from 'wagmi'
import { formatUnits } from 'viem'
import { USDC_ADDRESS, USDC_ABI } from '../../config/wagmi'

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard',  subtitle: 'Overview of your payroll operations' },
  '/employees': { title: 'Employees',  subtitle: 'Manage your team and payment details' },
  '/payments':  { title: 'Payments',   subtitle: 'Transaction history and payment records' },
  '/invoices':  { title: 'Invoices',   subtitle: 'Download and manage payment invoices' },
}

export function Header() {
  const { pathname } = useLocation()
  const { address, isConnected } = useAccount()

  const { data: rawBalance } = useReadContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: isConnected && !!address, refetchInterval: 10_000 },
  })

  const balance = rawBalance !== undefined
    ? parseFloat(formatUnits(rawBalance as bigint, 6)).toLocaleString(undefined, {
        minimumFractionDigits: 2, maximumFractionDigits: 2,
      })
    : '—'

  const meta = PAGE_META[pathname] ?? { title: 'Arc Payroll', subtitle: '' }

  return (
    <header className="header">
      <div className="header-left">
        <span className="header-title">{meta.title}</span>
        <span className="header-subtitle">{meta.subtitle}</span>
      </div>

      <div className="header-right">
        {isConnected && (
          <div className="balance-pill">
            <span className="balance-label">Treasury</span>
            <span className="balance-value">{balance} USDC</span>
          </div>
        )}
        <ConnectKitButton />
      </div>
    </header>
  )
}
