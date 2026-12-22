# Internal Structure — Annotated Golden Reference 2026-12-23

## Authority

This document records the owner's explicit confirmation of the TradingView screenshot supplied on 2026-12-23. It is a visual acceptance reference for the Internal Structure candidate selector.

Chart context visible in the screenshot:
- Instrument: Gold Spot / U.S. Dollar (XAU/USD)
- Feed: OANDA
- Timeframe: 1 hour
- Chart URL supplied by owner: https://www.tradingview.com/chart/YClP5i0d/
- Screenshot creation stamp: Dec 23, 2026, 02:24 UTC+7

## Owner-confirmed labels

The owner explicitly confirmed:

- Every MH and ML point visible in the screenshot that is **not** marked with a red X is a correct and accurate Internal Structure point.
- Every MH and ML point marked with a red X is invalid as an Internal Structure point and must be rejected by the selector.

Therefore the screenshot provides both:
- Positive examples: all un-crossed MH/ML annotations.
- Negative examples: all MH/ML annotations crossed out with a red X.

This confirmation supersedes any provisional assumption that every Internal Candle stopping point can be promoted to an Internal Structure point.

## Required implementation behavior

1. Preserve the validated Internal Candle OHLC reading and zigzag engine without modification.
2. Treat its stopping points only as candidate input locations.
3. Select and classify the Internal Structure MH/ML points so the resulting sequence matches the positive examples in this screenshot.
4. Reject the negative examples marked with red X.
5. Preserve the owner's annotated MB, MC, and MC (IDM) levels/events as additional visual constraints.
6. Do not create a replacement zigzag by arbitrary pivot simplification. The visible Internal Structure path must follow the owner's fixed annotated points.
7. Do not implement unconfirmed bearish lifecycle or External Structure rules as part of this selector change.

## MB / MC visual constraints

The horizontal green lines and labels in the screenshot are owner annotations and must be treated as event/level references, not as decorative marks.

- MB is attached to the exact structure level being broken.
- For a bullish sequence, the MB level is the wick High of the reference MH candle; confirmation requires a later strict High penetration above that level.
- For a bearish sequence, the MB level is the wick Low of the reference ML candle; confirmation requires a later strict Low penetration below that level.
- The MB line remains at the original reference wick price; the breakout candle does not redefine the line.
- MC marks the relevant break of a previously confirmed internal swing level.
- MC (IDM) denotes the later validated state after the required subsequent valid pullback and MB confirmation. MC must not be relabeled IDM merely because time passes or another unconfirmed pivot appears.

The confirmed bullish pullback lifecycle and strict wick rules remain defined in `docs/internal-structure-rebuild-spec.md`.

## Evidence limitation — exact OHLC anchors

The screenshot establishes the correct/incorrect visual classification but does not expose machine-readable bar timestamps or exact OHLC values for each marked point.

Do not infer exact bar indices, timestamps, or wick prices from screenshot pixel coordinates. Before claiming exact anchor-level acceptance, compare the selector output against an OHLC export from the same XAU/USD OANDA H1 chart segment.

Until that export is available:
- This screenshot is authoritative for positive/negative visual examples and topology.
- Exact timestamp/price matching remains pending.
- Any implementation based only on generic pivot heuristics remains experimental and must not be represented as validated.

## Acceptance checklist

- [ ] Every un-crossed MH/ML point in the reference is selected.
- [ ] Every red-X MH/ML point in the reference is rejected.
- [ ] The visible Internal Structure zigzag follows the confirmed reference points in order.
- [ ] MB line placement matches the annotated original wick level.
- [ ] MC and MC (IDM) status matches the annotated lifecycle.
- [ ] Internal Candle OHLC logic and zigzag remain unchanged.
- [ ] No unsupported bearish or External Structure behavior is introduced.
- [ ] Exact anchor timestamps and prices are checked against exported OHLC data.
