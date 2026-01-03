import React, { useState, useEffect, createContext, useContext, useReducer } from 'react';

// ============================================
// GAME CONTEXT & STATE MANAGEMENT
// ============================================

const GameContext = createContext();

const initialGameState = {
  screen: 'onboarding',
  character: null,
  month: 1,
  activeIncome: 0,
  passiveIncome: 0,
  livingExpenses: 0,
  cash: 0,
  debts: [],
  tokens: [],
  achievements: [],
  pendingEvent: null,
  gameOver: false,
  won: false,
};

const characters = {
  corporate: {
    id: 'corporate',
    name: 'Corporate Employee',
    icon: '👨‍💼',
    description: 'Stable income, student debt, 401k match',
    activeIncome: 5500,
    startingCash: 2000,
    livingExpenses: 3800,
    difficulty: 'Medium',
    difficultyStars: 2,
    color: 'blue',
    debts: [
      { id: 'student', name: 'Student Loans', balance: 35000, apr: 5.5, minPayment: 350 },
      { id: 'cc', name: 'Credit Card', balance: 8000, apr: 22, minPayment: 240 },
      { id: 'car', name: 'Car Loan', balance: 12000, apr: 6.5, minPayment: 280 },
    ]
  },
  freelancer: {
    id: 'freelancer',
    name: 'Freelancer',
    icon: '👩‍🎨',
    description: 'Variable income, no debt, no benefits',
    activeIncome: 5500,
    incomeVariance: 2500,
    startingCash: 5000,
    livingExpenses: 3500,
    difficulty: 'Hard',
    difficultyStars: 3,
    color: 'purple',
    debts: []
  },
  medical: {
    id: 'medical',
    name: 'Medical Professional',
    icon: '👨‍⚕️',
    description: 'High income, massive student loans',
    activeIncome: 12000,
    startingCash: 3000,
    livingExpenses: 7000,
    difficulty: 'Hard',
    difficultyStars: 3,
    color: 'amber',
    debts: [
      { id: 'student', name: 'Student Loans', balance: 280000, apr: 6.5, minPayment: 2800 },
    ]
  },
  trades: {
    id: 'trades',
    name: 'Trades Worker',
    icon: '👷',
    description: 'Good income, truck payment, no degree',
    activeIncome: 6200,
    startingCash: 4000,
    livingExpenses: 3200,
    difficulty: 'Easy',
    difficultyStars: 1,
    color: 'emerald',
    debts: [
      { id: 'truck', name: 'Truck Loan', balance: 25000, apr: 7.5, minPayment: 450 },
      { id: 'cc', name: 'Credit Card', balance: 5000, apr: 22, minPayment: 150 },
    ]
  }
};

const properties = [
  { id: 'riverside', name: 'Riverside Apartments', type: 'Multifamily', location: 'Austin, TX', icon: '🏢', tokenPrice: 1000, yield: 8.2, monthlyPerToken: 6.83, color: 'blue', hot: true },
  { id: 'metro', name: 'Metro Retail Center', type: 'Commercial', location: 'Dallas, TX', icon: '🏪', tokenPrice: 1000, yield: 8.5, monthlyPerToken: 7.08, color: 'purple', hot: false },
  { id: 'industrial', name: 'Industrial Park A', type: 'Industrial', location: 'Houston, TX', icon: '🏭', tokenPrice: 1000, yield: 9.4, monthlyPerToken: 7.83, color: 'amber', new: true },
  { id: 'sunbelt', name: 'Sunbelt SFR Portfolio', type: 'Residential', location: 'Multi-State', icon: '🏠', tokenPrice: 1000, yield: 8.0, monthlyPerToken: 6.67, color: 'emerald', hot: false },
  { id: 'downtown', name: 'Downtown Office Tower', type: 'Office', location: 'Phoenix, AZ', icon: '🏛️', tokenPrice: 1000, yield: 7.5, monthlyPerToken: 6.25, color: 'slate', hot: false },
];

