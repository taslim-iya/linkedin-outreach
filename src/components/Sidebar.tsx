import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Target, MessageSquare, FileText, BarChart3,
  Settings, Send, Sparkles, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/leads', icon: Users, label: 'Leads' },
  { path: '/campaigns', icon: Target, label: 'Campaigns' },
  { path: '/sequences', icon: Send, label: 'Sequences' },
  { path: '/templates', icon: FileText, label: 'Templates' },
  { path: '/ai-writer', icon: Sparkles, label: 'AI Writer' },
  { path: '/inbox', icon: MessageSquare, label: 'Inbox' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function Sidebar() {
  const location = useLocation();
  const [open, setOpen] = useState(true);

  return (
    <aside className={cn(
      'flex flex-col border-r h-screen sticky top-0 transition-all duration-200 bg-white',
      open ? 'w-[220px]' : 'w-[52px]'
    )} style={{ borderColor: 'var(--border)' }}>
      {/* Logo */}
      <div className="flex items-center justify-between px-3 py-4 min-h-[56px]">
        {open ? (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-sm font-bold" style={{ background: '#0a66c2' }}>
              L
            </div>
            <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>LinkedReach</span>
          </div>
        ) : (
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-sm font-bold mx-auto" style={{ background: '#0a66c2' }}>
            L
          </div>
        )}
        {open && (
          <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 transition">
            <ChevronLeft size={14} />
          </button>
        )}
      </div>

      {!open && (
        <button onClick={() => setOpen(true)} className="flex justify-center py-2 text-gray-400 hover:text-gray-600 transition">
          <ChevronRight size={14} />
        </button>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-1">
        <div className="space-y-0.5">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
            return (
              <NavLink
                key={path}
                to={path}
                className={cn('sidebar-item', isActive && 'sidebar-item-active', !open && 'justify-center')}
                title={!open ? label : undefined}
              >
                <Icon size={16} strokeWidth={1.5} />
                {open && <span>{label}</span>}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Settings */}
      <div className="border-t px-2 py-2" style={{ borderColor: 'var(--border)' }}>
        <NavLink
          to="/settings"
          className={cn('sidebar-item', location.pathname === '/settings' && 'sidebar-item-active', !open && 'justify-center')}
          title={!open ? 'Settings' : undefined}
        >
          <Settings size={16} strokeWidth={1.5} />
          {open && <span>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
}
