# Pehli Salary: replay of run 880ce920, before and after the engine fix (16 Dec 2026)

The same 39 choices and the same panels, replayed with `tools/verify/play.py` using
`{"picks": [...], "panels": {scene: [panel ids]}}`. The replay ends the same way:
`B_two_days_early`, balance 1605.

Score each trait as 50 + 50 x net / chances. In brackets: (net / chances).

## Before: the original export

| Trait | Story rules | Backend | AlphaEngine |
|---|---|---|---|
| PL | 87.5 (6/8) | 75.0 (4/8) | 75.0 (4/8) |
| VE | 100 (11/11) | 54.5 | 90.9 |
| IC | 78.6 (4/7) | 78.6 | 78.6 |
| FT | 90 | - | - |
| AD | 100 (5/5) | 90.0 | 100 |

AlphaEngine rejected all 260 raw events: wrong names and missing contract fields.
The Day 26 spending-rule check never ran.

## After: the fixed build

| Trait | Story rules | Engine facts | Backend | AlphaEngine |
|---|---|---|---|---|
| PL | 87.5 (6/8) | 80.0 (6/10) | 75.0 (4/8) | 75.0 (4/8) |
| VE | 100 (11/11) | 92.3 (11/13) | 50.0 (0/13) | 92.3 (11/13) |
| IC | 78.6 (4/7) | 78.6 (4/7) | 78.6 (4/7) | 78.6 (4/7) |
| RJ | - (1/3) | 58.3 (1/6) | - (-1/4) | - (0/4) |
| FT | 91.7 (5/6) | 91.7 (5/6) | - (2/3) | - (2/3) |
| AD | 100 (5/5) | 100 (5/5) | 90.0 (4/5) | 100 (5/5) |

- AlphaEngine rejects 0 of the 143 raw events.
- `promise_d3` (kept) and `rule_d26` (within_limit) now arrive as `obligation_settled`.
- **Engine facts:** the net score for every tag matches the story rules. Its chance count is
  higher because it counts by exposure: any scoring option that was on screen counts, the same
  way the backend and AlphaEngine count.

## Gaps that are in other repos

| Gap | Where | What it causes |
|---|---|---|
| #2 | Backend `microtag_engine.py`, lines 29-35 and 201-218 | Panel conditions are checked against Ghar Wapsi option sets, so VE scores 0/13. |
| #4 | AlphaEngine `conditions.py`, lines 64-76 | It knows only the panel ids `terms`, `inspect` and `ask*`. |
| #5 | AlphaEngine | It has no story-state conditions, so the PL/RJ/FT state rows and the outcomes are missing. |

One question is a product decision: should a "chance" mean that an option was shown, or that a
rule's condition held? See gap #7.

## Re-run

```
python3 engine/tools/verify/score_export.py <export.json>
```
