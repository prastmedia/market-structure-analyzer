# Candle-to-Candle Movement Engine — Specification

## Purpose

This document defines the candle-reading foundation for the TradingView Pine Script indicator. The existing wick-boundary prototype remains a calibration prototype until the new engine is implemented and validated.

The candle-to-candle movement sequence is the **internal candle**: the basic, continuous reading of price movement from one candle to the next. It is an internal calculation layer, not a chart display layer.

The final indicator must be able to construct and display:
- **Internal Structure zigzag**;
- **External Structure zigzag**.

It must **not draw or display the internal-candle zigzag**, nor show internal-candle labels, markers, or other per-candle diagnostic graphics during normal chart use. This is an explicit chart-cleanliness requirement: internal-candle processing runs in the background and supplies the information needed to calculate the visible structures.

## Source rules

Based on the owner's `CANDLE STICK.pdf` and subsequent clarification:

1. Read candle upper and lower boundaries (High and Low); candle body color is not a direction signal.
2. The candle-to-candle sequence is the basic method for reading price movement.
3. An inside bar is ignored when ordering movement: the next candle has not penetrated either boundary.
4. Order outside-bar movement before selecting turning points.
5. In a downward sequence, outside-bar movement continues downward until an upward outside-bar reversal is found. The reversal candle is a stopping point.
6. In an upward sequence, outside-bar movement continues upward until a downward outside-bar reversal is found. The reversal candle is a stopping point.
7. When an outside candle breaks both boundaries, select the side aligned with the movement being ordered, as described in the source document.

## Wick semantics

The owner selected wick-based boundary breaks. A break requires strict penetration:
- upper: `high > referenceHigh`
- lower: `low < referenceLow`
- equality/touch alone is not a break.

## Processing and display architecture

1. **Internal-candle calculation layer (hidden):** read High/Low boundaries candle-to-candle, classify inside/outside movement, preserve direction, and identify reversal/stopping points. Do not draw its zigzag or expose its intermediate labels/markers on the chart.
2. **Internal Structure layer (visible):** use the hidden candle-movement results to calculate and draw the Internal Structure zigzag and its relevant structure labels.
3. **External Structure layer (visible):** derive and draw the External Structure zigzag and its relevant structure labels from validated internal structure events.
4. **Chart presentation:** display only the structure information needed by the trader. Do not clutter the chart with the underlying internal-candle sequence or debugging graphics. Any diagnostic mode, if ever added, must be explicitly optional and disabled by default.

## Important implementation constraint

Pine Script receives OHLC values for each bar. For a historical candle that penetrates both boundaries, OHLC does not reveal whether the High or Low was reached first. The engine must therefore apply the owner's directional-alignment rule; it must not invent an intrabar chronological order.

## Items that must be visually validated before the engine is called complete

- Which candle remains the active comparison candle after one or more inside bars.
- Whether each successive directional outside event compares against the immediately preceding candle or the last effective movement/anchor candle.
- How the first direction is initialized when there is no prior sequence.
- How a dual-boundary candle is handled when direction has not yet been established.
- Consecutive dual-boundary candles and reversal confirmation.
- Equal High/Low values and exact boundary touches.
- Consecutive reversal-shaped candles and the exact turning-point anchor.

These details must not be silently guessed. Validate them against the owner's annotated chart examples.

## Scope boundary

The candle-to-candle engine is a prerequisite, not the final Market Structure indicator. It does not itself draw a visible zigzag.

The following downstream rules must be implemented and validated in their own stages:
- MH / ML candidate selection;
- MB confirmation;
- MC to IDM conversion;
- HIGH VALID / LOW VALID;
- external BOS and RC;
- bearish pullback symmetry and external trend-reversal symmetry where confirmed by the owner.

## Test matrix

