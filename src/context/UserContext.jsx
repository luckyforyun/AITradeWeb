import { createContext, useContext, useReducer, useEffect } from 'react';

const UserContext = createContext(null);

const initialState = {
  isLoggedIn: false,
  user: null,
  settings: {
    exchangeApi: { exchange: 'binance', apiKey: '', secretKey: '' },
    aiApi: { provider: 'openai', apiKey: '', model: 'gpt-4' },
    ollama: { enabled: false, model: 'llama3', endpoint: 'http://localhost:11434' },
  },
  tradeHistory: generateMockTradeHistory(),
  backtestHistory: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, isLoggedIn: true, user: action.payload };
    case 'LOGOUT':
      return { ...state, isLoggedIn: false, user: null };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case 'UPDATE_EXCHANGE_API':
      return { ...state, settings: { ...state.settings, exchangeApi: { ...state.settings.exchangeApi, ...action.payload } } };
    case 'UPDATE_AI_API':
      return { ...state, settings: { ...state.settings, aiApi: { ...state.settings.aiApi, ...action.payload } } };
    case 'UPDATE_OLLAMA':
      return { ...state, settings: { ...state.settings, ollama: { ...state.settings.ollama, ...action.payload } } };
    case 'ADD_BACKTEST':
      return { ...state, backtestHistory: [action.payload, ...state.backtestHistory].slice(0, 20) };
    default:
      return state;
  }
}

function generateMockTradeHistory() {
  const sides = ['BUY', 'SELL'];
  const pairs = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'];
  const trades = [];
  let t = Date.now();
  for (let i = 0; i < 20; i++) {
    const pair = pairs[Math.floor(Math.random() * pairs.length)];
    const price = pair === 'BTCUSDT' ? 65000 + Math.random() * 5000 : pair === 'ETHUSDT' ? 3000 + Math.random() * 500 : 150 + Math.random() * 50;
    trades.push({
      id: i,
      pair,
      side: sides[Math.floor(Math.random() * 2)],
      price: +price.toFixed(2),
      quantity: +(Math.random() * 2 + 0.01).toFixed(4),
      time: new Date(t).toISOString(),
      type: Math.random() > 0.5 ? 'LIMIT' : 'MARKET',
    });
    t -= Math.random() * 3600000 * 6;
  }
  return trades;
}

export function UserProvider({ children }) {
  const saved = typeof window !== 'undefined' ? localStorage.getItem('aitrade_user') : null;
  const init = saved ? { ...initialState, ...JSON.parse(saved) } : initialState;
  const [state, dispatch] = useReducer(reducer, init);

  useEffect(() => {
    localStorage.setItem('aitrade_user', JSON.stringify({ isLoggedIn: state.isLoggedIn, user: state.user, settings: state.settings }));
  }, [state.isLoggedIn, state.user, state.settings]);

  return <UserContext.Provider value={{ state, dispatch }}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be inside UserProvider');
  return ctx;
}
