import { useMarket } from '../context/MarketContext';
import { useUser } from '../context/UserContext';
import { TrendingUp, TrendingDown, Wallet, BarChart3, Bot, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { coins, ticker } = useMarket();
  const { state } = useUser();

  const portfolio = {
    total: 125432.56,
    change24h: 2345.78,
    changePercent: 1.91,
    positions: 5,
  };

  const topMovers = coins.map(c => ({
    ...c,
    change: ((Math.random() - 0.4) * 12).toFixed(2),
  })).sort((a, b) => Math.abs(b.change) - Math.abs(a.change));

  const aiSignals = [
    { pair: 'BTC/USDT', action: 'BUY', confidence: 87, strategy: 'LSTM' },
    { pair: 'ETH/USDT', action: 'HOLD', confidence: 62, strategy: 'XGBoost' },
    { pair: 'SOL/USDT', action: 'BUY', confidence: 78, strategy: 'RL Agent' },
    { pair: 'BNB/USDT', action: 'SELL', confidence: 71, strategy: 'RandomForest' },
  ];

  return (
    <div className="dashboard animate-fade">
      <div className="page-title">
        <h1>仪表盘</h1>
        <span className="text-muted">市场概览与投资组合</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}><Wallet size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">总资产 (USDT)</div>
            <div className="stat-value font-mono">${portfolio.total.toLocaleString()}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-dim)', color: 'var(--green)' }}><TrendingUp size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">24h 盈亏</div>
            <div className="stat-value font-mono text-green">+${portfolio.change24h.toLocaleString()} ({portfolio.changePercent}%)</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--purple-dim)', color: 'var(--purple)' }}><BarChart3 size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">持仓数量</div>
            <div className="stat-value font-mono">{portfolio.positions}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--yellow-dim)', color: 'var(--yellow)' }}><Bot size={20} /></div>
          <div className="stat-info">
            <div className="stat-label">AI 活跃策略</div>
            <div className="stat-value font-mono">4</div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3>🔥 市场热门</h3>
            <Link to="/heatmap" className="btn btn-ghost btn-sm">查看全部</Link>
          </div>
          <table className="table">
            <thead><tr><th>币种</th><th>价格</th><th>涨跌幅</th><th>成交量</th></tr></thead>
            <tbody>
              {topMovers.slice(0, 8).map(coin => (
                <tr key={coin.symbol}>
                  <td><span style={{ fontWeight: 600 }}>{coin.icon} {coin.base}</span></td>
                  <td className="font-mono">${coin.price > 100 ? coin.price.toLocaleString(undefined, {maximumFractionDigits: 0}) : coin.price.toFixed(4)}</td>
                  <td>
                    <span className={`badge ${coin.change > 0 ? 'badge-green' : 'badge-red'}`}>
                      {coin.change > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {coin.change > 0 ? '+' : ''}{coin.change}%
                    </span>
                  </td>
                  <td className="font-mono text-muted">${(Math.random() * 2e9).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>🤖 AI 信号</h3>
            <Link to="/ai-strategy" className="btn btn-ghost btn-sm">查看全部</Link>
          </div>
          <div className="signal-list">
            {aiSignals.map((sig, i) => (
              <div key={i} className="signal-item">
                <div className="signal-pair">{sig.pair}</div>
                <div className="signal-strategy text-muted">{sig.strategy}</div>
                <span className={`badge ${sig.action === 'BUY' ? 'badge-green' : sig.action === 'SELL' ? 'badge-red' : 'badge-yellow'}`}>
                  {sig.action === 'BUY' ? '买入' : sig.action === 'SELL' ? '卖出' : '观望'}
                </span>
                <div className="signal-confidence">
                  <div className="confidence-bar">
                    <div className="confidence-fill" style={{ width: `${sig.confidence}%`, background: sig.action === 'BUY' ? 'var(--green)' : sig.action === 'SELL' ? 'var(--red)' : 'var(--yellow)' }}></div>
                  </div>
                  <span className="font-mono" style={{ fontSize: '0.8rem' }}>{sig.confidence}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="card-header" style={{ marginTop: 20 }}>
            <h3>📋 最近交易</h3>
            <Link to="/profile" className="btn btn-ghost btn-sm">历史记录</Link>
          </div>
          {state.tradeHistory.slice(0, 5).map(t => (
            <div key={t.id} className="signal-item">
              <div className="signal-pair">{t.pair.replace('USDT', '/USDT')}</div>
              <span className={`badge ${t.side === 'BUY' ? 'badge-green' : 'badge-red'}`}>{t.side}</span>
              <div className="font-mono" style={{ fontSize: '0.85rem' }}>${t.price.toLocaleString()}</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>{new Date(t.time).toLocaleDateString()}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="quick-actions">
        <Link to="/trade" className="quick-action-card">
          <Activity size={24} />
          <span>开始交易</span>
        </Link>
        <Link to="/ai-chat" className="quick-action-card">
          <Bot size={24} />
          <span>AI 分析</span>
        </Link>
        <Link to="/backtest" className="quick-action-card">
          <BarChart3 size={24} />
          <span>策略回测</span>
        </Link>
      </div>

      <style>{`
        .page-title { margin-bottom: 24px; }
        .page-title h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 4px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px; }
        .stat-card { display: flex; align-items: center; gap: 14px; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 18px; transition: all var(--transition); }
        .stat-card:hover { border-color: var(--border-hover); transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .stat-icon { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: var(--radius-sm); }
        .stat-label { font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px; }
        .stat-value { font-size: 1.15rem; font-weight: 700; }
        .dashboard-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px; margin-bottom: 24px; }
        .card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .card-header h3 { font-size: 1rem; font-weight: 700; }
        .signal-list { display: flex; flex-direction: column; gap: 4px; }
        .signal-item { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(30,41,59,0.4); }
        .signal-pair { font-weight: 600; font-size: 0.9rem; min-width: 90px; }
        .signal-strategy { font-size: 0.75rem; min-width: 80px; }
        .signal-confidence { display: flex; align-items: center; gap: 8px; margin-left: auto; }
        .confidence-bar { width: 60px; height: 4px; background: var(--bg-input); border-radius: 2px; overflow: hidden; }
        .confidence-fill { height: 100%; border-radius: 2px; transition: width 0.5s; }
        .quick-actions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .quick-action-card { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 24px; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-md); color: var(--text-secondary); text-decoration: none; font-weight: 600; transition: all var(--transition); }
        .quick-action-card:hover { border-color: var(--accent); color: var(--accent); transform: translateY(-3px); box-shadow: var(--shadow-glow); }
        @media (max-width: 900px) { .dashboard-grid { grid-template-columns: 1fr; } }
        @media (max-width: 600px) { .quick-actions { grid-template-columns: 1fr; } .stats-grid { grid-template-columns: repeat(2, 1fr); } }
      `}</style>
    </div>
  );
}
