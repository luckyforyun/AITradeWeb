import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BarChart3, Bot, History, LayoutDashboard, LineChart, LogOut, MessageSquare, Settings, TrendingUp, User, Menu, X, Flame } from 'lucide-react';
import { useUser } from '../../context/UserContext';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: '仪表盘', labelEn: 'Dashboard' },
  { path: '/trade', icon: TrendingUp, label: '交易终端', labelEn: 'Trading' },
  { path: '/heatmap', icon: Flame, label: '热力图', labelEn: 'Heatmap' },
  { path: '/ai-strategy', icon: Bot, label: 'AI策略', labelEn: 'AI Strategy' },
  { path: '/backtest', icon: History, label: '回测系统', labelEn: 'Backtest' },
  { path: '/ai-chat', icon: MessageSquare, label: 'AI分析', labelEn: 'AI Chat' },
  { path: '/profile', icon: Settings, label: '个人中心', labelEn: 'Profile' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { state, dispatch } = useUser();
  const location = useLocation();

  return (
    <>
      <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? <Menu size={20} /> : <X size={20} />}
      </button>
      <aside className={`app-sidebar ${collapsed ? '' : 'open'}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">
            <LineChart size={24} />
          </div>
          <div className="logo-text">
            <span className="logo-title">AI Trade</span>
            <span className="logo-sub">Pro Platform</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => window.innerWidth < 1024 && setCollapsed(true)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {state.isLoggedIn ? (
            <div className="sidebar-user">
              <div className="user-avatar">{state.user?.name?.[0] || 'U'}</div>
              <div className="user-info">
                <div className="user-name">{state.user?.name || 'User'}</div>
                <div className="user-email">{state.user?.email || ''}</div>
              </div>
              <button className="btn-ghost" onClick={() => dispatch({ type: 'LOGOUT' })} title="退出">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="btn btn-primary w-full" style={{ textAlign: 'center' }}>
              <User size={16} /> 登录 / 注册
            </NavLink>
          )}
        </div>

        <style>{`
          .sidebar-toggle {
            display: none;
            position: fixed;
            top: 12px;
            left: 12px;
            z-index: 150;
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            border-radius: var(--radius-sm);
            color: var(--text-primary);
            padding: 8px;
            cursor: pointer;
          }
          @media (max-width: 1024px) {
            .sidebar-toggle { display: flex; }
          }
          .sidebar-logo {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 20px 20px 24px;
            border-bottom: 1px solid var(--border);
          }
          .logo-icon {
            width: 40px; height: 40px;
            display: flex; align-items: center; justify-content: center;
            background: var(--gradient-accent);
            border-radius: var(--radius-sm);
            color: #fff;
          }
          .logo-title {
            font-size: 1.15rem; font-weight: 800;
            background: var(--gradient-accent);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            display: block;
          }
          .logo-sub { font-size: 0.7rem; color: var(--text-muted); display: block; }
          .sidebar-nav {
            flex: 1; padding: 12px 10px;
            display: flex; flex-direction: column; gap: 2px;
            overflow-y: auto;
          }
          .nav-item {
            display: flex; align-items: center; gap: 12px;
            padding: 11px 16px; border-radius: var(--radius-sm);
            color: var(--text-secondary); text-decoration: none;
            font-size: 0.9rem; font-weight: 500;
            transition: all var(--transition);
            position: relative;
          }
          .nav-item:hover { color: var(--text-primary); background: var(--bg-hover); }
          .nav-item.active {
            color: var(--accent);
            background: var(--accent-dim);
          }
          .nav-item.active::before {
            content: '';
            position: absolute;
            left: 0; top: 6px; bottom: 6px;
            width: 3px;
            background: var(--accent);
            border-radius: 0 3px 3px 0;
          }
          .sidebar-footer {
            padding: 16px;
            border-top: 1px solid var(--border);
          }
          .sidebar-user {
            display: flex; align-items: center; gap: 10px;
          }
          .user-avatar {
            width: 36px; height: 36px;
            display: flex; align-items: center; justify-content: center;
            background: var(--gradient-accent);
            border-radius: 50%;
            font-weight: 700; font-size: 0.9rem; color: #fff;
          }
          .user-info { flex: 1; min-width: 0; }
          .user-name { font-size: 0.85rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
          .user-email { font-size: 0.7rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        `}</style>
      </aside>
    </>
  );
}
