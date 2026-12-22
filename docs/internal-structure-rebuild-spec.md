# Internal Structure — Rebuild Specification

## Status and purpose

This document is the implementation contract for rebuilding the visible Internal Structure layer. The previous bullish prototype is experimental and must not be treated as a valid implementation. Its method of selecting MH from a simple hidden movement-direction reversal is rejected.

The implementation is staged:
1. Hidden Internal Candle calculation.
2. Visible Internal Structure classification and zigzag.
3. External Structure, only after the Internal Structure layer is validated.

The hidden Internal Candle sequence must never be drawn or exposed as chart labels, markers, zigzag, or a diagnostic panel in normal use.

## Vocabulary

- MH = Minor High.
- ML = Minor Low.
- MB = Minor BOS; confirmation of a valid pullback.
- MC = Minor CHoCH.
- IDM = Inducement.
- HIGH VALID and LOW VALID = validated external levels.
- BOS = external break of structure.
- RC = Real CHoCH.

Do not introduce alternative swing labels.

## Source-derived foundations

From the owner's candle-reading guide:
- Read High and Low boundaries, not candle body color.
- An inside bar is ignored in movement ordering.
- Order outside-bar movement and identify the reversal candle as a stopping point.
- A candle that breaks both boundaries follows the already established movement direction.
- OHLC cannot disclose the chronological order of both extremes inside one historical candle.
- Strict wick penetration is required: High > reference High or Low < reference Low. A touch is not a break.

The resulting hidden stopping-point sequence is named Internal Candle. It is calculation input only.

From the owner's Market Structure diagram:
- Internal Structure is distinct from External Structure.
- MH and ML are the visible internal swing classifications.
- MB confirms a valid pullback.
- MC is a minor change of character.
- IDM requires at least one MC followed by at least one MB.
- External HIGH / LOW validation, BOS, and RC belong to the later External Structure layer.

## Confirmed bullish pullback contract

The bullish pullback is implemented only as described below. Do not infer a bearish mirror.

### Reference and pullback

A reference candle is selected by the Internal Structure classifier as the candidate MH reference. The exact candidate-selection rule must be supplied by the validated structure sequence; it must not be replaced by simply promoting every hidden Internal Candle high pivot to MH.

Once the reference candle is established:

1. Preserve its bar index, High, and Low for the entire pullback attempt.
2. The pullback begins only when a later candle strictly breaks the reference candle Low.
3. From that break onward, track the lowest Low as the candidate ML.
4. Continue updating candidate ML whenever a lower Low occurs before MB. A temporary upward retracement does not freeze the candidate.
5. MB occurs only when a later candle strictly breaks the High of the original reference candle.
6. At MB, confirm the lowest tracked Low as ML.
7. The original reference candle remains the MB threshold throughout the sequence; do not replace it with a later candle or a temporary retracement candle.

### After confirmation

- The confirmed ML is the active valid Minor Low for the bullish internal sequence.
- A strict wick break below that confirmed ML produces MC.
- MC remains MC; distance or elapsed bars do not convert it into IDM.
- Only a subsequent valid pullback confirmed by MB after MC can satisfy the MC-then-MB requirement and validate IDM.
- Keep the MC event and the later MB confirmation as separate events. Do not label the initial MC candle as IDM.

## Deterministic event ordering

For each confirmed chart bar, evaluate events in a stable order:

1. Read the hidden Internal Candle output and current Internal Structure state.
2. If waiting for the pullback trigger, test the original reference candle Low using strict penetration.
3. If pullback tracking is active, update candidate ML with the current Low before evaluating MB. This ensures a new lower Low on the MB bar is not lost.
4. Test MB against the original reference candle High using strict penetration.
5. On MB, confirm the candidate ML and close that pullback attempt.
6. If an already-confirmed ML is active and no same-bar state transition makes the comparison ambiguous, test for MC by strict penetration below that level.
7. Store events with their bar index and source reference so later classification cannot silently rewrite historical anchors.

