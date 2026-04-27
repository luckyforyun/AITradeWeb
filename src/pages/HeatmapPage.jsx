import { useState, useMemo } from 'react';
import { generateHeatmapData } from '../data/marketData';
import { TrendingUp, TrendingDown, Activity, BarChart3 } from 'lucide-react';

export default function HeatmapPage() {
  const [period, setPeriod] = useState('24h');
  const data = useMemo(() => generateHeatmapData(period), [period]);

  const maxCap = Math.max(...data.map(d => d.marketCap));
  const sentiment = {
    longShort: (45 + Math.random() * 20).toFixed(1),
    fear: Math.floor(30 + Math.random() * 50),
    volumeChange: ((Math.random() - 0.3) * 40).toFixed(1),
  };

  const getColor = (change) => {
    if (change > 5) return 'rgba(0,230,118,0.9)';
    if (change > 2) return 'rgba(0,230,118,0.6)';
    if (change > 0) return 'rgba(0,230,118,0.3)';
    if (change > -2) return 'rgba(255,23,68,0.3)';
    if (change > -5) return 'rgba(255,23,68,0.6)';
    return 'rgba(255,23,68,0.9)';
  };

  return (
    <div className="heatmap-page animate-fade">
      <div className="page-title">
        <h1>🔥 市场热力图</h1>
        <span className="text-muted">市场涨跌分布一览</span>
      </div>

      <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
        <div className="tabs">
          {['1h', '4h', '24h', '7d'].map(p => (
            <button key={p} className={`tab ${period === p ? 'active' : ''}`} onClick={() => setPeriod(p)}>{p}</button>
          ))}
        </div>
      </div>

      <div className="heatmap-grid">
        {data.map(coin => {
          const size = Math.max(80, Math.sqrt(coin.marketCap / maxCap) * 220);
          return (
            <div
              key={coin.symbol}
              className="heatmap-tile"
              style={{
                background: getColor(coin.change),
                width: size, height: size,
                minWidth: 80, minHeight: 80,
              }}
            >
              <div className="tile-icon">{coin.icon}</div>
              <div className="tile-symbol">{coin.base}</div>
              <div className="tile-change font-mono">
                {coin.change > 0 ? '+' : ''}{coin.change}%
              </div>
              <div className="tile-price font-mono text-muted">
                ${coin.price > 100 ? coin.price.toLocaleString(undefined, {maximumFractionDigits: 0}) : coin.price.toFixed(4)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sentiment */}
      <div className="sentiment-grid">
        <div className="card">
          <div className="flex items-center gap-8" style={{ marginBottom: 12 }}>
            <TrendingUp size={18} className="text-accent" />
            <h4>多空比</h4>
          </div>
          <div className="long-short-bar">
            <div className="ls-long" style={{ width: `${sentiment.longShort}%` }}>
              <span>多 {sentiment.longShort}%</span>
            </div>
            <div className="ls-short" style={{ width: `${100 - sentiment.longShort}%` }}>
              <span>空 {(100 - sentiment.longShort).toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-8" style={{ marginBottom: 12 }}>
            <Activity size={18} className="text-yellow" />
            <h4>恐惧贪婪指数</h4>
          </div>
          <div className="fear-gauge">
            <div className="gauge-value font-mono" style={{ color: sentiment.fear > 50 ? 'var(--green)' : 'var(--red)' }}>
              {sentiment.fear}
            </div>
            <div className="gauge-label">{sentiment.fear > 70 ? '极度贪婪' : sentiment.fear > 50 ? '贪婪' : sentiment.fear > 30 ? '恐惧' : '极度恐惧'}</div>
            <div className="progress" style={{ marginTop: 8 }}>
              <div className="progress-bar" style={{
                width: `${sentiment.fear}%`,
                background: `linear-gradient(90deg, var(--red), var(--yellow), var(--green))`,
              }}></div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-8" style={{ marginBottom: 12 }}>
            <BarChart3 size={18} className="text-purple" />
            <h4>成交量变化</h4>
          </div>
          <div className="volume-change font-mono" style={{ fontSize: '1.8rem', fontWeight: 800, color: sentiment.volumeChange > 0 ? 'var(--green)' : 'var(--red)' }}>
            {sentiment.volumeChange > 0 ? '+' : ''}{sentiment.volumeChange}%
          </div>
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>对比前一周期</div>
        </div>
      </div>

      <style>{`
        .page-title { margin-bottom: 24px; }
        .page-title h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 4px; }
        .heatmap-grid {
          display: flex; flex-wrap: wrap; gap: 6px;
          justify-content: center; margin-bottom: 28px;
          padding: 16px; background: var(--bg-card); border: 1px solid var(--border);
          border-radius: var(--radius-lg);
        }
        .heatmap-tile {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          border-radius: var(--radius-sm); padding: 8px;
          cursor: pointer; transition: all var(--transition);
          gap: 2px;
        }
        .heatmap-tile:hover { transform: scale(1.08); z-index: 2; box-shadow: var(--shadow-lg); }
        .tile-icon { font-size: 1.2rem; }
        .tile-symbol { font-weight: 700; font-size: 0.85rem; }
        .tile-change { font-size: 0.9rem; font-weight: 700; }
        .tile-price { font-size: 0.7rem; }
        .sentiment-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .long-short-bar { display: flex; height: 36px; border-radius: var(--radius-sm); overflow: hidden; }
        .ls-long { background: var(--green); display: flex; align-items: center; justify-content: center; color: #000; font-size: 0.8rem; font-weight: 600; }
        .ls-short { background: var(--red); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 0.8rem; font-weight: 600; }
        .fear-gauge { text-align: center; }
        .gauge-value { font-size: 2.5rem; font-weight: 800; }
        .gauge-label { font-size: 0.9rem; color: var(--text-secondary); }
        @media (max-width: 768px) { .sentiment-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
