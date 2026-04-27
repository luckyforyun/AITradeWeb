# 🚀 AI Crypto Trading Platform — Implementation Plan

## Overview

Build a feature-complete, modular cryptocurrency AI trading web application with real-time trading, AI strategy analysis, backtesting, and user configuration. The frontend will be a **Vite + React** SPA with a premium dark-theme UI inspired by TradingView and Binance.

> [!IMPORTANT]
> This is a **frontend-only** implementation using **mock data and simulated APIs**. Real exchange connectivity (Binance/OKX WebSocket) and AI model inference would require a backend server. The architecture is designed so a backend can be plugged in later.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Build Tool** | Vite 6 |
| **Framework** | React 19 |
| **Routing** | React Router v7 |
| **Charts (K-line)** | Lightweight Charts (TradingView open-source) |
| **Charts (Analytics)** | Chart.js + react-chartjs-2 |
| **State** | React Context + useReducer |
| **Styling** | Vanilla CSS (CSS Variables for theming) |
| **Icons** | Lucide React |
| **Fonts** | Inter (Google Fonts) |

---

## User Review Required

> [!IMPORTANT]
> **Frontend-only scope**: All trading, AI analysis, and backtesting will use realistic mock/simulated data. The architecture supports plugging in real APIs later. Is this acceptable for the initial build?

> [!WARNING]
> **No real money trading**: This is a demo/prototype. No actual exchange orders will be placed.

---

## Proposed Changes

### Project Structure

```
AITradeWeb/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx                 # Entry point
│   ├── App.jsx                  # Root with Router
│   ├── index.css                # Global styles + design tokens
│   ├── data/                    # Mock data generators
│   │   ├── marketData.js        # K-line, ticker, orderbook mock
│   │   ├── aiStrategies.js      # Strategy definitions & signals
│   │   └── backtestData.js      # Backtest result generators
│   ├── context/                 # React Context providers
│   │   ├── UserContext.jsx      # Auth, settings, API keys
│   │   └── MarketContext.jsx    # Market data, selected pair
│   ├── components/              # Shared components
│   │   ├── Layout/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Header.jsx
│   │   │   └── Layout.jsx
│   │   ├── Charts/
│   │   │   ├── CandlestickChart.jsx
│   │   │   ├── VolumeChart.jsx
│   │   │   ├── IndicatorOverlay.jsx
│   │   │   └── DepthChart.jsx
│   │   ├── Trading/
│   │   │   ├── OrderForm.jsx
│   │   │   ├── OrderBook.jsx
│   │   │   ├── TradeHistory.jsx
│   │   │   ├── PositionPanel.jsx
│   │   │   └── AssetPanel.jsx
│   │   ├── AI/
│   │   │   ├── StrategyCard.jsx
│   │   │   ├── SignalBadge.jsx
│   │   │   ├── BacktestChart.jsx
│   │   │   └── ChatMessage.jsx
│   │   └── Common/
│   │       ├── Modal.jsx
│   │       ├── Tabs.jsx
│   │       ├── Select.jsx
│   │       ├── Slider.jsx
│   │       └── Toggle.jsx
│   └── pages/
│       ├── TradingPage.jsx       # Main trading terminal
│       ├── HeatmapPage.jsx       # Price heatmap + sentiment
│       ├── AIStrategyPage.jsx    # AI strategy center
│       ├── BacktestPage.jsx      # Backtesting system
│       ├── AIChatPage.jsx        # AI chat analysis
│       ├── ProfilePage.jsx       # User profile & settings
│       ├── LoginPage.jsx         # Login / Register
│       └── DashboardPage.jsx     # Overview dashboard
```

---

### Phase 1: Foundation & Design System

#### [NEW] `package.json`, `vite.config.js`, `index.html`
- Initialize Vite + React project
- Install dependencies: `react-router-dom`, `lightweight-charts`, `chart.js`, `react-chartjs-2`, `lucide-react`

#### [NEW] `src/index.css`
- Complete design system with CSS custom properties
- Dark theme tokens (backgrounds: `#0a0e17`, `#111827`, `#1a1f2e`)
- Accent colors: Cyan (`#00d4ff`), Green (`#00e676`), Red (`#ff1744`)
- Typography scale using Inter font
- Utility classes for layouts, cards, glass effects
- Animations: fade-in, slide-up, pulse, glow

#### [NEW] `src/main.jsx` & `src/App.jsx`
- React entry point with StrictMode
- React Router setup with all page routes
- Context providers wrapping the app

---

### Phase 2: Trading System (Core)

#### [NEW] `src/pages/TradingPage.jsx`
- Full trading terminal layout (3-column grid)
- Left: Order book + trade history
- Center: Candlestick chart with time period selector (1m/5m/1h/1d) + indicator toggles (MA/EMA/MACD/RSI/Bollinger)
- Right: Order form + position panel
- Bottom: Asset overview + open orders

#### [NEW] `src/components/Charts/CandlestickChart.jsx`
- TradingView Lightweight Charts integration
- Real-time candlestick rendering with simulated WebSocket feed
- Time period switching
- Technical indicator overlays (MA, EMA, Bollinger Bands as line series)
- Volume histogram sub-chart

