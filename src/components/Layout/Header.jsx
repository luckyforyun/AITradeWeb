import { useMarket } from '../../context/MarketContext';
import { Bell, Search } from 'lucide-react';

export default function Header() {
  const { coins, ticker, selectedPair, setSelectedPair } = useMarket();

  return (
    <header className="app-header">
      <div className="header-ticker-tape">
        {coins.slice(0, 6).map(coin => {
          const change = ((Math.random() - 0.45) * 6).toFixed(2);
          const isUp = change > 0;
          return (
            <button
              key={coin.symbol}
              className={`ticker-item ${coin.symbol === selectedPair ? 'active' : ''}`}
              onClick={() => setSelectedPair(coin.symbol)}
            >
              <span className="ticker-symbol">{coin.base}</span>
              <span className={`ticker-price ${isUp ? 'text-green' : 'text-red'}`}>
                ${coin.price > 1000 ? coin.price.toLocaleString(undefined, {maximumFractionDigits:0}) : coin.price.toFixed(2)}
              </span>
              <span className={`ticker-change ${isUp ? 'text-green' : 'text-red'}`}>
                {isUp ? '+' : ''}{change}%
              </span>
            </button>
          );
        })}
      </div>

      <div className="header-right">
        <div className="header-search">
          <Search size={14} />
          <input type="text" placeholder="搜索交易对..." className="search-input" />
        </div>
        <button className="btn-ghost notification-btn">
          <Bell size={18} />
          <span className="notification-dot"></span>
        </button>
      </div>

      <style>{`
        .header-ticker-tape {
          display: flex; gap: 4px; flex: 1; overflow-x: auto;
          scrollbar-width: none;
        }
        .header-ticker-tape::-webkit-scrollbar { display: none; }
        .ticker-item {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 12px; border-radius: var(--radius-sm);
          background: transparent; border: none;
          color: var(--text-secondary); font-size: 0.8rem;
          cursor: pointer; white-space: nowrap;
          transition: all var(--transition);
        }
        .ticker-item:hover, .ticker-item.active {
          background: var(--bg-hover);
          color: var(--text-primary);
        }
        .ticker-symbol { font-weight: 600; color: var(--text-primary); }
        .ticker-price { font-family: var(--font-mono); font-weight: 500; }
        .ticker-change { font-family: var(--font-mono); font-size: 0.75rem; }
        .header-right { display: flex; align-items: center; gap: 8px; }
        .header-search {
          display: flex; align-items: center; gap: 6px;
          background: var(--bg-input); border: 1px solid var(--border);
          border-radius: var(--radius-sm); padding: 6px 12px;
          color: var(--text-muted);
        }
        .search-input {
          background: none; border: none; outline: none;
          color: var(--text-primary); font-size: 0.8rem; width: 140px;
        }
        .search-input::placeholder { color: var(--text-muted); }
        .notification-btn { position: relative; }
        .notification-dot {
          position: absolute; top: 4px; right: 4px;
          width: 7px; height: 7px;
          background: var(--red); border-radius: 50%;
          border: 2px solid var(--bg-secondary);
        }
        @media (max-width: 768px) {
          .header-search { display: none; }
          .ticker-item { padding: 4px 8px; font-size: 0.75rem; }
        }
      `}</style>
    </header>
  );
}
