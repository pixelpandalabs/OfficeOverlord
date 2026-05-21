# Hive Mind Decision App Design

Date: 2026-05-19

## Purpose

Build a real software app that helps a newer investor make recurring investment decisions with a 10-agent "hive mind." The first version recommends and explains investments while the user manually buys in Robinhood. The app should support hybrid investing: a stable ETF core plus a smaller aggressive stock sleeve. It should also leave room for future broker integrations and automated trading through official broker APIs.

This app is decision-support software, not a registered financial adviser. It should explain evidence, tradeoffs, risk, and uncertainty. It should avoid promising returns or presenting recommendations as guaranteed outcomes.

## Initial User Profile

- Current invested amount: about $50.
- Planned recurring contribution: about $100 each paycheck.
- Current execution path: user buys manually in Robinhood.
- Desired investing style: hybrid long-term growth plus controlled aggressive exposure.
- Experience level: newer investor, so the app should explain terms and processes in plain language.
- Extra cash behavior: when the user has extra money, they can enter the amount and ask the hive mind for a one-time allocation recommendation.

## Product Approach

The app will be a web application with:

- A dashboard for portfolio health, recent performance, and calm summary.
- A hive mind run screen for entering investable cash and generating recommendations.
- A 10-agent recommendation system with one master agent and nine specialist agents.
- A decision journal that stores recommendations, rationales, and user actions.
- A watchlist for stocks and ETFs the hive mind is tracking.
- A manual Robinhood checklist for executing trades outside the app.
- A broker adapter layer for future automated trading integrations.

The first version will not place trades. It will generate recommended manual actions and explanations. Later versions may add order preview, paper trading, and live trading for brokers with official APIs.

## Core Portfolio Model

The app will use a hybrid allocation model:

- Core ETF sleeve: long-term foundation, usually broad-market or growth ETFs.
- Aggressive stock sleeve: smaller higher-upside positions selected by the hive mind.
- Optional cash/watchlist reserve: used when risk is high, conviction is low, or the user wants to wait.

Default recurring contribution templates:

- Conservative: 90% ETF / 10% aggressive.
- Balanced: 75% ETF / 25% aggressive.
- Aggressive: 60% ETF / 40% aggressive.

The user can select a risk mode, but the Risk Officer and Portfolio Guard can reduce aggressiveness when concentration, volatility, or market conditions look unfavorable.

## Hive Mind Agents

### 1. Master Allocator

Combines specialist outputs into the final recommendation. It produces the final allocation, confidence level, and manual trade checklist.

### 2. Portfolio Guard

Checks the user's current holdings, contribution amount, concentration, sleeve targets, and whether the new purchase keeps the portfolio balanced.

### 3. ETF Core Builder

Finds and compares core ETF candidates for long-term growth, diversification, cost, liquidity, and overlap.

### 4. Aggressive Growth Scout

Finds individual stocks with higher upside potential. It emphasizes growth, momentum, business quality, and risk-adjusted position sizing.

### 5. Fundamentals Analyst

Reviews revenue growth, earnings, margins, debt, valuation, free cash flow, and business durability.

### 6. Technical Momentum Analyst

Reviews price trend, relative strength, moving averages, volume behavior, support/resistance, and short-term timing risk.

### 7. News and Sentiment Analyst

Summarizes recent headlines, analyst actions, company events, social sentiment, and hype risk.

### 8. Macro Regime Analyst

Explains the broader market backdrop, including interest rates, inflation, sector leadership, and risk-on/risk-off conditions.

### 9. Risk Officer

Flags volatility, drawdown risk, position sizing problems, event risk, speculative exposure, and portfolio overconcentration.

### 10. Bear Case Agent

Argues against the recommendation. It identifies what could go wrong and what evidence would change the decision.

## Recommendation Output

Each hive mind run should produce:

- Recommended allocation by ticker and dollar amount.
- Buy / watch / avoid labels.
- Plain-English thesis.
- Main risks.
- Bear case.
- Confidence score.
- Time horizon.
- Manual Robinhood checklist.
- Educational explanations for unfamiliar terms.

Example:

```text
Investment Amount: $100
Risk Mode: Balanced

Recommended:
- $75 SCHG: core growth ETF
- $25 NVDA: aggressive growth sleeve

Hive Mind Verdict:
- Buy: SCHG
- Buy small: NVDA
- Watch: PLTR

Why:
SCHG keeps the long-term foundation diversified. NVDA has strong momentum and fundamentals, but it increases technology concentration, so the position size stays small.

Bear Case:
The portfolio may become too exposed to large-cap technology. If rates rise sharply or AI spending slows, both holdings could fall together.
```

## Portfolio Summary and Calm Mode

The app will generate an overall portfolio summary to help the user understand performance without panic.

The summary should include:

- Current portfolio value.
- Total gain/loss.
- Contribution history.
- Allocation by sleeve, sector, and ticker.
- Risk level.
- What changed since the last check.
- Whether the movement is normal volatility or a meaningful warning.
- Plain-English explanation of broad market conditions.
- Suggested action: buy, hold, rebalance, wait, or research.

Calm Mode should specifically answer:

- "Am I still following the plan?"
- "Did something actually break, or is the market just moving?"
- "Should I do anything now?"
- "What should I watch next?"

## Per-Stock and Per-ETF Detail Pages

Each holding and watchlist candidate should have a detail page with:

