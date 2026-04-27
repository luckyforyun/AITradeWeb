// Backtest Simulation Engine

export function runBacktest({ candles, strategy, initialCapital = 10000 }) {
  const equity = [{ time: candles[0].time, value: initialCapital }];
  let capital = initialCapital;
  let position = null;
  const trades = [];
  let wins = 0, losses = 0;
  const returns = [];

  for (let i = 30; i < candles.length; i++) {
    const c = candles[i];
    const signal = getStrategySignal(candles, i, strategy);

    if (!position && signal === 'BUY') {
      position = { entry: c.close, time: c.time, qty: capital / c.close };
    } else if (position && signal === 'SELL') {
      const pnl = (c.close - position.entry) * position.qty;
      capital += pnl;
      const ret = (c.close - position.entry) / position.entry;
      returns.push(ret);
      if (pnl > 0) wins++; else losses++;
      trades.push({ entry: position.entry, exit: c.close, entryTime: position.time, exitTime: c.time, pnl: +pnl.toFixed(2), return: +(ret * 100).toFixed(2) });
      position = null;
    }
    equity.push({ time: c.time, value: +capital.toFixed(2) });
  }

  // Close any open position
  if (position) {
    const last = candles[candles.length - 1].close;
    const pnl = (last - position.entry) * position.qty;
    capital += pnl;
    const ret = (last - position.entry) / position.entry;
    returns.push(ret);
    if (pnl > 0) wins++; else losses++;
    trades.push({ entry: position.entry, exit: last, entryTime: position.time, exitTime: candles[candles.length - 1].time, pnl: +pnl.toFixed(2), return: +(ret * 100).toFixed(2) });
  }

  const totalReturn = ((capital - initialCapital) / initialCapital) * 100;
  const maxDrawdown = calcMaxDrawdown(equity);
  const winRate = trades.length > 0 ? (wins / trades.length) * 100 : 0;
  const sharpe = calcSharpe(returns);

  return {
    equity,
    trades,
    stats: {
      totalReturn: +totalReturn.toFixed(2),
      maxDrawdown: +maxDrawdown.toFixed(2),
      winRate: +winRate.toFixed(1),
      sharpeRatio: +sharpe.toFixed(2),
      totalTrades: trades.length,
      wins, losses,
      finalCapital: +capital.toFixed(2),
      initialCapital,
    }
  };
}

function getStrategySignal(candles, i, strategy) {
  const slice = candles.slice(Math.max(0, i - 30), i + 1);
  if (slice.length < 20) return 'HOLD';

  switch (strategy) {
    case 'lstm-trend': return maCrossSignal(slice, 7, 20);
    case 'xgb-signal': return rsiSignal(slice);
    case 'rf-ensemble': return bollingerSignal(slice);
    case 'rl-agent': return combinedSignal(slice);
    default: return maCrossSignal(slice, 7, 20);
  }
}

function maCrossSignal(candles, fast, slow) {
  if (candles.length < slow) return 'HOLD';
  const maF = avg(candles.slice(-fast).map(c => c.close));
  const maS = avg(candles.slice(-slow).map(c => c.close));
  const prevF = avg(candles.slice(-fast - 1, -1).map(c => c.close));
  const prevS = avg(candles.slice(-slow - 1, -1).map(c => c.close));
  if (prevF <= prevS && maF > maS) return 'BUY';
  if (prevF >= prevS && maF < maS) return 'SELL';
  return 'HOLD';
}

function rsiSignal(candles) {
  let gains = 0, losses = 0;
  for (let i = candles.length - 14; i < candles.length; i++) {
    const d = candles[i].close - candles[i - 1].close;
    if (d > 0) gains += d; else losses -= d;
  }
  const rs = losses === 0 ? 100 : gains / losses;
  const rsi = 100 - 100 / (1 + rs);
  if (rsi < 30) return 'BUY';
  if (rsi > 70) return 'SELL';
  return 'HOLD';
}

function bollingerSignal(candles) {
  const period = 20;
  const closes = candles.slice(-period).map(c => c.close);
  const mean = avg(closes);
  const std = Math.sqrt(closes.reduce((s, v) => s + (v - mean) ** 2, 0) / period);
  const upper = mean + 2 * std;
  const lower = mean - 2 * std;
  const price = candles[candles.length - 1].close;
  if (price <= lower) return 'BUY';
  if (price >= upper) return 'SELL';
  return 'HOLD';
}

function combinedSignal(candles) {
  const signals = [maCrossSignal(candles, 7, 20), rsiSignal(candles), bollingerSignal(candles)];
  const buys = signals.filter(s => s === 'BUY').length;
  const sells = signals.filter(s => s === 'SELL').length;
  if (buys >= 2) return 'BUY';
  if (sells >= 2) return 'SELL';
  return 'HOLD';
}

function avg(arr) { return arr.reduce((s, v) => s + v, 0) / arr.length; }

function calcMaxDrawdown(equity) {
  let peak = equity[0].value;
  let maxDd = 0;
  for (const e of equity) {
    if (e.value > peak) peak = e.value;
    const dd = ((peak - e.value) / peak) * 100;
    if (dd > maxDd) maxDd = dd;
  }
  return maxDd;
}

function calcSharpe(returns) {
  if (returns.length < 2) return 0;
  const mean = avg(returns);
  const std = Math.sqrt(returns.reduce((s, r) => s + (r - mean) ** 2, 0) / (returns.length - 1));
  return std === 0 ? 0 : (mean / std) * Math.sqrt(252);
}
