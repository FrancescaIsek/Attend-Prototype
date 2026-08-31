# Attend — Project Development & Engineering Journal

> **Developer Log & Technical Decision Record**  
> *A chronological journal documenting features implemented, technical decisions made, and operational trade-offs during the construction of the Attend prototype.*

---

## 📅 Entry 1: Problem Definition & Architecture Strategy
**Phase**: Discovery & Initial Scaffolding  
**Focus**: Project Setup & Domain Data Requirements  

### What I Worked On:
- Established the foundational Next.js 16 App Router environment with TypeScript, Tailwind CSS v4, and Lucide React icons.
- Evaluated key operating room (OR) bottlenecks: turnover delays between procedures, sterile instrument count mismatches, unverified UV-C disinfection cycles, and hardware sensor outages.
- Configured the top-level layout (`app/layout.tsx`) and application sidebar navigation (`components/Sidebar.tsx`) to establish dark theme visuals (`#0A0C0F` background canvas) suitable for high-acuity control room environments.

### Key Decisions Made:
1. **Next.js App Router Structure**:
   - Decided to structure application routes logically under `/`, `/flags/[id]`, `/hardware`, and `/reports`.
   - *Rationale*: Routing allows direct URL bookmarking for specific room flags or hardware nodes, enabling nurses to share flag links during shift handoffs.
2. **Design Palette Selection**:
   - Selected a high-contrast dark palette tailored for hospital command centers: dark charcoal canvas `#0A0C0F`, crisp light grey text `#EDF1F5`, and strict color coding for OR room states (Green = Ready, Blue = In Procedure, Yellow = Turnover, Red = Flag Open).

---

## 📅 Entry 2: Reactive State Store & Telemetry Simulation
**Phase**: Core Logic & Data Modeling  
**Focus**: Zustand Store & Real-Time Ticker Engine  

### What I Worked On:
- Implemented `lib/store.ts` to manage state across operating rooms, open flags, hardware sensors, and macro facility KPIs.
- Built mock data generators for 6 operating rooms (e.g. CABG, Appendectomy, Craniotomy cases), 3 multi-severity safety flags, 5 hardware nodes (LiDAR, Radar, UV-C Emitters), and baseline KPIs.
- Added a interval ticker (`tick()`) that simulates real-time room elapsed timers and realistic KPI value fluctuations.

### Key Decisions Made:
1. **Zustand over Redux or React Context**:
   - *Decision*: Chose Zustand as the centralized state manager.
   - *Rationale*: Avoided Redux boilerplate while bypassing the unnecessary root-component re-renders associated with React Context when state ticks every 10 seconds.
2. **OR Room State Machine**:
   - *Decision*: Constrained room statuses to a strict union type: `"In Procedure" | "Turnover" | "Ready" | "Flag Open"`.
   - *Rationale*: When a flag is opened against an OR, the room status automatically transitions to `"Flag Open"`. Resolving the flag resets room status to `"Ready"`, preventing premature patient intake before safety checks pass.
3. **Severity Weighting Model**:
   - *Decision*: Assigned numeric ranks to flag severities (`critical: 4`, `high: 3`, `medium: 2`, `low: 1`).
   - *Rationale*: Ensures the live feed and top-attention banner automatically sort by urgency rather than simple creation time.

---

## 📅 Entry 3: Live Command Center & Triage Feed
**Phase**: Dashboard UI Implementation  
**Focus**: Real-time Overview Page (`app/page.tsx`)  

### What I Worked On:
- Constructed the main OR Operations Overview dashboard.
- Built responsive KPI cards displaying First-case On-time Starts (%), Average Turnover Time, Disinfection Compliance, and Open Safety Flags.
- Added an automated "Needs Attention First" banner highlighting the highest severity flag currently active in the facility.
- Built the 6-room status card grid and live flag feed sidebar with real-time relative timestamp calculation (`"5m ago"`).

### Key Decisions Made:
1. **Top Driver Banner Priority**:
   - *Decision*: Rendered a dedicated top attention alert banner whenever `openFlags.length > 0`.
   - *Rationale*: Charge nurses need immediate focus guidance without scanning the full list when high-criticality flags are triggered during peak surgical hours.
2. **Pulsing Live Data Indicator**:
   - *Decision*: Included an animated pinging green dot indicator in the page header.
   - *Rationale*: Confirms to control room operators that the browser stream is active and receiving live telemetry ticks.

---

