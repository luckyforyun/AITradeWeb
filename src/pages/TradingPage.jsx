import { useState, useEffect, useRef, useCallback } from 'react';
import { createChart, ColorType, CrosshairMode } from 'lightweight-charts';
import { useMarket } from '../context/MarketContext';
import { calculateMA, calculateEMA, calculateBollinger, calculateRSI, calculateMACD } from '../data/marketData';
import { ArrowUpRight, ArrowDownRight, Minus, Plus, Settings } from 'lucide-react';

// ─── Candlestick Chart ───
function CandlestickChart({ candles, indicators }) {
  const chartRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || candles.length === 0) return;
    const container = containerRef.current;
    container.innerHTML = '';

    const chart = createChart(container, {
      width: container.clientWidth,
      height: 420,
      layout: { background: { type: ColorType.Solid, color: '#0a0e17' }, textColor: '#94a3b8', fontSize: 11, fontFamily: 'Inter' },
      grid: { vertLines: { color: 'rgba(30,41,59,0.5)' }, horzLines: { color: 'rgba(30,41,59,0.5)' } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#1e293b' },
      timeScale: { borderColor: '#1e293b', timeVisible: true },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#00e676', downColor: '#ff1744',
      borderUpColor: '#00e676', borderDownColor: '#ff1744',
      wickUpColor: '#00e676', wickDownColor: '#ff1744',
    });
    candleSeries.setData(candles);

    // Volume
    const volumeSeries = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'vol',
    });
    chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
    volumeSeries.setData(candles.map(c => ({ time: c.time, value: c.volume, color: c.close >= c.open ? 'rgba(0,230,118,0.2)' : 'rgba(255,23,68,0.2)' })));

    // Indicators
    if (indicators.ma20) {
      const ma = calculateMA(candles, 20);
      const s = chart.addLineSeries({ color: '#ffab00', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
      s.setData(ma);
    }
    if (indicators.ma50) {
      const ma = calculateMA(candles, 50);
      const s = chart.addLineSeries({ color: '#b388ff', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
      s.setData(ma);
    }
    if (indicators.ema12) {
      const ema = calculateEMA(candles, 12);
      const s = chart.addLineSeries({ color: '#00d4ff', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
      s.setData(ema);
    }
    if (indicators.bollinger) {
      const bb = calculateBollinger(candles);
      const su = chart.addLineSeries({ color: 'rgba(0,212,255,0.4)', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
      const sl = chart.addLineSeries({ color: 'rgba(0,212,255,0.4)', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
      su.setData(bb.upper);
      sl.setData(bb.lower);
    }

    chart.timeScale().fitContent();
    chartRef.current = chart;

    const resizeObs = new ResizeObserver(() => { chart.applyOptions({ width: container.clientWidth }); });
    resizeObs.observe(container);

    return () => { resizeObs.disconnect(); chart.remove(); };
  }, [candles, indicators]);

  return <div ref={containerRef} style={{ width: '100%' }} />;
}

// ─── Order Book ───
function OrderBook({ orderBook }) {
  const maxQty = Math.max(...orderBook.bids.map(b => b.cumulative), ...orderBook.asks.map(a => a.cumulative), 1);
  return (
    <div className="orderbook">
      <div className="orderbook-header">
        <span>价格</span><span>数量</span><span>累计</span>
      </div>
      <div className="orderbook-asks">
        {orderBook.asks.slice(0, 12).reverse().map((a, i) => (
          <div key={i} className="ob-row ask">
            <div className="ob-bar" style={{ width: `${(a.cumulative / maxQty) * 100}%`, background: 'var(--red-dim)' }} />
            <span className="font-mono text-red">{a.price.toFixed(2)}</span>
            <span className="font-mono">{a.quantity.toFixed(4)}</span>
            <span className="font-mono text-muted">{a.cumulative.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="ob-spread font-mono">
        <span>Spread: {orderBook.spread.toFixed(2)}</span>
      </div>
      <div className="orderbook-bids">
        {orderBook.bids.slice(0, 12).map((b, i) => (
          <div key={i} className="ob-row bid">
            <div className="ob-bar" style={{ width: `${(b.cumulative / maxQty) * 100}%`, background: 'var(--green-dim)' }} />
            <span className="font-mono text-green">{b.price.toFixed(2)}</span>
            <span className="font-mono">{b.quantity.toFixed(4)}</span>
            <span className="font-mono text-muted">{b.cumulative.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Order Form ───
function OrderForm({ mode, ticker }) {
  const [orderType, setOrderType] = useState('limit');
  const [side, setSide] = useState('buy');
  const [price, setPrice] = useState(ticker.price.toFixed(2));
  const [amount, setAmount] = useState('');
  const [leverage, setLeverage] = useState(10);
  const [tp, setTp] = useState('');
  const [sl, setSl] = useState('');
  const [showTpSl, setShowTpSl] = useState(false);

  useEffect(() => { if (orderType === 'market') setPrice(ticker.price.toFixed(2)); }, [ticker.price, orderType]);

  const pctBtns = [25, 50, 75, 100];
  const total = price && amount ? (parseFloat(price) * parseFloat(amount)).toFixed(2) : '0.00';

  return (
    <div className="order-form">
      {mode === 'futures' && (
        <div className="leverage-section">
          <label className="text-muted" style={{ fontSize: '0.8rem' }}>杠杆倍数</label>
          <div className="flex items-center gap-8">
            <button className="btn btn-ghost btn-sm" onClick={() => setLeverage(Math.max(1, leverage - 1))}><Minus size={14} /></button>
            <span className="font-mono" style={{ fontWeight: 700, color: 'var(--accent)', minWidth: 40, textAlign: 'center' }}>{leverage}x</span>
            <button className="btn btn-ghost btn-sm" onClick={() => setLeverage(Math.min(100, leverage + 1))}><Plus size={14} /></button>
          </div>
          <input type="range" className="slider" min="1" max="100" value={leverage} onChange={e => setLeverage(+e.target.value)} />
        </div>
      )}

      <div className="tabs" style={{ marginBottom: 12 }}>
        <button className={`tab ${orderType === 'limit' ? 'active' : ''}`} onClick={() => setOrderType('limit')}>限价单</button>
        <button className={`tab ${orderType === 'market' ? 'active' : ''}`} onClick={() => setOrderType('market')}>市价单</button>
      </div>

      {mode === 'futures' && (
        <div className="tabs" style={{ marginBottom: 12 }}>
          <button className={`tab ${side === 'buy' ? 'active' : ''}`} onClick={() => setSide('buy')} style={side === 'buy' ? { background: 'var(--green-dim)', color: 'var(--green)' } : {}}>做多</button>
          <button className={`tab ${side === 'sell' ? 'active' : ''}`} onClick={() => setSide('sell')} style={side === 'sell' ? { background: 'var(--red-dim)', color: 'var(--red)' } : {}}>做空</button>
        </div>
      )}

      <div className="form-group">
        <label>价格 (USDT)</label>
        <input className="input font-mono" value={orderType === 'market' ? '市价' : price} onChange={e => setPrice(e.target.value)} disabled={orderType === 'market'} />
      </div>
      <div className="form-group">
        <label>数量</label>
        <input className="input font-mono" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" />
        <div className="pct-btns">
          {pctBtns.map(p => <button key={p} className="btn btn-ghost btn-sm" onClick={() => setAmount((1000 / ticker.price * p / 100).toFixed(4))}>{p}%</button>)}
        </div>
      </div>

      <button className="btn btn-ghost btn-sm" onClick={() => setShowTpSl(!showTpSl)} style={{ marginBottom: 8 }}>
        <Settings size={14} /> 止盈止损 {showTpSl ? '▲' : '▼'}
      </button>
      {showTpSl && (
        <div className="tpsl-section">
          <div className="form-group">
            <label>止盈价格</label>
            <input className="input font-mono" value={tp} onChange={e => setTp(e.target.value)} placeholder="--" />
          </div>
          <div className="form-group">
            <label>止损价格</label>
            <input className="input font-mono" value={sl} onChange={e => setSl(e.target.value)} placeholder="--" />
          </div>
        </div>
      )}

      <div className="order-total">
        <span className="text-muted">总计</span>
        <span className="font-mono">{total} USDT</span>
      </div>

      {mode === 'spot' ? (
        <div className="flex gap-8">
          <button className="btn btn-green" style={{ flex: 1 }}>买入</button>
          <button className="btn btn-red" style={{ flex: 1 }}>卖出</button>
        </div>
      ) : (
        <button className={`btn ${side === 'buy' ? 'btn-green' : 'btn-red'}`} style={{ width: '100%' }}>
          {side === 'buy' ? '开多' : '开空'} {leverage}x
        </button>
      )}
    </div>
  );
}

// ─── Position Panel ───
function PositionPanel() {
  const positions = [
    { pair: 'BTC/USDT', side: 'LONG', size: 0.5, entry: 66800, mark: 67432, pnl: 316, pnlPct: 0.94, margin: 3340, leverage: 10, liq: 60120 },
    { pair: 'ETH/USDT', side: 'SHORT', size: 5, entry: 3300, mark: 3245, pnl: 275, pnlPct: 1.67, margin: 825, leverage: 20, liq: 3630 },
  ];
  return (
    <div className="position-panel">
      <h4 style={{ marginBottom: 12 }}>持仓信息</h4>
      <table className="table" style={{ fontSize: '0.8rem' }}>
        <thead><tr><th>交易对</th><th>方向</th><th>数量</th><th>开仓价</th><th>标记价</th><th>盈亏</th><th>杠杆</th><th>操作</th></tr></thead>
        <tbody>
          {positions.map((p, i) => (
            <tr key={i}>
              <td style={{ fontWeight: 600 }}>{p.pair}</td>
              <td><span className={`badge ${p.side === 'LONG' ? 'badge-green' : 'badge-red'}`}>{p.side === 'LONG' ? '多' : '空'}</span></td>
              <td className="font-mono">{p.size}</td>
              <td className="font-mono">{p.entry.toLocaleString()}</td>
              <td className="font-mono">{p.mark.toLocaleString()}</td>
              <td className={`font-mono ${p.pnl >= 0 ? 'text-green' : 'text-red'}`}>{p.pnl >= 0 ? '+' : ''}{p.pnl.toFixed(2)} ({p.pnlPct}%)</td>
              <td className="font-mono">{p.leverage}x</td>
              <td><button className="btn btn-outline btn-sm">平仓</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Asset Panel ───
function AssetPanel() {
  const assets = [
    { coin: 'USDT', available: 15432.56, locked: 4165.00 },
    { coin: 'BTC', available: 0.2543, locked: 0.5 },
    { coin: 'ETH', available: 3.456, locked: 5 },
  ];
  return (
    <div className="asset-panel">
      <h4 style={{ marginBottom: 12 }}>资产</h4>
      <table className="table" style={{ fontSize: '0.8rem' }}>
        <thead><tr><th>币种</th><th>可用</th><th>冻结</th><th>总计</th></tr></thead>
        <tbody>
          {assets.map((a, i) => (
            <tr key={i}>
              <td style={{ fontWeight: 600 }}>{a.coin}</td>
              <td className="font-mono">{a.available}</td>
              <td className="font-mono text-muted">{a.locked}</td>
              <td className="font-mono">{(a.available + a.locked).toFixed(a.coin === 'USDT' ? 2 : 4)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Trading Page ───
export default function TradingPage() {
  const { selectedPair, interval, setInterval: setIntv, candles, orderBook, recentTrades, ticker, mode, setMode, coins, setSelectedPair } = useMarket();
  const [indicators, setIndicators] = useState({ ma20: true, ma50: false, ema12: false, bollinger: false });
  const [bottomTab, setBottomTab] = useState('positions');
  const coin = coins.find(c => c.symbol === selectedPair) || coins[0];

  const toggleIndicator = (key) => setIndicators(prev => ({ ...prev, [key]: !prev[key] }));

  const intervals = ['1m', '5m', '15m', '1h', '4h', '1d'];
  const indicatorList = [
    { key: 'ma20', label: 'MA20' }, { key: 'ma50', label: 'MA50' },
    { key: 'ema12', label: 'EMA12' }, { key: 'bollinger', label: 'BOLL' },
  ];

  return (
    <div className="trading-page animate-fade">
      {/* Top bar */}
      <div className="trading-topbar">
        <div className="pair-info">
          <select className="select" style={{ width: 160, background: 'var(--bg-tertiary)' }} value={selectedPair} onChange={e => setSelectedPair(e.target.value)}>
            {coins.map(c => <option key={c.symbol} value={c.symbol}>{c.icon} {c.base}/{c.quote}</option>)}
          </select>
          <div className="pair-price font-mono">${ticker.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
          <span className={`badge ${ticker.changePercent >= 0 ? 'badge-green' : 'badge-red'}`}>
            {ticker.changePercent >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {ticker.changePercent >= 0 ? '+' : ''}{ticker.changePercent}%
          </span>
          <div className="pair-stats hide-mobile">
            <span><span className="text-muted">24h高:</span> <span className="font-mono">{ticker.high.toFixed(2)}</span></span>
            <span><span className="text-muted">24h低:</span> <span className="font-mono">{ticker.low.toFixed(2)}</span></span>
            <span><span className="text-muted">24h量:</span> <span className="font-mono">{(ticker.volume / 1e6).toFixed(1)}M</span></span>
          </div>
        </div>
        <div className="tabs">
          <button className={`tab ${mode === 'spot' ? 'active' : ''}`} onClick={() => setMode('spot')}>现货</button>
          <button className={`tab ${mode === 'futures' ? 'active' : ''}`} onClick={() => setMode('futures')}>合约</button>
        </div>
      </div>

      <div className="trading-grid">
        {/* Left: Order Book */}
        <div className="card trading-left">
          <h4 style={{ marginBottom: 10 }}>订单簿</h4>
          <OrderBook orderBook={orderBook} />
          <h4 style={{ margin: '16px 0 10px' }}>最近成交</h4>
          <div className="recent-trades">
            <div className="rt-header"><span>价格</span><span>数量</span><span>时间</span></div>
            {recentTrades.slice(0, 15).map((t, i) => (
              <div key={i} className={`rt-row ${t.side}`}>
                <span className={`font-mono ${t.side === 'buy' ? 'text-green' : 'text-red'}`}>{t.price.toFixed(2)}</span>
                <span className="font-mono">{t.quantity}</span>
                <span className="text-muted">{t.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Chart */}
        <div className="trading-center">
          <div className="card">
            <div className="chart-controls">
              <div className="interval-tabs">
                {intervals.map(iv => (
                  <button key={iv} className={`tab ${interval === iv ? 'active' : ''}`} onClick={() => setIntv(iv)}>{iv}</button>
                ))}
              </div>
              <div className="indicator-toggles">
                {indicatorList.map(ind => (
                  <button key={ind.key} className={`btn btn-sm ${indicators[ind.key] ? 'btn-primary' : 'btn-outline'}`} onClick={() => toggleIndicator(ind.key)} style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                    {ind.label}
                  </button>
                ))}
              </div>
            </div>
            <CandlestickChart candles={candles} indicators={indicators} />
          </div>

          {/* Bottom tabs */}
          <div className="card" style={{ marginTop: 12 }}>
            <div className="tabs" style={{ marginBottom: 12 }}>
              <button className={`tab ${bottomTab === 'positions' ? 'active' : ''}`} onClick={() => setBottomTab('positions')}>持仓</button>
              <button className={`tab ${bottomTab === 'assets' ? 'active' : ''}`} onClick={() => setBottomTab('assets')}>资产</button>
            </div>
            {bottomTab === 'positions' ? <PositionPanel /> : <AssetPanel />}
          </div>
        </div>

        {/* Right: Order Form */}
        <div className="card trading-right">
          <h4 style={{ marginBottom: 12 }}>{mode === 'spot' ? '现货交易' : '合约交易'}</h4>
          <OrderForm mode={mode} ticker={ticker} />
        </div>
      </div>

      <style>{`
        .trading-page { display: flex; flex-direction: column; gap: 12px; }
        .trading-topbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
        .pair-info { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
        .pair-price { font-size: 1.5rem; font-weight: 800; }
        .pair-stats { display: flex; gap: 16px; font-size: 0.8rem; }
        .trading-grid { display: grid; grid-template-columns: 260px 1fr 280px; gap: 12px; }
        .trading-left, .trading-right { overflow-y: auto; max-height: calc(100vh - 180px); }
        .chart-controls { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; flex-wrap: wrap; gap: 8px; }
        .interval-tabs { display: flex; gap: 2px; }
        .indicator-toggles { display: flex; gap: 4px; }
        .orderbook { font-size: 0.78rem; }
        .orderbook-header { display: grid; grid-template-columns: 1fr 1fr 1fr; padding: 4px 0; color: var(--text-muted); font-size: 0.7rem; text-transform: uppercase; }
        .ob-row { display: grid; grid-template-columns: 1fr 1fr 1fr; padding: 2px 0; position: relative; }
        .ob-bar { position: absolute; right: 0; top: 0; bottom: 0; z-index: 0; }
        .ob-row span { position: relative; z-index: 1; }
        .ob-spread { text-align: center; padding: 6px; color: var(--text-muted); font-size: 0.75rem; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); margin: 4px 0; }
        .recent-trades { font-size: 0.78rem; }
        .rt-header { display: grid; grid-template-columns: 1fr 1fr 1fr; padding: 4px 0; color: var(--text-muted); font-size: 0.7rem; }
        .rt-row { display: grid; grid-template-columns: 1fr 1fr 1fr; padding: 2px 0; }
        .form-group { margin-bottom: 12px; }
        .form-group label { display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px; }
        .pct-btns { display: flex; gap: 4px; margin-top: 6px; }
        .leverage-section { margin-bottom: 16px; display: flex; flex-direction: column; gap: 8px; }
        .tpsl-section { margin-bottom: 12px; display: flex; flex-direction: column; gap: 8px; }
        .order-total { display: flex; justify-content: space-between; padding: 10px 0; border-top: 1px solid var(--border); margin-bottom: 12px; font-size: 0.9rem; }
        @media (max-width: 1100px) { .trading-grid { grid-template-columns: 1fr; } .trading-left, .trading-right { max-height: none; } }
      `}</style>
    </div>
  );
}