| Scenario | Expected result |
|---|---|
| Current High and Low remain within comparison boundaries | Ignore as inside bar; no movement event |
| Only lower boundary is penetrated during a downward sequence | Continue downward ordering |
| Only upper boundary is penetrated during an upward sequence | Continue upward ordering |
| Opposite boundary is penetrated against active sequence | Identify reversal/stopping point per source rule |
| Both boundaries are penetrated with active direction known | Select the side aligned with active direction |
| Both boundaries are penetrated before direction is known | Do not guess; flag for review during development |
| Boundary is touched but not penetrated | No break |
| Candle color conflicts with boundary sequence | Follow High/Low sequence, ignore color |
| Internal-candle sequence is processed | No internal-candle zigzag, labels, or markers appear on chart |
| Internal Structure and External Structure are calculated | Draw only their intended structure visuals |

## Completion criteria

The hidden candle-to-candle calculation must reproduce the owner's reading method. The visible Internal Structure and External Structure zigzags must then match the owner's manually validated chart examples. The internal-candle sequence itself must remain invisible in normal chart presentation.


## First TradingView prototype

Experimental script:
`tradingview/market_structure_internal_structure_prototype_v6.pine`

This first implementation is deliberately isolated from the wick calibration prototype. It processes the candle-to-candle movement layer internally and displays only confirmed Internal Structure swing legs. It does not draw internal-candle zigzags, per-candle labels, or markers.

### Explicit test assumptions in this prototype

- The active comparison candle is the last candle that produced an effective one-sided directional event.
- Inside/contained candles are skipped and do not replace that comparison candle.
- A dual-boundary break follows the active direction. Before a direction exists, it is not assigned a direction.
- The active leg's furthest High/Low is tracked across every candle, including contained candles.
- An opposite one-sided boundary break confirms the previous leg endpoint and starts the next leg.

These assumptions are testable hypotheses for this first prototype, not a claim that all edge cases have been approved.

### User test procedure

1. In TradingView, open XAU/USD (OANDA), timeframe 1 hour.
2. Open Pine Editor and create a new script.
3. Copy the entire contents of `tradingview/market_structure_internal_structure_prototype_v6.pine`.
4. Save it as `MSA Internal Structure Prototype` and add it to the chart.
5. Ensure the chart shows no per-candle internal movement labels or internal-candle zigzag. Only the white Internal Structure swing legs and a small status panel should appear.
6. Inspect at least one clear downward leg followed by an upward reversal, and one upward leg followed by a downward reversal.
7. Send screenshots with enough candles visible before and after each reversal. Include a close-up of any inside-bar sequence and any candle that breaks both boundaries.

### What to report

- Whether the white zigzag turning point is on the candle you identify as the stopping point.
- Whether the line starts from the correct initial swing point.
- Whether inside bars are correctly ignored without shifting the comparison candle.
- Whether a dual-boundary candle follows the active movement direction.
- Whether any extra or missing swing legs appear.

The Pine script has been committed to GitHub but has not been compiled or validated in TradingView by the developer environment. The user's chart test is required before proceeding to External Structure.


## Clarification from owner: pivot sequence is not Internal Structure

The owner reviewed the TradingView result and confirmed that the detected turning-point sequence is the **internal-candle movement pattern**. Its stopping-point pattern is correct, but it is **not** the Market Structure zigzag.

Therefore:
- Do not call the candle-to-candle turning-point sequence "Internal Structure".
- Do not draw that sequence on the chart.
- Do not show its labels, markers, status panel, or diagnostic zigzag during normal use.
- Keep its calculation hidden and use its turning points as input data for the actual Internal Structure classifier.

## Actual Internal Structure layer

The next visible structure must classify the hidden movement points using the owner's structure rules:
- MH = Minor High;
- ML = Minor Low;
- MB = Minor BOS, confirming a valid pullback;
- MC = Minor CHoCH;
- IDM = Inducement, formed only after at least one MC followed by one MB.

