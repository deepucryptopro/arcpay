import { useState, useCallback } from 'react'
import { useWriteContract, usePublicClient, useAccount } from 'wagmi'
import { parseUnits } from 'viem'
import { USDC_ADDRESS, USDC_ABI } from '../config/wagmi'
import { Employee, PaymentRecord } from '../types'

const STORAGE_KEY = 'arc_payroll_payments'
const COUNTER_KEY = 'arc_payroll_invoice_counter'

function loadPayments(): PaymentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist(payments: PaymentRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payments))
}

function nextInvoiceNumber(): string {
  const n = parseInt(localStorage.getItem(COUNTER_KEY) || '0', 10) + 1
  localStorage.setItem(COUNTER_KEY, n.toString())
  const year = new Date().getFullYear()
  return `INV-${year}-${n.toString().padStart(4, '0')}`
}

export function usePayroll() {
  const [payments, setPayments] = useState<PaymentRecord[]>(loadPayments)
  const [isLoading, setIsLoading] = useState(false)

  const { writeContractAsync } = useWriteContract()
  const publicClient = usePublicClient()
  const { address } = useAccount()

  const sendPayment = useCallback(
    async (employee: Employee): Promise<PaymentRecord> => {
      if (!address) throw new Error('Wallet not connected')
      if (!publicClient) throw new Error('Public client unavailable')

      setIsLoading(true)
      try {
        // USDC ERC-20 on Arc always uses 6 decimals — never 18
        const amount = parseUnits(employee.salary.toString(), 6)

        const hash = await writeContractAsync({
          address: USDC_ADDRESS,
          abi: USDC_ABI,
          functionName: 'transfer',
          args: [employee.walletAddress, amount],
        })

        // Wait for on-chain confirmation before marking success
        const receipt = await publicClient.waitForTransactionReceipt({ hash })

        const record: PaymentRecord = {
          id: crypto.randomUUID(),
          employeeId: employee.id,
          employeeName: employee.name,
          employeePosition: employee.position,
          employeeWallet: employee.walletAddress,
          amount: employee.salary,
          txHash: receipt.transactionHash,
          date: new Date().toISOString(),
          invoiceNumber: nextInvoiceNumber(),
          status: receipt.status === 'success' ? 'success' : 'failed',
        }

        setPayments(prev => {
          const next = [record, ...prev]
          persist(next)
          return next
        })

        return record
      } finally {
        setIsLoading(false)
      }
    },
    [address, publicClient, writeContractAsync]
  )

  const getPaymentsForEmployee = useCallback(
    (employeeId: string) => payments.filter(p => p.employeeId === employeeId),
    [payments]
  )

  const getTotalPaidThisMonth = useCallback(() => {
    const now = new Date()
    return payments
      .filter(p => {
        const d = new Date(p.date)
        return (
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear() &&
          p.status === 'success'
        )
      })
      .reduce((sum, p) => sum + p.amount, 0)
  }, [payments])

  const getPendingCount = useCallback(
    () => payments.filter(p => p.status === 'pending').length,
    [payments]
  )

  return {
    payments,
    isLoading,
    sendPayment,
    getPaymentsForEmployee,
    getTotalPaidThisMonth,
    getPendingCount,
  }
}
