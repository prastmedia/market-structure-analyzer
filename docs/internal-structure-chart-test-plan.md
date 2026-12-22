# Internal Structure v7 — Chart Test Plan

## Scope

This plan is for the experimental bullish-only Pine Script:

`tradingview/market_structure_internal_bullish_prototype_v7.pine`

It separates a TradingView installation/smoke test from structural acceptance. Passing the smoke test does not mean the candidate MH/ML selector is validated.

## Current build status

- Pine language declaration: v6.
- Calculation direction: bullish Internal Structure path only.
- Hidden Internal Candle engine: calculation-only; no visible path or diagnostic markers.
- Bullish pullback: original reference candle is retained; trigger and MB use strict wick penetration.
- Candidate MH selection: provisional and not accepted as final.
- Bearish Internal Structure and External Structure: intentionally not implemented.
- TradingView compilation: not yet independently verified in the TradingView editor.

## Stage A — TradingView smoke test

1. Open TradingView and load the intended XAU/USD feed.
2. Set timeframe to H1.
3. Open Pine Editor and paste the complete v7 source.
4. Save it under a new name so the repository prototype remains unchanged.
5. Add it to the chart.
6. Confirm that the script loads without a compiler/runtime error.
7. Confirm that only visible Internal Structure annotations are drawn: MH, ML, MB, and MC where the provisional logic finds them.
8. Confirm that there is no visible Internal Candle zigzag, hidden-pivot marker, per-candle movement marker, or diagnostic panel.
9. Confirm the MB line is horizontal at the original MH wick High, is dashed and green, and its label is on that level.
10. Change symbol/timeframe and return to XAU/USD H1; confirm the script recalculates without runtime errors.

Record the exact TradingView compiler message (if any), symbol/feed, timeframe, and test date. Do not treat a successful add-to-chart as structural acceptance.

## Stage B — rule-level chart checks

Use candles whose reference and event bars can be identified unambiguously on the chart.

| Case | Expected behavior |
|---|---|
| Current Low only touches reference MH Low | No pullback trigger |
| Current Low strictly penetrates reference MH Low | Begin candidate ML tracking |
| Price retraces upward without breaking reference MH High | Keep tracking; a later lower Low replaces candidate ML |
| Current High only touches reference MH High | No MB |
| Current High strictly penetrates reference MH High on a later bar | Confirm MB and the lowest tracked ML |
| One bar makes a new pullback Low and also breaks reference MH High | Do not confirm MB on that bar |
| One bar strictly breaches both reference MH boundaries while waiting for pullback | Reject/cancel that reference attempt; do not invent intrabar order |
| Price only touches confirmed ML | No MC |
| Price strictly penetrates confirmed ML | Mark MC |
| Bars pass after MC but no later valid MB occurs | Keep MC; do not relabel it IDM |
| A later valid pullback completes with MB after MC | The MC-then-MB validation condition is satisfied |

## Stage C — structural acceptance (blocked pending reference data)

The annotated chart defines the target Internal Structure path, but the image does not provide exact bar timestamps and OHLC values. The current source therefore cannot prove that its selected MH/ML anchors match the owner's fixed path.

To complete this stage, supply an OHLC export for the same symbol/feed and timeframe, plus the expected anchor/event labels for the annotated section. The companion CSV template defines the required columns. Do not infer anchor timestamps or prices from screenshot pixels.

Acceptance requires:
- every expected MH/ML anchor matches the exact candle and wick price;
- no extra hidden stopping point is promoted to visible MH/ML;
- the ordered zigzag topology matches the annotated reference;
- MB, MC, and the later IDM condition match the written rules;
- no unsupported bearish or External Structure behavior appears.

## Test report fields

Record:
- TradingView symbol and data provider/feed;
- timeframe;
- test date/time and timezone;
- compiler result and exact error text, if any;
- first and last visible bar tested;
- screenshots of the chart with the script enabled;
- mismatched anchors/events, with timestamp and expected/actual values.

## Important limitation

A Pine Script v6 source inspection is not a TradingView compile. This repository's current v7 remains experimental until both TradingView smoke testing and OHLC-based structural acceptance are complete.

## Stage C1 — owner-confirmed visual golden reference (2026-12-23)

Use `docs/internal-structure-annotated-reference-2026-12-23.md` as the authoritative visual reference supplied and confirmed by the owner.

- All un-crossed MH/ML points are positive examples and must be retained.
- All MH/ML points marked with a red X are negative examples and must be rejected.
- Match the annotated MB, MC, and MC (IDM) levels/events.
- Preserve the validated Internal Candle OHLC and zigzag engine; do not modify it while changing the selector.

This stage establishes visual classification examples, but the screenshot does not contain exact timestamped OHLC. Do not claim exact candle/price matching until the corresponding XAU/USD OANDA H1 OHLC export has been compared. The selector remains experimental until both visual topology and exact anchor/price checks pass.
