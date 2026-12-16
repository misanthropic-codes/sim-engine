# Sim engine verification: decisions, money, micro-tags vs the backend and AlphaEngine

Date: 2026-12-15. Stories: `laptop_refund`, `pehli_kamaai`. Builds: `engine/builds/*.html`.
Scorers compared: backend `app/services/microtag_engine.py` (v2 path), AlphaEngine `alpha_engine` 0.2.0
(engine version 2.0, `run_pipeline`), the repo's `engine/tools/score.py`, and an independent recompute
("spec") written from the story JSON for this check.

## How it was tested

- `engine/tools/verify/play.py` drives the real built HTML in headless Chromium (Playwright). It plays
  through the actual UI: walks, taps gates, opens panels, pays, and picks options, then saves the
  export (events, ledger, final state, ending).
- Per story: 14 coverage runs (picks the least-used option each time, opens panels at random), 2
  scripted "careful" runs (reads every panel), and 1 targeted run to reach the missing ending/option.
  17 runs per story, 34 total. Avatar alternates male/female.
- `engine/tools/verify/analyze.py` checks each run, rebuilds the evidence as a backend catalogue
  folder and as an AlphaEngine catalogue CSV, and scores every run with all four scorers.

## 1. Is every decision captured? Yes.

| | Laptop Fund | Pehli Kamaai |
|---|---|---|
| Runs finished (no stuck state, no JS errors) | 17/17 | 17/17 |
| Decision scenes shown | 221 | 235 |
| `option_chosen` recorded | 221 | 235 |
| Choices made without being shown first | 0 | 0 |
| Option ids not in the story | 0 | 0 |
| `client_seq` gaps / duplicate `event_id` | 0 / 0 | 0 / 0 |
| Events exported | 1,663 | 1,813 |

Every `option_chosen` is preceded by a `choice_presented` that lists it in `options_rendered`, so
exposure (what the player could have picked) is captured too, not only the pick.

## 2. Is each sim correct? Money yes; two content issues in Laptop Fund.

Money checks per run: start balance + ledger = final balance, never negative, one `payment_confirmed`
per debit with the same amount, one `money_received` per credit, and `run_completed.ending` matches the
story's ending rules. All 34 runs passed (105 + 135 payments, 68 + 27 credits).

Coverage:

| | Laptop Fund | Pehli Kamaai |
|---|---|---|
| Options played at least once | 39 / 40 | 45 / 45 |
| Endings reached | 4 / 4 | 3 / 3 |

Content issues (product decisions, not engine bugs):

1. **`s11.buy_pot` can never appear.** It needs `pot >= 30000`, but the pot is only ever set to
   ₹20,000 (`s1.fund_pot`) and nothing adds to it. The best pot saver always sees `buy_mix`.
   Fix: make the laptop ₹20,000, or let a later scene top up the pot, or delete `buy_pot`.
2. **The best ending punishes a "good" choice.** `bought_with_cushion` needs ₹2,000 left after paying
   ₹10,000 from balance. A player who makes every top-scored choice books the train ticket
   (`s10.tr_book`, scored as good planning) and ends `bought_tight` with ₹820. Only skipping the ticket
   (`tr_later`) reaches the cushion (verified: ₹2,620). Decide whether that's intended.

Validator warnings, unchanged: unscored options (`s2.tut_yes/no`, `s4.con_have`, `s11.buy_done`,
Pehli `s5.gig_*`); SALESMAN / SHOPKEEPER speak but aren't in the cast list.

## 3. Are the micro-tags right? Choice evidence: yes. Panel evidence: no scorer gets it fully right.

All 18 tags each story uses exist in AlphaEngine's `traits.yaml`. Both catalogues load without errors
(52 rows and 61 rows).

Agreement with the independent recompute, per tag per run (same net and same chances):

| Scorer | Choice-based tags | Panel-based tags (VE.terms, VE.investigate, VE.cost) |
|---|---|---|
| Backend `microtag_engine` | **473 / 473** | 33 / 102 |
| AlphaEngine `run_pipeline` | **473 / 473** | 86 / 102 |
| Repo `score.py` | 386 / 473 | 59 / 102 |

Why the panel tags differ:

