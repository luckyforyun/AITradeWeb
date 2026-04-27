import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { LineChart, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { dispatch } = useUser();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch({ type: 'LOGIN', payload: { name: name || email.split('@')[0], email } });
    navigate('/');
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="bg-glow g1"></div>
        <div className="bg-glow g2"></div>
        <div className="bg-grid"></div>
      </div>

      <div className="login-container animate-slide">
        <div className="login-logo">
          <div className="logo-icon-lg"><LineChart size={32} /></div>
          <h1>AI Trade Pro</h1>
          <p className="text-muted">智能加密货币交易平台</p>
        </div>

        <div className="card-glass login-card">
          <div className="tabs" style={{ marginBottom: 24 }}>
            <button className={`tab ${isLogin ? 'active' : ''}`} onClick={() => setIsLogin(true)}>登录</button>
            <button className={`tab ${!isLogin ? 'active' : ''}`} onClick={() => setIsLogin(false)}>注册</button>
          </div>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label><User size={14} /> 用户名</label>
                <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="请输入用户名" />
              </div>
            )}
            <div className="form-group">
              <label><Mail size={14} /> 邮箱</label>
              <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="请输入邮箱" required />
            </div>
            <div className="form-group">
              <label><Lock size={14} /> 密码</label>
              <div style={{ position: 'relative' }}>
                <input className="input" type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="请输入密码" required style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full btn-lg" style={{ marginTop: 8 }}>
              {isLogin ? '登录' : '注册'}
            </button>
          </form>

          <div className="login-divider"><span>或</span></div>

          <div className="social-btns">
            <button className="btn btn-outline w-full">🔑 Google 登录</button>
            <button className="btn btn-outline w-full">🐙 GitHub 登录</button>
          </div>
        </div>

        <Link to="/" className="text-muted" style={{ marginTop: 16, fontSize: '0.85rem' }}>← 返回首页</Link>
      </div>

      <style>{`
        .login-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; background: var(--bg-primary); }
        .login-bg { position: absolute; inset: 0; }
        .bg-glow { position: absolute; border-radius: 50%; filter: blur(120px); opacity: 0.15; }
        .g1 { width: 500px; height: 500px; background: var(--accent); top: -100px; right: -100px; }
        .g2 { width: 400px; height: 400px; background: #b388ff; bottom: -100px; left: -100px; }
        .bg-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px); background-size: 40px 40px; }
        .login-container { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 420px; padding: 20px; }
        .login-logo { text-align: center; margin-bottom: 32px; }
        .logo-icon-lg { width: 64px; height: 64px; display: flex; align-items: center; justify-content: center; background: var(--gradient-accent); border-radius: var(--radius-md); color: #fff; margin: 0 auto 16px; box-shadow: 0 0 30px rgba(0,212,255,0.3); }
        .login-logo h1 { font-size: 1.8rem; font-weight: 800; background: var(--gradient-accent); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .login-card { width: 100%; }
        .login-card .form-group { margin-bottom: 16px; }
        .login-card .form-group label { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 6px; }
        .login-divider { text-align: center; margin: 20px 0; position: relative; }
        .login-divider::before { content: ''; position: absolute; top: 50%; left: 0; right: 0; height: 1px; background: var(--border); }
        .login-divider span { position: relative; background: rgba(21,26,43,0.6); padding: 0 16px; color: var(--text-muted); font-size: 0.85rem; }
        .social-btns { display: flex; flex-direction: column; gap: 8px; }
      `}</style>
    </div>
  );
}
