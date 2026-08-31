# Attend — Real-Time Operating Room Intelligence & Telemetry Dashboard

> **Case Study & Engineering Architecture**  
> *A modern healthcare operations system for real-time surgical suite monitoring, automated safety anomaly detection, hardware fleet management, and compliance auditing.*

---

## 📋 Executive Summary

**Attend** is a real-time Operating Room (OR) operational telemetry and compliance intelligence platform designed for high-acuity surgical environments. Modern surgical suites represent the most capital-intensive and time-sensitive assets in hospital infrastructure. Delays in room turnovers, unrecorded equipment failures, and sterile field compliance gaps lead to substantial financial loss, reduced throughput, and compromised patient outcomes.

Attend bridges physical surgical suites and digital command centers by combining computer vision signals and sensor network telemetry into a unified, actionable dashboard. Operating room managers, charge nurses, and biomedical engineers gain instant visibility into room statuses, automated safety flag alerts, hardware node health, and overall surgical suite KPIs.

---

## 👥 Target Audience ("Who It's For")

Attend is purpose-built for key healthcare operations stakeholders:

1. **OR Directors & Surgical Nurse Managers**
   - Require macro-level visibility into facility throughput, first-case on-time start percentages, and turnover benchmarks.
   - Benefit from automated alerts highlighting operational bottlenecks before they cause cascade delays across the daily surgical schedule.

2. **Charge Nurses & Surgical Circulators**
   - Need immediate spatial context when a safety or compliance flag is raised (e.g., missing sterile instrument tray, incomplete UV-C cycle, sterile field anomaly).
   - Benefit from streamlined triage workflows to acknowledge, audit, confirm, or mark flags as false positives directly from workstation or wallboard displays.

3. **Biomedical & IT Operations Teams**
   - Responsible for maintaining edge computer vision sensors, 3D LiDAR arrays, radar units, and UV-C disinfection hardware nodes.
   - Require real-time telemetry on device check-in heartbeats, firmware versions, status indicators ("Online", "Warning", "Maintenance", "Offline"), and remote diagnostics (reboot, recalibrate).

4. **Hospital Quality & Compliance Officers**
   - Require tamper-evident audit trails for regulatory compliance (Joint Commission, infection control standards).
   - Benefit from one-click exportable CSV audit logs tracking every automated event and manual resolution action taken in the facility.

---

## 💡 Operational Challenge & Problem Statement

Operating rooms account for over **60% of hospital revenue** and an equivalent share of operating expenses. Operational research reveals critical vulnerabilities in standard OR workflows:
- **Turnover Delays**: Idle time between surgical procedures costs upwards of **$100 per minute**. Lack of visibility into cleaning progress or equipment readiness delays next-case intake.
- **Sterile Field Breaches**: Manual compliance logging relies on post-hoc memory, leading to undetected contamination risks or missing surgical tools.
- **Hardware Downtime**: Disinfection units or vision tracking nodes going offline unnoticed can lead to compromised turnovers or unmonitored procedures.

Attend resolves these challenges by converting raw IoT and computer vision telemetry into continuous, structured operational intelligence.

---

## 🏗️ Core System Capabilities & Features

### 1. OR Command Center & Live Telemetry Overview (`/`)
- **Real-Time KPI Ticker**: Continuous tracking of First-case On-time Starts (%), Average Turnover Time (minutes), Disinfection Compliance (%), and Open Safety Flags.
- **Priority Attention Banner**: Automatically surfaces the highest-severity open flag needing immediate intervention.
- **Interactive Operating Room Grid**: Color-coded status cards ("In Procedure", "Turnover", "Ready", "Flag Open") displaying active procedure name, attending surgeon, and elapsed duration.
- **Live Flag Feed**: Real-time triage queue sorted dynamically by severity rating (`critical`, `high`, `medium`, `low`) and timestamp.

### 2. Spatial Flag Triage & Event Resolution (`/flags/[id]`)
- **Spatial Room Schematic**: Vector SVG diagram mapping the precise physical location of the anomaly within the operating suite.
- **Detection Metadata**: Inspection of sensor type (e.g. 3D LiDAR Computer Vision vs. UV-C Sensor Network) and AI model confidence metrics.
- **Timeline Audit History**: Chronological event progression from initial detection to staff intervention and resolution.
- **Resolution Workflow**: One-touch actions to "Confirm Resolved" or "Mark False Positive" with audit notes.