- **Backend**: it has no input for panels. Its `any_inspect_tap_logged` / `no_inspect_tap_yet`
  conditions check the chosen options against the hard-coded Ghar Wapsi sets (`_INSPECT_OPTIONS`),
  so for any new story "read the terms" is never credited and "didn't read" is always charged.
- **AlphaEngine**: scores panels per scene, which is right, but its vocabulary only knows `inspect`,
  `terms` and `ask*`. Laptop `s7` has two panels (`emi`, `history`); opening either one credits both.
- **`score.py`**: counts a chance only when the chosen option carries that tag. Both backend engines
  count every on-screen option that could score it. So its chances are lower, and its percentages
  differ even when the nets agree.

### The finding that matters most

In both stories **only VE ever has enough evidence for a trait score** (5+ chances across 2+ tags):
17 of 17 runs for VE, 0 for PL, IC, RJ, FT and AD (their maximum is 2 to 4 chances). So the one trait a
player would see is the one that depends on panels, which is where the scorers disagree.

Example, Pehli run 11: the backend says VE **33.3 (low)**, AlphaEngine says VE **75.0 (strong)**.
Of the 34 VE scores, the backend and AlphaEngine give a band with a different meaning 33 times. Only
once do they agree (low / needs_work). Part of that is the panel issue. Part is that they use different band scales:

- backend: strong / steady / developing / low (≥65 / 50 / 35)
- AlphaEngine: strong / mixed / needs_work (≥65 / 40)

## 4. Event contract vs AlphaEngine

Raw events: **0 of 3,476 pass** AlphaEngine's `Event` model. Every event fails on:

- `source`: we send `webgame`; allowed values are real / synthetic / test.
- `venue`: we send `web`; allowed values are app / campus / ...

Also, 13 of our event types (14 in Pehli) aren't in its allowlist (`run_started`, `choice_presented`,
`option_chosen`, `money_received`, `run_completed`, ...).

Through the adapter in `analyze.py`, **1,601 of 1,601** mapped events pass and score:

| Our event | AlphaEngine event |
|---|---|
| `run_started` | `attempt_started` |
| `choice_presented` | `scene_rendered` |
| `option_chosen` | `choice_committed` |
| `payment_declined` | `payment_failed` |
| `money_received` | `money_path_updated` |
| `episode_reflection` | `self_report_answered` |
| `run_completed` | `attempt_completed` |

UI-only events have no AlphaEngine type and are dropped by the adapter:

- `scene_entered`
- `morning_check`
- `scheduled_event`
- `object_inspected`
- `avatar_chosen`
- `episode_started`
- `tag_observed`

## Computed tags

`FT.adherence`, `FT.rule` and `AD.learning` are scored as plain choice evidence in our stories. In
AlphaEngine they are "computed" tags with Ghar-Wapsi-specific rules, and the pipeline still accepted
our rows. Before going live, decide whether new stories may score them directly.

## What to fix, in order

1. Emit AlphaEngine event names and `source`/`venue` values in `runtime.js` (or keep the adapter as
   the ingest step). Small change, and it unblocks real ingestion.
2. Give panels a real condition in both engines (`panel_opened:<id>` instead of Ghar Wapsi option
   sets). Until then, VE from panels is unreliable in the backend.
3. Add 2 to 4 more scored decisions per trait per story, or every trait except VE stays at "not
   enough evidence".
4. Pick one band scale. Make `score.py` count chances the same way the engines do.
5. Laptop Fund content: `buy_pot`, and the ticket-vs-cushion ending.

## Re-running

```bash
pip install playwright && python -m playwright install chromium
python3 engine/tools/build.py laptop_refund
python3 engine/tools/verify/play.py engine/builds/laptop_refund.html engine/reports/verification/runs/laptop_refund 14 1
../alphape-backend-master/venv/bin/python engine/tools/verify/analyze.py laptop_refund
```

Outputs per story in `engine/reports/verification/<story>/`:

- `runs.csv`: per-run capture and money checks
- `traits_by_scorer.csv`: each trait from all four scorers
- `option_coverage.csv`
- `report.json`: everything
- `alpha_catalogue.csv` and `backend_catalog/`: the generated catalogues
