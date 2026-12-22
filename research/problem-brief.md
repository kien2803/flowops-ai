# Problem Brief — FLOWOPS AI (Smart Queue Simulator)

- **Stage:** Stage A — Problem Brief (`[dreamer:problem-brief]`)
- **Project:** FLOWOPS AI — Smart Queue Simulator (`prj_mxy6ps4t067db74c3c94`)
- **Owner:** Product Strategist (`agent:research`)
- **Status:** Draft — pending human review gate (not approved)
- **Date:** 2026-12-22
- **Template note (Observation):** `templates/problem-brief.md` is not present in the bound repository (`kien2803/flowops-ai`); this brief follows the full Problem Strategist specification (narrow user segment, job & workflow, painful step & consequence, existing alternatives, evidence register, one-sentence problem statement, validation hypotheses & low-cost test plan, KPI alignment, and reasons not to solve).

---

## 1. One-Sentence Problem Statement

**Branch operations managers at small walk-in retail bank and credit-union branches (2–3 teller/service counters, 8–15 seat lobby) cannot reliably predict when peak-hour walk-in arrivals will saturate counters and overflow their finite waiting area—forcing them to choose between unquantified customer walk-outs (balking) and costly overstaffing using static spreadsheet averages that ignore queue variance and lobby capacity.**

---

## 2. Target User Segment (Narrow)

- **Primary Persona:** Branch Operations Manager / Assistant Branch Manager at a small-footprint walk-in retail bank or credit-union branch.
- **Facility Profile (matched to FLOWOPS AI topology):**
  - 1 main entrance, 1 single-line FIFO waiting area with a hard physical capacity of ~8–15 seated/standing customers, 1–3 active teller/service counters (`MAX_COUNTERS = 3` in `src/sim/types.ts`), and 1 exit.
  - Mix of routine walk-in transactions (cash deposits/withdrawals, account inquiries, card/PIN issues) with typical service times of ~1–5 minutes and predictable but bursty daily/weekly surges (lunch hour, Friday afternoons, payday/bill-due dates).
- **Who This Is NOT For (Explicit Exclusions):**
  - Enterprise multi-branch call centers or mega-branches (10+ counters, complex multi-skill routing, enterprise WFM suites already deployed).
  - Appointment-only clinics or salons with negligible walk-in variance.
  - High-volume retail supermarkets with 10+ parallel checkout lanes and self-checkout bays.

---

## 3. Job-to-Be-Done & Current Workflow

**Core Job:** Before a peak shift or weekly roster lock, decide how many counters (1, 2, or 3) to staff, whether lobby overflow will trigger walk-outs, and whether opening an extra counter or trimming service duration justifies the labor cost.

**Current Workflow (Assumption — not yet verified via live manager interviews):**
1. **Review past volume:** Manager checks last week's teller transaction totals or ticket-machine daily summaries (or relies on memory of busy shifts).
2. **Estimate staffing with averages or gut feel:** Manager divides expected hourly arrivals by average service time (or uses a basic Excel/Erlang-C sheet) to pick 1, 2, or 3 open counters for peak windows.
3. **Run the shift reactively:** When a random arrival burst hits during lunch/payday, the lobby fills up; walk-in customers see a full waiting area and leave (balk) or complain.
4. **Ad-hoc fire-fighting:** Manager pulls a back-office/universal banker onto Counter 3 *after* the queue is already backed up, or leaves Counter 3 open all afternoon when demand drops (idle labor).
5. **Post-shift blind spot:** Walk-outs at the door are rarely logged by teller systems or ticket kiosks (interval-censored/unobserved balking), so the manager lacks concrete evidence to justify roster changes to regional leadership.

---

## 4. Most Painful Step & Its Consequence