#### [NEW] `src/components/Trading/OrderForm.jsx`
- Spot / Futures mode toggle
- Market / Limit order type
- Long / Short direction (futures mode)
- Leverage slider (1x - 100x, futures mode)
- Amount input with percentage shortcuts (25%/50%/75%/100%)
- Take Profit / Stop Loss inputs
- Buy/Sell buttons with confirmation

#### [NEW] `src/components/Trading/OrderBook.jsx`
- Real-time bid/ask visualization
- Depth bars with color intensity
- Spread display
- Click-to-fill price

#### [NEW] `src/components/Trading/PositionPanel.jsx`
- Open positions table
- Entry price, mark price, PnL (with color)
- Margin, leverage, liquidation price
- Close position button

#### [NEW] `src/components/Trading/AssetPanel.jsx`
- Wallet balances (USDT, BTC, ETH, etc.)
- Total equity, available margin, unrealized PnL

#### [NEW] `src/data/marketData.js`
- Realistic OHLCV candlestick data generator
- Simulated order book with bid/ask levels
- Price ticker with 1-second updates
- Trade history stream

---

### Phase 3: Data Visualization

#### [NEW] `src/pages/HeatmapPage.jsx`
- Market heatmap grid (treemap style)
- Each tile = coin, size = market cap, color = price change %
- Time period filter (1h/4h/24h/7d)
- Market sentiment indicators panel:
  - Long/Short ratio bar
  - Volume change sparkline
  - Fear & Greed index gauge

---

### Phase 4: AI System

#### [NEW] `src/pages/AIStrategyPage.jsx`
- Strategy cards grid:
  - LSTM Trend Following
  - XGBoost Signal Scoring
  - RL Decision Agent
- Each card shows: signal (Buy/Sell/Hold), confidence %, description
- Strategy combination with weighted scoring
- Real-time signal dashboard with sparklines

#### [NEW] `src/pages/BacktestPage.jsx`
- Configuration panel: date range, coin, strategy, initial capital
- Run backtest button with loading animation
- Results dashboard:
  - Equity curve (line chart)
  - Drawdown chart
  - Stats cards: Total Return, Max Drawdown, Win Rate, Sharpe Ratio, Trades count
  - Trade markers on timeline

#### [NEW] `src/pages/AIChatPage.jsx`
- ChatGPT-style interface
- Coin selector dropdown + time period selector
- Message input with send button
- AI responses with:
  - Technical analysis summary
  - Key indicators values
  - Prediction with confidence
  - Action recommendation (Buy/Sell/Hold)
- Message history with timestamps
- Typing animation for AI responses

#### [NEW] `src/data/aiStrategies.js`
- Strategy definitions with parameters
- Signal generation algorithms (based on technical indicators)
- Confidence score calculation

#### [NEW] `src/data/backtestData.js`
- Backtest simulation engine
- Equity curve calculator
- Performance metrics computation

---

### Phase 5: User System

#### [NEW] `src/pages/LoginPage.jsx`
- Login / Register tab switcher
- Form fields: email, password, confirm password
- Social login buttons (visual only)
- Glass-morphism card design
- Form validation

#### [NEW] `src/pages/ProfilePage.jsx`
- User info section
- API Configuration:
  - Exchange API keys (Binance, OKX) — masked input fields
  - Test connection button
- AI Configuration:
  - LLM API Key input (OpenAI, Claude)
  - Ollama local model selector (with model list)
- History tabs:
  - Trade history table
  - Strategy history
  - Backtest history

#### [NEW] `src/context/UserContext.jsx`
- Auth state management (localStorage-based)
- User settings persistence
- API key storage (simulated secure)

---

### Phase 6: Navigation & Layout

#### [NEW] `src/components/Layout/Layout.jsx`
- Responsive app shell
- Collapsible sidebar on mobile

#### [NEW] `src/components/Layout/Sidebar.jsx`
- Navigation links with icons
- Active state indicators
- Collapsible with hamburger menu
- Logo at top

#### [NEW] `src/components/Layout/Header.jsx`
- Market ticker tape (scrolling prices)
- Pair selector
- User avatar + dropdown
- Notification bell

---

### Phase 7: Dashboard

#### [NEW] `src/pages/DashboardPage.jsx`
- Portfolio overview cards (total balance, 24h PnL, positions count)
- Market overview (top movers, trending coins)
- AI signals summary
- Recent trades list
- Quick action buttons

---

## Verification Plan

### Automated Tests
- `npm run build` — Ensure zero build errors
- `npm run dev` — Verify dev server starts

### Manual Verification (Browser)
- Navigate all pages via sidebar
- Trading page: verify chart renders, order form works, indicators toggle
- Heatmap: verify grid renders with color coding
- AI Strategy: verify cards display with signals
- Backtest: run a backtest, verify charts and stats
- AI Chat: send a message, verify response animation
- Login/Profile: test form interactions
- Responsive: resize browser to verify mobile layout