### 3. Edge Hardware Fleet Management (`/hardware`)
- **Node Fleet Table**: Complete index of deployed hardware devices with ID, location mapping, type, firmware version, and last check-in heartbeat.
- **Multi-State Filtering & Search**: Instant filter by status ("Online", "Warning", "Maintenance", "Offline") or text query.
- **Remote Operations Controls**: Action buttons for remote device reboot, sensor recalibration, and service tagging.

### 4. Compliance Audit Trail & Reports (`/reports`)
- **System Audit Log**: Searchable record tracking automated system events (`CREATE_FLAG`, `DEVICE_REBOOT`) and staff actions (`RESOLVE_FLAG`, `FIRMWARE_UPDATE`).
- **CSV Data Export**: One-click client-side export generating downloadable `.csv` reports for quality assurance and compliance records.

---

## 🎯 Technical & Architectural Decisions ("Decisions Made")

### 1. Next.js 16 (App Router) & React 19 Stack
- **Rationale**: Built using Next.js App Router for optimal page loading performance, clear route demarcation (`/flags/[id]`, `/hardware`, `/reports`), and seamless server/client rendering balance.
- **Outcome**: Clean URL structure and deep-linkable views suitable for dedicated control room monitors and staff mobile units.

### 2. Lightweight Reactive State Management via Zustand
- **Rationale**: Redux introduced unnecessary boilerplate for prototype velocity, whereas React Context suffered from re-render performance bottlenecks across high-frequency timer ticks.
- **Outcome**: Selected **Zustand** (`lib/store.ts`) for centralized, unencumbered state management. Implemented a deterministic tick engine (`tick()`) that updates room timers and drifts KPIs realistically without overwhelming the DOM.

### 3. High-Acuity Dark Theme & Custom Color System
- **Rationale**: Surgical control rooms and nursing stations operate in low-glare environments where quick scanning is vital. Generic bright UI themes cause eye fatigue and obscure status signals.
- **Outcome**: Designed a custom palette (`#0A0C0F` dark canvas, `#EDF1F5` primary text) paired with semantic status colors:
  - 🟢 **Ready / Online / Resolved**: `#5FBE8D` (Emerald green)
  - 🔵 **In Procedure / Maintenance**: `#5FA8E0` (Sky blue)
  - 🟡 **Turnover / Warning**: `#E0A94F` (Amber yellow)
  - 🔴 **Flag Open / Offline / Critical**: `#E0654F` (Coral red)

### 4. Normalized Dual Detection Model Architecture
- **Rationale**: Modern OR sensors send disparate data structures (camera bounding boxes vs. binary sensor signals).
- **Outcome**: Defined a unified `Flag` interface in `lib/store.ts` that normalizes detection payloads across Computer Vision models (with confidence ratings) and physical Sensor Networks into a single timeline contract.

### 5. Client-Side Zero-Dependency CSV Exporter
- **Rationale**: Avoid introducing heavy server dependencies or external API roundtrips for basic compliance reporting.
- **Outcome**: Implemented native browser `Blob` object creation and data URI downloads in `app/reports/page.tsx`, delivering instant CSV exports directly in the client.

### 6. Build Reliability & Cross-Platform Webpack Engine
- **Rationale**: Environment evaluation identified native binary execution restrictions on Windows sandbox environments with Next.js Turbopack bindings.
- **Outcome**: Configured `package.json` with `"build": "next build --webpack"`, ensuring deterministic cross-platform compilation without native binary failure modes.

---

## 🛠️ Getting Started & Installation

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher

### Step-by-Step Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/your-username/attend-prototype.git
   cd attend-prototype
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Launch the Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

4. **Build for Production Verification**
   ```bash
   npm run build
   npm run start
   ```

---

## 🚀 Future Roadmap

- **EHR Integration (HL7 / FHIR)**: Connect directly with Epic Cadence & Cerner Surgical Management to pull live surgical schedules and patient status updates.
- **WebSocket / WebRTC Streaming**: Upgrade simulated state tickers to live WebSockets for sub-second edge camera feed streaming.
- **Predictive Turnover Duration**: Train machine learning models on historical turnover times and staff assignments to forecast schedule delays 3 hours in advance.

---

## 📜 License

This project is released under the **MIT License**.
