import { useState, useRef, useEffect } from 'react';
import { generateAIChatResponse } from '../data/aiStrategies';
import { Send, Bot, User, Sparkles, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function AIChatPage() {
  const [messages, setMessages] = useState([
    { role: 'ai', content: '你好！我是 AI 交易分析助手。你可以问我任何关于加密货币的分析问题，例如：\n\n- "分析 BTC 未来 4 小时走势"\n- "ETH 目前适合入场吗？"\n- "SOL 的技术指标如何？"', time: new Date().toLocaleTimeString() }
  ]);
  const [input, setInput] = useState('');
  const [coin, setCoin] = useState('BTC');
  const [timeframe, setTimeframe] = useState('1h');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, typing]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input, time: new Date().toLocaleTimeString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    // Detect coin from input
    const detectedCoin = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE'].find(c => input.toUpperCase().includes(c)) || coin;

    setTimeout(() => {
      const response = generateAIChatResponse(detectedCoin, timeframe);
      setMessages(prev => [...prev, {
        role: 'ai',
        content: response.analysis,
        signal: response.signal,
        confidence: response.confidence,
        time: new Date().toLocaleTimeString(),
      }]);
      setTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } };

  const signalIcon = (s) => s === 'BUY' ? <TrendingUp size={14} /> : s === 'SELL' ? <TrendingDown size={14} /> : <Minus size={14} />;
  const signalColor = (s) => s === 'BUY' ? 'badge-green' : s === 'SELL' ? 'badge-red' : 'badge-yellow';
  const signalLabel = (s) => s === 'BUY' ? '买入' : s === 'SELL' ? '卖出' : '观望';

  return (
    <div className="chat-page animate-fade">
      <div className="page-title">
        <h1>💬 AI 对话分析</h1>
        <span className="text-muted">智能交易分析助手</span>
      </div>

      <div className="chat-layout">
        {/* Sidebar config */}
        <div className="chat-sidebar card">
          <h4 style={{ marginBottom: 12 }}>分析设置</h4>
          <div className="form-group">
            <label>币种</label>
            <select className="select" value={coin} onChange={e => setCoin(e.target.value)}>
              {['BTC','ETH','SOL','BNB','XRP','ADA','DOGE'].map(c => <option key={c} value={c}>{c}/USDT</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>时间周期</label>
            <div className="tabs">
              {['1m','5m','1h','1d'].map(t => (
                <button key={t} className={`tab ${timeframe === t ? 'active' : ''}`} onClick={() => setTimeframe(t)}>{t}</button>
              ))}
            </div>
          </div>
          <div className="quick-prompts">
            <label className="text-muted" style={{ fontSize: '0.8rem', marginBottom: 8, display: 'block' }}>快捷提问</label>
            {[
              `分析 ${coin} 未来4小时走势`,
              `${coin} 目前适合入场吗？`,
              `${coin} 的关键支撑和阻力位`,
              `${coin} 多空力量对比`,
            ].map((q, i) => (
              <button key={i} className="btn btn-outline btn-sm w-full" style={{ marginBottom: 6, justifyContent: 'flex-start', textAlign: 'left' }} onClick={() => { setInput(q); }}>
                <Sparkles size={12} /> {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div className="chat-main card">
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.role}`}>
                <div className="msg-avatar">
                  {msg.role === 'ai' ? <Bot size={18} /> : <User size={18} />}
                </div>
                <div className="msg-content">
                  <div className="msg-header">
                    <span className="msg-name">{msg.role === 'ai' ? 'AI 分析师' : '你'}</span>
                    <span className="msg-time text-muted">{msg.time}</span>
                  </div>
                  <div className="msg-text" dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.content) }} />
                  {msg.signal && (
                    <div className="msg-signal">
                      <span className={`badge ${signalColor(msg.signal)}`}>{signalIcon(msg.signal)} {signalLabel(msg.signal)}</span>
                      <span className="font-mono text-muted" style={{ fontSize: '0.8rem' }}>置信度: {msg.confidence}%</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="chat-msg ai">
                <div className="msg-avatar"><Bot size={18} /></div>
                <div className="msg-content">
                  <div className="typing-dots"><span></span><span></span><span></span></div>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="chat-input-area">
            <textarea
              className="input chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={`问我关于 ${coin} 的任何问题...`}
              rows={1}
            />
            <button className="btn btn-primary" onClick={handleSend} disabled={typing || !input.trim()}>
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .page-title { margin-bottom: 24px; }
        .page-title h1 { font-size: 1.6rem; font-weight: 800; margin-bottom: 4px; }
        .chat-layout { display: grid; grid-template-columns: 260px 1fr; gap: 16px; height: calc(100vh - 200px); }
        .chat-sidebar .form-group { margin-bottom: 14px; }
        .chat-sidebar .form-group label { display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px; }
        .chat-main { display: flex; flex-direction: column; overflow: hidden; }
        .chat-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 16px; }
        .chat-msg { display: flex; gap: 12px; animation: slideUp 0.3s ease-out; }
        .chat-msg.user { flex-direction: row-reverse; }
        .msg-avatar { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: 50%; flex-shrink: 0; }
        .chat-msg.ai .msg-avatar { background: var(--accent-dim); color: var(--accent); }
        .chat-msg.user .msg-avatar { background: var(--purple-dim); color: var(--purple); }
        .msg-content { max-width: 75%; }
        .chat-msg.user .msg-content { text-align: right; }
        .msg-header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; font-size: 0.8rem; }
        .chat-msg.user .msg-header { justify-content: flex-end; }
        .msg-name { font-weight: 600; }
        .msg-text { background: var(--bg-hover); padding: 12px 16px; border-radius: 12px; font-size: 0.9rem; line-height: 1.7; }
        .chat-msg.ai .msg-text { border-top-left-radius: 4px; }
        .chat-msg.user .msg-text { border-top-right-radius: 4px; background: var(--accent-dim); }
        .msg-text h2 { font-size: 1rem; margin: 8px 0; }
        .msg-text h3 { font-size: 0.9rem; margin: 6px 0; color: var(--accent); }
        .msg-text strong { color: var(--text-primary); }
        .msg-text ul, .msg-text ol { padding-left: 18px; }
        .msg-text blockquote { border-left: 3px solid var(--yellow); padding-left: 12px; margin: 8px 0; color: var(--yellow); font-size: 0.85rem; }
        .msg-signal { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
        .typing-dots { display: flex; gap: 4px; padding: 12px 16px; background: var(--bg-hover); border-radius: 12px; border-top-left-radius: 4px; }
        .typing-dots span { width: 8px; height: 8px; background: var(--text-muted); border-radius: 50%; animation: pulse 1.4s infinite; }
        .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
        .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
        .chat-input-area { display: flex; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--border); }
        .chat-input { resize: none; min-height: 42px; max-height: 120px; }
        @media (max-width: 900px) { .chat-layout { grid-template-columns: 1fr; height: auto; } .chat-sidebar { display: none; } }
      `}</style>
    </div>
  );
}

function formatMarkdown(text) {
  return text
    .replace(/## (.*)/g, '<h2>$1</h2>')
    .replace(/### (.*)/g, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.*)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/> (.*)/g, '<blockquote>$1</blockquote>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}