For the confirmed bullish internal pullback:
1. A reference candle provides candidate MH.
2. When a later candle breaks the Low of the reference MH candle, begin tracking candidate ML.
3. Candidate ML is the lowest Low after that break and before MB.
4. A temporary upward retracement does not freeze ML while the reference MH High remains unbroken; a new lower Low updates candidate ML.
5. MB occurs when price breaks the High of the original reference MH candle.
6. At MB, the pullback is valid and ML is confirmed.
7. Breaking the last valid ML is MC. MC remains MC until a valid pullback is confirmed by MB; only then can it become IDM.

The chart's visible Internal Structure zigzag and labels must be built from this classifier, not from simply connecting every hidden candle-movement stopping point.

The bearish pullback mirror and any unconfirmed symmetry remain out of scope until explicitly confirmed. External Structure is a later layer derived from validated internal events.

## Updated prototype role

File: `tradingview/market_structure_internal_structure_prototype_v6.pine`

This file is now a hidden calculation prototype only. It intentionally draws no internal-candle zigzag, labels, markers, or status panel. It is not yet the visible Internal Structure indicator. Do not use its lack of chart drawings as a failure: the next implementation stage is the MH/ML/MB/MC/IDM classifier.


## First visible Internal Structure test build (bullish sequence)

Script: `tradingview/market_structure_internal_bullish_prototype_v6.pine`

This is a first-pass experimental implementation of the confirmed bullish sequence only:
- identify a candidate MH from the hidden candle-movement swing high;
- begin tracking candidate ML after the Low of the original MH candle is broken;
- keep updating candidate ML to the lowest Low until MB;
- confirm ML when price strictly breaks the original MH candle High (MB);
- detect MC when price strictly breaks the last confirmed ML;
- after MC, a subsequent MB event is labeled IDM.

The hidden candle-to-candle sequence itself is not drawn. Only MH, ML, MB, MC, and IDM-related structure marks/legs are intended to appear.

### Known scope limitations

- This is not the complete Internal Structure engine.
- Only the bullish pullback path described and confirmed by the owner is attempted.
- The bearish mirror is deliberately not assumed.
- No External Structure, HIGH VALID, LOW VALID, BOS, or RC is implemented.
- The first candidate-MH selection and visible line layout must be validated against the owner's chart markings.
- The Pine script has not been compiled in TradingView by the development environment. The user must test compilation and report any error exactly.

### TradingView test instructions

1. Open XAU/USD (OANDA), timeframe H1.
2. In Pine Editor, create a new script and paste the complete contents of `tradingview/market_structure_internal_bullish_prototype_v6.pine`.
3. Save and Add to chart.
4. Check that the script compiles. If it fails, send the full Pine error text and screenshot.
5. Find a clear bullish internal sequence with candidate MH, break of the MH candle Low, a pullback that may make one or more lower lows, and then a wick break above the original MH candle High.
6. Verify MH is placed at the candidate swing high, ML at the lowest Low before MB, and MB appears only after strict wick penetration above the original MH High.
7. After ML is confirmed, find whether a later break below that ML produces MC. Check whether a later valid MB changes the status to IDM.
8. Send screenshots showing the full sequence and enough candles on both sides.

Do not use this experimental script for live trading decisions. It is a logic-validation build only.

## Rebuild decision — supersedes the first visible prototype

The first visible bullish prototype at
`tradingview/market_structure_internal_bullish_prototype_v6.pine`
is a rejected experiment. Do not continue it by incremental patching. In particular, its method of promoting a hidden movement-direction reversal directly to MH is not accepted.

The current implementation contract is now maintained in:
`docs/internal-structure-rebuild-spec.md`

That contract separates the confirmed bullish pullback state machine from the still-unresolved candidate-MH selector. The downstream state machine may be implemented and tested against explicit reference-candle events, but the indicator must not claim complete automatic Internal Structure classification or draw speculative MH points until the selector is grounded in the owner's actual annotated examples.

External Structure remains blocked until visible Internal Structure has been validated.
