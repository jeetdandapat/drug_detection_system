// frontend/src/pages/dashboard/DashboardLayout.jsx
import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  Shield, LayoutDashboard, Bell, Users, Building2,
  BarChart3, Menu, X, LogOut, Wifi, WifiOff, FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard',           label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/alerts',    label: 'Alerts',    icon: Bell },
  { to: '/dashboard/suspects',  label: 'Suspects',  icon: Users },
  { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/reports',   label: 'Reports',   icon: FileText },
  { to: '/dashboard/stations',  label: 'Stations',  icon: Building2, hqOnly: true },
];

function SidebarContent({ onNavClick }) {
  const { user, logout, isHQ } = useAuth();
  const { connected, liveAlerts } = useSocket();
  const navigate = useNavigate();
  const newAlertCount = liveAlerts.filter(a => a.status === 'new').length;

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[#21262d]">
        <div className="w-9 h-9 bg-[#1a2070] rounded-lg flex items-center justify-center flex-shrink-0">
          <Shield className="w-5 h-5 text-[#6875f5]" />
        </div>
        <div className="min-w-0">
          <p className="font-bold font-display text-[#e6edf3] leading-tight">DrugShield</p>
          <p className="text-xs text-[#484f58] truncate">
            {isHQ ? 'Headquarters' : user?.station?.name || 'Station'}
          </p>
        </div>
      </div>

      {/* Live status */}
      <div className="px-4 py-2">
        <div className={clsx(
          'flex items-center gap-1.5 text-xs px-2 py-1 rounded-md',
          connected ? 'text-green-400 bg-green-900/20' : 'text-[#484f58] bg-[#21262d]'
        )}>
          {connected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {connected ? 'Live monitoring active' : 'Connecting...'}
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.filter(n => !n.hqOnly || isHQ).map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavClick}
            className={({ isActive }) => clsx('sidebar-link', isActive && 'active')}
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            <span>{item.label}</span>
            {item.label === 'Alerts' && newAlertCount > 0 && (
              <span className="ml-auto bg-red-600 text-white text-xs rounded-full px-1.5 min-w-[20px] text-center">
                {newAlertCount > 99 ? '99+' : newAlertCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User block */}
      <div className="border-t border-[#21262d] p-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-[#0d1117]">
          <div className="w-8 h-8 bg-[#3641a0] rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#e6edf3] truncate">{user?.name}</p>
            <p className="text-xs text-[#484f58] capitalize">{user?.role?.replace(/_/g, ' ')}</p>
          </div>
          <button onClick={handleLogout} className="text-[#484f58] hover:text-red-400 transition-colors p-1" title="Sign out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#0d1117] overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-[#161b22] border-r border-[#30363d] flex-shrink-0">
        <SidebarContent onNavClick={undefined} />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-[#161b22] border-r border-[#30363d] flex flex-col">
            <div className="flex justify-end p-3 border-b border-[#21262d]">
              <button onClick={() => setSidebarOpen(false)} className="p-2 text-[#8b949e] hover:text-[#e6edf3]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent onNavClick={() => setSidebarOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-[#161b22] border-b border-[#30363d]">
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-[#8b949e] hover:text-[#e6edf3]">
            <Menu className="w-5 h-5" />
          </button>
          <Shield className="w-5 h-5 text-[#6875f5]" />
          <span className="font-bold text-[#e6edf3] font-display">DrugShield</span>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