## 📅 Entry 4: Spatial Flag Triage & Resolution Workflow
**Phase**: Flag Detail & Audit System  
**Focus**: Dynamic Route (`app/flags/[id]/page.tsx`)  

### What I Worked On:
- Designed the spatial triage view for individual flags.
- Built an interactive SVG room blueprint schematic showing key zones (operating table, instrument carts, anesthesia cart, doors) with a pulsing red target marker indicating anomaly position.
- Added detection metadata card (sensor source, model confidence bar, Flag ID) and event timeline history.
- Implemented flag resolution handlers ("Confirm Resolved" and "Mark False Positive") with resolution note input.

### Key Decisions Made:
1. **Vector SVG Schematic Context**:
   - *Decision*: Rendered lightweight inline SVG room schematics rather than static PNG images.
   - *Rationale*: Vector graphics scale seamlessly across wallboard displays and mobile devices while maintaining crisp dark-theme borders.
2. **Dual Resolution Pathways**:
   - *Decision*: Provided distinct buttons for "Confirm Resolved" vs. "Mark False Positive".
   - *Rationale*: Categorizing false positives separately allows biomedical AI teams to retrain computer vision models on misclassified telemetry without skewing genuine resolution metrics.

---

## 📅 Entry 5: Hardware Fleet Management & Compliance Reporting
**Phase**: Fleet Ops & Audit Export  
**Focus**: Fleet Page (`app/hardware/page.tsx`) & Audit Page (`app/reports/page.tsx`)  

### What I Worked On:
- Developed the Hardware Fleet Management interface featuring a searchable, filterable table of deployed 3D LiDAR, Radar, and UV-C sensors.
- Created status filters ("Online", "Warning", "Maintenance", "Offline") and action triggers (Reboot, Recalibrate, Flag for Repair).
- Built the Reports & Audit Log page with search filtering across actions, users, and resources.
- Implemented a client-side CSV exporter (`downloadCSV`) that generates `attend_audit_log_export.csv`.

### Key Decisions Made:
1. **Hardware Fleet Separation**:
   - *Decision*: Maintained hardware monitoring on a dedicated `/hardware` route rather than embedding it inside the OR overview page.
   - *Rationale*: Keeps the main OR view uncluttered for clinical staff while giving IT/biomedical engineers a comprehensive management view.
2. **Zero-Dependency Client CSV Generation**:
   - *Decision*: Implemented CSV file generation using native browser `Blob` and URL object creation.
   - *Rationale*: Avoided introducing heavy third-party export libraries, keeping client bundle size small and execution fast.

---

## 📅 Entry 6: Build Verification, Documentation & Git Hygiene
**Phase**: Polish & Delivery  
**Focus**: Webpack Build Script, Case Study README, Project Journal, Git Commits  

### What I Worked On:
- Diagnosed Next.js build compilation behavior in Windows environment and updated `package.json` build script to `"build": "next build --webpack"`.
- Authored the comprehensive Case Study `README.md` documenting project purpose, target personas, problem statement, features, and technical decisions.
- Formatted `JOURNAL.md` documenting chronological development progress and design rationale.
- Verified standard Git commit messages following Conventional Commits format (`feat`, `docs`, `fix`, `refactor`).

### Key Decisions Made:
1. **Webpack Build Script Strategy**:
   - *Decision*: Updated `package.json` to explicitly pass `--webpack` during `next build`.
   - *Rationale*: Resolves native platform SWC/Turbopack binary loading constraints on Windows environment, guaranteeing repeatable, clean production builds.
2. **Commit Hygiene & History Standard**:
   - *Decision*: Formatted all commits with explicit semantic scopes (e.g. `docs(case-study)`, `docs(journal)`, `fix(build)`).
   - *Rationale*: Fulfills repository hygiene requirements, enabling team members and reviewers to understand code evolution at a glance.

---

## 📌 Summary of Key Engineering Decisions

| Decision Area | Choice | Rationale / Benefit |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) | Clean file-based routing, deep linkable views for room flags and hardware nodes. |
| **State Management** | Zustand (`lib/store.ts`) | Lightweight, high-performance state ticking without Redux boilerplate or Context re-render lag. |
| **Theme System** | High-Acuity Dark Palette | Low-glare UI customized for hospital command centers and surgical nursing stations. |
| **Build Engine** | Next.js Webpack (`--webpack`) | Ensures reliable, cross-platform production builds across Windows/Node environments. |
| **Reporting** | Native Client Blob CSV Export | Fast, zero-dependency audit report generation directly in the browser. |