- Current price and recent movement.
- Position size and portfolio weight.
- User's cost basis if entered or imported.
- Gain/loss.
- News summary.
- Fundamentals summary where available.
- Technical trend summary.
- Risk notes.
- Hive mind opinion history.
- "Explain this to me" educational block.

For ETFs, the page should emphasize expense ratio, holdings, diversification, sector exposure, overlap with other ETFs, and role in the portfolio.

For individual stocks, the page should emphasize business model, growth, valuation, financial health, catalysts, risks, and position sizing.

## New Investor Education

The app should explain processes and terminology as part of the workflow. It should avoid overwhelming the user with textbook content.

Education examples:

- What an ETF is and why it can be used as a core holding.
- What diversification means.
- Why position sizing matters.
- Why aggressive stocks can move more sharply.
- Difference between a recommendation, an order, and an executed trade.
- What cost basis and unrealized gain/loss mean.
- What ACATS is when transferring accounts.
- Why selling assets can create taxable events, while eligible in-kind transfers often avoid selling.

Explanations should be short, contextual, and expandable.

## Manual Robinhood Execution

The first version will not connect to Robinhood or place trades. It will produce a checklist:

1. Open Robinhood.
2. Search the ticker.
3. Review the ticker name to avoid symbol mistakes.
4. Choose dollar amount or shares.
5. Prefer a simple market or limit order explanation depending on context.
6. Confirm the order only if the user still agrees with the plan.
7. Record the action in the app journal.

The app should remind the user that prices can move and they should verify the quote before buying.

## Future Broker Adapter Hooks

The app architecture should include a broker adapter interface from the beginning.

Initial adapter:

- `ManualBrokerAdapter`: creates human-readable trade instructions and stores user-confirmed actions.

Future adapters:

- `PaperTradingBrokerAdapter`: simulates trades.
- `AlpacaBrokerAdapter`: potential official stock trading API integration.
- `InteractiveBrokersAdapter`: potential official API integration.
- `RobinhoodCryptoAdapter`: potential crypto-only official Robinhood API integration.
- `RobinhoodStockAdapter`: placeholder only, disabled unless Robinhood offers a suitable official stock trading API.

The trading workflow should require explicit stages:

1. Recommendation.
2. Order preview.
3. User confirmation.
4. Execution.
5. Receipt and journal entry.

Automated trading should never be enabled by default.

## Robinhood Transfer Path

If the user later wants to move assets from Robinhood to another broker that supports automated stock trading, the app should explain the account transfer process.

Current official guidance:

- Whole, settled securities in Robinhood Financial accounts are generally eligible to transfer to outside brokerages through ACATS.
- Full or partial ACATS transfers may be possible.
- Robinhood currently charges a fee for outgoing ACATS transfers.
- Fractional security shares are not transferable and may be liquidated.
- Crypto is held separately by Robinhood Crypto and is not transferred to another brokerage through a stock ACATS transfer.
- The transfer should normally be initiated from the receiving brokerage.

The app should tell the user to verify current transfer fees, eligibility, and tax implications before moving assets.

## Data Sources

Potential data providers:

- Market and fundamentals: Financial Modeling Prep, Polygon.io, Alpha Vantage, Finnhub, IEX Cloud.
- News and sentiment: Finnhub, Benzinga, NewsAPI, selected social sources where appropriate.
- Macro data: FRED API.
- ETF data: issuer pages, ETF.com, VettaFi, and paid data providers if needed.
- Broker integrations later: official broker APIs only.

The MVP can use one or two affordable providers first, then expand.

## Data Flow

1. User enters contribution amount, risk mode, and current holdings.
2. App fetches market data, fundamentals, news, ETF data, and macro context.
3. Specialist agents produce structured opinions.
4. Master Allocator combines opinions into a recommendation.
5. Risk Officer and Bear Case Agent can downgrade or block aggressive actions.
6. App displays the recommendation, explanations, and manual Robinhood checklist.
7. User records what they actually bought.
8. App updates the portfolio journal and future recommendations.

## Error Handling

The app should handle:

- Missing market data.
- Stale prices.
- Conflicting agent opinions.
- Provider rate limits.
- Invalid ticker symbols.
- User-entered portfolio mistakes.
- Low confidence recommendations.

When data quality is poor, the app should say so clearly and recommend waiting or researching instead of forcing a buy.

## Testing Strategy

Core tests should cover:

- Allocation math for $100 and custom amounts.
- Risk mode behavior.
- Agent score aggregation.
- Bear case/risk officer veto logic.
- Manual broker checklist generation.
- Portfolio summary calculations.
- Per-position gain/loss calculations.
- Data provider failure handling.
- Journal persistence.

The broker adapter interface should be tested with fake adapters before any real trading integration is considered.

## MVP Scope

Version 1 should include:

- Local web app.
- Manual portfolio entry.
- Hive mind run with structured mock or limited live data.
- Hybrid recommendation engine.
- Portfolio summary.
- Per-holding detail pages.
- Decision journal.
- Manual Robinhood checklist.
- Broker adapter interface with manual adapter only.

Out of scope for Version 1:

- Automatic stock trading.
- Tax optimization.
- Options trading.
- Margin trading.
- Day trading.
- Fully autonomous investing.
- Complex backtesting.

## Approval Gate

This design is ready to turn into an implementation plan after user review.
