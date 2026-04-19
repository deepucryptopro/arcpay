import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../config/constants'

/** Coral-gradient "A with a smile" SVG logo */
function ArcLogo({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="arcGrad" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#ffb08a" />
          <stop offset="100%" stopColor="#ff6644" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Left leg */}
      <path
        d="M12 68 Q12 74 18 74 Q24 74 26 68 L40 22 L54 68 Q56 74 62 74 Q68 74 68 68 L40 8 Z"
        fill="url(#arcGrad)"
        filter="url(#glow)"
        strokeLinejoin="round"
      />
      {/* Triangular negative space / crossbar gap */}
      <polygon points="40,26 30,54 50,54" fill="white" opacity="0.9" />
      {/* Smile — replaces the crossbar */}
      <path
        d="M28 63 Q40 73 52 63"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <ArcLogo size={38} />
        </div>
        <div className="sidebar-brand-text">
          <span className="sidebar-name">Arc Payroll</span>
          <span className="sidebar-tagline">Powered by Circle USDC</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="network-badge">
          <div className="network-dot" />
          <span className="network-text">Arc Testnet Live</span>
        </div>
      </div>
    </aside>
  )
}

export { ArcLogo }