A single OHLC bar can cross multiple relevant levels. OHLC alone cannot reveal the order of intrabar crossings. The implementation must not fabricate a sequence of intrabar events. Ambiguous same-bar combinations must be handled conservatively and documented in code; they must not create both a confirmed pullback and a subsequent break event in an invented order.

## State model for the confirmed bullish path

The following states describe the confirmed part of the algorithm. They do not decide candidate-MH selection.

- WAIT_REFERENCE: no candidate MH reference has been accepted.
- WAIT_REFERENCE_LOW_BREAK: candidate reference exists; wait for strict break below its Low.
- TRACK_PULLBACK_LOW: reference Low has broken; track the lowest Low until MB.
- WAIT_MC: MB confirmed ML; wait for strict break below that ML.
- MC_PENDING_VALID_PULLBACK: MC occurred; wait for a new valid pullback and its MB confirmation.
- IDM_CONFIRMED: MC has been followed by a valid MB; mark the associated event as IDM according to the diagram's classification.

State transitions:
- WAIT_REFERENCE -> WAIT_REFERENCE_LOW_BREAK only when the classifier accepts a candidate MH reference.
- WAIT_REFERENCE_LOW_BREAK -> TRACK_PULLBACK_LOW on Low < reference Low.
- TRACK_PULLBACK_LOW -> WAIT_MC on High > original reference High; confirm ML at the lowest Low tracked since the trigger.
- WAIT_MC -> MC_PENDING_VALID_PULLBACK on Low < confirmed ML.
- MC_PENDING_VALID_PULLBACK -> IDM_CONFIRMED only after a subsequent valid pullback is confirmed by MB.
- A new MC after a later valid structure cycle begins a new pending validation cycle; do not erase earlier confirmed events.

## Visible chart contract

The chart must show only the actual Internal Structure:
- white zigzag connecting classified MH and ML points;
- MH and ML labels at their classified swing anchors;
- MB, MC, and IDM labels at their respective event bars/levels, where appropriate.

The chart must not show:
- Internal Candle zigzag;
- per-candle movement labels or markers;
- hidden engine pivots;
- debugging/status panels in the normal indicator.

Do not draw speculative points as confirmed structure. If the candidate MH has not been established by the classifier, do not draw an MH label or structure leg.

## Explicit exclusions

Until separately confirmed, do not implement:
- bearish pullback symmetry;
- bearish MC/IDM lifecycle assumptions;
- external uptrend/downtrend symmetry;
- HIGH VALID / LOW VALID selection;
- external BOS or RC;
- assumptions about equal High/Low anchors;
- invented intrabar ordering when one candle crosses multiple levels.

## Candidate swing selection — clarified owner rule

The hidden Internal Candle stopping points are the source of potential Internal Structure swing locations. They are candidates, not automatically confirmed MH or ML.

The correct conceptual pipeline is:

1. Hidden Internal Candle identifies candle-to-candle movement and its stopping points.
2. Each relevant stopping point becomes a potential MH or ML candidate according to its side/location in the movement sequence.
3. The Internal Structure rules then test that candidate against the owner's conditions: reference-candle boundaries, pullback trigger, MB confirmation, valid ML, MC, and IDM lifecycle.
4. Only candidates that satisfy the required conditions are promoted to confirmed Internal Structure points and drawn in the visible white zigzag.
5. Candidates that fail or have not yet completed their required confirmation remain unconfirmed and must not be drawn as confirmed structure.

Therefore:
- Do not draw every Internal Candle stopping point as MH/ML.
- Do not discard stopping points as irrelevant merely because they are not themselves confirmed structure; retain them as candidate inputs for classification.
- Do not derive MH from a generic direction-reversal shortcut. Candidate eligibility comes from the hidden stopping-point sequence, while confirmation comes from the Internal Structure rules.
- The bullish reference-candle pullback sequence remains exactly as defined above: preserve the original reference candle; start tracking candidate ML after its Low is broken; keep updating the lowest Low until MB breaks that original candle's High; then confirm ML.
- MC remains MC until a later valid pullback is confirmed by MB; only then is the MC-to-IDM condition satisfied.

