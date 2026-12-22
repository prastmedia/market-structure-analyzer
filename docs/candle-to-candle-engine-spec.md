# Candle-to-Candle Movement Engine — Specification Draft

## Purpose

This document defines the next development stage for the TradingView Pine Script indicator. It is intentionally separate from the existing wick-boundary prototype. The existing prototype remains unchanged.

The goal of this stage is to reproduce the owner's candle-reading method and form the white Internal Structure zigzag before implementing MH, ML, MB, MC, IDM, HIGH VALID, and LOW VALID.

## Source rules

Based on the owner's `CANDLE STICK.pdf`:

1. Read candle upper and lower boundaries (High and Low); candle body color is not a direction signal.
2. An inside bar is ignored when ordering movement: the next candle has not penetrated either boundary.
3. Order outside-bar movement before selecting zigzag turning points.
4. In a downward sequence, outside-bar movement continues downward until an upward outside-bar reversal is found. The reversal candle is a stopping point.
5. In an upward sequence, outside-bar movement continues upward until a downward outside-bar reversal is found. The reversal candle is a stopping point.
6. When an outside candle breaks both boundaries, select the side aligned with the movement being ordered, as described in the source document.

## Wick semantics

The owner selected wick-based boundary breaks. A break requires strict penetration:
- upper: `high > referenceHigh`
- lower: `low < referenceLow`
- equality/touch alone is not a break.

## Engine stages

1. **Boundary observation:** compare the current candle against the active comparison candle using High and Low only.
2. **Inside-bar filtering:** if neither boundary is penetrated, do not create a movement event.
3. **Directional ordering:** keep the active movement direction and classify a dual-boundary event in line with that direction.
4. **Reversal detection:** when an event opposes the active direction, record the reversal candle as a candidate stopping point.
5. **Zigzag output:** connect confirmed stopping points as the white Internal Structure.
6. **Visual audit:** expose event labels and anchor markers so the owner can compare every decision with manually annotated charts.

## Important implementation constraint

Pine Script receives OHLC values for each bar. For a historical candle that penetrates both boundaries, OHLC does not reveal whether the High or Low was reached first. The engine must therefore apply the owner's directional-alignment rule; it must not invent an intrabar chronological order.

## Items that must be visually validated before the engine is called complete

- Which candle remains the active comparison candle after one or more inside bars.
- Whether each successive directional outside event compares against the immediately preceding candle or the last effective movement/anchor candle.
- How the first direction is initialized when there is no prior sequence.
- How a dual-boundary candle is handled when direction has not yet been established.
- Consecutive dual-boundary candles and reversal confirmation.
- Equal High/Low values and exact boundary touches.
- Consecutive reversal-shaped candles and the exact zigzag anchor.

These are not silently guessed in this draft. The implementation must be checked against the owner's marked-up chart examples.

## Scope boundary

This stage does not implement or claim completion of:
- MH / ML candidate selection;
- MB confirmation;
- MC to IDM conversion;
- HIGH VALID / LOW VALID;
- external BOS and RC;
- bearish pullback symmetry or external trend-reversal symmetry.

## Test matrix

| Scenario | Expected result |
|---|---|
| Current High and Low remain within comparison boundaries | Ignore as inside bar; no movement point |
| Only lower boundary is penetrated during a downward sequence | Continue downward ordering |
| Only upper boundary is penetrated during an upward sequence | Continue upward ordering |
| Opposite boundary is penetrated against active sequence | Mark reversal candidate / stopping point per source rule |
| Both boundaries are penetrated with active direction known | Select the side aligned with active direction |
| Both boundaries are penetrated before direction is known | Do not guess; flag for review |
| Boundary is touched but not penetrated | No break |
| Candle color conflicts with boundary sequence | Follow High/Low sequence, ignore color |

## Completion criteria

The candle-to-candle engine is ready for the next stage only after the owner verifies the resulting white zigzag against chart examples, including inside bars, both-direction outside bars, and reversal candles. No downstream Market Structure labels should be built on unverified anchors.
