
# Swiggy FlexiMess

> **Stop paying twice for dinner.**  
> A zero-hardware, opt-out meal flexibility layer built inside **Swiggy Student Rewards** that turns pre-declared skipped hostel mess meals into **Swiggy FlexiCredits**, cutting campus food waste while turning unprofitable flat promos into profitable, batched hostel deliveries.

**Competition:** Swiggy Food for Thought 2.0 *(70% Business Case · 30% Prototype Demo)*  
**Core Theme:** Driving Preference & Building Stickiness for India's College Students  
**Stack:** Zero-dependency HTML5 + CSS3 + Vanilla JS + Live SVG Charts *(runs offline in any browser)*

---

## Table of Contents
1. [At a Glance (The 30-Second Pitch)](#1-at-a-glance-the-30-second-pitch)
2. [Problem & Strategic Pivot](#2-problem--strategic-pivot)
3. [End-to-End Working Map](#3-end-to-end-working-map)
4. [System & Prototype Architecture](#4-system--prototype-architecture)
5. [Business Model & Unit Economics](#5-business-model--unit-economics)
6. [Fraud Defense & Risk Safeguards](#6-fraud-defense--risk-safeguards)
7. [Inside the Interactive Prototype](#7-inside-the-interactive-prototype)
8. [Repository Structure](#8-repository-structure)
9. [Quick Start (Run, Screenshot & Demo)](#9-quick-start-run-screenshot--demo)
10. [Phased Campus Rollout & Production Architecture](#10-phased-campus-rollout--production-architecture)

---

## 1. At a Glance (The 30-Second Pitch)

| Question | Answer |
| :--- | :--- |
| **Who is it for?** | Residential college hostel students, private PGs, mess caterers, and Swiggy. |
| **What problem does it solve?** | **The Double-Pay Penalty** : students pre-pay fixed mess fees yet skip meals regularly, while messes cook blindly and waste food. |
| **How does it work?** | Before the **4:00 PM cooking cutoff**, a student taps *Skip Dinner* in Swiggy. The mess cuts waste using the early headcount, and the student unlocks **₹40 FlexiCredit**. |
| **Why zero hardware?** | Uses a **15-second rotating dynamic QR** in the app (offline-ready TOTP token) running on any guard smartphone or tablet. |
| **Why does the mess say yes?** | Fixed costs stay **100% protected**, skips are capped at **6/month**, and the caterer keeps **+₹10 bonus margin** per early skip saved. |
| **Why does Swiggy win?** | **3×/day app habit loop**, 4-hour advance demand forecasting, **₹0 batched 8 PM drops**, and **+₹14 CM/order** (vs. `−₹23` cold promos). |

---

## 2. Problem & Strategic Pivot

FlexiMess is designed around real hostel mess economics rather than rigid traditional billing or pure pay-per-meal software:

| Dimension | Traditional Pay-Per-Meal Billing | **Swiggy FlexiMess (This Design)** |
| :--- | :--- | :--- |
| **Deployment Cost** | Extra hardware, wiring & IT setup | **Zero hardware** : dynamic in-app QR |
| **Caterer Economics** | Breaks fixed-cost & breakage revenue | **Protected** (fixed costs kept + 6 skips/mo cap) |
| **Food Waste** | No headcount signal before cooking | **Accurate headcount 4 hrs early** |
| **Swiggy Core Fit** | Isolated campus ERP/SaaS tool | **Direct Delivery + Group Order + Dineout engine** |
| **Time to Pilot** | 6-18 months university IT tender | **30-day pilot** (PGs or 1 volunteer block) |

### Ecosystem Fit (Multiplies Existing Swiggy Products)
- **Swiggy Student Rewards** : instant eligibility via existing verified College ID / `.edu` email.
- **Swiggy Group Ordering** : 4 roommates pool `4 × ₹40 = ₹160 off` one hostel dinner cart.
- **Swiggy Campus Streaks** : *Zero-Waste Streak* rewards campuses hitting food-saving milestones.
- **Swiggy Dineout** : unused weekday credits can be banked into a weekend *FlexiDine Pass*.

---

## 3. End-to-End Working Map

### A. 4-Stakeholder Value Flywheel

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#fff4e8",
    "primaryTextColor": "#202124",
    "primaryBorderColor": "#FC8019",
    "lineColor": "#FC8019",
    "secondaryColor": "#f4f5f7",
    "tertiaryColor": "#ffffff",
    "fontFamily": "Inter, Arial, sans-serif"
  },
  "flowchart": {
    "curve": "basis",
    "htmlLabels": true
  }
}}%%

flowchart LR
    S["Student (Hostel)"] -- "1. Opts out by 4 PM" --> SW["Swiggy FlexiMess"]
    SW -- "2. Live Headcount (-Waste)" --> M["Mess Caterer"]
    M -- "3. Variable Rebate (Rs 20)" --> SW
    SW -- "4. Rs 40 FlexiCredit (Co-Funded)" --> S
    S -- "5. Batched Order / Dineout" --> SW
    SW -- "6. Dish Insights + ESG Metrics" --> C["College Admin"]

    style S fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style SW fill:#FC8019,stroke:#e66b0a,color:#ffffff,stroke-width:2px
    style M fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style C fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px

    linkStyle default stroke:#FC8019,stroke-width:2px,color:#202124
```

### B. Daily Dinner Lifecycle (Timeline)

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#fff4e8",
    "primaryTextColor": "#202124",
    "primaryBorderColor": "#FC8019",
    "lineColor": "#FC8019",
    "actorBkg": "#fff4e8",
    "actorBorder": "#FC8019",
    "actorTextColor": "#202124",
    "actorLineColor": "#FC8019",
    "signalColor": "#FC8019",
    "signalTextColor": "#202124",
    "labelBoxBkgColor": "#fff4e8",
    "labelBoxBorderColor": "#FC8019",
    "labelTextColor": "#202124",
    "noteBkgColor": "#fff4e8",
    "noteBorderColor": "#FC8019",
    "noteTextColor": "#202124",
    "activationBkgColor": "#ffe0c2",
    "activationBorderColor": "#FC8019",
    "fontFamily": "Inter, Arial, sans-serif"
  }
}}%%

sequenceDiagram
    participant Student as Student App
    participant Engine as FlexiMess Core
    participant Staff as Mess Staff Scanner
    participant Swiggy as Swiggy Fulfillment

    Note over Student,Swiggy: Before 4:00 PM Cutoff
    Student->>Engine: Checks tonight's menu & taps "Skip Dinner"
    Engine-->>Student: Credits +₹40 FlexiCredit (48h expiry)
    Engine-->>Student: Flips Dynamic QR Pass to RED (SKIPPED)
    Engine->>Staff: Updates live headcount (-1 eating, +1 skipped)
    Engine->>Swiggy: Publishes Block L demand forecast (3.5 hrs early)

    Note over Staff,Swiggy: 7:00 PM - 9:00 PM Dinner Window
    Staff->>Engine: Scans incoming student QR (<1s)
    Engine-->>Staff: GREEN (Allow) or RED (Blocked - Already Skipped)
    Student->>Swiggy: Places solo / 4-friend Group Order (₹0 8 PM batch)
    Swiggy-->>Student: Delivers batched hostel drop (+₹14 CM)
```

---

## 4. System & Prototype Architecture

This repository implements a **client-side, single-page, 3-role synced prototype** with **zero build tools and zero external JS library dependencies**. All three views read from and mutate **one shared in-memory `state` object**, so every action propagates instantly across roles.

### A. Prototype Data & Reactive Render Flow

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#fff4e8",
    "primaryTextColor": "#202124",
    "primaryBorderColor": "#FC8019",
    "lineColor": "#FC8019",
    "secondaryColor": "#f4f5f7",
    "tertiaryColor": "#ffffff",
    "fontFamily": "Inter, Arial, sans-serif"
  },
  "flowchart": {
    "curve": "basis",
    "htmlLabels": true
  }
}}%%

flowchart TD
    ST["Shared Reactive State (app.js)"]
    ACT["User Actions: Skip Dinner / Undo / Guard Scan / Group Order / Campus Slider"]

    ACT --> ST
    ST --> R1["Role 1: Student App Frame (4 Tabs)"]
    ST --> R2["Role 2: Mess Staff QR Scanner"]
    ST --> R3["Role 3: Mess Admin Analytics"]
    ST --> CH["Live SVG Chart Engine (5 Graphs)"]

    R1 --> QR["Dynamic 15s SVG QR Pass"]
    R2 --> HC["Headcount Split Donut + Fraud Log"]
    R3 --> DS["Dish Skip Heatmap + Scale Simulator"]

    style ST fill:#FC8019,stroke:#e66b0a,color:#ffffff,stroke-width:3px
    style ACT fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style R1 fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style R2 fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style R3 fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style CH fill:#f4f5f7,stroke:#FC8019,color:#202124,stroke-width:2px
    style QR fill:#f4f5f7,stroke:#FC8019,color:#202124,stroke-width:2px
    style HC fill:#f4f5f7,stroke:#FC8019,color:#202124,stroke-width:2px
    style DS fill:#f4f5f7,stroke:#FC8019,color:#202124,stroke-width:2px

    linkStyle default stroke:#FC8019,stroke-width:2px,color:#202124
```

### B. Core Modules in `app.js`

| Module / Function | Responsibility |
| :--- | :--- |
| `createDefaultState()` | Initializes enrolled students (`500`), wallet (`₹80`), monthly cap (`3/6`), cutoff timer, QR seed, logs, history, and campus size (`2,000`). |
| `renderDynamicQR(seed, isSkipped)` | Deterministic **zero-CDN SVG QR generator** with finder patterns, rotating token every 15s, and color-coded status (`#111827` active vs. `#b91c1c` skipped). |
| `handleSkipDinner()` / `handleUndoSkip()` | Atomically updates wallet, monthly cap, food saved (`±0.35 kg`), campus streak, staff headcount, QR seed, dish chart, and activity ledger. |
| `runGuardScan(type)` | Simulates `<1s` mess verification for **Arjun** (synced live with Role 1), **Priya** (active control), and **Rohan** (duplicate screenshot rejection). |
| `renderDonutSvg(...)` | Shared SVG ring chart renderer driving the **Staff Headcount Donut** and **₹50 Meal Split Donut**. |
| `renderCmComparisonChart()` | Diverging SVG grouped bar chart comparing **Regular Flat Promo** vs. **FlexiMess 8 PM Batch** on a ₹200 AOV dinner. |
| `renderWeeklyTrendChart()` | Smooth SVG area/line chart tracking Mon–Sun kg of food waste avoided with a live **Today** marker and dashed `28 kg/night` target line. |
| `renderScaleBarChart(...)` | Live SVG bar chart bound to the `500 → 5,000` student campus simulator slider. |
| `renderAll()` | Single render pass ensuring Student, Staff, Admin, and all 5 graphs remain strictly synchronized. |

### C. State Transitions (Dinner Meal Status)

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#fff4e8",
    "primaryTextColor": "#202124",
    "primaryBorderColor": "#FC8019",
    "lineColor": "#FC8019",
    "fontFamily": "Inter, Arial, sans-serif"
  }
}}%%

stateDiagram-v2
    [*] --> Active
    Active --> Skipped: Tap "Skip Dinner" before 4 PM cutoff
    Skipped --> Active: Tap "Undo Skip" before 4 PM cutoff
    Active --> Eaten: QR scanned at Mess (7 PM - 9 PM)
    Skipped --> Blocked: Attempted Mess QR scan (fraud alert)
    Skipped --> Redeemed: Credit applied to Order / Group / Dineout
    Eaten --> [*]
    Redeemed --> [*]

    classDef activeState fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    classDef skippedState fill:#ffe0e0,stroke:#dc2626,color:#202124,stroke-width:2px
    classDef eatenState fill:#dcfce7,stroke:#16a34a,color:#202124,stroke-width:2px
    classDef blockedState fill:#fee2e2,stroke:#dc2626,color:#202124,stroke-width:2px
    classDef redeemedState fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px

    class Active activeState
    class Skipped skippedState
    class Eaten eatenState
    class Blocked blockedState
    class Redeemed redeemedState
```

---

## 5. Business Model & Unit Economics

> **Important:** All financial figures and campus benchmarks (`~68%*` skip rate, `~₹1,850/mo*` outside spend, `4.2/5*` target interest, `₹50` nominal dinner, `₹200` AOV) are **illustrative demo assumptions** modeled on VIT Vellore's residential hostel context (public annual combined room + Veg / Non-Veg / Special Mess packages run ~₹1.34L–₹2.0L+/year across ~10 months). Always replace `*` benchmarks with your real Google Form primary survey data (`n = ...`) before submitting.

### A. Per-Skipped-Dinner Rupee Split (`₹50` Nominal Meal)

| Bucket | Amount | Share | Purpose |
| :--- | :---: | :---: | :--- |
| **Fixed Cost Kept by Caterer** | `₹20` | 40% | Staff, rent, utilities, base margin (100% untouched) |
| **Caterer Bonus Margin** | **`+₹10`** | 20% | Extra profit for cooperating on avoided food waste |
| **Mess Rebate Pool → Swiggy** | `₹20` | 40% | Closed-loop promo settlement (non-cash) |
| **Swiggy + Restaurant Co-Fund** | `+₹20` | — | `₹10` Swiggy + `₹10` Partner Rx (far below cold CAC) |
| **Student Receives** | **`₹40`** | — | **FlexiCredit** (orders `≥ ₹149`, Group Order, or Dineout) |

### B. Swiggy Order-Level Contribution Margin (`₹200` AOV Dinner)

| Line Item | Regular Cold Promo | **FlexiMess 8 PM Batch** |
| :--- | :---: | :---: |
| Take Rate / Platform Revenue (~23%) | `+₹46` | `+₹46` |
| Delivery Fulfillment Cost | `−₹34` *(solo)* | **`−₹22`** *(pre-routed batch)* |
| Swiggy Discount Share | `−₹35` *(flat burn)* | **`−₹10`** *(mess + Rx co-funded)* |
| **Net Contribution Margin (CM)** | **`−₹23` (Loss)** | **`+₹14` (Profit)** |

### C. Single-Campus Cluster Projection (`2,000` Hostel Students)
- **Active Opt-In (30%):** `600 students`
- **Avg Skips/Student/Month:** `5 dinners` → `3,000 skipped dinners/month`
- **Food Waste Avoided (~0.35 kg/meal):** `~1,050 kg/month` *(>1 tonne saved!)*
- **Caterer Bonus Profit:** `+₹30,000/month`
- **Incremental Swiggy Orders (50% conv.):** `1,500 orders/month`
- **Incremental GMV:** `₹3.00 L/month` (`₹36.0 L/year`)
- **Net Contribution Margin:** **`+₹21,000/month`**

---

## 6. Fraud Defense & Risk Safeguards

| Risk | Built-In Defense |
| :--- | :--- |
| **Caterer refuses revenue loss** | 4-hr pre-cooking cutoff, max **6 skips/mo cap**, 100% fixed cost kept, **+₹10/skip bonus profit**. |
| **Double-dipping** *(skip + still eat)* | Dynamic QR flips **RED (`SKIPPED`)** immediately; guard scanner rejects entry in `<1s`. |
| **Screenshot sharing** | 15-second rotating token + one-scan-per-meal lock (*simulated via Rohan Verma test button*). |
| **Poor Wi-Fi in basement mess** | Time-based offline-cached TOTP token designed for low-connectivity halls. |
| **Credit hoarding / liability** | Single-meal skip credits expire in **48-72 hours** (or move into capped Weekend Dineout bank). |
| **RBI wallet licensing** | Credits are **closed-loop non-withdrawable Swiggy promotional credits**, not cash wallets. |
| **Hygiene / admin concerns** | Voluntary opt-in; redemption restricted to **FSSAI-verified Swiggy partners**. |

---

## 7. Inside the Interactive Prototype

Open `index.html` and use the **top sticky role switcher** to walk through all 3 live-synced personas:

### 1. Student App (`Mobile Frame` + `Judge View Side Panel`)
- **FlexiMess Tab:** Tonight's menu, live cutoff countdown, *Skip Dinner & Unlock ₹40* toggle, monthly skip-cap bar, and *Campus Zero-Waste Streak*.
- **QR Pass Tab:** Rotating 15-second dynamic SVG QR that flips between **GREEN (Active)** and **RED (Skipped)**, plus a shortcut button to jump straight into the guard scan.
- **Order Tab:** FSSAI-verified dinner combos with live toggles for **Group Order (4 roommates = ₹160 off)**, **8 PM Batch Drop (`₹0` delivery)**, and **Bank ₹40 → Dineout**.
- **Dineout Tab:** Weekend *FlexiDine Bank* and chronological activity ledger.
- **Side Panel:** Live ₹50 waterfall, `−₹23 vs +₹14` CM cards, and quick 3-step presenter tips.

### 2. Mess Staff QR (`Zero-Hardware Verification View`)
- **4 Live KPI Cards** + **Live Headcount Split Donut Ring** (`Eating` vs `Skipped Early` vs `Waste Saved`).
- **3 One-Tap Scan Simulations:**
  - *Arjun Mehta* : reflects live state from **1. Student App**.
  - *Priya Nair* : always **ALLOW** baseline test.
  - *Rohan Verma* : **DUPLICATE QR** screenshot-fraud rejection test.
- **Live Verification Log** with timestamps and status tags.

### 3. Mess Admin (`Caterer & ESG Analytics Console`)
- **4 Executive KPI Cards** synced to the active campus simulator.
- **5 Built-In Visualizations across Staff & Admin:**
  1. Live Headcount Split Donut *(Staff view)*
  2. ₹50 Dinner Economics Donut + Legend *(Admin view)*
  3. Promo Loss vs. FlexiMess Profit Diverging Bar Chart *(Admin view)*
  4. Weekly Food Waste Avoided Area/Line Chart *(Admin view : `Today` updates live!)*
  5. Live Campus Scale Monthly Value Split Bar Chart *(Admin view : tracks slider `500 → 5,000`)*
- **Dish-Level Skip Heatmap** (*Biryani 4% vs. Lauki Dal 34%*) with an actionable waste-cut recommendation.

---

## 8. Repository Structure

```text
Swiggy/
├── index.html          # Semantic layout for all 3 roles + mobile frame + chart containers
├── styles.css          # Swiggy-native design tokens, responsive grids, phone shell & chart styles
├── app.js              # Shared reactive state, QR generator, 5 SVG charts, timers & demo actions
├── PITCH_DECK_COPY.md  # Word-for-word 5-slide deck copy, video script & 5-question survey template
└── README.md           # Complete project guide, working map & architecture documentation
```

---

## 9. Quick Start (Run, Screenshot & Demo)

No `npm install`, bundler, or server is required.

1. **Open the prototype:** Double-click `index.html` (recommended: **Google Chrome** at `100%` zoom on a `1920×1080` screen).
2. **Walk through the live sync demo (takes ~60–90 seconds):**
   - Start on **`1. Student App`** → click **`Skip Dinner & Unlock ₹40 FlexiCredit`**.
   - Open **`QR Pass`** → click **`Simulate Guard Scanning This QR →`** (auto-switches to **`2. Mess Staff QR`** and triggers the **RED fraud alert** + updated headcount donut).
   - Switch to **`3. Mess Admin`** → highlight the **Weekly Trend**, **Dish Skip Heatmap**, and drag the **Campus Size Simulator** slider (`500 → 5,000`).
   - Return to **`1. Student App` → `Order`**, toggle **`Group Order (4 Roommates)`**, and show **`₹0` 8 PM Batch Drop** checkout.
3. **Reset anytime:** Click **`Reset Demo`** in the top-right bar.
4. **Capture Slide 3 screenshots & video:** Follow the timed script in [`PITCH_DECK_COPY.md`](./PITCH_DECK_COPY.md).

---

## 10. Phased Campus Rollout & Production Architecture

### 30–60–90 Day Go-To-Market
1. **Phase 1 (Days 1–45) : Fast Wedge:** 3–5 private hostels / PGs around campus (single decision-maker, no university tender).
2. **Phase 2 (Days 45–120) : Campus Proof:** 1 voluntary hostel block pitched jointly on **Zero Food Waste ESG** + **Swiggy Campus Catalyst**.
3. **Phase 3 (Months 4–12) : Scale:** Top 50 residential Indian campuses backed by pilot waste, retention, and CM benchmarks.

### Target Production Architecture *(Beyond This Prototype)*
In production, the in-memory `state` object maps cleanly onto Swiggy's existing platform services:

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#ffffff",
    "primaryColor": "#fff4e8",
    "primaryTextColor": "#202124",
    "primaryBorderColor": "#FC8019",
    "lineColor": "#FC8019",
    "secondaryColor": "#f4f5f7",
    "tertiaryColor": "#ffffff",
    "fontFamily": "Inter, Arial, sans-serif"
  },
  "flowchart": {
    "curve": "basis",
    "htmlLabels": true
  }
}}%%

flowchart LR
    APP["Swiggy Student App (Student Rewards)"] --> GW["API Gateway"]
    STAFF["Mess Staff PWA (Offline TOTP Cache)"] --> GW
    GW --> FX["FlexiMess Service (Cutoffs, Caps & Rebate Ledger)"]
    FX --> DB["PostgreSQL (Skip Events & Monthly Settlement)"]
    FX --> MQ["Event Bus (4 PM Headcount Snapshot)"]
    MQ --> DISPATCH["Swiggy Batch Dispatch (8 PM Hostel Routing)"]
    MQ --> ANALYTICS["Mess Admin Analytics (Dish Skip Heatmap)"]
    FX --> PROMO["Swiggy Credits / Dineout Engine"]

    style APP fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style STAFF fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style GW fill:#FC8019,stroke:#e66b0a,color:#ffffff,stroke-width:2px
    style FX fill:#FC8019,stroke:#e66b0a,color:#ffffff,stroke-width:2px
    style DB fill:#f4f5f7,stroke:#FC8019,color:#202124,stroke-width:2px
    style MQ fill:#f4f5f7,stroke:#FC8019,color:#202124,stroke-width:2px
    style DISPATCH fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style ANALYTICS fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px
    style PROMO fill:#fff4e8,stroke:#FC8019,color:#202124,stroke-width:2px

    linkStyle default stroke:#FC8019,stroke-width:2px,color:#202124
```

- **Cutoff & Cap Service:** Atomic DB transactions enforcing `cutoff_time`, `monthly_skip_cap`, and `idempotency_key` per student-meal slot.
- **Offline QR Signing:** Rotating HMAC-SHA256 / TOTP tokens signed per `(student_id, meal_slot, 15s_window)` so basement mess tablets verify offline.
- **Settlement Job:** Monthly reconciliation exporting `verified_skips × ₹20` to the mess caterer invoice (zero RBI stored-value cash handling).
- **Demand Forecasting Hook:** `4:00 PM` block-level skip snapshot pre-allocates riders for **7:30 / 8:00 / 8:30 PM** hostel batch drops.

---

*Built for **Swiggy Food for Thought 2.0** · Prototype v1.0 · Open `index.html` to explore.*
