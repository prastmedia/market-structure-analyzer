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