The detailed conditions for rejecting/retaining each candidate must be encoded from the owner's supplied annotated examples. Where an example does not establish a rule, do not invent one or infer a bearish mirror. Keep that case explicitly unresolved rather than silently promoting a candidate.


## Validation requirements

Before the script is offered for chart testing:
1. Verify strict wick comparisons and no equality-as-break behavior.
2. Verify the original reference candle remains fixed throughout the pullback.
3. Verify candidate ML keeps updating through temporary upward retracements.
4. Verify MB is impossible before the original reference High is strictly penetrated.
5. Verify the lowest Low before MB becomes confirmed ML.
6. Verify MC is triggered only by breaking the confirmed ML.
7. Verify IDM requires a later valid MB after MC.
8. Verify no hidden Internal Candle drawing or diagnostic display exists.
9. Verify no unsupported bearish or External Structure behavior has slipped into the build.
10. Inspect the full Pine source for compile-time hazards; TradingView compilation still requires an actual chart test.

## Prototype disposition

`tradingview/market_structure_internal_bullish_prototype_v6.pine` is a rejected first-pass experiment. Rebuild the logic rather than incrementally patching its state transitions and pivot-derived MH selection. Keep it clearly marked as experimental until replaced and validated.

## Owner clarification — MB placement in both Internal Structure directions

The owner confirmed that the MB annotation/level belongs on the horizontal break level being penetrated, as shown by the dashed green line in the bullish illustration. This placement principle also applies when Internal Structure is in a downtrend.

- Bullish Internal Structure: MH is the pullback-continuation break level; MB is placed on the level through MH that price breaks upward. ML is the pullback low.
- Bearish Internal Structure: ML is the pullback-continuation break level; MB is placed on the level through ML that price breaks downward. MH is the pullback high.

Thus MB is the break of the relevant prior internal swing level, while the opposite swing point is the pullback anchor. The MB label/line must be attached to the broken level, not to the pullback extreme and not merely to the candle's closing price.

For the bearish direction, this clarification confirms the MB line's geometric placement and the role of ML as the broken level / MH as pullback high. It does not by itself authorize inventing any additional bearish candle-reference, candidate-update, MC, or IDM lifecycle details beyond the owner's separately confirmed examples and rules.

All breaks remain strict wick penetrations. In an uptrend, High must exceed MH; in a downtrend, Low must fall below ML. Equality/touch is not a break.

## Critical owner correction — MB is the horizontal break line itself

The owner corrected the prior illustrations/wording: the green dashed horizontal line is the **MB (Minor BOS) line itself**. The MB text must identify that horizontal line, not float beside the breakout candle or be used as a label for the candle's wick.

Exact placement:

- **Internal Structure uptrend:** the MB line is horizontal at the exact wick High of the MH candle. MB is confirmed when a later candle's wick High strictly penetrates above that MH wick High.
- **Internal Structure downtrend:** the MB line is horizontal at the exact wick Low of the ML candle. MB is confirmed when a later candle's wick Low strictly penetrates below that ML wick Low.

The line's price coordinate is the original swing wick level, not the breakout candle's High/Low, body, close, or pullback point. The breakout candle is the event that confirms the line has been broken; it does not define a new MB line.

The pullback point remains separate:
- Uptrend: ML is the pullback low.
- Downtrend: MH is the pullback high.

Draw MB as a horizontal dashed level from the relevant swing wick price. Place the MB text on/along that horizontal line so the annotation clearly names the line. Do not place the MB text at the breakout candle wick as if that wick itself were the MB line.

