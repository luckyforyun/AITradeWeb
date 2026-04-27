import { useState, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import { generateCandles, getCoin } from '../data/marketData';
import { runBacktest } from '../data/backtestData';
import { STRATEGIES } from '../data/aiStrategies';
import { useUser } from '../context/UserContext';
import { Play, TrendingUp, TrendingDown, Award, BarChart3, Target, AlertTriangle } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function BacktestPage() {
  const { dispatch } = useUser();
  const [coin, setCoin] = useState('BTCUSDT');
  const [strategy, setStrategy] = useState('lstm-trend');
  const [capital, setCapital] = useState('10000');
  const [period, setPeriod] = useState('6m');
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);

  const periodCandles = { '1m': 60, '3m': 200, '6m': 400, '1y': 700 };

  const handleRun = () => {
    setRunning(true);
    setTimeout(() => {
      const c = getCoin(coin);
      const candles = generateCandles(c.price, periodCandles[period] || 400, '1h');
      const res = runBacktest({ candles, strategy, initialCapital: parseFloat(capital) || 10000 });
      setResult(res);
      dispatch({ type: 'ADD_BACKTEST', payload: { coin, strategy, period, ...res.stats, time: new Date().toISOString() } });
      setRunning(false);
    }, 1200);
  };

  const chartData = result ? {
    labels: result.equity.filter((_, i) => i % 3 === 0).map(e => new Date(e.time * 1000).toLocaleDateString()),
    datasets: [{
      label: '资金曲线',
      data: result.equity.filter((_, i) => i % 3 === 0).map(e => e.value),
      borderColor: '#00d4ff',
      backgroundColor: 'rgba(0,212,255,0.08)',
      fill: true,
      tension: 0.3,
      pointRadius: 0,
      borderWidth: 2,
    }],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a1f2e', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: '#1e293b', borderWidth: 1 } },
    scales: {
      x: { grid: { color: 'rgba(30,41,59,0.5)' }, ticks: { color: '#64748b', maxTicksLimit: 10, font: { size: 10 } } },
      y: { grid: { color: 'rgba(30,41,59,0.5)' }, ticks: { color: '#64748b', font: { family: 'JetBrains Mono', size: 10 } } },
    },
  };

  return (
    <div className="backtest-page animate-fade">
      <div className="page-title">
        <h1>📊 回测系统</h1>
        <span className="text-muted">策略历史表现验证</span>
      </div>

      <div className="backtest-layout">
        {/* Config */}
        <div className="card bt-config">
          <h3 style={{ marginBottom: 16 }}>回测参数</h3>
          <div className="form-group">
            <label>交易对</label>
            <select className="select" value={coin} onChange={e => setCoin(e.target.value)}>
              {['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT'].map(c => <option key={c} value={c}>{c.replace('USDT','/USDT')}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>策略</label>
            <select className="select" value={strategy} onChange={e => setStrategy(e.target.value)}>
              {STRATEGIES.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>时间范围</label>
            <div className="tabs">
              {['1m','3m','6m','1y'].map(p => (
                <button key={p} className={`tab ${period === p ? 'active' : ''}`} onClick={() => setPeriod(p)}>{p}</button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>初始资金 (USDT)</label>
            <input className="input font-mono" value={capital} onChange={e => setCapital(e.target.value)} />
          </div>
          <button className={`btn btn-primary w-full btn-lg`} onClick={handleRun} disabled={running}>
            {running ? <><span className="animate-spin">⏳</span> 运行中...</> : <><Play size={16} /> 开始回测</>}
          </button>
        </div>

        {/* Results */}
        <div className="bt-results">
          {result ? (
            <>
              <div className="bt-stats-grid">
                <div className="bt-stat">
                  <TrendingUp size={18} className={result.stats.totalReturn >= 0 ? 'text-green' : 'text-red'} />
                  <div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>总收益率</div>
                    <div className={`font-mono ${result.stats.totalReturn >= 0 ? 'text-green' : 'text-red'}`} style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                      {result.stats.totalReturn >= 0 ? '+' : ''}{result.stats.totalReturn}%
                    </div>
                  </div>
                </div>
                <div className="bt-stat">
                  <AlertTriangle size={18} className="text-red" />
                  <div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>最大回撤</div>
                    <div className="font-mono text-red" style={{ fontSize: '1.3rem', fontWeight: 800 }}>{result.stats.maxDrawdown}%</div>
                  </div>
                </div>
                <div className="bt-stat">
                  <Target size={18} className="text-accent" />
                  <div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>胜率</div>
                    <div className="font-mono text-accent" style={{ fontSize: '1.3rem', fontWeight: 800 }}>{result.stats.winRate}%</div>
                  </div>
                </div>
                <div className="bt-stat">
                  <Award size={18} className="text-yellow" />
                  <div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>Sharpe Ratio</div>
                    <div className="font-mono text-yellow" style={{ fontSize: '1.3rem', fontWeight: 800 }}>{result.stats.sharpeRatio}</div>
                  </div>
                </div>
                <div className="bt-stat">
                  <BarChart3 size={18} className="text-purple" />
                  <div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>总交易数</div>
                    <div className="font-mono" style={{ fontSize: '1.3rem', fontWeight: 800 }}>{result.stats.totalTrades}</div>
                  </div>
                </div>
                <div className="bt-stat">
                  <TrendingUp size={18} className="text-green" />
                  <div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>最终资金</div>
                    <div className="font-mono" style={{ fontSize: '1.3rem', fontWeight: 800 }}>${result.stats.finalCapital.toLocaleString()}</div>
                  </div>
                </div>
              </div>

              <div className="card" style={{ marginTop: 16 }}>
                <h4 style={{ marginBottom: 12 }}>资金曲线</h4>
                <div style={{ height: 320 }}>
                  <Line data={chartData} options={chartOptions} />
                </div>
              </div>

              <div className="card" style={{ marginTop: 16 }}>
                <h4 style={{ marginBottom: 12 }}>交易记录 ({result.trades.length})</h4>
                <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                  <table className="table" style={{ fontSize: '0.8rem' }}>
                    <thead><tr><th>#</th><th>入场价</th><th>出场价</th><th>收益</th><th>回报率</th></tr></thead>
                    <tbody>
                      {result.trades.map((t, i) => (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td className="font-mono">${t.entry.toFixed(2)}</td>
                          <td className="font-mono">${t.exit.toFixed(2)}</td>
                          <td className={`font-mono ${t.pnl >= 0 ? 'text-green' : 'text-red'}`}>{t.pnl >= 0 ? '+' : ''}{t.pnl.toFixed(2)}</td>
                          <td className={`font-mono ${t.return >= 0 ? 'text-green' : 'text-red'}`}>{t.return >= 0 ? '+' : ''}{t.return}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="bt-empty card">
              <BarChart3 size={48} style={{ color: 'var(--text-muted)', marginBottom: 16 }} />
              <h3>配置参数并运行回测</h3>
              <p className="text-muted">选择交易对、策略和时间范围，然后点击开始回测</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .page-title { margin-bottom: 24px; }
        .page-title h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 4px; }
        .backtest-layout { display: grid; grid-template-columns: 300px 1fr; gap: 20px; }
        .bt-config .form-group { margin-bottom: 16px; }
        .bt-config .form-group label { display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px; }
        .bt-stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .bt-stat { display: flex; align-items: center; gap: 12px; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 16px; }
        .bt-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 400px; text-align: center; }
        @media (max-width: 900px) { .backtest-layout { grid-template-columns: 1fr; } .bt-stats-grid { grid-template-columns: repeat(2, 1fr); } }
      `}</style>
    </div>
  );
}
