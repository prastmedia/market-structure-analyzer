# TradingView Pine Script v6 — development notes

## Current prototype

File: `tradingview/market_structure_analyzer_v6.pine`

The current script remains a **wick-boundary calibration prototype**, not the completed automatic candle-to-candle or Market Structure engine.

### Implemented decision

The owner explicitly selected wick-based breaks.

- Upper boundary break: current candle High must be strictly greater than the selected reference candle High.
- Lower boundary break: current candle Low must be strictly less than the selected reference candle Low.
- Merely touching a boundary is not treated as a break.
- The script evaluates the live candle as it updates; an intrabar marker/alert can disappear if price returns before the candle closes. This is expected for a wick-based rule.
- If both boundaries are broken within the same candle, this calibration prototype marks BOTH. It does not yet apply the directional-alignment rule from the candle-reading method.

### Reference selection in this prototype

The reference candle is selected by the `Reference candle offset` input. This is only a calibration aid for inspecting wick semantics against known candles. It is not the final automatic reference-candle / internal-candle algorithm.

## Next development stage

See [Candle-to-Candle Movement Engine Specification](candle-to-candle-engine-spec.md).

The owner's source method establishes these principles:
- Read High and Low boundaries, not candle color.
- Ignore inside bars when ordering movement.
- Order outside-bar movement and use the opposite-direction outside bar as a stopping/reversal point.
- If both boundaries are broken, choose the side aligned with the movement being ordered.

The exact active comparison-candle / anchor update rule still needs chart-based validation. Pine Script OHLC data cannot reveal the chronological order of High and Low within a historical candle.

## Not implemented yet

- Automatic internal-candle zigzag anchor selection.
- Verified handling of first direction, dual-boundary events before direction is known, consecutive dual-boundary candles, and equal-price boundaries.
- Exact bearish internal pullback sequence.
- Full MH / ML / MB / MC / IDM lifecycle.
- External HIGH VALID / LOW VALID, BOS, and RC lifecycle.
- External uptrend reversal symmetry.

## Validation steps for the current calibration prototype

1. Add the script to a TradingView chart.
2. Select a known reference candle using `Reference candle offset`.
3. Verify that an upper wick crossing produces WICK H.
4. Verify that a lower wick crossing produces WICK L.
5. Verify that a touch without penetration does not trigger.
6. Verify that a candle crossing both boundaries produces BOTH in this prototype.
7. Repeat on XAU/USD H1 and compare with the owner's annotated examples.

Pine Script is executed by TradingView against the chart's own feed. This prototype does not call an external market-data API and does not write results to the web application's MariaDB database.
