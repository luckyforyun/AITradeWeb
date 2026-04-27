// Mock Market Data Generators

const COINS = [
  { symbol: 'BTCUSDT', base: 'BTC', quote: 'USDT', price: 67432.50, icon: '₿' },
  { symbol: 'ETHUSDT', base: 'ETH', quote: 'USDT', price: 3245.80, icon: 'Ξ' },
  { symbol: 'SOLUSDT', base: 'SOL', quote: 'USDT', price: 178.35, icon: '◎' },
  { symbol: 'BNBUSDT', base: 'BNB', quote: 'USDT', price: 612.40, icon: '⬡' },
  { symbol: 'XRPUSDT', base: 'XRP', quote: 'USDT', price: 0.6234, icon: '✕' },
  { symbol: 'ADAUSDT', base: 'ADA', quote: 'USDT', price: 0.4521, icon: '♦' },
  { symbol: 'DOGEUSDT', base: 'DOGE', quote: 'USDT', price: 0.1645, icon: 'Ð' },
  { symbol: 'AVAXUSDT', base: 'AVAX', quote: 'USDT', price: 38.72, icon: '▲' },
  { symbol: 'DOTUSDT', base: 'DOT', quote: 'USDT', price: 7.83, icon: '●' },
  { symbol: 'MATICUSDT', base: 'MATIC', quote: 'USDT', price: 0.7215, icon: '⬠' },
  { symbol: 'LINKUSDT', base: 'LINK', quote: 'USDT', price: 14.56, icon: '⬡' },
  { symbol: 'ATOMUSDT', base: 'ATOM', quote: 'USDT', price: 9.12, icon: '⚛' },
];

export function getCoins() { return COINS; }

export function getCoin(symbol) { return COINS.find(c => c.symbol === symbol) || COINS[0]; }

// Generate realistic OHLCV candles
export function generateCandles(basePrice, count = 200, interval = '1h') {
  const candles = [];
  let price = basePrice;
  const intervals = { '1m': 60000, '5m': 300000, '15m': 900000, '1h': 3600000, '4h': 14400000, '1d': 86400000 };
  const ms = intervals[interval] || 3600000;
  let time = Date.now() - count * ms;

  for (let i = 0; i < count; i++) {
    const volatility = price * (0.002 + Math.random() * 0.008);
    const drift = (Math.random() - 0.48) * volatility;
    const open = price;
    const close = open + drift;
    const high = Math.max(open, close) + Math.random() * volatility;
    const low = Math.min(open, close) - Math.random() * volatility;
    const volume = (Math.random() * 500 + 100) * (basePrice > 1000 ? 1 : basePrice > 10 ? 100 : 10000);

    candles.push({
      time: Math.floor(time / 1000),
      open: +open.toFixed(2),
      high: +high.toFixed(2),
      low: +low.toFixed(2),
      close: +close.toFixed(2),
      volume: +volume.toFixed(2),
    });
    price = close;
    time += ms;
  }
  return candles;
}

// Generate order book
export function generateOrderBook(midPrice, levels = 20) {
  const bids = [];
  const asks = [];
  const spread = midPrice * 0.0001;

  for (let i = 0; i < levels; i++) {
    const bidPrice = midPrice - spread * (i + 1) - Math.random() * spread;
    const askPrice = midPrice + spread * (i + 1) + Math.random() * spread;
    const bidQty = +(Math.random() * 10 + 0.5).toFixed(4);
    const askQty = +(Math.random() * 10 + 0.5).toFixed(4);
    bids.push({ price: +bidPrice.toFixed(2), quantity: bidQty, total: +(bidQty * bidPrice).toFixed(2) });
    asks.push({ price: +askPrice.toFixed(2), quantity: askQty, total: +(askQty * askPrice).toFixed(2) });
  }

  // Cumulative
  let bidCum = 0, askCum = 0;
  bids.forEach(b => { bidCum += b.quantity; b.cumulative = +bidCum.toFixed(4); });
  asks.forEach(a => { askCum += a.quantity; a.cumulative = +askCum.toFixed(4); });

  return { bids, asks, spread: +(asks[0].price - bids[0].price).toFixed(2) };
}

