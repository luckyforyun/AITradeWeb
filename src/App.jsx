import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { MarketProvider } from './context/MarketContext';
import Layout from './components/Layout/Layout';
import DashboardPage from './pages/DashboardPage';
import TradingPage from './pages/TradingPage';
import HeatmapPage from './pages/HeatmapPage';
import AIStrategyPage from './pages/AIStrategyPage';
import BacktestPage from './pages/BacktestPage';
import AIChatPage from './pages/AIChatPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';

export default function App() {
  return (
    <UserProvider>
      <MarketProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/trade" element={<TradingPage />} />
              <Route path="/heatmap" element={<HeatmapPage />} />
              <Route path="/ai-strategy" element={<AIStrategyPage />} />
              <Route path="/backtest" element={<BacktestPage />} />
              <Route path="/ai-chat" element={<AIChatPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MarketProvider>
    </UserProvider>
  );
}
