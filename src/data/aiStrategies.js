// AI Strategy Definitions & Signal Generators

export const STRATEGIES = [
  {
    id: 'lstm-trend',
    name: 'LSTM 趋势跟踪',
    nameEn: 'LSTM Trend Following',
    type: 'deep-learning',
    icon: '🧠',
    description: '基于长短期记忆网络的趋势预测模型，分析历史价格序列识别趋势方向。',
    params: { lookback: 60, layers: 3, units: 128 },
    color: '#00d4ff',
  },
  {
    id: 'xgb-signal',
    name: 'XGBoost 信号评分',
    nameEn: 'XGBoost Signal Scoring',
    type: 'machine-learning',
    icon: '📊',
    description: '使用梯度提升树模型结合多维技术指标进行买卖信号评分。',
    params: { features: 24, trees: 500, depth: 6 },
    color: '#00e676',
  },
  {
    id: 'rf-ensemble',
    name: 'RandomForest 集成',
    nameEn: 'RandomForest Ensemble',
    type: 'machine-learning',
    icon: '🌲',
    description: '随机森林集成学习模型，综合多棵决策树的投票结果生成信号。',
    params: { estimators: 200, features: 18, minSamples: 50 },
    color: '#ffab00',
  },
  {
    id: 'rl-agent',
    name: 'RL 决策代理',
    nameEn: 'RL Decision Agent',
    type: 'reinforcement-learning',
    icon: '🤖',
    description: '基于强化学习的智能交易代理，通过环境交互学习最优交易策略。',
    params: { algorithm: 'PPO', episodes: 10000, gamma: 0.99 },
    color: '#b388ff',
  },
];

// Generate AI signal for a strategy
export function generateSignal(strategyId) {
  const rand = Math.random();
  let action, confidence;

  if (rand < 0.35) {
    action = 'BUY';
    confidence = 55 + Math.random() * 40;
  } else if (rand < 0.65) {
    action = 'HOLD';
    confidence = 40 + Math.random() * 50;
  } else {
    action = 'SELL';
    confidence = 55 + Math.random() * 40;
  }

  return {
    strategyId,
    action,
    confidence: +confidence.toFixed(1),
    timestamp: Date.now(),
    reasons: generateReasons(action),
  };
}

function generateReasons(action) {
  const buyReasons = [
    'RSI 超卖反弹信号',
    'MACD 金叉形成',
    '布林带下轨支撑',
    '成交量放大突破',
    'EMA20 上穿 EMA50',
    '趋势线支撑有效',
  ];
  const sellReasons = [
    'RSI 超买回调信号',
    'MACD 死叉形成',
    '布林带上轨压力',
    '成交量萎缩',
    'EMA20 下穿 EMA50',
    '趋势线阻力位',
  ];
  const holdReasons = [
    '市场横盘震荡',
    '等待突破确认',
    '多空力量均衡',
    '关键位置博弈',
  ];

  const reasons = action === 'BUY' ? buyReasons : action === 'SELL' ? sellReasons : holdReasons;
  const count = 2 + Math.floor(Math.random() * 2);
  const shuffled = [...reasons].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// Generate combined strategy score
export function generateCombinedScore(signals) {
  const weights = { 'lstm-trend': 0.3, 'xgb-signal': 0.25, 'rf-ensemble': 0.2, 'rl-agent': 0.25 };
  const actionScores = { BUY: 1, HOLD: 0, SELL: -1 };

  let weightedScore = 0;
  let totalWeight = 0;
  let avgConfidence = 0;

  signals.forEach(s => {
    const w = weights[s.strategyId] || 0.25;
    weightedScore += actionScores[s.action] * (s.confidence / 100) * w;
    totalWeight += w;
    avgConfidence += s.confidence;
  });

  weightedScore /= totalWeight;
  avgConfidence /= signals.length;

  let action;
  if (weightedScore > 0.15) action = 'BUY';
  else if (weightedScore < -0.15) action = 'SELL';
  else action = 'HOLD';

  return { action, score: +((weightedScore + 1) * 50).toFixed(1), confidence: +avgConfidence.toFixed(1) };
}

// Generate AI chat response
export function generateAIChatResponse(coin, timeframe) {
  const price = { BTC: 67432, ETH: 3245, SOL: 178, BNB: 612 }[coin] || 67432;
  const change = ((Math.random() - 0.45) * 5).toFixed(2);
  const rsi = (30 + Math.random() * 50).toFixed(1);
  const signal = generateSignal('lstm-trend');
  const targetUp = (price * (1 + Math.random() * 0.05)).toFixed(2);
  const targetDown = (price * (1 - Math.random() * 0.03)).toFixed(2);

  return {
    analysis: `## ${coin}/USDT 技术分析 (${timeframe})\n\n` +
      `**当前价格**: $${price.toLocaleString()} (${change > 0 ? '+' : ''}${change}%)\n\n` +
      `### 技术指标\n` +
      `- **RSI(14)**: ${rsi} ${rsi > 70 ? '⚠️ 超买区域' : rsi < 30 ? '⚠️ 超卖区域' : '✅ 中性区间'}\n` +
      `- **MACD**: ${change > 0 ? '多头排列 📈' : '空头排列 📉'}\n` +
      `- **布林带**: 价格${change > 0 ? '接近上轨，注意回调' : '接近下轨，关注反弹'}\n` +
      `- **MA20/MA50**: ${change > 0 ? '金叉状态' : '死叉状态'}\n\n` +
      `### AI 预测\n` +
      `- **方向**: ${signal.action === 'BUY' ? '📈 看涨' : signal.action === 'SELL' ? '📉 看跌' : '➡️ 震荡'}\n` +
      `- **置信度**: ${signal.confidence}%\n` +
      `- **上方目标**: $${targetUp}\n` +
      `- **下方支撑**: $${targetDown}\n\n` +
      `### 操作建议\n` +
      `${signal.action === 'BUY' ? '建议轻仓做多，止损设置在支撑位下方。' : signal.action === 'SELL' ? '建议观望或轻仓做空，止损设置在阻力位上方。' : '建议观望等待明确方向信号。'}\n\n` +
      `> ⚠️ 以上分析仅供参考，不构成投资建议。`,
    signal: signal.action,
    confidence: signal.confidence,
  };
}