// Generate recent trades
export function generateTrades(midPrice, count = 50) {
  const trades = [];
  let time = Date.now();
  for (let i = 0; i < count; i++) {
    const side = Math.random() > 0.5 ? 'buy' : 'sell';
    const price = midPrice + (Math.random() - 0.5) * midPrice * 0.001;
    const qty = +(Math.random() * 2 + 0.01).toFixed(4);
    trades.push({ id: i, price: +price.toFixed(2), quantity: qty, side, time: new Date(time).toLocaleTimeString() });
    time -= Math.random() * 5000;
  }
  return trades;
}

// Simulate price tick
export function simulateTick(currentPrice) {
  const change = currentPrice * (Math.random() - 0.498) * 0.001;
  return +(currentPrice + change).toFixed(2);
}

// Generate heatmap data
export function generateHeatmapData(period = '24h') {
  const multiplier = period === '1h' ? 0.5 : period === '4h' ? 1 : period === '7d' ? 3 : 1.5;
  return COINS.map(coin => ({
    ...coin,
    change: +((Math.random() - 0.45) * 10 * multiplier).toFixed(2),
    volume24h: +(Math.random() * 5000000000 + 100000000).toFixed(0),
    marketCap: +(Math.random() * 500000000000 + 1000000000).toFixed(0),
  }));
}

// Calculate technical indicators
export function calculateMA(candles, period) {
  const result = [];
  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) sum += candles[i - j].close;
    result.push({ time: candles[i].time, value: +(sum / period).toFixed(2) });
  }
  return result;
}

export function calculateEMA(candles, period) {
  const k = 2 / (period + 1);
  const result = [];
  let ema = candles[0].close;
  for (let i = 0; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k);
    if (i >= period - 1) result.push({ time: candles[i].time, value: +ema.toFixed(2) });
  }
  return result;
}

export function calculateRSI(candles, period = 14) {
  const result = [];
  let gains = 0, losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    if (diff > 0) gains += diff; else losses -= diff;
  }
  let avgGain = gains / period;
  let avgLoss = losses / period;
  for (let i = period; i < candles.length; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    avgGain = (avgGain * (period - 1) + Math.max(diff, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-diff, 0)) / period;
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    result.push({ time: candles[i].time, value: +(100 - 100 / (1 + rs)).toFixed(2) });
  }
  return result;
}

export function calculateBollinger(candles, period = 20, mult = 2) {
  const upper = [], middle = [], lower = [];
  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0, sq = 0;
    for (let j = 0; j < period; j++) {
      sum += candles[i - j].close;
      sq += candles[i - j].close ** 2;
    }
    const mean = sum / period;
    const std = Math.sqrt(sq / period - mean ** 2);
    middle.push({ time: candles[i].time, value: +mean.toFixed(2) });
    upper.push({ time: candles[i].time, value: +(mean + mult * std).toFixed(2) });
    lower.push({ time: candles[i].time, value: +(mean - mult * std).toFixed(2) });
  }
  return { upper, middle, lower };
}

export function calculateMACD(candles, fast = 12, slow = 26, signal = 9) {
  const emaFast = calculateEMA(candles, fast);
  const emaSlow = calculateEMA(candles, slow);
  const macdLine = [];
  const offset = slow - fast;
  for (let i = 0; i < emaSlow.length; i++) {
    macdLine.push({ time: emaSlow[i].time, value: +(emaFast[i + offset].value - emaSlow[i].value).toFixed(4) });
  }
  // Signal line (EMA of MACD)
  const k = 2 / (signal + 1);
  let ema = macdLine[0].value;
  const sigLine = [], histogram = [];
  for (let i = 0; i < macdLine.length; i++) {
    ema = macdLine[i].value * k + ema * (1 - k);
    const s = +ema.toFixed(4);
    const h = +(macdLine[i].value - s).toFixed(4);
    sigLine.push({ time: macdLine[i].time, value: s });
    histogram.push({ time: macdLine[i].time, value: h, color: h >= 0 ? 'rgba(0,230,118,0.6)' : 'rgba(255,23,68,0.6)' });
  }
  return { macd: macdLine, signal: sigLine, histogram };
}
