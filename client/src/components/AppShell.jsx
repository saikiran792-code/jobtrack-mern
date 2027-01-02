import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, ChartNoAxesCombined, CirclePlus, FileText, KeyRound, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { NotificationBell } from './NotificationBell'

function Brand() {
  return <span className="brand"><span className="brand-mark"><BriefcaseBusiness size={17} strokeWidth={2.4} /></span>JobTrack</span>
}

export function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  async function handleLogout() {
    try { await logout() } catch { /* Local credentials are cleared even if the API is offline. */ }
    closeMenu()
    navigate('/login', { replace: true })
  }

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/applications', label: 'My applications', icon: ChartNoAxesCombined },
    { to: '/settings/resume', label: 'My resume', icon: FileText },
    { to: '/settings/security', label: 'Change password', icon: KeyRound },
  ]

  return <div className="app-frame">
    <div className="mobile-topbar">
      <Brand />
      <div className="mobile-topbar-actions"><NotificationBell /><button className="icon-btn" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X size={19} /> : <Menu size={19} />}
      </button></div>
    </div>
    {menuOpen && <button className="mobile-overlay" aria-label="Close navigation" onClick={closeMenu} />}
    <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
      <Brand />
      <div className="nav-label">Workspace</div>
      <nav className="nav-links" aria-label="Main navigation">
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={closeMenu} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          <Icon size={16} strokeWidth={1.8} /> {label}
        </NavLink>)}
        <NavLink to="/applications/new" onClick={closeMenu} className={({ isActive }) => `nav-link add-link${isActive ? ' active' : ''}`}>
          <CirclePlus size={16} strokeWidth={1.8} /> Add application
        </NavLink>
      </nav>
      <div className="sidebar-bottom">
        <div className="profile-block">
          <span className="avatar">{user?.name?.trim()?.[0]?.toUpperCase() || 'J'}</span>
          <span className="profile-meta"><strong>{user?.name}</strong><span>{user?.email}</span></span>
        </div>
        <button className="btn btn-quiet sidebar-logout" onClick={handleLogout}><LogOut size={15} /> Sign out</button>
      </div>
    </aside>
    <main className="main-pane" onClick={menuOpen ? closeMenu : undefined}>
      <div className="desktop-topbar"><NotificationBell /></div>
      <Outlet />
    </main>
  </div>
}