const achievementDefs = [
  { id: 'first_token', name: 'First Token', icon: '🎯', description: 'Buy your first token' },
  { id: 'passive_500', name: '$500 Passive', icon: '💰', description: 'Reach $500/mo passive income' },
  { id: 'passive_1k', name: '$1K Passive', icon: '💰', description: 'Reach $1,000/mo passive income' },
  { id: 'passive_2k', name: '$2K Passive', icon: '💰', description: 'Reach $2,000/mo passive income' },
  { id: 'debt_crusher', name: 'Debt Crusher', icon: '🏆', description: 'Pay off any debt' },
  { id: 'debt_free', name: 'Debt Free', icon: '💯', description: 'Pay off ALL debt' },
  { id: 'diversified', name: 'Diversified', icon: '🎓', description: 'Own 3+ different properties' },
  { id: 'tokens_10', name: '10 Tokens', icon: '📈', description: 'Own 10 total tokens' },
  { id: 'tokens_25', name: '25 Tokens', icon: '📈', description: 'Own 25 total tokens' },
  { id: 'tokens_50', name: '50 Tokens', icon: '📈', description: 'Own 50 total tokens' },
  { id: 'first_trade', name: 'First Trade', icon: '🔄', description: 'Use secondary market' },
  { id: 'freedom', name: 'Freedom!', icon: '🎉', description: 'Win the game' },
];

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.screen };
    
    case 'SELECT_CHARACTER': {
      const char = characters[action.characterId];
      return {
        ...state,
        character: char,
        activeIncome: char.activeIncome,
        livingExpenses: char.livingExpenses,
        cash: char.startingCash,
        debts: char.debts.map(d => ({ ...d })),
        screen: 'tutorial'
      };
    }
    
    case 'START_GAME':
      return { ...state, screen: 'dashboard' };
    
    case 'ADVANCE_MONTH': {
      const totalDebtPayment = state.debts.reduce((sum, d) => sum + d.minPayment, 0);
      const monthlyExpenses = state.livingExpenses + totalDebtPayment;
      const totalIncome = state.activeIncome + state.passiveIncome;
      const cashflow = totalIncome - monthlyExpenses;
      
      // Apply debt payments
      const newDebts = state.debts.map(d => ({
        ...d,
        balance: Math.max(0, d.balance - d.minPayment + (d.balance * d.apr / 100 / 12))
      })).filter(d => d.balance > 0);
      
      // Check for random events
      const eventRoll = Math.random();
      let pendingEvent = null;
      
      if (eventRoll < 0.25) {
        // Positive event
        const positiveEvents = [
          { type: 'bonus', title: 'Work Bonus!', icon: '⚡', amount: 2000 + Math.floor(Math.random() * 3000) },
          { type: 'tax_refund', title: 'Tax Refund!', icon: '📋', amount: 1500 },
          { type: 'side_gig', title: 'Side Gig Payout!', icon: '💼', amount: 800 },
        ];
        pendingEvent = positiveEvents[Math.floor(Math.random() * positiveEvents.length)];
        pendingEvent.positive = true;
      } else if (eventRoll < 0.40) {
        // Negative event
        const negativeEvents = [
          { type: 'car_repair', title: 'Car Breakdown!', icon: '🚗', amount: 1500 + Math.floor(Math.random() * 2000), description: 'Your car needs emergency repairs.' },
          { type: 'medical', title: 'Medical Bill!', icon: '🏥', amount: 800 + Math.floor(Math.random() * 1200), description: 'Unexpected medical expense.' },
          { type: 'home_repair', title: 'Home Repair!', icon: '🔧', amount: 1000 + Math.floor(Math.random() * 2000), description: 'Something broke and needs fixing.' },
        ];
        pendingEvent = negativeEvents[Math.floor(Math.random() * negativeEvents.length)];
        pendingEvent.positive = false;
      }
      
      // Check win condition
      const freedomProgress = state.livingExpenses > 0 ? (state.passiveIncome / state.livingExpenses) * 100 : 0;
      const won = freedomProgress >= 100;
      
      return {
        ...state,
        month: state.month + 1,
        cash: state.cash + cashflow,
        debts: newDebts,
        pendingEvent,
        won,
        screen: pendingEvent ? (pendingEvent.positive ? 'decision' : 'lifeevent') : (won ? 'victory' : 'dashboard')
      };
    }
    
    case 'HANDLE_DECISION': {
      const { choice, amount } = action;
      let newState = { ...state, pendingEvent: null, screen: 'dashboard' };
      
      switch (choice) {
        case 'debt': {
          // Pay down highest APR debt
          const sortedDebts = [...state.debts].sort((a, b) => b.apr - a.apr);
          if (sortedDebts.length > 0) {
            const targetDebt = sortedDebts[0];
            const payAmount = Math.min(amount, targetDebt.balance);
            newState.debts = state.debts.map(d => 
              d.id === targetDebt.id ? { ...d, balance: d.balance - payAmount } : d
            ).filter(d => d.balance > 0);
            
            // Check debt crusher achievement
            if (targetDebt.balance <= payAmount && !state.achievements.includes('debt_crusher')) {
              newState.achievements = [...state.achievements, 'debt_crusher'];
            }
          }
          break;
        }
        case 'invest': {
          const tokensToAdd = Math.floor(amount / 1000);
          const avgYield = 7.08;
          newState.passiveIncome = state.passiveIncome + (tokensToAdd * avgYield);
          const existingToken = state.tokens.find(t => t.propertyId === 'riverside');
          if (existingToken) {
            newState.tokens = state.tokens.map(t => 
              t.propertyId === 'riverside' ? { ...t, quantity: t.quantity + tokensToAdd } : t
            );
          } else {
            newState.tokens = [...state.tokens, { propertyId: 'riverside', quantity: tokensToAdd, monthlyIncome: tokensToAdd * 6.83 }];
          }
          
          // Check achievements
          if (!state.achievements.includes('first_token')) {
            newState.achievements = [...(newState.achievements || state.achievements), 'first_token'];
          }
          break;
        }
        case 'split': {
          const halfAmount = Math.floor(amount / 2);
          // Half to debt
          const sortedDebts = [...state.debts].sort((a, b) => b.apr - a.apr);
          if (sortedDebts.length > 0) {
            const targetDebt = sortedDebts[0];
            const payAmount = Math.min(halfAmount, targetDebt.balance);
            newState.debts = state.debts.map(d => 
              d.id === targetDebt.id ? { ...d, balance: d.balance - payAmount } : d
            ).filter(d => d.balance > 0);
          }
          // Half to invest
          const tokensToAdd = Math.floor(halfAmount / 1000);
          if (tokensToAdd > 0) {
            newState.passiveIncome = state.passiveIncome + (tokensToAdd * 6.83);
            const existingToken = state.tokens.find(t => t.propertyId === 'riverside');
            if (existingToken) {
              newState.tokens = state.tokens.map(t => 
                t.propertyId === 'riverside' ? { ...t, quantity: t.quantity + tokensToAdd } : t
              );
            } else {
              newState.tokens = [...state.tokens, { propertyId: 'riverside', quantity: tokensToAdd, monthlyIncome: tokensToAdd * 6.83 }];
            }
          }
          break;
        }
        case 'save':
          newState.cash = state.cash + amount;
          break;
      }
      
      // Check win after decision
      const freedomProgress = newState.livingExpenses > 0 ? (newState.passiveIncome / newState.livingExpenses) * 100 : 0;
      if (freedomProgress >= 100) {
        newState.won = true;
        newState.screen = 'victory';
        if (!newState.achievements.includes('freedom')) {
          newState.achievements = [...newState.achievements, 'freedom'];
        }
      }
      
      return newState;
    }
    
    case 'HANDLE_LIFE_EVENT': {
      const { choice, amount } = action;
      let newState = { ...state, pendingEvent: null, screen: 'dashboard' };
      
      switch (choice) {
        case 'cash':
          newState.cash = state.cash - amount;
          break;
        case 'credit':
          const existingCC = state.debts.find(d => d.id === 'cc' || d.name.includes('Credit'));
          if (existingCC) {
            newState.debts = state.debts.map(d => 
              d.id === existingCC.id ? { ...d, balance: d.balance + amount } : d
            );
          } else {
            newState.debts = [...state.debts, { id: 'cc_new', name: 'Credit Card', balance: amount, apr: 22, minPayment: Math.ceil(amount * 0.03) }];
          }
          break;
        case 'sell':
          // Sell tokens to cover
          const tokenValue = state.tokens.reduce((sum, t) => sum + (t.quantity * 1000), 0);
          const tokensNeeded = Math.ceil(amount / 1000);
          let remaining = tokensNeeded;
          newState.tokens = state.tokens.map(t => {
            if (remaining <= 0) return t;
            const toSell = Math.min(t.quantity, remaining);
            remaining -= toSell;
            return { ...t, quantity: t.quantity - toSell };
          }).filter(t => t.quantity > 0);
          newState.passiveIncome = newState.tokens.reduce((sum, t) => {
            const prop = properties.find(p => p.id === t.propertyId);
            return sum + (t.quantity * (prop?.monthlyPerToken || 6.83));
          }, 0);
          newState.cash = state.cash + (tokensNeeded * 1000) - amount;
          break;
      }
      
      return newState;
    }
    
    case 'BUY_TOKENS': {
      const { propertyId, quantity } = action;
      const property = properties.find(p => p.id === propertyId);
      const cost = quantity * property.tokenPrice;
      const monthlyIncome = quantity * property.monthlyPerToken;
      
      const existingToken = state.tokens.find(t => t.propertyId === propertyId);
      let newTokens;
      if (existingToken) {
        newTokens = state.tokens.map(t => 
          t.propertyId === propertyId 
            ? { ...t, quantity: t.quantity + quantity, monthlyIncome: t.monthlyIncome + monthlyIncome }
            : t
        );
      } else {
        newTokens = [...state.tokens, { propertyId, quantity, monthlyIncome }];
      }
      
      let newAchievements = [...state.achievements];
      if (!state.achievements.includes('first_token')) {
        newAchievements.push('first_token');
      }
      
      const totalTokens = newTokens.reduce((sum, t) => sum + t.quantity, 0);
      if (totalTokens >= 10 && !state.achievements.includes('tokens_10')) {
        newAchievements.push('tokens_10');
      }
      if (totalTokens >= 25 && !state.achievements.includes('tokens_25')) {
        newAchievements.push('tokens_25');
      }
      
      const uniqueProperties = newTokens.length;
      if (uniqueProperties >= 3 && !state.achievements.includes('diversified')) {
        newAchievements.push('diversified');
      }
      
      const newPassiveIncome = state.passiveIncome + monthlyIncome;
      if (newPassiveIncome >= 500 && !state.achievements.includes('passive_500')) {
        newAchievements.push('passive_500');
      }
      if (newPassiveIncome >= 1000 && !state.achievements.includes('passive_1k')) {
        newAchievements.push('passive_1k');
      }
      if (newPassiveIncome >= 2000 && !state.achievements.includes('passive_2k')) {
        newAchievements.push('passive_2k');
      }
      
      return {
        ...state,
        cash: state.cash - cost,
        tokens: newTokens,
        passiveIncome: newPassiveIncome,
        achievements: newAchievements
      };
    }
    
    case 'PAY_DEBT': {
      const { debtId, amount } = action;
      const debt = state.debts.find(d => d.id === debtId);
      const payAmount = Math.min(amount, debt.balance, state.cash);
      
      let newAchievements = [...state.achievements];
      const newBalance = debt.balance - payAmount;
      
      if (newBalance <= 0 && !state.achievements.includes('debt_crusher')) {
        newAchievements.push('debt_crusher');
      }
      
      const newDebts = state.debts.map(d => 
        d.id === debtId ? { ...d, balance: Math.max(0, d.balance - payAmount) } : d
      ).filter(d => d.balance > 0);
      
      if (newDebts.length === 0 && !state.achievements.includes('debt_free')) {
        newAchievements.push('debt_free');
      }
      
      return {
        ...state,
        cash: state.cash - payAmount,
        debts: newDebts,
        achievements: newAchievements
      };
    }
    
    case 'RESET_GAME':
      return { ...initialGameState };
    
    default:
      return state;
  }
}

