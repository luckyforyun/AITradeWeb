import { useState, useEffect } from 'react';
import { STRATEGIES, generateSignal, generateCombinedScore } from '../data/aiStrategies';
import { Zap, TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react';

export default function AIStrategyPage() {
  const [signals, setSignals] = useState({});
  const [combined, setCombined] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState('BTC');

  const refreshSignals = () => {
    setLoading(true);
    setTimeout(() => {
      const newSignals = {};
      STRATEGIES.forEach(s => { newSignals[s.id] = generateSignal(s.id); });
      setSignals(newSignals);
      setCombined(generateCombinedScore(Object.values(newSignals)));
      setLoading(false);
    }, 800);
  };

  useEffect(() => { refreshSignals(); }, [selectedCoin]);

  const actionIcon = (action) => {
    if (action === 'BUY') return <TrendingUp size={16} />;
    if (action === 'SELL') return <TrendingDown size={16} />;
    return <Minus size={16} />;
  };

  const actionColor = (action) => action === 'BUY' ? 'var(--green)' : action === 'SELL' ? 'var(--red)' : 'var(--yellow)';
  const actionLabel = (action) => action === 'BUY' ? '买入' : action === 'SELL' ? '卖出' : '观望';

  return (
    <div className="ai-strategy-page animate-fade">
      <div className="page-title">
        <h1>🤖 AI 策略中心</h1>
        <span className="text-muted">多模型信号分析与策略组合</span>
      </div>

      <div className="flex items-center justify-between" style={{ marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div className="flex items-center gap-12">
          <select className="select" style={{ width: 140 }} value={selectedCoin} onChange={e => setSelectedCoin(e.target.value)}>
            {['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA'].map(c => <option key={c} value={c}>{c}/USDT</option>)}
          </select>
          <button className={`btn btn-outline btn-sm ${loading ? 'animate-spin' : ''}`} onClick={refreshSignals} disabled={loading}>
            <RefreshCw size={14} /> 刷新信号
          </button>
        </div>
      </div>

      {/* Combined Score */}
      {combined && (
        <div className="card card-glow" style={{ marginBottom: 24, padding: 24 }}>
          <div className="combined-score">
            <div className="cs-left">
              <div className="cs-label text-muted">综合评分</div>
              <div className="cs-value font-mono" style={{ color: actionColor(combined.action) }}>
                {combined.score}
              </div>
              <div className="cs-gauge">
                <div className="progress" style={{ height: 8, width: 200 }}>
                  <div className="progress-bar" style={{ width: `${combined.score}%`, background: `linear-gradient(90deg, var(--red), var(--yellow), var(--green))` }}></div>
                </div>
              </div>
            </div>
            <div className="cs-center">
              <div className="cs-action" style={{ color: actionColor(combined.action) }}>
                {actionIcon(combined.action)}
                <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>{actionLabel(combined.action)}</span>
              </div>
              <div className="text-muted">综合置信度: <span className="font-mono" style={{ color: 'var(--text-primary)' }}>{combined.confidence}%</span></div>
            </div>
            <div className="cs-right">
              <Zap size={40} style={{ color: actionColor(combined.action), opacity: 0.3 }} />
            </div>
          </div>
        </div>
      )}

      {/* Strategy Cards */}
      <div className="strategy-grid">
        {STRATEGIES.map(strategy => {
          const signal = signals[strategy.id];
          return (
            <div key={strategy.id} className="card strategy-card" style={{ borderTop: `3px solid ${strategy.color}` }}>
              <div className="sc-header">
                <span className="sc-icon">{strategy.icon}</span>
                <div>
                  <div className="sc-name">{strategy.name}</div>
                  <div className="sc-type text-muted">{strategy.type}</div>
                </div>
              </div>
              <p className="sc-desc text-secondary">{strategy.description}</p>

              {signal ? (
                <div className="sc-signal">
                  <div className="sc-signal-action" style={{ color: actionColor(signal.action) }}>
                    {actionIcon(signal.action)}
                    <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>{actionLabel(signal.action)}</span>
                  </div>
                  <div className="sc-confidence">
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>置信度</div>
                    <div className="font-mono" style={{ fontSize: '1.5rem', fontWeight: 800, color: actionColor(signal.action) }}>{signal.confidence}%</div>
                    <div className="progress" style={{ height: 4, marginTop: 4 }}>
                      <div className="progress-bar" style={{ width: `${signal.confidence}%`, background: strategy.color }}></div>
                    </div>
                  </div>
                  <div className="sc-reasons">
                    {signal.reasons.map((r, i) => (
                      <div key={i} className="sc-reason">• {r}</div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="skeleton" style={{ height: 100 }}></div>
              )}

              <div className="sc-params text-muted" style={{ marginTop: 12, fontSize: '0.75rem' }}>
                {Object.entries(strategy.params).map(([k, v]) => (
                  <span key={k} className="badge" style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)', marginRight: 4 }}>{k}: {v}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .page-title { margin-bottom: 24px; }
        .page-title h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 4px; }
        .combined-score { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
        .cs-value { font-size: 3rem; font-weight: 800; }
        .cs-action { display: flex; align-items: center; gap: 8px; }
        .strategy-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
        .strategy-card { transition: all var(--transition); }
        .strategy-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
        .sc-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
        .sc-icon { font-size: 1.8rem; }
        .sc-name { font-weight: 700; font-size: 1rem; }
        .sc-type { font-size: 0.75rem; }
        .sc-desc { font-size: 0.85rem; margin-bottom: 16px; line-height: 1.6; }
        .sc-signal { display: flex; flex-direction: column; gap: 10px; padding: 14px; background: var(--bg-hover); border-radius: var(--radius-sm); }
        .sc-signal-action { display: flex; align-items: center; gap: 6px; }
        .sc-reasons { font-size: 0.8rem; color: var(--text-secondary); }
        .sc-reason { padding: 2px 0; }
        @media (max-width: 768px) { .combined-score { flex-direction: column; text-align: center; } .cs-right { display: none; } }
      `}</style>
    </div>
  );
}
