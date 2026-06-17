import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Briefcase, BarChart2, Plus, LogOut } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()

  const link = (to, label, Icon) => (
    <Link to={to} style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 500,
      textDecoration: 'none',
      color: pathname === to ? '#6366f1' : '#4b5563',
      background: pathname === to ? '#ede9fe' : 'transparent',
    }}>
      <Icon size={16} /> {label}
    </Link>
  )

  return (
    <nav style={{
      background: '#fff', borderBottom: '1px solid #e5e7eb',
      padding: '0 24px', height: 56,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Briefcase size={20} color="#6366f1" />
        <span style={{ fontWeight: 700, fontSize: 16, color: '#1f2937', marginRight: 24 }}>JobTracker AI</span>
        {link('/', 'Dashboard', Briefcase)}
        {link('/analytics', 'Analytics', BarChart2)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 13, color: '#6b7280' }}>{user?.email}</span>
        <Link to="/jobs/new">
          <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={15} /> Add Job
          </button>
        </Link>
        <button className="btn-ghost" onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <LogOut size={15} /> Logout
        </button>
      </div>
    </nav>
  )
}