function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialGameState, () => {
    const saved = localStorage.getItem('originGame');
    return saved ? JSON.parse(saved) : initialGameState;
  });
  
  useEffect(() => {
    localStorage.setItem('originGame', JSON.stringify(state));
  }, [state]);
  
  return (
    <GameContext.Provider value={{ state, dispatch, characters, properties, achievementDefs }}>
      {children}
    </GameContext.Provider>
  );
}

function useGame() {
  return useContext(GameContext);
}

// ============================================
// SCREEN COMPONENTS
// ============================================

function OnboardingScreen() {
  const { dispatch } = useGame();
  const saved = localStorage.getItem('originGame');
  const hasSave = saved && JSON.parse(saved).month > 1;
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
          <span className="text-4xl font-bold text-white">O</span>
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-2">THE ORIGIN</h1>
        <p className="text-emerald-400 text-lg mb-2">Cashflow Freedom Game</p>
        <p className="text-slate-400 text-sm mb-8 max-w-xs">
          Master the money game. Build passive income. Escape the rat race.
        </p>

        <div className="w-full space-y-3 mb-8">
          <button 
            onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'character' })}
            className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold py-4 rounded-xl hover:from-emerald-500 hover:to-emerald-400 transition-all"
          >
            START NEW GAME
          </button>
          {hasSave && (
            <button 
              onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'dashboard' })}
              className="w-full bg-slate-800 text-white font-semibold py-3 rounded-xl border border-slate-700 hover:bg-slate-700 transition-all"
            >
              Continue Game
            </button>
          )}
          <button className="w-full bg-slate-800/50 text-slate-400 font-medium py-3 rounded-xl hover:bg-slate-700 transition-all">
            How to Play
          </button>
        </div>

        <div className="flex items-center gap-4 text-slate-500 text-sm">
          <span>🎮 12.4K playing</span>
          <span>•</span>
          <span>🏆 847 winners today</span>
        </div>
      </div>

      <div className="text-center pt-4 border-t border-slate-800">
        <p className="text-slate-500 text-xs">Powered by B-LINE-IT</p>
      </div>
    </div>
  );
}

function CharacterScreen() {
  const { dispatch, characters } = useGame();
  
  const charList = Object.values(characters);
  const colorMap = {
    blue: 'border-blue-500/50 hover:bg-blue-500/10',
    purple: 'border-purple-500/50 hover:bg-purple-500/10',
    amber: 'border-amber-500/50 hover:bg-amber-500/10',
    emerald: 'border-emerald-500/50 hover:bg-emerald-500/10'
  };
  const iconBgMap = {
    blue: 'bg-blue-500/20',
    purple: 'bg-purple-500/20',
    amber: 'bg-amber-500/20',
    emerald: 'bg-emerald-500/20'
  };
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <h1 className="text-xl font-bold text-white mb-2">Choose Your Starting Point</h1>
      <p className="text-slate-400 text-sm mb-6">Each path has different challenges</p>

      <div className="space-y-3">
        {charList.map(char => (
          <button 
            key={char.id}
            onClick={() => dispatch({ type: 'SELECT_CHARACTER', characterId: char.id })}
            className={`w-full bg-slate-800/50 border-2 ${colorMap[char.color]} rounded-xl p-4 text-left transition-all`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 ${iconBgMap[char.color]} rounded-xl flex items-center justify-center text-2xl`}>
                {char.icon}
              </div>
              <div className="flex-1">
                <p className="text-white font-bold">{char.name}</p>
                <p className="text-slate-400 text-sm mb-2">{char.description}</p>
                <div className="flex gap-4 text-xs">
                  <span className="text-emerald-400">Income: ${char.activeIncome.toLocaleString()}/mo</span>
                  <span className="text-red-400">Debt: ${char.debts.reduce((sum, d) => sum + d.balance, 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-700 text-xs text-slate-500">
              Difficulty: {'⭐'.repeat(char.difficultyStars)}{'☆'.repeat(3 - char.difficultyStars)} {char.difficulty}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function TutorialScreen() {
  const { dispatch } = useGame();
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-white">How to Win</h1>
        <span className="text-slate-400 text-sm">1 of 1</span>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 mb-6">
        <div className="flex items-center justify-between mb-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-2 mx-auto">
              <span className="text-2xl">💼</span>
            </div>
            <p className="text-blue-400 text-sm font-medium">Active Income</p>
            <p className="text-white font-bold">Job</p>
          </div>
          <div className="text-3xl text-slate-600">→</div>
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2 mx-auto">
              <span className="text-2xl">🏢</span>
            </div>
            <p className="text-emerald-400 text-sm font-medium">Buy Tokens</p>
            <p className="text-white font-bold">Invest</p>
          </div>
          <div className="text-3xl text-slate-600">→</div>
          <div className="text-center">
            <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mb-2 mx-auto">
              <span className="text-2xl">💰</span>
            </div>
            <p className="text-amber-400 text-sm font-medium">Passive Income</p>
            <p className="text-white font-bold">$$$</p>
          </div>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 text-center">
          <p className="text-emerald-400 font-semibold mb-1">🎯 GOAL</p>
          <p className="text-white">Passive Income ≥ Living Expenses</p>
          <p className="text-slate-400 text-sm mt-1">When cashflow covers your life, you win!</p>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-emerald-400 font-bold">1</span>
          </div>
          <div>
            <p className="text-white font-medium">Tokens = Ownership</p>
            <p className="text-slate-400 text-sm">Each token represents fractional ownership of real assets</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-emerald-400 font-bold">2</span>
          </div>
          <div>
            <p className="text-white font-medium">Cashflow = Freedom</p>
            <p className="text-slate-400 text-sm">Rental income distributed monthly to token holders</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-emerald-400 font-bold">3</span>
          </div>
          <div>
            <p className="text-white font-medium">Reduce Debt = More Capital</p>
            <p className="text-slate-400 text-sm">High-interest debt eats into your investing power</p>
          </div>
        </div>
      </div>

      <button 
        onClick={() => dispatch({ type: 'START_GAME' })}
        className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold py-4 rounded-xl hover:from-emerald-500 hover:to-emerald-400 transition-all"
      >
        LET'S GO! →
      </button>
    </div>
  );
}

function DashboardScreen() {
  const { state, dispatch } = useGame();
  
  const totalDebtPayment = state.debts.reduce((sum, d) => sum + d.minPayment, 0);
  const totalDebt = state.debts.reduce((sum, d) => sum + d.balance, 0);
  const totalIncome = state.activeIncome + state.passiveIncome;
  const totalExpenses = state.livingExpenses + totalDebtPayment;
  const monthlyCashflow = totalIncome - totalExpenses;
  const freedomProgress = state.livingExpenses > 0 ? Math.min(100, (state.passiveIncome / state.livingExpenses) * 100) : 0;
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-xl font-bold text-white">{state.character?.name || 'Player'}</h1>
          <p className="text-slate-400 text-sm">{state.character?.name.split(' ')[0]} • Month {state.month}</p>
        </div>
        <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center">
          <span className="text-lg">{state.character?.icon || '👤'}</span>
        </div>
      </div>

      {/* Freedom Meter */}
      <div className="bg-gradient-to-r from-emerald-600/20 to-blue-600/20 rounded-xl p-4 border border-emerald-500/30 mb-4">
        <div className="flex justify-between items-center mb-2">
          <p className="text-white font-semibold">Freedom Progress</p>
          <p className="text-emerald-400 font-bold text-xl">{freedomProgress.toFixed(1)}%</p>
        </div>
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-2">
          <div 
            className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-500" 
            style={{width: `${freedomProgress}%`}}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-slate-400">
          <span>Passive: ${state.passiveIncome.toFixed(0)}/mo</span>
          <span>Goal: ${state.livingExpenses.toLocaleString()}/mo</span>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700">
          <p className="text-slate-400 text-xs mb-1">MONTHLY INCOME</p>
          <p className="text-xl font-bold text-white">${totalIncome.toLocaleString()}</p>
          <div className="flex items-center mt-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-1"></div>
            <span className="text-slate-400 text-xs">Active: ${state.activeIncome.toLocaleString()}</span>
          </div>
          <div className="flex items-center mt-1">
            <div className="w-2 h-2 bg-emerald-500 rounded-full mr-1"></div>
            <span className="text-emerald-400 text-xs">Passive: ${state.passiveIncome.toFixed(0)}</span>
          </div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700">
          <p className="text-slate-400 text-xs mb-1">MONTHLY EXPENSES</p>
          <p className="text-xl font-bold text-white">${totalExpenses.toLocaleString()}</p>
          <div className="mt-1">
            <span className="text-slate-400 text-xs">Living: ${state.livingExpenses.toLocaleString()}</span>
          </div>
          <div className="mt-1">
            <span className="text-red-400 text-xs">Debt: ${totalDebtPayment.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-2 text-center">
          <p className={`text-lg font-bold ${monthlyCashflow >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            ${monthlyCashflow >= 0 ? '+' : ''}{monthlyCashflow.toLocaleString()}
          </p>
          <p className="text-slate-400 text-xs">Cashflow</p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-2 text-center">
          <p className="text-blue-400 text-lg font-bold">${state.cash.toLocaleString()}</p>
          <p className="text-slate-400 text-xs">Cash</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-2 text-center">
          <p className="text-red-400 text-lg font-bold">${totalDebt.toLocaleString()}</p>
          <p className="text-slate-400 text-xs">Debt</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <button 
          onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'invest' })}
          className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center hover:bg-slate-700 transition-all"
        >
          <span className="text-xl mb-1 block">🏢</span>
          <span className="text-white text-sm font-medium">Invest</span>
        </button>
        <button 
          onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'debt' })}
          className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center hover:bg-slate-700 transition-all"
        >
          <span className="text-xl mb-1 block">💳</span>
          <span className="text-white text-sm font-medium">Pay Debt</span>
        </button>
        <button 
          onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'portfolio' })}
          className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center hover:bg-slate-700 transition-all"
        >
          <span className="text-xl mb-1 block">📊</span>
          <span className="text-white text-sm font-medium">Portfolio</span>
        </button>
        <button 
          onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'market' })}
          className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center hover:bg-slate-700 transition-all"
        >
          <span className="text-xl mb-1 block">🔄</span>
          <span className="text-white text-sm font-medium">Trade</span>
        </button>
      </div>

      <button 
        onClick={() => dispatch({ type: 'ADVANCE_MONTH' })}
        className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold py-4 rounded-xl hover:from-emerald-500 hover:to-emerald-400 transition-all"
      >
        ADVANCE MONTH →
      </button>
    </div>
  );
}