Strict wick conditions:
- Uptrend: `high > mhWickHigh`.
- Downtrend: `low < mlWickLow`.
- Equality/touch alone is not a break.


## Visual reference clarification — owner chart, XAU/USD H1 (23 Dec 2026)

The owner's annotated chart demonstrates that the white Internal Candle path and the visible Internal Structure are different layers, even where a selected anchor happens to coincide with a hidden stopping point.

Read the annotated chart as follows:

- The white thin zigzag is the hidden Internal Candle movement path shown manually for explanation only. Its every turning point is not an MH or ML.
- The candles marked MH and ML are selected structure-reference candles. Their actual wick High/Low values are the structural anchors; do not substitute the nearest white-line vertex or a candle body/close.
- The horizontal green dashed level marked MB is tied to the selected reference swing wick level. It is not a new pivot at the breakout candle.
- Only selected and rule-confirmed MH/ML anchors belong to the visible Internal Structure zigzag. Intermediate Internal Candle turns that do not qualify remain excluded from the visible structure.
- A visible Internal Structure leg must therefore be reconstructed from the classified OHLC anchor candles and their validation events, not copied from the hidden movement polyline.

This screenshot is a visual distinction reference. It does not supply exact timestamp/OHLC values in machine-readable form, nor does it authorize inventing additional candidate-selection conditions not established by the written owner rules. Exact candidate selection must continue to be checked against the candle boundaries and the sequence of Low/High breaks.


## Owner correction — Internal Structure path is fixed by the annotated chart

The owner clarified that the Internal Structure zigzag path/placement in the supplied XAU/USD H1 screenshot is already the fixed reference. The task is not to redesign that path or generate a new zigzag from arbitrary pivots.

Implementation consequences:

1. Treat the manually annotated Internal Structure zigzag as the target topology: its ordered swing anchors and connecting legs are the expected output.
2. Treat the hidden Internal Candle turning points as a larger candidate set. Only a subset maps to the fixed Internal Structure MH/ML anchors.
3. The classifier's job is to select the correct OHLC candle for each already-defined structural anchor. It must not promote every hidden turning point and must not move an anchor to a neighboring candle merely to make a generic pivot algorithm fit.
4. Validate each selected anchor against that candle's actual wick High/Low and the subsequent structural event sequence (reference-boundary break, MB, MC, IDM).
5. Non-selected Internal Candle turns remain hidden calculation data. They must not appear as visible MH/ML points or alter the fixed Internal Structure path.
6. Preserve the order and topology of the owner's Internal Structure zigzag. A change in candidate-selection logic may change which hidden candidate is selected, but may not invent additional visible turns or remove an owner-marked structural turn.

### Limits of the supplied screenshot

The screenshot establishes the visual distinction and target path, but it does not provide an exportable OHLC series or exact bar timestamps for every manually marked anchor. Therefore it is suitable as a visual acceptance reference, not as a numeric golden-test dataset. Do not fabricate exact OHLC values from pixels. For deterministic automated regression tests, obtain the chart's OHLC export or a timestamped list of marked anchor candles and their High/Low values.

### Candidate selector implementation rule

Do not use a generic "every reversal is a swing" rule. Build a mapping stage that consumes hidden Internal Candle stopping points and accepts only the candidate candle that satisfies the fixed Internal Structure sequence. The selected candidate must be retained as the original reference candle for the full pullback attempt. Its wick boundaries remain immutable until the corresponding MB/MC lifecycle closes.


## Implementation update — chronological OHLC replay

Commit `635c88ea6725f816b220d6dcc786a1b519b5e006` adds chronological replay to the bullish prototype:

- When a hidden stopping-high candidate is confirmed, the classifier starts from the candidate candle's bar index.
- It replays each subsequent OHLC candle in chronological order through the current confirmed bar.
- The replay can recover an earlier strict break of the candidate MH candle Low and track the true lowest Low before MB.
- It preserves the original MH wick High as the MB threshold.
- It rejects a bar that both makes a fresh pullback Low and breaks the MH High, because OHLC cannot establish the order of those events.
- MC is evaluated only after the MB transition has completed on an earlier replayed bar.

