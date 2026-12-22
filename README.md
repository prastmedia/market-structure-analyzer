# Market Structure Analyzer

Web application for automatic market-structure analysis across Forex, Crypto, and Stocks.

## Product principles

- Analysis only; no automated trade execution.
- The structure engine follows the owner's documented market-structure rules.
- Never substitute generic pivot/fractal terminology for the owner's terminology.
- Do not use HH, HL, LH, or LL labels anywhere in product code, documentation, UI, or tests.
- Keep uncertain rule behavior explicit until owner confirmation.
- Candle direction is determined from price-boundary behavior, not candle color.

## Confirmed structure vocabulary

- MH: Minor High
- ML: Minor Low
- MB: Minor BOS; confirmation of a valid pullback
- MC: Minor CHoCH
- IDM: Inducement
- HIGH VALID
- LOW VALID
- BOS
- RC: Real CHoCH

## Confirmed behavior

### Bullish internal pullback

1. A reference candle provides a candidate MH.
2. Once a later candle breaks the reference candle's Low, begin tracking candidate ML.
3. Candidate ML is the lowest Low after that break and before MB.
4. A temporary rise that does not break the reference candle's High does not freeze ML; continue tracking lower lows.
5. MB occurs when price breaks the High of the original reference MH candle.
6. At MB, confirm the pullback and candidate ML.
7. Continue tracking lower lows until MB or until the previous valid Minor Low is broken, which is MC.

### MC to IDM

- Breaking the last valid ML in bullish internal structure is MC.
- MC remains MC until a valid pullback forms and its MB confirmation occurs.
- Only after valid pullback plus MB does MC become IDM.
- In bullish context, the relevant Minor High before MC becomes HIGH VALID.
- In bearish context, the relevant Minor Low before MC becomes LOW VALID.

### Confirmed external downtrend behavior

- BOS LOW occurs when a valid LOW is broken.
- After BOS LOW, the highest Minor High formed after that BOS LOW and remaining below the previous HIGH VALID is a candidate for the next HIGH VALID.
- The candidate requires validation from both BOS context and MC-to-IDM formation.
- After the next LOW VALID forms, breaking the last HIGH VALID established after the latest BOS LOW is RC and changes the main trend to uptrend.
- The next break of HIGH VALID is BOS HIGH.

## Unconfirmed rules — do not guess

- Exact bearish mirror of the bullish internal pullback sequence.
- Deterministic handling when an outside bar breaks both boundaries.
- Break boundaries use wick penetration (owner-confirmed); strict penetration is required, touching alone is not a break.
- Equal highs/lows and duplicate same-price anchors.
- Exact zigzag anchor choice across consecutive outside bars.
- Exact external uptrend-to-downtrend reversal symmetry.
- Market-data provider, credentials, and licensing.
- TradingView integration approach.

## TradingView indicator prototype

- Pine Script v6 prototype: `tradingview/market_structure_analyzer_v6.pine`.
- Development and validation notes: `docs/pine-script-development.md`.
- Current prototype validates wick boundary breaks only; it is not yet the completed automatic structure engine.

## Proposed technology (subject to validation)

- Frontend: React + TypeScript
- Backend: Node.js + Fastify
- Database: MariaDB
- Charts: TradingView Lightweight Charts
- Realtime: WebSocket
- Styling: Tailwind CSS
- Deployment: Docker / Portainer
- Initial architecture: modular monolith

## Development phases

1. Foundation and project conventions
2. Candle movement engine
3. Internal structure engine
4. External structure engine
5. Chart visualization
6. Market data adapters and MariaDB persistence
7. Multi-timeframe analysis, multi-user features, QA, and deployment

## Initial validation target

Start with replayable OHLCV fixtures for XAU/USD H1. The first milestone is deterministic candle movement and internal-structure output, not live market scanning.
