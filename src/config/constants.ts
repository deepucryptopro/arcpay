export const ARC_EXPLORER_URL = 'https://testnet.arcscan.app'
export const ARC_FAUCET_URL = 'https://faucet.circle.com'
export const ARC_RPC_URL = 'https://rpc.testnet.arc.network'
export const ARC_CHAIN_ID = 5042002

// USDC on Arc uses 6 decimals in ERC-20 mode
// Native gas (USDC as msg.value) uses 18 decimals — but we never use that in payroll
export const USDC_DECIMALS = 6

export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: '⬡' },
  { path: '/employees', label: 'Employees', icon: '👥' },
  { path: '/payments',  label: 'Payments',  icon: '💸' },
  { path: '/invoices',  label: 'Invoices',  icon: '📄' },
  { path: '/escrow',    label: 'Escrow',    icon: '🔒' },
] as const