This is a technical correction to delayed pivot processing, not proof that candidate selection is complete. The prototype still uses a provisional hidden stopping-high as the initial/post-MC MH candidate. The owner has explicitly stated that not every Internal Candle stopping point is MH/ML; therefore this selector must still be reconciled against the fixed annotated Internal Structure path before the script can be offered as a validated chart-test build.

Static source review is not Pine compilation. TradingView compilation and visual comparison remain outstanding.


## Implementation update — bounded replay history

Commit `e5adb3a9fbb5d6643d290496d394cdb2891c4fe2` declares a 5,000-bar history buffer and accepts a delayed hidden pivot only when its replay window fits within that bound. A candidate outside the available replay window is rejected rather than partially replayed. This is a fail-closed safeguard against invalid historical indexing and false structural confirmation; it does not resolve candidate-MH selection.

The source still requires an actual TradingView compile check. No claim of Pine compilation is made here.


## Implementation update — continuous confirmed bullish zigzag

Commit `186bfbe9ae5b37ea8285f2dfd8140c2caef280f0` retains the last confirmed ML anchor. When a later bullish pullback is confirmed by MB, the renderer connects the previous confirmed ML to the newly confirmed MH, then connects that MH to the newly confirmed ML. This prevents successive confirmed bullish legs from appearing as disconnected MH-to-ML fragments.

The connecting leg is emitted only at MB confirmation, not when a provisional MH candidate first appears. This improves chart continuity but does not solve the still-provisional MH candidate selector. The result remains experimental pending OHLC comparison with the owner's fixed annotated path and TradingView compilation.


## Implementation update — bounded chart-object retention

Commit `5342b99dc7f36910aae1a28313aa5f17b138ccd3` adds bounded queues for visible Internal Structure lines and labels. The script retains at most 450 line objects and 450 label objects, deleting the oldest visible drawings when a queue exceeds its limit. This keeps the script below the declared TradingView object ceilings during long chart histories; it does not alter the underlying calculation state or promote provisional candidates.

Static source inspection is not a Pine compiler. Candidate selection and chart matching remain unvalidated.


## Implementation update — ambiguous reference-boundary candle rejection

Commit `9dfdbe27b0e1b2ec7d75a5fcb3cb2bca6a854d74` updates the bullish prototype so a candle that, on the same OHLC bar, strictly breaches both the candidate MH Low and candidate MH High cancels that reference attempt. OHLC does not reveal which boundary was crossed first, so the bar is not allowed to start a pullback and implicitly assume a Low-first sequence. The classifier returns to its waiting state (preserving MC-pending status where applicable) rather than manufacturing an event order.

This is a conservative event-ordering correction only. It does not solve the provisional MH candidate selector, supply the missing timestamped OHLC golden test, or constitute a TradingView compile result.

## Golden reference — owner-confirmed screenshot (2026-12-23)

The owner confirmed that every MH/ML point in the annotated XAU/USD OANDA H1 screenshot that is not crossed by a red X is correct, and every point crossed by a red X is invalid. The positive and negative examples are recorded in `docs/internal-structure-annotated-reference-2026-12-23.md`.

This visual reference is now authoritative for selector development. Preserve the validated Internal Candle OHLC and zigzag implementation. Use its stopping points only as candidate inputs; do not promote every stopping point automatically. The selector must retain all un-crossed reference points and reject all red-X points, while matching the annotated MB, MC, and MC (IDM) levels/events.

The screenshot does not provide exact timestamped OHLC values. Do not infer exact bar indices or wick prices from pixels. Exact anchor/price acceptance remains pending an OHLC export from the same symbol, feed, and timeframe. Until that comparison is possible, any selector implementation remains experimental.