function InvestScreen() {
  const { state, dispatch, properties } = useGame();
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [quantity, setQuantity] = useState(1);
  
  const colorMap = {
    blue: 'from-blue-900/50',
    purple: 'from-purple-900/50',
    amber: 'from-amber-900/50',
    emerald: 'from-emerald-900/50',
    slate: 'from-slate-700/50'
  };
  
  const iconBgMap = {
    blue: 'bg-blue-500/20',
    purple: 'bg-purple-500/20',
    amber: 'bg-amber-500/20',
    emerald: 'bg-emerald-500/20',
    slate: 'bg-slate-500/20'
  };
  
  const handleBuy = () => {
    if (selectedProperty && quantity > 0 && state.cash >= quantity * selectedProperty.tokenPrice) {
      dispatch({ type: 'BUY_TOKENS', propertyId: selectedProperty.id, quantity });
      setSelectedProperty(null);
      setQuantity(1);
    }
  };
  
  if (selectedProperty) {
    const totalCost = quantity * selectedProperty.tokenPrice;
    const monthlyIncome = quantity * selectedProperty.monthlyPerToken;
    
    return (
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
        <div className="flex items-center mb-4">
          <button onClick={() => setSelectedProperty(null)} className="text-slate-400 mr-3 text-xl">←</button>
          <h1 className="text-lg font-bold text-white">Buy Tokens</h1>
        </div>
        
        <div className={`bg-gradient-to-br ${colorMap[selectedProperty.color]} to-slate-800 rounded-xl p-4 mb-6`}>
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 ${iconBgMap[selectedProperty.color]} rounded-xl flex items-center justify-center text-2xl`}>
              {selectedProperty.icon}
            </div>
            <div>
              <h2 className="text-white font-bold">{selectedProperty.name}</h2>
              <p className="text-slate-400 text-sm">{selectedProperty.type} • {selectedProperty.location}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 mb-6">
          <p className="text-white font-semibold mb-3">Investment Calculator</p>
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-10 h-10 bg-slate-700 rounded-lg text-white font-bold hover:bg-slate-600"
            >-</button>
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{quantity} Token{quantity > 1 ? 's' : ''}</p>
              <p className="text-slate-400">${totalCost.toLocaleString()} total</p>
            </div>
            <button 
              onClick={() => setQuantity(quantity + 1)}
              disabled={totalCost + selectedProperty.tokenPrice > state.cash}
              className="w-10 h-10 bg-emerald-600 rounded-lg text-white font-bold hover:bg-emerald-500 disabled:bg-slate-700 disabled:cursor-not-allowed"
            >+</button>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3">
            <div className="flex justify-between">
              <span className="text-slate-400">Added Monthly Cashflow:</span>
              <span className="text-emerald-400 font-bold">+${monthlyIncome.toFixed(2)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex justify-between items-center mb-4">
          <span className="text-slate-400">Available Cash:</span>
          <span className="text-white font-bold">${state.cash.toLocaleString()}</span>
        </div>
        
        <button 
          onClick={handleBuy}
          disabled={totalCost > state.cash}
          className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold py-4 rounded-xl disabled:from-slate-700 disabled:to-slate-600 disabled:cursor-not-allowed"
        >
          {totalCost > state.cash ? 'INSUFFICIENT FUNDS' : `INVEST $${totalCost.toLocaleString()}`}
        </button>
      </div>
    );
  }
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="flex items-center mb-4">
        <button onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'dashboard' })} className="text-slate-400 mr-3 text-xl">←</button>
        <h1 className="text-lg font-bold text-white">Investment Marketplace</h1>
      </div>

      <div className="space-y-3">
        {properties.map(property => (
          <div key={property.id} className={`bg-slate-800/50 rounded-xl overflow-hidden border ${property.hot ? 'border-emerald-500/50' : 'border-slate-700'}`}>
            <div className={`h-20 bg-gradient-to-br ${colorMap[property.color]} to-slate-800 flex items-center px-4`}>
              <div className={`w-12 h-12 ${iconBgMap[property.color]} rounded-xl flex items-center justify-center mr-4`}>
                <span className="text-2xl">{property.icon}</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-white font-bold">{property.name}</h2>
                  {property.hot && <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded">HOT</span>}
                  {property.new && <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded">NEW</span>}
                </div>
                <p className="text-slate-400 text-sm">{property.type} • {property.location}</p>
              </div>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div>
                  <p className="text-slate-500 text-xs">TOKEN</p>
                  <p className="text-white font-bold">${property.tokenPrice.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">YIELD</p>
                  <p className="text-emerald-400 font-bold">{property.yield}%</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs">CASHFLOW</p>
                  <p className="text-emerald-400 font-bold">${property.monthlyPerToken}/mo</p>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1">
                  <span className="text-amber-400">★★★★{property.yield > 8 ? '★' : '☆'}</span>
                </div>
                <button 
                  onClick={() => setSelectedProperty(property)}
                  disabled={state.cash < property.tokenPrice}
                  className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-500 disabled:bg-slate-700 disabled:cursor-not-allowed"
                >
                  INVEST →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DecisionScreen() {
  const { state, dispatch } = useGame();
  const [selectedOption, setSelectedOption] = useState(null);
  
  const event = state.pendingEvent;
  if (!event) return null;
  
  const amount = event.amount;
  const totalDebt = state.debts.reduce((sum, d) => sum + d.balance, 0);
  const highestAprDebt = state.debts.sort((a, b) => b.apr - a.apr)[0];
  
  const debtPayoff = Math.min(amount, totalDebt);
  const interestSaved = highestAprDebt ? Math.round(Math.min(amount, highestAprDebt.balance) * highestAprDebt.apr / 100 / 12) : 0;
  const tokensCanBuy = Math.floor(amount / 1000);
  const newPassiveIncome = Math.round(tokensCanBuy * 6.83);
  const splitDebt = Math.round(amount / 2);
  const splitTokens = Math.floor(splitDebt / 1000);
  const splitPassive = Math.round(splitTokens * 6.83);
  const splitInterestSaved = highestAprDebt ? Math.round(Math.min(splitDebt, highestAprDebt.balance) * highestAprDebt.apr / 100 / 12) : 0;
  
  const handleConfirm = () => {
    if (selectedOption) {
      dispatch({ type: 'HANDLE_DECISION', choice: selectedOption, amount });
    }
  };
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="text-center mb-4">
        <div className="w-14 h-14 bg-amber-500/20 rounded-full mx-auto mb-2 flex items-center justify-center">
          <span className="text-2xl">{event.icon}</span>
        </div>
        <h1 className="text-lg font-bold text-white">{event.title}</h1>
        <p className="text-amber-400 text-2xl font-bold">${amount.toLocaleString()}</p>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700 mb-4 text-sm">
        <div className="flex justify-between mb-1">
          <span className="text-slate-400">Current Debt:</span>
          <span className="text-red-400 font-medium">${totalDebt.toLocaleString()}{highestAprDebt ? ` @ ${highestAprDebt.apr}%` : ''}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Current Passive:</span>
          <span className="text-emerald-400 font-medium">${state.passiveIncome.toFixed(0)}/mo</span>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        {totalDebt > 0 && (
          <button 
            onClick={() => setSelectedOption('debt')}
            className={`w-full bg-slate-800/50 border-2 rounded-xl p-4 text-left transition-all ${
              selectedOption === 'debt' ? 'border-red-500 bg-red-500/10' : 'border-red-500/50 hover:bg-red-500/10'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-3">
                <span className="text-xl">💳</span>
                <p className="text-white font-bold">Pay Down Debt</p>
              </div>
              <div className={`w-6 h-6 border-2 rounded-full flex items-center justify-center ${selectedOption === 'debt' ? 'border-red-500' : 'border-slate-600'}`}>
                {selectedOption === 'debt' && <div className="w-3 h-3 bg-red-500 rounded-full"></div>}
              </div>
            </div>
            <div className="ml-9 space-y-1 text-sm">
              <p className="text-slate-400">New balance: <span className="text-red-400">${(totalDebt - debtPayoff).toLocaleString()}</span></p>
              <p className="text-emerald-400">Save ${interestSaved}/mo in interest</p>
            </div>
          </button>
        )}

        <button 
          onClick={() => setSelectedOption('invest')}
          className={`w-full bg-slate-800/50 border-2 rounded-xl p-4 text-left transition-all ${
            selectedOption === 'invest' ? 'border-emerald-500 bg-emerald-500/10' : 'border-emerald-500/50 hover:bg-emerald-500/10'
          }`}
        >
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <span className="text-xl">🏢</span>
              <p className="text-white font-bold">Buy Tokens</p>
            </div>
            <div className={`w-6 h-6 border-2 rounded-full flex items-center justify-center ${selectedOption === 'invest' ? 'border-emerald-500' : 'border-slate-600'}`}>
              {selectedOption === 'invest' && <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>}
            </div>
          </div>
          <div className="ml-9 space-y-1 text-sm">
            <p className="text-emerald-400">+${newPassiveIncome}/mo passive income</p>
            <p className="text-slate-400">{tokensCanBuy} tokens at current rates</p>
          </div>
        </button>

        {totalDebt > 0 && (
          <button 
            onClick={() => setSelectedOption('split')}
            className={`w-full bg-slate-800/50 border-2 rounded-xl p-4 text-left transition-all ${
              selectedOption === 'split' ? 'border-blue-500 bg-blue-500/10' : 'border-blue-500/50 hover:bg-blue-500/10'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-3">
                <span className="text-xl">⚖️</span>
                <p className="text-white font-bold">Split 50/50</p>
              </div>
              <div className={`w-6 h-6 border-2 rounded-full flex items-center justify-center ${selectedOption === 'split' ? 'border-blue-500' : 'border-slate-600'}`}>
                {selectedOption === 'split' && <div className="w-3 h-3 bg-blue-500 rounded-full"></div>}
              </div>
            </div>
            <div className="ml-9 space-y-1 text-sm">
              <p className="text-emerald-400">+${splitPassive}/mo passive</p>
              <p className="text-red-400">Save ${splitInterestSaved}/mo interest</p>
            </div>
          </button>
        )}

        <button 
          onClick={() => setSelectedOption('save')}
          className={`w-full bg-slate-800/50 border-2 rounded-xl p-4 text-left transition-all ${
            selectedOption === 'save' ? 'border-slate-500 bg-slate-700/50' : 'border-slate-600 hover:bg-slate-700/50'
          }`}
        >
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <span className="text-xl">🏦</span>
              <p className="text-white font-bold">Save It</p>
            </div>
            <div className={`w-6 h-6 border-2 rounded-full flex items-center justify-center ${selectedOption === 'save' ? 'border-slate-500' : 'border-slate-600'}`}>
              {selectedOption === 'save' && <div className="w-3 h-3 bg-slate-500 rounded-full"></div>}
            </div>
          </div>
          <div className="ml-9 space-y-1 text-sm">
            <p className="text-slate-400">Add to emergency fund</p>
            <p className="text-slate-500">No immediate impact</p>
          </div>
        </button>
      </div>

      <button 
        onClick={handleConfirm}
        disabled={!selectedOption}
        className={`w-full font-bold py-4 rounded-xl transition-all ${
          selectedOption 
            ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-500 hover:to-emerald-400' 
            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
        }`}
      >
        CONFIRM DECISION
      </button>
    </div>
  );
}

function LifeEventScreen() {
  const { state, dispatch } = useGame();
  const [selectedOption, setSelectedOption] = useState(null);
  
  const event = state.pendingEvent;
  if (!event) return null;
  
  const amount = event.amount;
  const canPayCash = state.cash >= amount;
  const totalTokenValue = state.tokens.reduce((sum, t) => sum + (t.quantity * 1000), 0);
  const canSellTokens = totalTokenValue >= amount;
  
  const handleConfirm = () => {
    if (selectedOption) {
      dispatch({ type: 'HANDLE_LIFE_EVENT', choice: selectedOption, amount });
    }
  };
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="text-center mb-6">
        <div className="w-20 h-20 bg-red-500/20 rounded-full mx-auto mb-4 flex items-center justify-center animate-pulse">
          <span className="text-4xl">{event.icon}</span>
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Life Event!</h1>
        <p className="text-red-400 font-semibold text-lg">{event.title}</p>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-4 border border-red-500/30 mb-6">
        <p className="text-slate-300 mb-4">{event.description}</p>
        <div className="bg-red-500/10 rounded-lg p-3">
          <p className="text-red-400 text-sm font-medium">Immediate Cost Required</p>
          <p className="text-white text-2xl font-bold">${amount.toLocaleString()}</p>
        </div>
      </div>

      <p className="text-slate-400 text-sm mb-4 text-center">How will you handle this?</p>

      <div className="space-y-3 mb-6">
        <button 
          onClick={() => canPayCash && setSelectedOption('cash')}
          disabled={!canPayCash}
          className={`w-full bg-slate-800/50 border rounded-xl p-4 text-left transition-all ${
            !canPayCash ? 'border-slate-700 opacity-50 cursor-not-allowed' :
            selectedOption === 'cash' ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-700 hover:bg-slate-700/50'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xl">💵</span>
            <p className="text-white font-medium">Pay with Cash</p>
          </div>
          <p className={`text-sm ml-9 ${canPayCash ? 'text-slate-400' : 'text-red-400'}`}>
            {canPayCash ? `Use savings • Cash: $${state.cash.toLocaleString()} → $${(state.cash - amount).toLocaleString()}` : 'Insufficient cash'}
          </p>
        </button>

        <button 
          onClick={() => setSelectedOption('credit')}
          className={`w-full bg-slate-800/50 border rounded-xl p-4 text-left transition-all ${
            selectedOption === 'credit' ? 'border-red-500 bg-red-500/10' : 'border-slate-700 hover:bg-slate-700/50'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xl">💳</span>
            <p className="text-white font-medium">Put on Credit Card</p>
          </div>
          <p className="text-red-400 text-sm ml-9">Add to debt • +${amount.toLocaleString()} @ 22% APR</p>
        </button>

        {state.tokens.length > 0 && (
          <button 
            onClick={() => canSellTokens && setSelectedOption('sell')}
            disabled={!canSellTokens}
            className={`w-full bg-slate-800/50 border rounded-xl p-4 text-left transition-all ${
              !canSellTokens ? 'border-slate-700 opacity-50 cursor-not-allowed' :
              selectedOption === 'sell' ? 'border-amber-500 bg-amber-500/10' : 'border-slate-700 hover:bg-slate-700/50'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xl">🔄</span>
              <p className="text-white font-medium">Sell Tokens</p>
            </div>
            <p className="text-amber-400 text-sm ml-9">Liquidate tokens • Lose passive income</p>
          </button>
        )}
      </div>

      <button 
        onClick={handleConfirm}
        disabled={!selectedOption}
        className={`w-full font-bold py-4 rounded-xl transition-all ${
          selectedOption 
            ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white' 
            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
        }`}
      >
        CONFIRM CHOICE
      </button>
    </div>
  );
}

function DebtScreen() {
  const { state, dispatch } = useGame();
  const [payingDebt, setPayingDebt] = useState(null);
  const [payAmount, setPayAmount] = useState(0);
  
  const totalDebt = state.debts.reduce((sum, d) => sum + d.balance, 0);
  const totalPayment = state.debts.reduce((sum, d) => sum + d.minPayment, 0);
  
  const handlePay = () => {
    if (payingDebt && payAmount > 0) {
      dispatch({ type: 'PAY_DEBT', debtId: payingDebt.id, amount: payAmount });
      setPayingDebt(null);
      setPayAmount(0);
    }
  };
  
  const getAprColor = (apr) => {
    if (apr >= 15) return 'text-red-400';
    if (apr >= 5) return 'text-amber-400';
    return 'text-emerald-400';
  };
  
  const getAprBorder = (apr) => {
    if (apr >= 15) return 'border-red-500/50';
    if (apr >= 5) return 'border-amber-500/30';
    return 'border-slate-700';
  };
  
  if (payingDebt) {
    const maxPay = Math.min(state.cash, payingDebt.balance);
    const interestSaved = Math.round(payAmount * payingDebt.apr / 100 / 12);
    
    return (
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
        <div className="flex items-center mb-6">
          <button onClick={() => setPayingDebt(null)} className="text-slate-400 mr-3 text-xl">←</button>
          <h1 className="text-lg font-bold text-white">Pay Extra - {payingDebt.name}</h1>
        </div>
        
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-slate-400">Current Balance:</span>
            <span className="text-white font-bold">${payingDebt.balance.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">APR:</span>
            <span className={`font-bold ${getAprColor(payingDebt.apr)}`}>{payingDebt.apr}%</span>
          </div>
        </div>
        
        <div className="mb-6">
          <p className="text-white font-medium mb-3">Payment Amount</p>
          <input
            type="range"
            min="0"
            max={maxPay}
            value={payAmount}
            onChange={(e) => setPayAmount(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between mt-2">
            <span className="text-slate-400 text-sm">$0</span>
            <span className="text-white font-bold text-xl">${payAmount.toLocaleString()}</span>
            <span className="text-slate-400 text-sm">${maxPay.toLocaleString()}</span>
          </div>
        </div>
        
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-slate-400">Monthly Interest Saved:</span>
            <span className="text-emerald-400 font-bold">${interestSaved}/mo</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">New Balance:</span>
            <span className="text-white font-bold">${(payingDebt.balance - payAmount).toLocaleString()}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center mb-4">
          <span className="text-slate-400">Available Cash:</span>
          <span className="text-white font-bold">${state.cash.toLocaleString()}</span>
        </div>
        
        <button 
          onClick={handlePay}
          disabled={payAmount === 0}
          className="w-full bg-gradient-to-r from-red-600 to-red-500 text-white font-bold py-4 rounded-xl disabled:from-slate-700 disabled:to-slate-600 disabled:cursor-not-allowed"
        >
          PAY ${payAmount.toLocaleString()}
        </button>
      </div>
    );
  }
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="flex items-center mb-6">
        <button onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'dashboard' })} className="text-slate-400 mr-3 text-xl">←</button>
        <h1 className="text-lg font-bold text-white">Debt Management</h1>
      </div>

      {state.debts.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full mx-auto mb-4 flex items-center justify-center">
            <span className="text-4xl">🎉</span>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Debt Free!</h2>
          <p className="text-slate-400">You have no outstanding debts.</p>
        </div>
      ) : (
        <>
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-400">Total Debt</span>
              <span className="text-red-400 text-2xl font-bold">${totalDebt.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Monthly Payments</span>
              <span className="text-white font-medium">${totalPayment.toLocaleString()}</span>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {state.debts.sort((a, b) => b.apr - a.apr).map(debt => (
              <div key={debt.id} className={`bg-slate-800/50 rounded-xl p-4 border ${getAprBorder(debt.apr)}`}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-white font-semibold">{debt.name}</p>
                    <p className={`text-sm ${getAprColor(debt.apr)}`}>{debt.apr}% APR</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">${debt.balance.toLocaleString()}</p>
                    <p className="text-slate-400 text-sm">${debt.minPayment}/mo</p>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-xs">
                    {debt.apr >= 15 ? 'High interest - Priority target' : debt.apr >= 5 ? 'Medium interest' : 'Low rate'}
                  </span>
                  <button 
                    onClick={() => {
                      setPayingDebt(debt);
                      setPayAmount(Math.min(state.cash, debt.balance));
                    }}
                    disabled={state.cash === 0}
                    className={`px-3 py-1 text-xs font-medium rounded-lg ${
                      debt.apr >= 15 ? 'bg-red-500/20 text-red-400' : 'bg-slate-700 text-slate-400'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    PAY EXTRA
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
            <p className="text-blue-400 text-sm font-medium mb-2">💡 Strategy Tip</p>
            <p className="text-slate-400 text-sm">
              Focus on high-interest debt first. Each $1,000 paid on 22% debt saves $220/year—that's like a guaranteed 22% return!
            </p>
          </div>
        </>
      )}
    </div>
  );
}

function MarketScreen() {
  const { state, dispatch, properties } = useGame();
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <button onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'dashboard' })} className="text-slate-400 mr-3 text-xl">←</button>
          <h1 className="text-lg font-bold text-white">Token Market</h1>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1 bg-emerald-600 text-white text-sm rounded-lg">Buy</button>
          <button className="px-3 py-1 bg-slate-700 text-slate-300 text-sm rounded-lg">Sell</button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-slate-800/50 rounded-lg p-2 text-center">
          <p className="text-emerald-400 text-sm font-bold">↑ 2.3%</p>
          <p className="text-slate-500 text-xs">24h Change</p>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-2 text-center">
          <p className="text-white text-sm font-bold">$2.4M</p>
          <p className="text-slate-500 text-xs">Volume</p>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-2 text-center">
          <p className="text-white text-sm font-bold">847</p>
          <p className="text-slate-500 text-xs">Active Listings</p>
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-xl border border-slate-700 mb-4">
        <div className="p-3 border-b border-slate-700">
          <p className="text-white font-medium">Riverside Apartments</p>
          <p className="text-slate-400 text-sm">RSA Token</p>
        </div>
        
        <div className="p-3">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>PRICE</span>
            <span>QTY</span>
            <span>TOTAL</span>
          </div>
          
          <div className="space-y-1 mb-3">
            <div className="flex justify-between text-sm">
              <span className="text-red-400">$1,050</span>
              <span className="text-slate-400">12</span>
              <span className="text-slate-400">$12,600</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-red-400">$1,025</span>
              <span className="text-slate-400">8</span>
              <span className="text-slate-400">$8,200</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-red-400">$1,010</span>
              <span className="text-slate-400">23</span>
              <span className="text-slate-400">$23,230</span>
            </div>
          </div>

          <div className="bg-emerald-500/20 rounded-lg p-2 text-center mb-3">
            <span className="text-emerald-400 font-bold">$1,005</span>
            <span className="text-emerald-400 text-sm ml-2">+0.5%</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-emerald-400">$1,000</span>
              <span className="text-slate-400">45</span>
              <span className="text-slate-400">$45,000</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-emerald-400">$995</span>
              <span className="text-slate-400">18</span>
              <span className="text-slate-400">$17,910</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-emerald-400">$990</span>
              <span className="text-slate-400">32</span>
              <span className="text-slate-400">$31,680</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
        <p className="text-blue-400 text-sm font-medium mb-2">💡 Coming Soon</p>
        <p className="text-slate-400 text-sm">
          Full secondary market trading will be available in a future update. For now, visit the Investment screen to buy tokens.
        </p>
      </div>
    </div>
  );
}

function PortfolioScreen() {
  const { state, dispatch, properties } = useGame();
  
  const totalValue = state.tokens.reduce((sum, t) => sum + (t.quantity * 1000), 0);
  const totalMonthly = state.tokens.reduce((sum, t) => {
    const prop = properties.find(p => p.id === t.propertyId);
    return sum + (t.quantity * (prop?.monthlyPerToken || 6.83));
  }, 0);
  const overallYield = totalValue > 0 ? (totalMonthly * 12 / totalValue * 100) : 0;
  
  const colorMap = {
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    amber: 'bg-amber-500',
    emerald: 'bg-emerald-500',
    slate: 'bg-slate-500'
  };
  
  const iconBgMap = {
    blue: 'bg-blue-500/20',
    purple: 'bg-purple-500/20',
    amber: 'bg-amber-500/20',
    emerald: 'bg-emerald-500/20',
    slate: 'bg-slate-500/20'
  };
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="flex items-center mb-4">
        <button onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'dashboard' })} className="text-slate-400 mr-3 text-xl">←</button>
        <h1 className="text-lg font-bold text-white">Your Portfolio</h1>
      </div>

      <div className="bg-gradient-to-r from-emerald-600/20 to-blue-600/20 rounded-xl p-4 border border-emerald-500/30 mb-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-slate-400 text-sm">Total Value</p>
            <p className="text-2xl font-bold text-white">${totalValue.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Monthly Income</p>
            <p className="text-2xl font-bold text-emerald-400">${totalMonthly.toFixed(0)}</p>
          </div>
        </div>
      </div>

      {state.tokens.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-slate-800 rounded-full mx-auto mb-4 flex items-center justify-center">
            <span className="text-4xl">📊</span>
          </div>
          <h2 className="text-lg font-bold text-white mb-2">No Tokens Yet</h2>
          <p className="text-slate-400 mb-4">Start investing to build your passive income stream!</p>
          <button 
            onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'invest' })}
            className="px-6 py-2 bg-emerald-600 text-white font-medium rounded-lg"
          >
            Browse Investments
          </button>
        </div>
      ) : (
        <>
          {state.tokens.length > 1 && (
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 mb-4">
              <p className="text-white font-medium mb-3">Asset Allocation</p>
              <div className="flex h-4 rounded-full overflow-hidden mb-3">
                {state.tokens.map(t => {
                  const prop = properties.find(p => p.id === t.propertyId);
                  const pct = (t.quantity * 1000 / totalValue) * 100;
                  return (
                    <div 
                      key={t.propertyId}
                      className={colorMap[prop?.color || 'slate']} 
                      style={{width: `${pct}%`}}
                    ></div>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {state.tokens.map(t => {
                  const prop = properties.find(p => p.id === t.propertyId);
                  const pct = Math.round((t.quantity * 1000 / totalValue) * 100);
                  return (
                    <div key={t.propertyId} className="flex items-center gap-2">
                      <div className={`w-3 h-3 ${colorMap[prop?.color || 'slate']} rounded`}></div>
                      <span className="text-slate-400">{prop?.type} {pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2">
            {state.tokens.map(t => {
              const prop = properties.find(p => p.id === t.propertyId);
              const monthlyIncome = t.quantity * (prop?.monthlyPerToken || 6.83);
              return (
                <div key={t.propertyId} className="bg-slate-800/50 rounded-xl p-3 border border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${iconBgMap[prop?.color || 'slate']} rounded-lg flex items-center justify-center`}>
                      <span>{prop?.icon || '🏢'}</span>
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{prop?.name || 'Property'}</p>
                      <p className="text-slate-400 text-xs">{t.quantity} tokens</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-medium text-sm">${(t.quantity * 1000).toLocaleString()}</p>
                    <p className="text-emerald-400 text-xs">${monthlyIncome.toFixed(0)}/mo</p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function AchievementsScreen() {
  const { state, dispatch, achievementDefs } = useGame();
  
  const earned = achievementDefs.filter(a => state.achievements.includes(a.id));
  const locked = achievementDefs.filter(a => !state.achievements.includes(a.id));
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="flex items-center mb-4">
        <button onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'dashboard' })} className="text-slate-400 mr-3 text-xl">←</button>
        <h1 className="text-lg font-bold text-white">Achievements</h1>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-400">Badges Earned</span>
          <span className="text-white font-bold">{earned.length} / {achievementDefs.length}</span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-amber-500 rounded-full" style={{width: `${(earned.length / achievementDefs.length) * 100}%`}}></div>
        </div>
      </div>

      {earned.length > 0 && (
        <>
          <p className="text-slate-400 text-sm mb-3">Unlocked</p>
          <div className="grid grid-cols-3 gap-3 mb-6">
            {earned.map(a => (
              <div key={a.id} className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-center">
                <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl">{a.icon}</span>
                </div>
                <p className="text-white text-xs font-medium">{a.name}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {locked.length > 0 && (
        <>
          <p className="text-slate-400 text-sm mb-3">Locked</p>
          <div className="grid grid-cols-3 gap-3">
            {locked.slice(0, 6).map(a => (
              <div key={a.id} className="bg-slate-800/30 border border-slate-700 rounded-xl p-3 text-center opacity-60">
                <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl">🔒</span>
                </div>
                <p className="text-slate-500 text-xs font-medium">{a.name}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function LeaderboardScreen() {
  const { state, dispatch } = useGame();
  
  const leaderboard = [
    { rank: 1, name: 'Sarah_K', months: 11, avatar: '👩' },
    { rank: 2, name: 'Mike_R', months: 14, avatar: '👨' },
    { rank: 3, name: 'Alex_T', months: 16, avatar: '👨' },
    { rank: 4, name: 'Jessica_M', months: 18, avatar: '👩' },
    { rank: 5, name: 'Chris_D', months: 19, avatar: '👨' },
  ];
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-[600px] p-6 rounded-2xl">
      <div className="flex items-center mb-4">
        <button onClick={() => dispatch({ type: 'SET_SCREEN', screen: 'dashboard' })} className="text-slate-400 mr-3 text-xl">←</button>
        <h1 className="text-lg font-bold text-white">Leaderboard</h1>
      </div>

      <div className="flex gap-2 mb-4">
        <button className="flex-1 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg">Fastest Win</button>
        <button className="flex-1 py-2 bg-slate-800 text-slate-400 text-sm font-medium rounded-lg">Highest CF</button>
        <button className="flex-1 py-2 bg-slate-800 text-slate-400 text-sm font-medium rounded-lg">Friends</button>
      </div>

      {/* Top 3 Podium */}
      <div className="flex justify-center items-end gap-2 mb-6">
        <div className="text-center">
          <div className="w-14 h-14 bg-slate-600 rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-slate-500">
            <span className="text-xl">👨</span>
          </div>
          <div className="bg-slate-700 rounded-lg px-3 py-2">
            <p className="text-white text-xs font-medium">Mike_R</p>
            <p className="text-amber-400 text-xs">14 mo</p>
          </div>
          <div className="w-8 h-8 bg-slate-500 rounded-full flex items-center justify-center mx-auto -mt-2">
            <span className="text-white text-xs font-bold">2</span>
          </div>
        </div>
        
        <div className="text-center -mb-4">
          <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-amber-500">
            <span className="text-2xl">👩</span>
          </div>
          <div className="bg-amber-500/20 border border-amber-500/50 rounded-lg px-4 py-2">
            <p className="text-white text-sm font-medium">Sarah_K</p>
            <p className="text-amber-400 text-sm font-bold">11 mo</p>
          </div>
          <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center mx-auto -mt-2">
            <span className="text-white text-sm font-bold">1</span>
          </div>
        </div>
        
        <div className="text-center">
          <div className="w-14 h-14 bg-amber-700/30 rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-amber-700">
            <span className="text-xl">👨</span>
          </div>
          <div className="bg-slate-700 rounded-lg px-3 py-2">
            <p className="text-white text-xs font-medium">Alex_T</p>
            <p className="text-amber-400 text-xs">16 mo</p>
          </div>
          <div className="w-8 h-8 bg-amber-700 rounded-full flex items-center justify-center mx-auto -mt-2">
            <span className="text-white text-xs font-bold">3</span>
          </div>
        </div>
      </div>

      {/* Rest of leaderboard */}
      <div className="space-y-2">
        {leaderboard.slice(3).map(player => (
          <div key={player.rank} className="bg-slate-800/50 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-slate-400 w-6 text-center">{player.rank}</span>
              <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
                <span>{player.avatar}</span>
              </div>
              <span className="text-white">{player.name}</span>
            </div>
            <span className="text-emerald-400 font-medium">{player.months} mo</span>
          </div>
        ))}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-blue-400 w-6 text-center">--</span>
            <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
              <span>{state.character?.icon || '👤'}</span>
            </div>
            <span className="text-white font-medium">You</span>
          </div>
          <span className="text-blue-400 font-medium">Playing...</span>
        </div>
      </div>

      <p className="text-center text-slate-500 text-sm mt-4">
        Win faster to climb the ranks!
      </p>
    </div>
  );
}

function VictoryScreen() {
  const { state, dispatch } = useGame();
  
  const totalTokens = state.tokens.reduce((sum, t) => sum + t.quantity, 0);
  const totalValue = state.tokens.reduce((sum, t) => sum + (t.quantity * 1000), 0);
  const totalDebt = state.debts.reduce((sum, d) => sum + d.balance, 0);
  const surplus = state.passiveIncome - state.livingExpenses;
  
  return (
    <div className="bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900 min-h-[600px] p-6 rounded-2xl flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="relative mb-6">
          <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30">
            <span className="text-5xl">🏆</span>
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
            <span className="text-white text-xs">✓</span>
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-1">FINANCIAL FREEDOM!</h1>
        <p className="text-emerald-400 mb-6">You escaped the rat race in {state.month} months!</p>

        <div className="bg-slate-800/50 rounded-xl p-4 border border-emerald-500/30 w-full mb-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <p className="text-slate-400 text-xs">PASSIVE INCOME</p>
              <p className="text-2xl font-bold text-emerald-400">${state.passiveIncome.toFixed(0)}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-400 text-xs">EXPENSES</p>
              <p className="text-2xl font-bold text-white">${state.livingExpenses.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="space-y-2 text-sm border-t border-slate-700 pt-4">
            <div className="flex justify-between">
              <span className="text-slate-400">Surplus:</span>
              <span className="text-emerald-400 font-medium">+${surplus.toFixed(0)}/mo</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Portfolio:</span>
              <span className="text-white">${totalValue.toLocaleString()} ({totalTokens} tokens)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Debt Remaining:</span>
              <span className={totalDebt === 0 ? 'text-emerald-400' : 'text-red-400'}>${totalDebt.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Badges earned */}
        <div className="flex gap-3 mb-6">
          <div className="bg-amber-500/20 rounded-xl p-3 text-center">
            <span className="text-2xl">🎉</span>
            <p className="text-amber-400 text-xs mt-1">Freedom!</p>
          </div>
          {state.debts.length === 0 && (
            <div className="bg-amber-500/20 rounded-xl p-3 text-center">
              <span className="text-2xl">💯</span>
              <p className="text-amber-400 text-xs mt-1">Debt Free</p>
            </div>
          )}
          {state.month <= 24 && (
            <div className="bg-amber-500/20 rounded-xl p-3 text-center">
              <span className="text-2xl">⚡</span>
              <p className="text-amber-400 text-xs mt-1">Speed Run</p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <button 
          onClick={() => window.open('https://theorigin.io', '_blank')}
          className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2"
        >
          <span>START INVESTING FOR REAL</span>
          <span>→</span>
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => {
              const text = `I achieved Financial Freedom in ${state.month} months playing The Origin Cashflow Game! 🏆\n\nPassive Income: $${state.passiveIncome.toFixed(0)}/mo\nPortfolio: $${totalValue.toLocaleString()}\n\nPlay at theorigin.io`;
              navigator.clipboard.writeText(text);
            }}
            className="bg-slate-800 text-white py-3 rounded-xl border border-slate-700 text-sm"
          >
            Share Results
          </button>
          <button 
            onClick={() => dispatch({ type: 'RESET_GAME' })}
            className="bg-slate-800 text-white py-3 rounded-xl border border-slate-700 text-sm"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// MAIN APP
// ============================================

function GameScreen() {
  const { state } = useGame();
  
  switch (state.screen) {
    case 'onboarding': return <OnboardingScreen />;
    case 'character': return <CharacterScreen />;
    case 'tutorial': return <TutorialScreen />;
    case 'dashboard': return <DashboardScreen />;
    case 'invest': return <InvestScreen />;
    case 'decision': return <DecisionScreen />;
    case 'lifeevent': return <LifeEventScreen />;
    case 'debt': return <DebtScreen />;
    case 'market': return <MarketScreen />;
    case 'portfolio': return <PortfolioScreen />;
    case 'achievements': return <AchievementsScreen />;
    case 'leaderboard': return <LeaderboardScreen />;
    case 'victory': return <VictoryScreen />;
    default: return <OnboardingScreen />;
  }
}

function BottomNav() {
  const { state, dispatch } = useGame();
  
  const navScreens = ['dashboard', 'invest', 'portfolio', 'debt', 'achievements', 'leaderboard'];
  if (!navScreens.includes(state.screen) && state.screen !== 'market') return null;
  
  const navItems = [
    { id: 'dashboard', icon: '🏠', label: 'Home' },
    { id: 'invest', icon: '🏢', label: 'Invest' },
    { id: 'portfolio', icon: '📊', label: 'Portfolio' },
    { id: 'achievements', icon: '🏆', label: 'Badges' },
    { id: 'leaderboard', icon: '📋', label: 'Ranks' },
  ];
  
  return (
    <div className="bg-slate-900 border-t border-slate-800 px-2 py-2">
      <div className="flex justify-around">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => dispatch({ type: 'SET_SCREEN', screen: item.id })}
            className={`flex flex-col items-center px-3 py-1 rounded-lg transition-all ${
              state.screen === item.id ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-xs mt-0.5">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Phone Frame */}
          <div className="bg-slate-800 rounded-3xl p-2 shadow-2xl">
            <div className="bg-black rounded-2xl overflow-hidden">
              {/* Status Bar */}
              <div className="bg-black px-4 py-2 flex justify-between items-center">
                <span className="text-white text-sm font-medium">9:41</span>
                <div className="flex items-center gap-1 text-white text-xs">
                  <span>📶</span>
                  <span>🔋</span>
                </div>
              </div>
              
              {/* Game Screen */}
              <GameScreen />
              
              {/* Bottom Navigation */}
              <BottomNav />
            </div>
          </div>
        </div>
      </div>
    </GameProvider>
  );
}