- **Most Painful Step:** **Pre-shift capacity and counter-allocation decision under finite waiting-room constraints (Step 2 → Step 3 transition).** Specifically, translating noisy walk-in arrival rates and service times into a defensible counter plan (1 vs. 2 vs. 3 counters) before peak congestion hits.
- **Why Averages Fail Here:**
  - Simple average-rate math (`arrivals / service_rate`) ignores stochastic clustering and the nonlinear wait-time spike as counter utilization approaches 85%–100%.
  - Standard Erlang C (`M/M/c`) spreadsheet calculators assume an **infinite waiting room and zero abandonment**, and mathematically break down when offered load meets or exceeds server capacity (\(\rho \ge 1\)).
- **Measurable Operational Consequences:**
  - **Understaffing / full lobby:** Wait times spike past customer patience thresholds (~15 minutes for a majority of U.S. consumers in vendor survey data), triggering balking/defection and lost transactions/deposits—often invisible in standard teller logs.
  - **Overstaffing:** Keeping a 3rd counter open during low-utilization periods (<35% utilization) wastes skilled staff hours that could be spent on higher-margin advisory, loan processing, or back-office tasks.
  - **Lack of evidence for leadership:** Without a reproducible baseline-vs-optimized comparison, branch managers cannot quantify expected wait-time reduction or abandonment savings when requesting a shift overlap or process change.

---

## 5. Existing Alternatives & Gaps

| Alternative | Representative Tools | How Managers Use It Today | Key Limitation for a 1–3 Counter Branch Manager |
| --- | --- | --- | --- |
| **Gut feel & static spreadsheets** | Excel, Google Sheets, free Erlang-C web calculators (e.g., Birbal AI, Vizitor, Julian Sterling template) | Plug in hourly arrivals and average handle time to estimate counters needed. | **Verified Fact:** Erlang C assumes unlimited queue capacity and zero abandonment; fails when \(\rho \ge 1\) and cannot model finite-lobby balking or visual zone bottlenecks. |
| **Live Queue Management Systems (QMS)** | Waitwhile, Qminder, QLess, Qmatic, Skiplino | Manage live check-in, virtual waitlists, SMS alerts, and post-hoc dashboards. | **Verified Fact / Observation:** Built for *live queue execution*, not pre-shift what-if discrete-event simulation; mid-tier/enterprise pricing (e.g., Qminder Business at $869/mo; QLess/Qmatic quote-based with hardware/rollout). |
| **Enterprise Discrete-Event Simulation (DES)** | AnyLogic, Arena, Simul8 | Industrial engineers build custom stochastic models of operations. | **Verified Fact:** Steep modeling skill requirement and enterprise cost (AnyLogic Professional third-party ref ~$18,990/seat; Simul8 & Arena commercial tiers quote-based; Arena listed from $1,280 flat rate on Capterra). Inaccessible to a non-technical branch manager for a 2-minute pre-shift check. |
| **Do nothing / reactive staffing** | Pulling a back-office staffer when the lobby looks full | React only once customers visibly crowd the lobby. | **Assumption:** Always lags the arrival burst; creates invisible door-balking and staff context-switching friction. |

---

## 6. Evidence Register

> **Evidence Standard:** No customer interviews have been conducted yet; zero fabricated interview quotes or synthetic customer metrics appear below. External vendor surveys are explicitly flagged as medium/low confidence where vendor bias applies.

