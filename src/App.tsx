import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConnectKitProvider } from 'connectkit'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { config } from './config/wagmi'
import { ToastProvider } from './components/Common/Toast'
import { Sidebar } from './components/Layout/Sidebar'
import { Header } from './components/Layout/Header'
import DashboardPage from './pages/DashboardPage'
import EmployeesPage from './pages/EmployeesPage'
import PaymentsPage from './pages/PaymentsPage'
import InvoicesPage from './pages/InvoicesPage'
import EscrowPage from './pages/EscrowPage'

const queryClient = new QueryClient()

export default function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConnectKitProvider
          theme="auto"
          mode="dark"
          customTheme={{
            '--ck-font-family': "'Inter', sans-serif",
            '--ck-border-radius': '12px',
            '--ck-body-background': '#ffffff',
            '--ck-body-color': '#1e293b',
            '--ck-primary-button-background': 'linear-gradient(135deg,#ffb08a,#ff6644)',
            '--ck-primary-button-color': '#ffffff',
            '--ck-connectbutton-background': 'linear-gradient(135deg,#ffb08a,#ff6644)',
            '--ck-connectbutton-color': '#ffffff',
            '--ck-connectbutton-border-radius': '12px',
            '--ck-connectbutton-box-shadow': '0 4px 20px rgba(255,110,75,0.3)',
          }}
        >
          <ToastProvider>
            <BrowserRouter>
              <div className="app-layout">
                <Sidebar />
                <div className="app-main">
                  <Header />
                  <main className="app-content">
                    <Routes>
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      <Route path="/dashboard" element={<DashboardPage />} />
                      <Route path="/employees" element={<EmployeesPage />} />
                      <Route path="/payments"  element={<PaymentsPage />} />
                      <Route path="/invoices"  element={<InvoicesPage />} />
                      <Route path="/escrow"    element={<EscrowPage />} />
                    </Routes>
                  </main>
                </div>
              </div>
            </BrowserRouter>
          </ToastProvider>
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
