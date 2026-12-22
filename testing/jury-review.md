# Jury Review — FLOWOPS AI (Smart Queue Simulator)

- **Stage:** Stage E — Jury Review (`[dreamer:jury-review]`)
- **Project:** FLOWOPS AI — Smart Queue Simulator (`prj_mxy6ps4t067db74c3c94`)
- **Reviewer:** Critic / Jury Reviewer (`agent:evaluator`)
- **Status:** Draft — pending human review gate (not approved)
- **Date:** 2026-12-23
- **Repository Baseline Inspected (Observation):** `kien2803/flowops-ai` @ `c2f8e20` (Vite 5.4 + React 18.3 + TypeScript 5.6 + Vitest 2.1). *Execution note:* `node_modules` is not installed in this fresh checkout (`vitest: not found`), so unit tests were not re-executed; all codebase findings below are verified from direct source-file inspection.
- **Upstream Deliverables Reviewed (Observation — All 4 Are Unmerged, Unapproved Draft PRs):**
  - Stage A: `research/problem-brief.md` (open PR #3, commit `92e4460`)
  - Stage B: `innovation/solution-concept.md` (open PR #4, commit `198e5d7`)
  - Stage C: `architecture/solution-architecture.md` (open PR #5, commit `2095083`)
  - Stage D: `implementation/mvp-build-plan.md` (open PR #6, commit `317d93d`)
- **Template Note (Observation):** `templates/jury-review.md` is not present in `kien2803/flowops-ai` @ `c2f8e20` (none of the `templates/*.md` files exist in the repo). This review follows the complete Critic / Jury Reviewer specification: 1–5 rubric scoring with evidence, unsupported claims & missing evidence register, user/problem & AI-necessity & competitor challenges, MVP/security/demo audit, top 3 highest-risk weaknesses, prioritized Must-Fix / Should-Fix / Defer list, and minimum evidence required to raise each weak score.

---

## 1. Executive Verdict (Skeptical Juror & Early-Customer Stance)

**Verdict: Conditional Hold — Not Ready for Competition Submission or Customer Pilot.**
**Composite Rubric Average: 2.6 / 5.0 (across 7 criteria).**

**Why a skeptical juror pushes back:**
The team has produced disciplined, unusually self-aware planning documents (Stages A–D) on top of a clean deterministic TypeScript `M/M/c/K` prototype (`src/sim/engine.ts`). However, **as a competition entry and early-customer product, FLOWOPS AI currently fails two load-bearing tests**:
1. **Zero real AI exists in the shipped code, and the proposed AI layer is not proven necessary.** `main` (`c2f8e20`) mislabels four hardcoded `if`-statements (`src/sim/recommend.ts`) as `"AI recommendations"` (`src/components/ComparisonPanel.tsx:36`), no LLM provider or organizer API is verified or provisioned (Stage C Decision `D1` is completely open), and Stage D's own offline fallback delivers 100% of the quantitative value without an LLM.
2. **Zero primary customer validation exists, while the core simulation model contradicts its own headline evidence.** Stage A cites a 15-minute customer wait-tolerance threshold (`E1`/`E2`, both vendor-sponsored Waitwhile surveys) to justify the problem, yet `src/sim/engine.ts` models **balking only** (leaving when the room is full) and **never models mid-queue reneging** (leaving after waiting >15 minutes) or non-stationary lunch-rush arrival waves. Meanwhile, none of Stages A–D are merged or implemented yet, leaving `main` with a broken `optimizedConfig()` that **worsens average wait time (`18.7 → 21.8 min`)** on the app's own `DEFAULT_CONFIG` — plus multiple unspotted UI/math bugs in `FloorPlan.tsx`, `ComparisonPanel.tsx`, `engine.ts`, and `bottleneck.ts`.

---

## 2. Competition Rubric Scorecard (1–5 Scale)

> **Scale:** `1 = Unacceptable / Contradicted`, `2 = Weak / Major Gaps`, `3 = Plausible / Unproven`, `4 = Strong / Evidence-Backed`, `5 = Exceptional / Validated`.

| # | Criterion | Score (1–5) | Core Evidence & Skeptical Critique |
| --- | --- | :---: | --- |
| **1** | **User & Problem Specificity** | **2 / 5** | **Observation:** Stage A narrows to 2–3 counter retail bank/credit-union branch managers (`research/problem-brief.md` §2). **Weakness:** Zero customer interviews conducted (`E11–E14` all Low/Unknown). Pain relies on two vendor-sponsored Waitwhile consumer surveys (`E1`, `E2`) and one undated Mombasa County bank timing study (`E4`). Stage A's own Kill Criterion #1 (bank branch managers often cannot override corporate WFM rosters) is completely untested. |
| **2** | **AI Necessity & Organizer API Fit** | **2 / 5** | **Observation:** Current repo has **zero** AI/LLM code (`package.json` has only `react`, `react-dom`; `ComparisonPanel.tsx:36` labels deterministic rules `"AI recommendations"`). Stage B–D propose an LLM only for NL→JSON intake and narrative brief formatting, while admitting **zero** organizer/sponsor APIs, model IDs, or keys are verified (`S11`, `A9`, `B8` all `Unknown`). Because Stage D's offline fallback (3 presets + sliders + template brief) delivers 100% of the quantitative proof, a juror will ask: *"Why is this an AI product instead of a queue calculator?"* |
| **3** | **Differentiation vs. Known Alternatives** | **2 / 5** | **Observation:** Stage B honestly surfaces **Wavetec Spectra 2.0 + Nexia Consultant** (`S4`, `S5`), which *already* combines inflow simulation (waiting-area capacity, counters, arrival demand) with an AI decision-brief layer. FLOWOPS AI's claimed wedge ("zero-integration consumer-simple tool for 1–3 counter branches") is a **Hypothesis** (`S9`), not proven differentiation. On the low end, stationary `M/M/c/K` math is textbook and replicable in free web calculators without proving why visual playback changes manager decisions (`E14` Unknown). |
| **4** | **Solution & Math / Architecture Rigor** | **3 / 5** | **Observation:** The "AI never computes KPIs" invariant (Stage C §1) and proposed CRN RNG split (`S2`) + constrained counterfactual search (`S3`) are architecturally sound. **Weakness:** Stationary Poisson arrivals + single-class exponential service + balking-only abandonment omits the three realities that break real branch planning (peak-hour arrival waves, mid-queue reneging after 15 min, heterogeneous transaction durations) and omits labor-cost `$` trade-offs. Direct code inspection also revealed **3 unflagged engine/detector flaws** (see §4). |
| **5** | **MVP Scope & Buildability** | **3 / 5** | **Observation:** Stage D breaks work into 6 clean vertical slices (`S1–S6`) with self-contained prompts and zero new npm packages for `S1–S4`. **Weakness:** All 4 upstream docs are unmerged drafts (PRs #3–#6) and **zero slices have been implemented on `main` (`c2f8e20`)**. Worse, Stage B §2 & §7 promise *"before/after floor-plan playback"* and *"visual floor-plan diff"*, yet `App.tsx:36` only renders baseline `<FloorPlan>` and **none of Stage D's slices `S1–S6` add an optimized floor-plan view or before/after toggle**. |
| **6** | **Failure Handling, Privacy, Security & Abuse** | **3 / 5** | **Observation:** Zero-PII aggregate inputs, server-side `AI_API_KEY` isolation, `3,500 ms` timeout, and offline fallback are well specified in Stage C §7. **Weakness (3 concrete design holes):** (a) `verifyGrounding()` (`S6`) only checks structured `citedKpis` numbers and naive keyword matching on `primaryAction` — it **does not validate numbers embedded in free-text `headline` or `rationale`**, allowing prose hallucination to pass; (b) in-memory per-IP rate limiting (`S5`) **breaks on serverless cold starts / multi-instance deployments** (contradicting Decision `D2 = Option A`); (c) `bottleneck.ts:60` divides by `config.duration` without a zero guard (`NaN/hr`). |
| **7** | **Demo Reliability & Visual Clarity** | **3 / 5** | **Observation:** Deterministic client-side React/SVG execution gives fast, repeatable offline demos once `S1–S4` are built. **Weakness (3 verified bugs in current UI):** (a) Stage D §7.2 demo script tells the presenter to point to *"red door-balking events"*, but `FloorPlan.tsx:32` assigns abandoned customers `cls: 'leaving'` which `src/styles.css:103` renders as **grey (`#7d8aa8`)** flying across the entire floor from Entrance to Exit — visually indistinguishable from served customers exiting; (b) `ComparisonPanel.tsx:21` hardcodes `lowerIsBetter: true` for `Utilization`, so closing an idle counter on *Quiet Tuesday Morning* (`18.4% → 26.7%`) renders **red (`worse`)** during the overstaffing demo; (c) `FloorPlan.tsx:137` renders 1 waiting slot even when `capacity === 0`. |

---

## 3. Deep-Dive Challenges (Juror & Skeptical Customer Lens)

### 3.1 User & Problem Specificity Challenge
- **Verified Fact:** Stage A cites Waitwhile consumer surveys (`E1`, `E2`) showing ~70–75% of U.S. consumers report a ~15-minute physical wait tolerance.
- **Observation:** Both `E1` and `E2` are **vendor-sponsored surveys** from a queue-management vendor (Waitwhile), not independent branch-operations studies. Meanwhile, `E4` (Mombasa County bank timing study) is an undated repository record from a single geography.
- **Skeptical Customer Pushback:** *"I manage a 3-teller credit union branch. Corporate HQ already gives me my weekly FTE budget, and I don't know my exact `arrivalRate` in customers/minute — my Friday rush ramps up from 11:45 to 13:15 and dies by 14:00, and half my line is 12-minute account disputes while the other half is 90-second cash deposits. Why would I trust a flat-rate 2-hour average simulator?"*
- **Gap:** Stage A explicitly lists this risk (Kill Criteria #1, #2, #3), yet Stages B–D lock stationary `M/M/c/K` (`D4 = A`) and manual rate entry without testing whether even 1 real branch manager finds the outputs credible.

### 3.2 AI Necessity & Organizer API Fit Challenge
- **Observation (`src/components/ComparisonPanel.tsx:36` & `src/sim/recommend.ts`):** The live repo currently claims `"AI recommendations"` above four static threshold checks (`HIGH_UTIL = 0.85`, `LOW_UTIL = 0.35`, `HIGH_ABANDON = 0.10`). Presenting this to a technical jury as "AI-powered" without fixing the label or shipping real AI is an immediate credibility penalty (**AI-washing**).
- **Observation (Stage B §5, Stage C §6, Stage D §6.2):** Every external AI dependency (`AI_API_KEY`, `AI_PROVIDER_BASE_URL`, `AI_MODEL_ID`, organizer API catalog) is `Unknown`.
- **Skeptical Juror Pushback:** *"Your own Stage D plan proves the entire quantitative engine, presets, constraints, counterfactual search, and brief work 100% offline with zero AI. What genuinely hard problem does the LLM solve that 3 presets and 6 sliders don't already solve faster and more deterministically?"*
- **Gap:** If AI is kept for the competition, it must either (a) be wired to a **verified** provider/model with measured golden-prompt accuracy (`G1–G10`) and demonstrate a scenario a preset cannot handle (e.g., messy multi-constraint natural-language intake + executive trade-off synthesis), OR (b) the product must drop the "AI-powered" claim and compete honestly as a deterministic decision simulator.

### 3.3 Differentiation vs. Known Alternatives Challenge
- **Verified Fact (Stage B `S4`, `S5`):** Wavetec Spectra 2.0 + Nexia Consultant already offers inflow simulation (waiting-area capacity, counters, arrival demand) paired with AI decision briefs.
- **Observation:** Stage B argues FLOWOPS AI wins via "zero-integration, consumer-simple UX for small 1–3 counter branches."
- **Skeptical Juror Pushback:** *"Zero-integration is also your biggest weakness — without POS/ticket telemetry, managers have to guess inputs ('garbage in, garbage out'). And if a small branch already uses Waitwhile ($31–$55/mo) or Qminder, what stops Waitwhile from adding a 1-page 'what-if staffing' tab on top of real historical arrival data?"*
- **Gap:** No defensible moat is shown beyond simplicity and a hackathon-grade prototype. Even a lightweight CSV/paste-hourly-counts import (so managers don't guess `cust/min`) is absent from `S1–S6`.

---

## 4. Verified Codebase & Architecture Defects Missed by Stages A–D

Direct inspection of `kien2803/flowops-ai` @ `c2f8e20` surfaced **six concrete defects** not caught in Stages A–D:

| # | Label | File / Location | Defect Description | Impact on Jury Demo / Accuracy |
| --- | --- | --- | --- | --- |
| **C1** | **Observation** | `src/App.tsx:36` vs. Stage B §2/§7 & Stage D `S1–S6` | **Missing before/after floor-plan comparison:** `App.tsx` renders only baseline `<FloorPlan>`. Stage B claims *"before/after floor-plan playback"* and *"visual floor-plan diff"*, but Stage D never adds a baseline/optimized floor-plan toggle or split view. | Direct contradiction between pitch and built product. |
| **C2** | **Observation** | `src/components/FloorPlan.tsx:32` & `src/styles.css:103` vs. Stage D §7.2 | **False demo script claim & broken balking visual:** Abandoned customers get `cls: 'leaving'` (grey `#7d8aa8`, identical to served exits) and animate all the way across the floor from Entrance to Exit instead of turning away in red at the door. | Presenter script says *"red door-balking events"* while the screen shows grey dots crossing the lobby. |
| **C3** | **Observation** | `src/components/ComparisonPanel.tsx:21` | **Inverted utilization color coding on overstaffing:** `ROWS` hardcodes `lowerIsBetter: true` for `Utilization`. On *Quiet Tuesday Morning*, closing Counter 3 raises utilization from `18.4%` to `26.7%`, which renders **red (`worse`)** even though it is the intended efficiency win. | Visually contradicts the overstaffing demo step (`2:15–2:45`). |
| **C4** | **Observation** | `src/sim/engine.ts:82` & `src/sim/bottleneck.ts:67-74` | **First-free counter assignment bias:** `busyUntil.findIndex((u) => u <= clock)` always routes arrivals to Counter 0 first, inflating Counter 1's utilization relative to Counters 2–3 under light/moderate load and making `busiestCounter` artificially report Counter 1. | Misleads users into thinking identical counters have imbalanced load. |
| **C5** | **Observation** | `src/sim/bottleneck.ts:60` | **Unguarded division by zero:** `(kpis.arrived / (config.duration / 60)).toFixed(1)` yields `NaN/hr` when `config.duration === 0`, contradicting `README.md` and Stage C §7.1 zero-guard claims. | Edge-case bug if `detectBottleneck()` is called with `duration === 0`. |
| **C6** | **Observation** | `src/sim/engine.ts:52` & `src/components/FloorPlan.tsx:137` | **Minor horizon & visual edge cases:** (a) `busyTime` excludes active in-service time `[serviceStart, duration]` at horizon (documented in `README.md`, but biases utilization downward on short horizons); (b) `Math.max(config.capacity, 1)` draws 1 waiting slot when `capacity === 0`. | Minor math/visual inaccuracies on edge configs. |

---

## 5. Unsupported Claims & Missing Evidence Register

| ID | Label | Claim Made in Upstream Docs | Source Location | Why It Is Unsupported / Missing Evidence |
| --- | --- | --- | --- | --- |
| **U1** | **Assumption** | Small branch managers (1–3 counters) have weekly staffing pain and local authority to open/close counters or shift overlaps. | Stage A §3, §4, `E11` | Zero manager interviews conducted; directly exposed to Stage A Kill Criterion #1 (corporate WFM lock-in). |
| **U2** | **Assumption** | Managers can supply accurate `arrivalRate` (cust/min), `serviceDuration`, and `capacity` in <3 minutes without POS/ticket data. | Stage A `E12`, Stage B `S9` | Zero usability tests conducted; manual estimation error ("garbage in, garbage out") unmeasured. |
| **U3** | **Unknown** | Small-branch willingness to pay (WTP) or budget ownership for a standalone pre-shift simulation tool. | Stage A `E13`, Stage B `S12` | No pricing test, no buyer interviews, no pilot commitments (`H3` untested). |
| **U4** | **Unknown** | Organizer/sponsor LLM API, verified model ID, endpoint, rate limits, and budget for `/api/ai/*`. | Stage B §5 (`S11`), Stage C §6 (`A9`), Stage D §6.2 (`B8`) | Not provided in repo or task context; entire live AI layer (`S5–S6`) is blocked on Decision `D1`. |
| **U5** | **Hypothesis** | Visual floor-plan playback + baseline-vs-optimized KPI diff changes staffing decisions more effectively than a numeric table. | Stage A `E14`, Stage B §7 | Unverified; and before/after floor-plan diff is not even planned in Stage D `S1–S6`. |
| **U6** | **Assumption** | Stationary Poisson arrivals and balking-only `M/M/c/K` (no peak waves, no mid-queue reneging) earn manager trust. | Stage A §9 #3, Stage C `D4` | Directly tensions with Stage A's own `E1`/`E2` (15-min wait tolerance → reneging) and lunch-rush wave reality. |
| **U7** | **Assumption** | `<= 12` synchronous `simulate()` runs complete in `<25 ms` at worst-case bounds (`arrivalRate: 10, duration: 720`). | Stage C `A6`, Stage D `B6` | Unbenchmarked estimate (`~7,200` arrivals × 12 = `~86,400` arrivals + `O(n)` `queue.shift()` and `customers.filter()` calls). |
| **U8** | **Observation (Contradicted)** | Live demo shows *"red door-balking events"* and *"before/after floor-plan playback"*. | Stage D §7.2, Stage B §2/§7 | Contradicted by `FloorPlan.tsx:32`, `styles.css:103` (grey `#7d8aa8` dots) and `App.tsx:36` (baseline-only floor plan). |
| **U9** | **Observation (Unverified Locally)** | 9/9 Vitest tests pass on `c2f8e20` and build succeeds. | Stage B `S1`, Stage C `A5`, Stage D `B4` | Cited from Stage B `S1`; not re-executed in Stage C, Stage D, or this Stage E session (`node_modules` absent in fresh clone). |

---

## 6. Top Three Highest-Risk Weaknesses

1. **Rank #1 (Existential — Product / AI Credibility): Unbuilt Plan + AI-Washing Exposure.**
   - *Evidence:* `main` (`c2f8e20`) has **zero** AI, mislabels deterministic rules as `"AI recommendations"`, and still ships the broken `optimizedConfig()` that increases `avgWaitMin` (`18.7 → 21.8 min`) on `DEFAULT_CONFIG`. All four upstream stages are unmerged drafts, and Decision `D1` (LLM provider/key) is still `Unknown`. Meanwhile, the offline fallback delivers 100% of the quantitative value, making the proposed LLM layer look bolted-on unless it proves clear value on messy multi-constraint intake and verified grounded briefs.
2. **Rank #2 (Market / Validation): Zero Primary Customer Evidence & Unresolved Kill Criteria.**
   - *Evidence:* Every user-side claim (`E11–E14`, `S9`, `H1–H3`) is unverified. The persona rests on vendor-sponsored consumer surveys (`E1`, `E2`) and an undated regional timing paper (`E4`). If small bank branch managers lack local roster authority (Kill Criterion #1) or cannot estimate `cust/min` without POS data (Kill Criterion #2), the product solves a problem the buyer cannot act on.
3. **Rank #3 (Model Fidelity & Demo Integrity): Balking-Only Model Mismatch + Unspotted UI/Grounding Bugs.**
   - *Evidence:* Real walk-in pain centers on lunch-rush arrival waves and customers **reneging** after waiting >15 min (`E1`/`E2`), neither of which `engine.ts` models. On top of that, `App.tsx` lacks a before/after floor-plan toggle, `FloorPlan.tsx` renders balking as grey dots crossing the lobby, `ComparisonPanel.tsx` colors efficient counter consolidation red, and Stage C/D's `verifyGrounding()` fails to check numbers in LLM prose (`headline`/`rationale`).

---

## 7. Prioritized Action List (Must-Fix / Should-Fix / Defer)

### Must-Fix (Blocking Demo & Jury Submission)
1. **Resolve Founder Decisions `D1–D3` and execute Slices `S1–S4` on `main`:** Merge or finalize PRs #3–#6, fix blind rule-folding via `evaluateCounterfactuals()` (`S3`), split arrival/service RNG streams (`S2`), and immediately replace the misleading `"AI recommendations"` heading (`ComparisonPanel.tsx:36`) with honest mode badges (`"Deterministic brief"` vs. `"AI-assisted, sim-verified"`).
2. **Fix the 3 verified UI/demo bugs before presenting:**
   - Add a **Baseline / Optimized toggle** on `FloorPlan.tsx` (so Stage B's *"before/after floor-plan playback"* claim is true).
   - Give abandoned customers a distinct `.dot.abandoned` red (`var(--bad)`) short door-turnaround animation at the Entrance (`FloorPlan.tsx:29-33`, `styles.css`), and render 0 slots when `capacity === 0`.
   - Fix `ComparisonPanel.tsx:21` so `Utilization` uses a target-band heuristic (e.g., `0.35–0.85` healthy; moving *into* band on `idle-counter` is green, not red).
3. **Either ship a verified live AI integration (`S5–S6`) with strengthened grounding OR drop "AI-powered" from the pitch:** If `D1 = A`, extend `verifyGrounding()` to extract and verify **all numeric tokens in `headline` and `rationale`** (not just `citedKpis[]`), and do not rely on in-memory rate limiting if deploying serverless (`D2 = A` — use platform/edge rate limits or KV). Run the `G1–G10` golden prompt suite and record pass rates.
4. **Run `npm ci && npm run typecheck && npm test && npm run build` and benchmark worst-case counterfactual latency (`arrivalRate: 10, duration: 720`):** Convert `A6`/`B6` from assumption to verified measurement.

### Should-Fix (High-Impact Credibility Upgrades)
5. **Run at least 3–5 rapid validation calls (condensed Stage A `H1–H2`):** Even 3 real walk-in branch/service-desk managers testing the live MVP for 10 minutes will replace `E11`/`E12` assumptions with real evidence (and confirm whether local staffing authority exists).
6. **Fix `src/sim/bottleneck.ts:60` zero-duration guard and `src/sim/engine.ts:82` counter-selection bias:** Guard `config.duration > 0` in `bottleneck.ts`, and select the longest-idle (or round-robin) free counter instead of `findIndex` so `busiestCounter` isn't artificially biased toward Counter 1.
7. **Support hourly input entry (`customers/hour`) alongside `cust/min` in `Controls.tsx`:** Managers think in *"42 customers/hour"*, not *"0.7 cust/min"* (Stage B §4 itself notes this) — adding an hourly display/toggle reduces manual input friction even in offline mode.

### Defer (Post-Hackathon / v2 — Only After `H1–H3` Validation)
8. **Non-stationary peak-wave arrival curves & mid-queue reneging (`patience` threshold):** High value for realism, but defer until usability tests (`H2`) confirm stationary `M/M/c/K` is a trust blocker (matches Decision `D4 = A`).
9. **CSV/paste hourly arrival-count importer & labor-cost (`$/hr`) translator:** Strongest v2 wedge against spreadsheets and Wavetec, but out of scope until MVP core ships.
10. **Multi-branch networks, `>3` counters, POS/QMS webhooks, auth, database, RL rostering:** Correctly excluded in Stage C §9 / Stage D §8.

---

## 8. Minimum Evidence Needed to Raise Each Weak Score

| Criterion | Current Score | Minimum Concrete Evidence Required to Reach `4 / 5` |
| --- | :---: | :--- |
| **1. User & Problem Specificity** | **2 / 5** | Notes from **>= 5 real walk-in branch / service-desk manager interviews** confirming: (a) weekly queue/staffing pain, (b) local authority to change counter staffing (`H1`), and (c) ability to supply scenario inputs in `<3 min` (`H2`). |
| **2. AI Necessity & API Fit** | **2 / 5** | **(a)** Founder Decision `D1` locked with a **verified** LLM provider/model ID; **(b)** working `/api/ai/*` proxy (`S5–S6`) with **>= 9/10 pass rate** on Golden Prompts `G1–G10`; **(c)** prose + `citedKpis` grounding check passing `100%` (zero hallucinated numbers); **OR** honest repositioning as a deterministic simulator if `D1 = B`. |
| **3. Differentiation vs. Alternatives** | **2 / 5** | Demonstrated workflow where a non-technical manager configures a constrained real-world branch scenario and chooses a different staffing action than an Erlang-C spreadsheet — backed by **>= 3 usability sessions** plus a concrete wedge (e.g., hourly count paste/import or constraint-aware trade-off proof) that free calculators lack. |
| **4. Solution & Architecture Rigor** | **3 / 5** | Slices `S1–S3` merged on `main` with `npm test` passing (including CRN parity, constraint enforcement, and `DEFAULT_CONFIG` trade-off warnings), `bottleneck.ts:60` zero-guard fixed, counter-selection bias fixed, and worst-case latency (`arrivalRate: 10, duration: 720`) benchmarked `<25 ms`. |
| **5. MVP Scope & Buildability** | **3 / 5** | Slices `S1–S4` implemented, merged, and verified via `npm run typecheck && npm test && npm run build`, including a **Baseline/Optimized toggle** on `FloorPlan.tsx` so shipped UI matches Stage B claims. |
| **6. Failure Handling, Privacy & Security** | **3 / 5** | `verifyGrounding()` extended to validate numeric tokens in `headline`/`rationale`; rate-limiting storage aligned with chosen hosting (`D2`, no broken in-memory limiter on serverless); automated tests (`server/ai-proxy.test.ts` + `src/ai/grounding.test.ts`) passing on `400/422/429/503/504` and prompt-injection cases `G8–G9`. |
| **7. Demo Reliability & Visual Clarity** | **3 / 5** | Fixed red door-balking animation at Entrance, fixed `Utilization` target-band coloring in `ComparisonPanel.tsx`, fixed `capacity === 0` slot rendering, and a timed `<3 min` dry-run recording/check covering all 3 presets plus live API-outage fallback. |

---

## 9. Reviewer Epistemic Register

| ID | Label | Statement | Source | Date |
| --- | --- | --- | --- | --- |
| **R1** | **Observation** | Upstream PRs #3 (`92e4460`), #4 (`198e5d7`), #5 (`2095083`), and #6 (`317d93d`) are open, unmerged drafts; `main` (`c2f8e20`) contains only the initial baseline simulator + README KPI docs (`#2`). | `git branch -a`, `gh pr list --state all`, `git show --stat` | 2026-12-23 |
| **R2** | **Observation** | `templates/jury-review.md` (and all other `templates/*.md`) do not exist in `kien2803/flowops-ai` @ `c2f8e20`. | Direct repository listing | 2026-12-23 |
| **R3** | **Observation** | Verified codebase defects on `c2f8e20`: baseline-only `<FloorPlan>` (`src/App.tsx:36`), grey cross-floor abandoned dots (`src/components/FloorPlan.tsx:32`, `src/styles.css:103`), hardcoded `lowerIsBetter: true` on `Utilization` (`src/components/ComparisonPanel.tsx:21`), `"AI recommendations"` heading over static rules (`src/components/ComparisonPanel.tsx:36`, `src/sim/recommend.ts`), first-free counter bias (`src/sim/engine.ts:82`), unguarded `config.duration === 0` division (`src/sim/bottleneck.ts:60`), and 1 slot rendered when `capacity === 0` (`src/components/FloorPlan.tsx:137`). | Direct source inspection (`kien2803/flowops-ai` @ `c2f8e20`) | 2026-12-23 |
| **R4** | **Observation** | `npm test` could not be re-executed in this fresh checkout because `node_modules` is not pre-installed (`vitest: not found`). No packages were installed and no source files were modified during this review. | Shell check (`vitest: not found`) | 2026-12-23 |
| **R5** | **Hypothesis** | Fixing the 3 UI bugs (`FloorPlan` toggle + red balking + `Utilization` coloring), merging `S1–S4`, and either wiring a verified grounded LLM (`S5–S6`) or dropping the "AI-powered" label will raise composite readiness from `2.6 / 5.0` to `>= 3.8 / 5.0` for a hackathon jury demo. | Reviewer synthesis (unverified until implemented & tested) | 2026-12-23 |
| **R6** | **Unknown** | Competition rubric weights, organizer API/model requirements, and Founder decisions `D1–D5`. | Not present in repository or task context | 2026-12-23 |
