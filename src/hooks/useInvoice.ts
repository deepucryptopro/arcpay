import { useCallback } from 'react'
import { jsPDF } from 'jspdf'
import { Employee, PaymentRecord } from '../types'
import { ARC_EXPLORER_URL } from '../config/constants'

export function useInvoice() {
  const generateInvoice = useCallback(
    (payment: PaymentRecord, employee: Employee) => {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pw = doc.internal.pageSize.getWidth()
      const M = 20
      let y = M

      // Background
      doc.setFillColor(7, 11, 20)
      doc.rect(0, 0, pw, 297, 'F')

      // Top accent bar
      doc.setFillColor(99, 102, 241)
      doc.rect(0, 0, pw, 3, 'F')

      // Logo
      y = 20
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(22)
      doc.setTextColor(241, 245, 249)
      doc.text('Arc Payroll', M, y)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text('Powered by Circle USDC on Arc Testnet', M, y + 6)

      // INVOICE label
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(30)
      doc.setTextColor(99, 102, 241)
      doc.text('INVOICE', pw - M, y, { align: 'right' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(148, 163, 184)
      doc.text(payment.invoiceNumber, pw - M, y + 8, { align: 'right' })

      // Divider
      y = 44
      doc.setDrawColor(30, 41, 59)
      doc.setLineWidth(0.4)
      doc.line(M, y, pw - M, y)

      // Date row
      y += 10
      const dateStr = new Date(payment.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text('ISSUE DATE', M, y)
      doc.text('PAYMENT DATE', pw / 2, y)

      y += 5
      doc.setFontSize(10)
      doc.setTextColor(241, 245, 249)
      doc.text(dateStr, M, y)
      doc.text(dateStr, pw / 2, y)

      // From / To
      y += 16
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(99, 102, 241)
      doc.text('FROM', M, y)
      doc.text('TO', pw / 2, y)

      y += 5
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(241, 245, 249)
      doc.text('Arc Payroll Company', M, y)
      doc.text(employee.name, pw / 2, y)

      y += 5
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(148, 163, 184)
      doc.text('Arc Testnet', M, y)
      doc.text(employee.position, pw / 2, y)

      y += 5
      doc.setFontSize(7)
      doc.setTextColor(71, 85, 105)
      doc.text(employee.department || '', pw / 2, y)

      y += 4
      doc.setFontSize(7)
      doc.setTextColor(71, 85, 105)
      // Split long wallet address
      const wallet = employee.walletAddress
      doc.text(wallet.slice(0, 24) + '...', pw / 2, y)

      // Table
      y += 14
      doc.setFillColor(15, 23, 42)
      doc.rect(M, y, pw - M * 2, 10, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(99, 102, 241)
      doc.text('DESCRIPTION', M + 4, y + 7)
      doc.text('PERIOD', 115, y + 7)
      doc.text('AMOUNT', pw - M - 4, y + 7, { align: 'right' })

      y += 10
      doc.setFillColor(10, 16, 32)
      doc.rect(M, y, pw - M * 2, 14, 'F')
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(241, 245, 249)
      doc.text(`Salary — ${employee.position}`, M + 4, y + 9)

      const period = new Date(payment.date).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
      doc.setFontSize(9)
      doc.setTextColor(148, 163, 184)
      doc.text(period, 115, y + 9)

      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(16, 185, 129)
      doc.text(`$${payment.amount.toLocaleString()} USDC`, pw - M - 4, y + 9, {
        align: 'right',
      })

      // Total row
      y += 14
      doc.setDrawColor(30, 41, 59)
      doc.line(M, y, pw - M, y)
      y += 6
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(148, 163, 184)
      doc.text('TOTAL DUE', pw - M - 50, y + 4)
      doc.setFontSize(15)
      doc.setTextColor(16, 185, 129)
      doc.text(`$${payment.amount.toLocaleString()} USDC`, pw - M - 4, y + 4, {
        align: 'right',
      })

      // Transaction block
      y += 18
      doc.setFillColor(10, 14, 24)
      doc.setDrawColor(30, 41, 59)
      doc.roundedRect(M, y, pw - M * 2, 34, 3, 3, 'FD')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(99, 102, 241)
      doc.text('BLOCKCHAIN TRANSACTION RECORD', M + 6, y + 8)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text('Network:', M + 6, y + 16)
      doc.text('Status:', M + 6, y + 23)
      doc.text('TX Hash:', M + 6, y + 30)

      doc.setFont('helvetica', 'normal')
      doc.setTextColor(241, 245, 249)
      doc.text('Arc Testnet · Chain ID: 5042002 · Circle USDC', M + 28, y + 16)
      doc.setTextColor(16, 185, 129)
      doc.text(payment.status.toUpperCase(), M + 28, y + 23)
      doc.setTextColor(148, 163, 184)
      doc.setFontSize(7)
      const txLine1 = payment.txHash.slice(0, 42)
      const txLine2 = payment.txHash.slice(42)
      doc.text(txLine1, M + 28, y + 30)
      if (txLine2) doc.text(txLine2, M + 28, y + 35)

      // Explorer
      y += 42
      doc.setFontSize(8)
      doc.setTextColor(99, 102, 241)
      doc.text(
        `🔍 View on Arc Explorer: ${ARC_EXPLORER_URL}/tx/${payment.txHash}`,
        M,
        y
      )

      // Footer
      y = 272
      doc.setDrawColor(30, 41, 59)
      doc.line(M, y, pw - M, y)
      y += 6
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7)
      doc.setTextColor(71, 85, 105)
      doc.text(
        'Arc Payroll · Powered by Circle USDC on Arc Testnet · testnet.arcscan.app',
        pw / 2,
        y,
        { align: 'center' }
      )
      doc.text(
        'This invoice is an automated record of a USDC payment executed on-chain.',
        pw / 2,
        y + 4,
        { align: 'center' }
      )

      // Bottom accent bar
      doc.setFillColor(99, 102, 241)
      doc.rect(0, 294, pw, 3, 'F')

      const filename = `${payment.invoiceNumber}-${employee.name.replace(/\s+/g, '-')}.pdf`
      doc.save(filename)
    },
    []
  )

  return { generateInvoice }
}
