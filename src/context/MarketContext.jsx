import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { getCoins, getCoin, generateCandles, generateOrderBook, generateTrades, simulateTick } from '../data/marketData';

const MarketContext = createContext(null);

export function MarketProvider({ children }) {
  const [selectedPair, setSelectedPair] = useState('BTCUSDT');
  const [interval, setInterval_] = useState('1h');
  const [candles, setCandles] = useState([]);
  const [orderBook, setOrderBook] = useState({ bids: [], asks: [], spread: 0 });
  const [recentTrades, setRecentTrades] = useState([]);
  const [ticker, setTicker] = useState({ price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: 0 });
  const [mode, setMode] = useState('spot'); // spot | futures
  const tickRef = useRef(null);

  const initData = useCallback((pair, intv) => {
    const coin = getCoin(pair);
    const c = generateCandles(coin.price, 200, intv);
    setCandles(c);
    const lastPrice = c[c.length - 1].close;
    setOrderBook(generateOrderBook(lastPrice));
    setRecentTrades(generateTrades(lastPrice));
    const first = c[0].open;
    setTicker({
      price: lastPrice,
      change: +(lastPrice - first).toFixed(2),
      changePercent: +(((lastPrice - first) / first) * 100).toFixed(2),
      high: Math.max(...c.slice(-24).map(x => x.high)),
      low: Math.min(...c.slice(-24).map(x => x.low)),
      volume: +(c.slice(-24).reduce((s, x) => s + x.volume, 0)).toFixed(0),
    });
  }, []);

  useEffect(() => {
    initData(selectedPair, interval);
  }, [selectedPair, interval, initData]);

  // Simulate real-time ticks
  useEffect(() => {
    tickRef.current = window.setInterval(() => {
      setCandles(prev => {
        if (prev.length === 0) return prev;
        const updated = [...prev];
        const last = { ...updated[updated.length - 1] };
        last.close = simulateTick(last.close);
        last.high = Math.max(last.high, last.close);
        last.low = Math.min(last.low, last.close);
        updated[updated.length - 1] = last;
        setTicker(t => ({
          ...t,
          price: last.close,
          change: +(last.close - prev[0].open).toFixed(2),
          changePercent: +(((last.close - prev[0].open) / prev[0].open) * 100).toFixed(2),
        }));
        setOrderBook(generateOrderBook(last.close));
        return updated;
      });
    }, 2000);
    return () => clearInterval(tickRef.current);
  }, [selectedPair]);

  const value = {
    coins: getCoins(),
    selectedPair, setSelectedPair,
    interval, setInterval: setInterval_,
    candles, orderBook, recentTrades, ticker,
    mode, setMode,
  };

  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket() {
  const ctx = useContext(MarketContext);
  if (!ctx) throw new Error('useMarket must be inside MarketProvider');
  return ctx;
}