| ID | Label | Claim | Source | Date | Confidence |
| --- | --- | --- | --- | --- | --- |
| E1 | **Verified Fact** | In a Waitwhile online survey of 1,202 U.S. consumers (aged 18+, SurveyMonkey), nearly 75% reported sometimes leaving a physical line before their turn, and 70% reported a maximum physical wait tolerance of 15 minutes. *(Note: vendor-sponsored survey.)* | [Waitwhile Consumer Survey 2022](https://waitwhile.com/blog/consumer-survey-waiting-in-line/) | 2022-06-28 | Medium |
| E2 | **Verified Fact** | In Waitwhile's 2025 State of Waiting in Line survey of 1,000 U.S. consumers, 75% reported willingness to wait 15 minutes (down from 81% in 2024), 84% said they avoid a business if they anticipate a wait, and 39% switch to a competitor or abandon purchase when faced with a physical line. *(Note: vendor-sponsored survey.)* | [Waitwhile 2025 Report Summary](https://waitwhile.com/blog/the-state-of-waiting-in-line-2025-retail-as-epicenter-of-global-waiting-crisis/) | 2026-06-10 | Medium |
| E3 | **Verified Fact** | Abandonment data collected by ticket queues (used in banks and public/private service centers) is interval-censored, making predicting customer abandonments for workforce planning a documented operational challenge. | [Naval Research Logistics, DOI 10.1002/nav.21816](https://doi.org/10.1002/nav.21816) | 2018-09-01 | High |
| E4 | **Verified Fact** | Observational timing across 20 retail bank branches in Mombasa County measured average teller service rates between 0.3 and 1.3 customers/min (0.8–3.3 min/customer; mean 1.3 min/customer), with 19 of 20 branches operating multi-channel queues. | [University of Nairobi Repository](https://erepository.uonbi.ac.ke/handle/11295/60399) | Undated (repo record) | Medium |
| E5 | **Verified Fact** | Standard Erlang C (`M/M/c`) calculators used in staffing spreadsheets assume an unlimited queue and infinitely patient customers (no blocking, no abandonment) and require \(\rho < 1\) for steady-state stability. | [From Erlang to Excel Whitepaper](https://ccplanning.net/downloads/erlang-to-excel-whitepaper.pdf); [Birbal AI](https://birbalai.com/tools/queue-calculator); [Vizitor](https://www.vizitorapp.com/tools/queue-wait-time-calculator/) | Checked 2026-12-22 | High |
| E6 | **Verified Fact** | Finite-capacity `M/M/c/K` models capture physical waiting-room bounds where arrivals finding \(K\) customers present are rejected (balked), remaining mathematically bounded even when \(\lambda > c\mu\). | [Computational Mindset — M/M/c/K](https://computationalmindset.com/en/mathematics/queue-simulation-mmck-algorithm.html) | Checked 2026-12-22 | High |
| E7 | **Verified Fact** | Commercial DES tools are quote-based or high-cost for small branch managers: AnyLogic Professional is quote-based (third-party ref ~$18,990/seat; free Personal Learning Edition is non-commercial/capped), Simul8 plans are quote-based, and Arena starts at $1,280 flat rate (Capterra) with enterprise tiers quote-based. | [Edutrion DES Guide 2026](https://www.edutrion.com/blog/best-discrete-event-simulation-software); [Capterra Arena](https://www.capterra.com/p/144460/Arena/); [Simul8 Pricing](https://www.simul8.com/software/pricing) | 2026-11-25 to 2026-12-05 | High |
| E8 | **Verified Fact** | Leading QMS platforms focus on live virtual waitlists/check-in and dashboards rather than pre-shift what-if simulation, with commercial pricing such as Qminder Business at $869/mo ($9,468/yr) and custom enterprise quotes for QLess and Qmatic. | [StackBriefly QMS 2026](https://stackbriefly.com/blog/queue-management-software-2026-waitwhile-qminder-qless-qmatic-skiplino); [Jonot Comparison](https://jonot.io/compare/) | 2026-10 to 2026-11 | High |
| E9 | **Observation** | The existing FLOWOPS AI MVP (`kien2803/flowops-ai`) implements a deterministic `M/M/c/K` discrete-event simulator (`src/sim/engine.ts`, `MAX_COUNTERS = 3`), zone bottleneck scoring (`src/sim/bottleneck.ts`), and rule-based recommendations (`HIGH_UTIL = 0.85`, `LOW_UTIL = 0.35`, `HIGH_ABANDON = 0.10` in `src/sim/recommend.ts`) with baseline-vs-optimized KPI comparison (`README.md`). | Repository inspection (`kien2803/flowops-ai` @ `c2f8e20`) | 2026-12-22 | High |
| E10 | **Observation** | The current MVP assumes stationary Poisson arrivals, single-class exponential service durations, identical counters, and balking-only abandonment (no reneging after joining the queue). Real branches experience non-stationary peak waves, heterogeneous transaction types, and mid-queue reneging. | Code inspection (`src/sim/engine.ts`, `src/sim/types.ts`) | 2026-12-22 | High |
| E11 | **Assumption** | Small branch managers (1–3 counters) have enough discretion over counter activation or shift overlaps to act on a simulation recommendation within the same week. | Unverified — requires discovery interviews | 2026-12-22 | Low |
| E12 | **Assumption** | Branch managers can supply reasonably accurate inputs (`arrivalRate`, `serviceDuration`, `capacity`) from teller logs or a 30-minute manual observation without needing automatic sensor/POS integration first. | Unverified — requires discovery interviews | 2026-12-22 | Low |
| E13 | **Unknown** | Actual willingness-to-pay (WTP) and budget authority of a single-branch or regional manager for a standalone simulation tool vs. expecting it bundled inside an existing QMS or WFM platform. | No primary data yet | 2026-12-22 | Unknown |
| E14 | **Unknown** | Whether visual floor-plan playback + baseline-vs-optimized KPI diffs change staffing decisions more effectively than a plain numeric table for non-technical managers. | No usability test data yet | 2026-12-22 | Unknown |

---

## 7. KPI Alignment (Problem → Existing FLOWOPS AI Model)

| Operational Question | Mapped `Kpis` Field (`src/sim/types.ts`) | Current Recommender Trigger (`src/sim/recommend.ts`) | Problem-Fit Gap to Watch |
| --- | --- | --- | --- |
| Are counters the bottleneck? | `utilization`, `counterUtilization`, `avgWaitMin`, `p95WaitMin` | `utilization >= 0.85` → `open-counter` (if `< 3`) or `faster-service` (-15%) | Stationary arrival rate may understate short 30-min lunch spikes. |
| Are we losing walk-in customers at the door? | `abandoned`, `abandonmentRate`, `queueFullFraction`, `maxQueueLen` | `abandonmentRate >= 0.10` or (`queueFullFraction > 0.20` and `utilization >= 0.85`) → `expand-capacity` | Models balking when full, not reneging after waiting >15 min. |
| Are we overstaffed during off-peak hours? | `utilization`, `throughputPerHour`, `counterServed` | `0 < utilization <= 0.35` and `activeCounters > 1` → `idle-counter` | Does not yet convert idle counter-hours into dollar labor savings. |

---

## 8. Validation Hypotheses & Low-Cost Test Plan

All three hypotheses are **unverified** and must be tested before committing to major new product scope.

### Hypothesis 1 — Pain & Decision Frequency
- **Statement:** At least 6 of 10 interviewed managers of 2–3 counter walk-in service centers (retail bank/credit-union branches or comparable walk-in service desks) experience lobby overflow or staffing-vs-wait-time trade-offs at least weekly and currently rely on gut feel or static spreadsheets (not simulation).
- **Low-Cost Test (5 days, $0 spend):** Conduct 10 structured 15-minute discovery calls with branch managers / assistant managers (sourced via LinkedIn, local credit unions, or warm intros).
- **Specific Questions:**
  1. "Walk me through the last time your waiting area filled up—how did you find out, and what did you change?"
  2. "How do you decide today whether to keep 2 vs. 3 counters open for a Friday lunch rush?"
  3. "Do you know how many walk-in customers left without being served last week? How would you measure that?"
  4. "What tool or spreadsheet do you open when planning next week's counter coverage?"
- **Success Signal:** \(\ge 6/10\) report weekly queue/staffing pain, lack visibility into door-balking, and use gut feel or static averages.
- **Disconfirmation Signal:** \(\le 3/10\) report regular overflow or most already have automated corporate WFM schedules they cannot override.

### Hypothesis 2 — Usability & Input Feasibility of the MVP
- **Statement:** Given the existing FLOWOPS AI MVP (`arrivalRate`, `serviceDuration`, `activeCounters`, `capacity`, `duration`), at least 7 of 10 managers can configure a realistic peak-hour scenario for their branch in under 3 minutes and understand the bottleneck ranking and baseline-vs-optimized recommendation without hand-holding.
- **Low-Cost Test (3 days, $0 spend):** Moderated 10-minute task-based usability test using the live local/deployed FLOWOPS AI MVP (`npm run dev` / static build) with the same 10 managers.
- **Specific Questions / Tasks:**
  1. *Task:* "Set up your busiest 2-hour window in this simulator using numbers you know from your branch."
  2. *Observe:* Which input do they stall on (e.g., `arrivalRate` per minute vs. per hour)?
  3. *Question:* "Looking at the recommended change and the baseline-vs-optimized delta, what decision—if any—would you take to your next shift or regional manager?"
- **Success Signal:** \(\ge 7/10\) complete setup in <3 minutes, correctly interpret `p95WaitMin` / `abandonmentRate` / `utilization`, and identify at least one concrete staffing or layout action they would test.
- **Disconfirmation Signal:** Managers cannot estimate arrival/service rates without POS/ticket data, or dismiss the output because homogeneous Poisson arrivals / 3-counter cap / no reneging feel too unrealistic for their branch.

### Hypothesis 3 — Actionability & Willingness to Adopt
- **Statement:** At least 4 of 10 managers will commit to a concrete next step—either sharing one week of anonymized arrival/service counts to calibrate a real shift scenario or piloting a baseline-vs-optimized roster tweak for one peak window.
- **Low-Cost Test (1 week, $0 spend):** End each usability session with a non-monetary commitment ask (no hypothetical "would you pay?" questions).
- **Specific Questions:**
  1. "Can you export or jot down 1 peak day's hourly customer counts so we can run your actual peak wave and send you a 1-page staffing comparison?"
  2. "If you needed budget approval for a tool like this, whose budget would it come from, and what existing tool would it replace or sit alongside?"
- **Success Signal:** \(\ge 4/10\) provide real branch data or schedule a follow-up pilot review within 7 days.
- **Disconfirmation Signal:** Zero managers share data or all cite "corporate HQ sets our roster; I can't change counter hours."

---

## 9. Reasons This Problem May Not Be Worth Solving (Kill Criteria)

1. **No Local Decision Authority:** Many retail bank branches operate under rigid corporate WFM schedules where branch managers cannot add a counter, alter shift overlaps, or expand lobby seating—making a branch-level simulator interesting but unactionable.
2. **Data Entry Friction Without Integration:** If managers do not know their arrival rate or average service duration offhand, manual slider tuning becomes guesswork ("garbage in, garbage out"), while building POS/QMS integrations blows past lightweight MVP economics.
3. **Model Fidelity Gap:** FLOWOPS AI's current `M/M/c/K` engine assumes stationary arrivals, single-class exponential service, identical counters, and balking-only abandonment. If real branch pain is dominated by *time-varying peak waves*, *complex multi-skill transactions* (e.g., teller vs. loan officer), or *mid-queue reneging*, a simple 3-counter homogeneous simulator may not earn manager trust.
4. **Feature, Not a Standalone Product:** Existing QMS vendors (Waitwhile, Qminder, QLess, Qmatic) already own the live arrival and service-time telemetry. Adding a "what-if staffing simulator" is a natural feature for an incumbent QMS/WFM platform, leaving little room for a standalone tool without a strong wedge.
5. **Thin Willingness to Pay at the Small-Branch Tier:** Small 1–3 counter sites often have tight software budgets and already tolerate free Erlang-C web calculators or rough rules of thumb unless labor savings or prevented walk-outs are proven in hard currency.
