# The Origin - Cashflow Freedom Game

A financial education game that teaches players how to build passive income through tokenized real estate investing.

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com)
3. Import your repo
4. Deploy (Vercel auto-detects Vite)

Or use Vercel CLI:
```bash
npm i -g vercel
vercel
```

## Game Features

- **4 Character Profiles** - Different starting conditions and difficulty levels
- **Investment Marketplace** - Buy tokenized real estate tokens
- **Decision Events** - Receive bonuses and choose how to allocate
- **Life Events** - Handle unexpected expenses
- **Debt Management** - Strategic debt payoff
- **Portfolio Tracking** - Watch your passive income grow
- **Achievements** - Unlock badges for milestones
- **Leaderboard** - Compete for fastest win times

## Win Condition

Reach financial freedom when your passive income covers 100% of your living expenses.

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- LocalStorage for game persistence

## Customization

Edit `src/App.jsx` to modify:
- `characters` - Starting profiles
- `properties` - Available investments
- `achievementDefs` - Achievement badges
- Event probabilities in `ADVANCE_MONTH` reducer

---

Built for B-LINE-IT / The Origin
