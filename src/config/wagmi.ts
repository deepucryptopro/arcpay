import { createConfig, http } from 'wagmi'
import { arcTestnet } from 'viem/chains'
import { getDefaultConfig } from 'connectkit'

export const USDC_ADDRESS = '0x3600000000000000000000000000000000000000' as const

export const USDC_ABI = [
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'decimals',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
  },
] as const

// Arc Testnet is built into viem/chains — no custom definition needed
export const config = createConfig(
  getDefaultConfig({
    chains: [arcTestnet],
    transports: {
      [arcTestnet.id]: http('https://rpc.testnet.arc.network'),
    },
    walletConnectProjectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'demo',
    appName: 'Arc Payroll',
    appDescription: 'Employee payroll system powered by Circle USDC on Arc',
    appUrl: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173',
  })
)
