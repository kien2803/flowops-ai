# Solution Concept — FLOWOPS AI (Smart Queue Simulator)

- **Stage:** Stage B — Solution Concept (`[dreamer:solution-concept]`)
- **Project:** FLOWOPS AI — Smart Queue Simulator (`prj_mxy6ps4t067db74c3c94`)
- **Owner:** Innovation Researcher (`agent:innovator`)
- **Status:** Draft — pending human review gate (not approved)
- **Date:** 2026-12-23
- **Upstream Input Cited:** `research/problem-brief.md` (Stage A — Problem Brief, currently open in PR #3 on branch `devin/1797955133-stage-a-problem-brief`; treated as upstream input, not yet human-approved).
- **Template Note (Observation):** `templates/solution-concept.md` is not present in the bound repository (`kien2803/flowops-ai` @ `c2f8e20`). This document follows the full Innovation Researcher specification: product thesis, three materially different concepts compared on six criteria, one recommendation with rejected alternatives, explicit AI-vs-deterministic split, organizer API/model fit table using only verified capabilities, cited competitor comparison, defensible differentiation claim, testable demo scenario with reproducible simulator outputs, fallback concept, and epistemic evidence register.

---

## 1. Product Thesis

**Problem Grounding (from Stage A `research/problem-brief.md`):** Branch operations managers at small walk-in retail bank and credit-union branches (1 entrance, 1 finite FIFO waiting area of 8–15 seats, 1–3 service counters, 1 exit) cannot reliably predict when peak-hour walk-in bursts will saturate counters and overflow their lobby, because static averages and Erlang-C spreadsheets ignore stochastic clustering and finite waiting-room balking.

**Differentiated Product Thesis:** Build **FLOWOPS AI as a Simulation-Grounded Operations Copilot** — a zero-integration, browser-based decision workbench where a deterministic `M/M/c/K` discrete-event simulator (`src/sim/engine.ts`) is the **sole source of truth for all KPIs and floor-plan behavior**, while a constrained AI layer translates plain-language branch scenarios and physical constraints into validated simulation configurations, evaluates counterfactual interventions via deterministic re-simulation, and generates an executive-ready, evidence-cited staffing brief comparing baseline vs. optimized outcomes.

**Current Codebase Reality (Observation):** The existing MVP (`kien2803/flowops-ai` @ `c2f8e20`) already implements the deterministic `M/M/c/K` engine (`src/sim/engine.ts`, `MAX_COUNTERS = 3`), zone bottleneck scoring (`src/sim/bottleneck.ts`), and an interactive floor plan + KPI comparison UI (`src/App.tsx`, `src/components/*`). However, the panel currently labeled `"AI recommendations"` (`src/components/ComparisonPanel.tsx`) is 100% deterministic rule-based (`src/sim/recommend.ts`: `HIGH_UTIL = 0.85`, `LOW_UTIL = 0.35`, `HIGH_ABANDON = 0.10`) with **no LLM or ML API integrated**. Furthermore, `optimizedConfig()` blindly folds all triggered rules together — which under severe overload (`DEFAULT_CONFIG`: `arrivalRate=2.0`, `serviceDuration=4.0`, `activeCounters=2`, `capacity=10`, `duration=240`, `seed=42`) actually *increases* `avgWaitMin` from `18.7 min` to `21.8 min` because expanding capacity from 10 to 20 traps more customers in queue when offered load (\(\rho = 2.67\)) exceeds 3 counters. This thesis resolves both gaps without bloating scope.

---

## 2. Three Materially Different Solution Concepts Compared

| Dimension | Concept 1: Simulation-Grounded AI Operations Copilot *(Recommended)* | Concept 2: Live CV / Telemetry Digital Twin *(Rejected)* | Concept 3: Autonomous Multi-Branch RL Roster Optimizer *(Rejected)* |
| --- | --- | --- | --- |
| **Core Mechanism** | Plain-language scenario & constraint intake → deterministic `M/M/c/K` simulation & counterfactual grid evaluation → AI-synthesized, KPI-cited staffing brief + floor-plan replay. | Live CCTV/people-counter or QMS/POS webhook ingestion → real-time lobby occupancy detection & ML arrival forecasting → live teller-dispatch alerts. | Historical branch transaction logs → RL/ML policy trained to auto-generate weekly multi-branch shift schedules without interactive floor-plan simulation. |
| **User Value** | **High (Hypothesis):** Solves the exact pre-shift decision step in <3 min with zero IT rollout; quantifies invisible door-balking and respects real constraints (e.g., "cannot expand lobby walls"). | **Medium–High (Assumption):** Solves real-time reaction during shifts, but fails small branches due to hardware, privacy, and IT procurement barriers. | **Low–Medium (Assumption):** Useful only to corporate WFM teams with multi-year datasets; unactionable for a single branch manager lacking HQ scheduling authority. |
| **Novelty** | **High:** Pairs deterministic finite-capacity DES with constraint-aware AI scenario translation & counterfactual critique — "no hallucinated math" AI for small branches. | **Low:** Replicates existing enterprise QMS + smart-camera products (Wavetec, Qmatic, Qminder). | **Medium:** RL/ML workforce optimization is well-trodden in enterprise WFM; black-box schedules are poorly trusted by frontline managers. |
| **AI Necessity** | **Targeted & Justified:** AI is strictly used where natural language, constraint parsing, and managerial synthesis add value; deterministic engine owns all numbers. | **High (CV/Forecasting):** Requires computer vision and time-series ML, which cannot be reliably built or validated within hackathon MVP constraints. | **High (Core Engine):** Entire value depends on ML/RL accuracy, which fails without real historical training data (none exists in this project). |
| **Demo Clarity** | **Very High (Verified base):** Instant, reproducible before/after floor-plan playback + exact baseline-vs-optimized KPI delta table + readable brief in a single browser tab. | **Low:** Requires live or faked camera/sensor streams; easily reads as smoke-and-mirrors in a hackathon jury demo. | **Low:** Outputs a static shift table with no visual queue proof; judges cannot easily verify *why* a schedule is better. |
| **Feasibility (MVP)** | **High (Verified):** Builds directly on the working TypeScript/React simulator (`src/sim/*`, 9/9 unit tests passing); requires only a thin structured-output LLM wrapper + counterfactual evaluator. | **Very Low:** Requires hardware/camera integration, PII/video compliance, backend streaming infra, and calibration datasets. | **Low:** No historical branch dataset exists; training & validating an RL roster policy is out of scope for a solo hackathon MVP. |
| **Primary Risk** | **Input accuracy & model fidelity:** Manual rate estimates may be noisy; stationary Poisson / balking-only model may miss peak waves or mid-queue reneging (Stage A Kill Criteria #2 & #3). | **Procurement & scope blow-up:** IT/privacy blockers kill small-branch adoption; directly collides with incumbent QMS vendors (Stage A Kill Criterion #4). | **Cold-start & trust gap:** Zero training data, opaque recommendations, and mismatch with branch-level decision authority (Stage A Kill Criterion #1). |

---

## 3. Recommendation & Rejected Alternatives

### Recommended Concept: **Concept 1 — Simulation-Grounded AI Operations Copilot**
- **Why it wins:**
  1. **Direct problem-solution fit:** Targets the exact most painful step from Stage A (`research/problem-brief.md` §4): pre-shift counter and capacity allocation under finite waiting-room bounds, without requiring IT integration or live sensors.
  2. **Honest, auditable AI:** Every KPI, bottleneck score, and baseline-vs-optimized delta comes from deterministic `simulate()` runs — zero LLM-hallucinated math.
  3. **Fixes a verified flaw in the current rule engine:** Instead of blindly applying all rules in `optimizedConfig()`, the copilot evaluates candidate interventions *individually and in combination* under user-stated constraints (e.g., "cannot expand waiting area") and explains trade-offs (e.g., why expanding seats without adding throughput worsens wait time).
  4. **Fastest path to a credible demo:** Reuses 100% of the existing Vite/React/TypeScript simulator and floor plan (`src/sim/*`, `src/components/*`).

### Rejected Alternatives (and Why We Do Not Merge Them)
- **Rejected — Concept 2 (Live CV / Telemetry Digital Twin):** Rejected because small 1–3 counter branches will not install cameras or integrate core banking POS systems to test a pre-shift staffing question. Merging live telemetry into Concept 1 would bloat the MVP with backend ingestion, privacy/compliance risk, and fragile demo mocks.
- **Rejected — Concept 3 (Autonomous Multi-Branch RL Roster Optimizer):** Rejected because there is no historical training dataset, black-box RL schedules lack explainability for frontline managers, and multi-branch roster automation targets enterprise HQ WFM buyers rather than our narrow Stage A persona.

---

## 4. AI-vs-Deterministic Split

**Core Architectural Invariant:** *The AI layer never computes, estimates, or modifies KPI numbers. All quantitative metrics, bottleneck scores, and baseline-vs-optimized deltas must be produced by the deterministic simulator (`src/sim/engine.ts`).*

| Product Step | Owner | Mechanism / Module | Why This Split & Guardrail |
| --- | --- | --- | --- |
| **1. Natural-language scenario & constraint intake** *(e.g., "Friday lunch rush, ~42 walk-ins/hr, 3.5 min service, 2 tellers, 10 chairs, can't add chairs")* | **AI (LLM)** | Structured JSON extraction → validated `SimConfig` + `ConstraintSet` (`canAddCounter`, `canExpandCapacity`, `maxServiceSpeedupPct`, `waitSlaMin`) | **AI justified:** Managers think in hourly branch descriptions ("42/hr", "10 chairs"), not `arrivalRate: 0.7 cust/min`. **Guardrail:** Strict schema & range clamping (`Controls.tsx` bounds); user sees and confirms parsed sliders before/after run. |
| **2. Discrete-event queue simulation** | **Deterministic** | `simulate(config)` in `src/sim/engine.ts` (`mulberry32` seeded PRNG, `M/M/c/K` FIFO event loop) | **Must stay deterministic:** Guarantees reproducible math (`same seed + config → identical result`, verified by `src/sim/sim.test.ts`). *Note (Observation):* Separating arrival and service RNG streams is recommended in architecture so baseline vs. optimized share identical customer arrivals. |
| **3. Zone bottleneck scoring & ranking** | **Deterministic** | `detectBottleneck(result)` in `src/sim/bottleneck.ts` | **Must stay deterministic:** Transparent 0..1 congestion scores for `entrance`, `waitingArea`, and `counters` with exact KPI evidence strings. |
| **4. Candidate intervention generation & counterfactual search** | **Deterministic** | Constrained candidate generator over `activeCounters ∈ [1..3]`, `capacity`, and `serviceDuration` (filtered by `ConstraintSet`), each evaluated via `simulate()` | **Must stay deterministic:** Eliminates blind rule-folding bugs (like `DEFAULT_CONFIG` worsening `avgWaitMin`) and guarantees every candidate's KPIs are measured, not guessed. |
| **5. Recommendation ranking & operational narrative brief** | **AI (LLM)** | Grounded synthesis over the deterministic baseline KPIs, bottleneck report, and evaluated counterfactual table → plain-English action plan, trade-off warning, and assumption caveats | **AI justified:** Translates raw metrics (`p95WaitMin`, `queueFullFraction`, `abandonmentRate`) into a manager-ready decision brief (e.g., "Open Counter 3 for the 12:00–14:00 rush; do not expand lobby seating"). **Guardrail:** Prompt cites only verified JSON fields; post-check rejects any output that omits or alters measured KPIs. |
| **6. Interactive floor-plan playback & KPI delta table** | **Deterministic** | `FloorPlan.tsx`, `AnalyticsPanel.tsx`, `ComparisonPanel.tsx` | **Must stay deterministic:** Visual replay and green/red KPI deltas must reflect exact simulation events. |

---

## 5. Organizer API & Model Fit Table

> **Evidence Standard (Strict):** No hackathon organizer API catalog, sponsor endpoint list, or provisioned model credentials exist in `kien2803/flowops-ai` or in the Stage B task context. Per evidence standards, **no external endpoints or model capabilities are invented below** — all external organizer API bindings are explicitly marked **Unknown** until confirmed by the Founder/organizer.

| Product Function | Required Capability | Verified Local Module (In-Repo) | Organizer API / Model Fit | Verification Status & Gap |
| --- | --- | --- | --- | --- |
| **Queue simulation (`M/M/c/K`)** | Seeded discrete-event simulation & KPI calculation | `src/sim/engine.ts` (`simulate`, `computeKpis`), `src/sim/rng.ts` | Not needed (runs client-side in <5 ms) | **Verified (local repo @ `c2f8e20`)** |
| **Zone bottleneck detection** | Deterministic scoring & ranking across entrance, waiting area, counters | `src/sim/bottleneck.ts` (`detectBottleneck`) | Not needed (local) | **Verified (local repo @ `c2f8e20`)** |
| **Rule-based / grid counterfactual evaluation** | Generate & simulate constrained candidate `SimConfig`s | `src/sim/recommend.ts` (`recommend`, `optimizedConfig` — extendable to constrained grid) | Not needed (local) | **Verified (local repo @ `c2f8e20`)** |
| **Scenario & constraint parsing (NL → JSON)** | LLM with structured JSON output / schema enforcement (`SimConfig` + `ConstraintSet`), low latency (<3 s) | None yet | **Unknown — no organizer LLM API or model catalog supplied in repo/context** | **Unknown (Gap):** Founder/organizer must supply approved LLM provider, model ID, endpoint, and key/rate-limit policy before implementation. |
| **Grounded operational brief synthesis** | LLM text generation grounded strictly in simulation JSON outputs (baseline, bottleneck, counterfactuals) | None yet (currently static strings in `src/sim/recommend.ts`) | **Unknown — no organizer LLM API or model catalog supplied in repo/context** | **Unknown (Gap):** Same organizer LLM contract as above; falls back cleanly to deterministic template brief if unavailable (see §9). |
| **Interactive floor-plan & KPI comparison UI** | Browser rendering, sliders, comparison table | `src/App.tsx`, `src/components/{Controls,FloorPlan,AnalyticsPanel,ComparisonPanel}.tsx` | Not needed (local React/Vite app) | **Verified (local repo @ `c2f8e20`)** |

---

## 6. Competitor Comparison (Cited Sources)

| Competitor / Category | Primary Job | Pre-Shift What-If DES? | AI Decision / Brief Layer? | Finite Lobby Capacity / Balking? | Pricing / Access (Cited) | Key Gap vs. FLOWOPS AI (Concept 1) |
| --- | --- | --- | --- | --- | --- | --- |
| **Wavetec Spectra 2.0 + Nexia Consultant** | Enterprise QMS, AI traffic forecasting, Inflow Simulation, and AI decision intelligence | **Yes** (`Inflow Simulation` tests counters, staffing, routing, waiting-area capacity) | **Yes** (`Nexia Consultant` drafts decision briefs connected to core banking/CRM/ERP) | **Yes** (waiting-area capacity configured in Inflow Simulation) | **Unknown / Enterprise quote** (not publicly listed; enterprise multi-branch suite) | Built for large enterprise branch networks integrated with core banking/CRM/ERP; inaccessible for a solo small-branch manager wanting a 2-minute zero-integration check. |
| **Qminder** | Live visitor check-in, virtual waitlist, SMS, staff/location analytics | **No** (live execution & historical reports) | **No** (standard analytics/alerts) | **No** (live queue management, not pre-shift DES) | **Business: $869/mo ($9,468/yr); Premium: $1,149/mo ($12,588/yr); Enterprise: custom** (`qminder.com/pricing/`) | High recurring cost and focused on live queue execution rather than pre-shift counterfactual simulation. |
| **Waitwhile** | Live virtual waitlist, bookings, customer messaging | **No** (live waitlist/bookings) | **Partial / Unknown** (wait-time estimates; no pre-shift DES documented) | **No** | **Free (50 visits/mo); Starter from $31/mo annual (250 visits/mo); Business from $55/mo** (`toolverly.com`) | Metered live waitlist tool; does not simulate finite-lobby bottlenecks or baseline-vs-optimized counter staffing. |
| **Qmatic (Experience Cloud)** | Enterprise blended appointment + walk-in customer journey orchestration | **No** (live journey orchestration & reporting) | **Unknown** | **No** (live orchestration) | **Enterprise quote** (SaaS or on-prem + certified hardware, `toolverly.com`) | Heavyweight enterprise deployment with hardware/integration scope. |
| **Enterprise DES (AnyLogic, Arena, Simul8)** | General-purpose stochastic discrete-event modeling | **Yes** (full custom DES) | **No** (analyst-built models) | **Yes** (custom-built) | **AnyLogic Pro ~$18,990/seat ref; Arena from $1,280 flat rate; Simul8 quote-based** (Stage A E7) | Requires industrial engineering expertise and high license cost; unusable by a non-technical branch manager. |
| **Static Erlang-C Calculators (Excel, Birbal AI, Vizitor)** | Quick staffing headcount estimate | **No** (analytical steady-state formula only) | **No** | **No** (assumes infinite queue, 0 abandonment, requires \(\rho < 1\)) | **Free** (Stage A E5) | Mathematically breaks during peak overload (\(\rho \ge 1\)), ignores door-balking, and offers no floor-plan or counterfactual trade-off analysis. |
| **FLOWOPS AI — Concept 1 *(Proposed)*** | Pre-shift 1–3 counter bottleneck & staffing copilot for small walk-in branches | **Yes** (deterministic `M/M/c/K` in browser) | **Yes** (constrained NL→config & KPI-grounded brief) | **Yes** (finite `capacity`, `abandoned`, `queueFullFraction`) | **Lightweight web MVP** (pricing TBD; WTP is Unknown per Stage A E13) | Narrower topology (`MAX_COUNTERS = 3`, single-class FIFO, no live QMS telemetry); intentional wedge, not an enterprise suite. |

**Honest Statement on Research Completeness:** Competitor capabilities and pricing above are grounded in publicly accessible vendor pages and 2026 third-party comparisons (see Evidence Register §10). However, **Wavetec Spectra 2.0 / Nexia Consultant pricing**, **Qmatic Experience Cloud pricing**, and **Waitwhile's internal AI roadmap** are not publicly disclosed and remain **Unknown**. No hands-on product trials of Wavetec Spectra 2.0 or Qminder were conducted.

---

## 7. Defensible Differentiation Claim

- **Verified Foundation:** Unlike free Erlang-C spreadsheets (which break at \(\rho \ge 1\) and assume infinite waiting rooms) and live QMS suites like Qminder/Waitwhile (which manage active lines at $55–$1,149+/mo without pre-shift DES), FLOWOPS AI already runs a reproducible, client-side finite-capacity `M/M/c/K` discrete-event simulator (`src/sim/engine.ts`) with zone bottleneck scoring and visual floor-plan playback in under a second with zero IT integration.
- **Differentiated Wedge vs. Wavetec Spectra 2.0 / Enterprise DES (Hypothesis):** Wavetec Spectra 2.0 + Nexia Consultant prove market demand for pairing customer-flow simulation with AI decision briefs, but target enterprise networks requiring core-banking/CRM/ERP integration. FLOWOPS AI's defensible wedge is **consumer-simple, zero-integration, auditably grounded simulation AI for small 1–3 counter branches**: every AI recommendation is backed by an immediately inspectable counterfactual simulation run and visual floor-plan diff — eliminating both the "spreadsheet blind spot" and "LLM math hallucination."
- **What Remains Unproven (Hypothesis / Unknown):** Whether small-branch managers value a standalone pre-shift copilot enough to adopt or pay for it (Stage A E11–E14), and whether stationary single-class `M/M/c/K` fidelity is sufficient without time-varying peak waves or mid-queue reneging.

---

## 8. Testable Demo Scenario (Reproducible End-to-End)

All baseline and optimized numbers below were **directly measured** by executing the existing `src/sim/engine.ts`, `src/sim/bottleneck.ts`, and `src/sim/recommend.ts` (`kien2803/flowops-ai` @ `c2f8e20`, `vitest run`: 9/9 tests passing).

### Primary Demo Scenario: **Friday Lunch Rush at a 2-Counter Credit Union Branch**

1. **Manager Prompt (AI Intake Step — or Manual Slider Setup in Fallback Mode):**
   > *"Friday lunch rush for 2 hours (120 min). We get about 42 walk-in customers per hour (0.7/min), each taking ~3.5 min. We have 2 counters open and 10 lobby chairs. Check if we're losing customers and what changes fix it."*
2. **Expected Parsed `SimConfig` (Deterministic Validation):**
   - `arrivalRate = 0.7` cust/min, `serviceDuration = 3.5` min, `activeCounters = 2`, `capacity = 10` places, `duration = 120` min, `seed = 42`
   - Offered load \(\rho = (0.7 \times 3.5) / 2 = 1.225 > 1\) (Erlang-C spreadsheets fail here).
3. **Measured Deterministic Baseline Output (`simulate(cfg)`):**
   - **Top Bottleneck (`detectBottleneck`):** `Counters` (score `0.957`; utilization `95.7%` across 2 counters: C1 `97.4%`, C2 `94.0%`).
   - **KPIs:** `arrived = 93`, `served = 67`, `abandoned = 14` (`15.1%` balked at the door), `avgWaitMin = 11.5 min`, `p95WaitMin = 21.1 min` (exceeds 15-min consumer patience threshold from Stage A E1/E2), `avgQueueLen = 6.9`, `maxQueueLen = 10`, `queueFullFraction = 21.0%`, `throughputPerHour = 33.5/hr`.
4. **Measured Deterministic Optimized Output (`open-counter` → 3 counters + `expand-capacity` → 17 places, `seed = 42`):**
   - **KPIs:** `arrived = 95`, `served = 91`, `abandoned = 0` (`0.0%`), `avgWaitMin = 3.5 min` (**−8.0 min / −70%**), `p95WaitMin = 10.6 min` (**−10.5 min / −50%**, now under 15 min), `avgQueueLen = 2.7`, `queueFullFraction = 0.0%`, `utilization = 86.0%`, `throughputPerHour = 45.5/hr` (**+12.0/hr / +35.8%**).
5. **Constraint-Aware AI Copilot Check (What Differentiates Concept 1 from Naive Rule-Folding):**
   - If the manager adds constraint *"cannot expand lobby chairs (`capacity = 10` fixed)"*, the copilot suppresses `expand-capacity`, evaluates `activeCounters = 3, capacity = 10` deterministically, and explains the exact remaining trade-off rather than suggesting an impossible renovation.
6. **Secondary Contrast Scenario (Overstaffing Check — Measured):**
   - Config: `arrivalRate = 0.2`, `serviceDuration = 3.0`, `activeCounters = 3`, `capacity = 10`, `duration = 120`, `seed = 42`.
   - Baseline: `utilization = 18.4%`, `avgWaitMin = 0.1 min`, `abandoned = 0` → triggers `idle-counter` ("Close counter 3").
   - Optimized (`activeCounters = 2`): `utilization = 26.7%`, `avgWaitMin = 0.1 min`, `p95WaitMin = 0.3 min`, `abandoned = 0`, `throughputPerHour = 14.0/hr` (unchanged) — proving Counter 3 can be redeployed with zero customer impact.
7. **Pass/Fail Acceptance Assertions for the Live Demo:**
   - **Determinism:** Re-running with `seed = 42` reproduces identical KPIs to 0.1 precision.
   - **Grounding:** Every number cited in the AI brief matches the deterministic `SimResult.kpis` JSON within rounding (`±0.1`).
   - **Constraint adherence:** With `canExpandCapacity = false`, no recommended candidate modifies `capacity`.
   - **Trade-off detection:** On `DEFAULT_CONFIG` (`arrivalRate = 2.0`, `serviceDuration = 4.0`, `activeCounters = 2`, `capacity = 10`), the copilot explicitly flags that `expand-capacity` raises `avgWaitMin` (`18.7 → 21.8 min`) under sustained overload (\(\rho = 2.67\)).

---

## 9. Fallback Concept (Zero-API / Offline Hackathon Safety Net)

If no organizer LLM API is provisioned, credentials fail, or latency/rate limits disrupt the live demo, FLOWOPS AI degrades with **zero loss of core quantitative proof** to:

**Fallback: Deterministic Guided What-If Workbench**
- **Intake:** 3 one-click preset branch scenarios (*Friday Lunch Rush*, *Severe Payday Overload*, *Quiet Tuesday Morning*) + existing interactive sliders (`Controls.tsx`) + simple toggle checkboxes for constraints (*"Lobby capacity fixed"*, *"Max 3 counters"*).
- **Engine:** Same deterministic `src/sim/engine.ts` + `detectBottleneck()` + deterministic multi-candidate counterfactual evaluator (testing each lever individually and combined, ranking by abandonment reduction + P95 wait reduction).
- **Output:** Structured templated operational brief populated strictly from `SimResult.kpis` + interactive floor-plan playback + baseline-vs-optimized KPI delta table.
- **Why this fallback works:** Preserves 100% of the visual demo clarity, measurable bottleneck evidence, and baseline-vs-optimized comparison completely offline in the browser.

---

## 10. Evidence & Epistemic Register

| ID | Label | Claim | Source | Date | Confidence |
| --- | --- | --- | --- | --- | --- |
| S1 | **Observation** | `kien2803/flowops-ai` @ `c2f8e20` implements deterministic `M/M/c/K` simulation (`src/sim/engine.ts`), zone bottleneck scoring (`src/sim/bottleneck.ts`), and rule-based recommendations (`src/sim/recommend.ts`) with 9/9 Vitest unit tests passing; no LLM API or external model SDK is present in `package.json` or `src/`. | Direct repository inspection & `vitest run` (`kien2803/flowops-ai` @ `c2f8e20`) | 2026-12-23 | High |
| S2 | **Observation** | On `DEFAULT_CONFIG` (`arrivalRate=2, serviceDuration=4, activeCounters=2, capacity=10, duration=240, seed=42`), `optimizedConfig()` folds `open-counter` + `expand-capacity`, reducing abandonment (`73.8% → 54.3%`) but increasing `avgWaitMin` (`18.7 → 21.8 min`). Also, shared RNG across arrivals and service causes minor arrival-count drift (`93` vs `95`) between baseline and optimized runs with the same seed. | Direct execution of `src/sim/{engine,bottleneck,recommend}.ts` | 2026-12-23 | High |
| S3 | **Observation** | On `PEAK_BRANCH_RUSH` (`arrivalRate=0.7, serviceDuration=3.5, activeCounters=2, capacity=10, duration=120, seed=42`), baseline hits `95.7%` utilization, `15.1%` abandonment (`14` balked), `11.5 min` avg wait, `21.1 min` p95 wait; optimized (`3` counters, `17` capacity) achieves `0.0%` abandonment, `3.5 min` avg wait, `10.6 min` p95 wait, `45.5/hr` throughput. | Direct execution of `src/sim/{engine,bottleneck,recommend}.ts` | 2026-12-23 | High |
| S4 | **Verified Fact** | Wavetec Spectra 2.0 combines Live Branch Summary, Branch Waiting Dashboard, AI Traffic Forecasting, and Inflow Simulation (configuring waiting-area capacity, active positions, arrival demand, service times, and routing to test changes before deployment). | [Wavetec Spectra 2.0 Announcement](https://www.wavetec.com/news/spectra-2-ai-forecasting-simulation-queuing/) | 2026-08-17 | High |
| S5 | **Verified Fact** | Wavetec Nexia Consultant is an enterprise AI decision-intelligence layer that takes plain-language objectives, drafts decision briefs, queries core banking/CRM/ERP/HIS systems, and runs Wavetec's forecasting and simulation engines to output evidence-backed recommendations. | [Wavetec Nexia Consultant Blog](https://www.wavetec.com/blog/nexia-consultant-ai-decision-intelligence-customer-flow/) | 2026-09-28 | High |
| S6 | **Verified Fact** | Qminder pricing lists Business at $869/mo ($9,468/yr, 25 users, unlimited locations/visitors) and Premium at $1,149/mo ($12,588/yr, 50 users, API/webhooks, SAML SSO), focused on check-in, virtual waitlists, and service analytics. | [Qminder Pricing Page](https://www.qminder.com/pricing/) | Checked 2026-12-23 | High |
| S7 | **Verified Fact** | Waitwhile offers Free (1 location, 50 monthly visits), Starter from $31/mo billed annually (tier 1: 1 location, 250 visits/mo), and Business from $55/mo; Qmatic Experience Cloud is delivered as SaaS or on-premises with quote-based scoped proposals and optional certified hardware. | [Toolverly QMS Comparison 2026](https://toolverly.com/blog/customer-queue-management-software) | 2026-12-11 | Medium |
| S8 | **Verified Fact** | Commercial DES tools (AnyLogic, Arena, Simul8) and free Erlang-C spreadsheets leave a gap between high-cost analyst modeling and oversimplified infinite-queue formulas. | Upstream Stage A `research/problem-brief.md` (E5, E6, E7) | 2026-12-22 | High |
| S9 | **Hypothesis** | Small 1–3 counter branch managers will prefer a zero-integration, plain-language simulation copilot over spreadsheets and can supply usable peak-hour inputs in <3 minutes. | Unverified — depends on Stage A Validation Plan (H1–H3) | 2026-12-23 | Low |
| S10 | **Assumption** | A structured-output LLM API (with latency <3 s and JSON schema adherence) will be available if the Founder approves wiring live AI into Stage C/D; otherwise the deterministic fallback (§9) will be used. | Architectural assumption | 2026-12-23 | Low |
| S11 | **Unknown** | Organizer-provided APIs, sponsor model endpoints, rate limits, and budget constraints for this hackathon are not documented in the repository or task prompt. | Repository & prompt inspection | 2026-12-23 | Unknown |
| S12 | **Unknown** | Public pricing for Wavetec Spectra 2.0 / Nexia Consultant and Qmatic Experience Cloud, and actual small-branch willingness-to-pay for FLOWOPS AI. | Public web search & Stage A E13 | 2026-12-23 | Unknown |
