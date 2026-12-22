# TradingView Pine Script v6 — development notes

## Current prototype

File: `tradingview/market_structure_analyzer_v6.pine`

The current script is a **wick-boundary validation prototype**, not the completed automatic Market Structure indicator.

### Implemented decision

The owner explicitly selected wick-based breaks.

- Upper boundary break: current candle High must be strictly greater than the selected reference candle High.
- Lower boundary break: current candle Low must be strictly less than the selected reference candle Low.
- Merely touching a boundary is not treated as a break.
- The script evaluates the live candle as it updates; an intrabar marker/alert can disappear if price returns before the candle closes. This is expected for a wick-based realtime rule.
- If both boundaries are broken within the same candle, the prototype marks the event as BOTH and deliberately does not choose a direction.

### Reference selection in this prototype

The reference candle is currently selected by the `Reference candle offset` input. This is only a calibration aid so the user can inspect wick semantics against known candles. It is not the final automatic reference-candle / internal-candle algorithm.

## Not implemented yet

Do not infer these behaviors:

- Automatic internal-candle zigzag anchor selection from inside/outside bar sequences.
- Priority/ordering when one candle breaks both boundaries.
- Exact bearish internal pullback sequence.
- Equal-price boundary handling.
- Full MH / ML / MB / MC / IDM lifecycle.
- External HIGH VALID / LOW VALID, BOS, and RC lifecycle.
- External uptrend reversal symmetry.

These require the owner's chart examples and/or explicit confirmation before implementation.

## Validation steps

1. Add the script to a TradingView chart.
2. Select a known reference candle using `Reference candle offset`.
3. Verify that an upper wick crossing produces WICK H.
4. Verify that a lower wick crossing produces WICK L.
5. Verify that a touch without penetration does not trigger.
6. Verify that a candle crossing both boundaries produces BOTH, with no directional decision.
7. Repeat on XAU/USD H1 and compare with the owner's annotated examples.

Pine Script is executed by TradingView against the chart's own feed. This prototype does not call an external market-data API and does not write results to the web application's MariaDB database.
