# Smart Smoke Detection & Automated Safety System — Frontend Dashboard

This directory contains the responsive web dashboard for the **IoT-Based Smart Smoke Detection and Automated Safety System**.

## 1. Technology Stack
- **Framework:** React 18 (Vite build tool)
- **Styling:** Tailwind CSS
- **Routing:** React Router v6
- **Charts:** Recharts
- **Icons:** Lucide React
- **HTTP Client:** Axios

## 2. Dashboard Sections
1. **Overview (`/`):**
   - High-level system safety assessment (`SAFE`, `WARNING`, `CRITICAL`).
   - Real-time Raw ADC (0–4095) metric card.
   - Sensor Voltage (0–3.3V) metric card.
   - Physical Actuator status (Visual LED on GPIO 2, Audible Buzzer on GPIO 4).
   - Dynamic threshold spectrum bar (0–4095 range with Safe, Warning, and Critical partitions).
   - Interactive viva/demonstration quick-test triggers.
   - Recent safety alerts list.

2. **Live Monitoring (`/live`):**
   - Real-time continuous time-series chart of MQ-2 ADC readings.
   - Configurable reference lines for Warning Threshold and Critical Threshold.
   - Telemetry samples table with instant timestamps and actuator states.
   - Polling interval (~3 seconds).

3. **Alerts & History (`/alerts`):**
   - Historical log of threshold crossings and state changes.
   - KPI counters for Critical, Warning, and Safe events.
   - Category filtering (All, Critical, Warning, Safe).
   - CSV export capability and log clearing.

4. **Device Management (`/device`):**
   - Microcontroller hardware details (ESP32-WROOM-32, 12-bit ADC).
   - Network parameters (Assigned IP, MAC address, Wi-Fi SSID, RSSI signal level).
   - Strict differentiation between **Hardware Telemetry** and **Simulation Mode**.
   - Physical GPIO circuit pinout reference table.
   - HTTP `POST /api/telemetry` specification.

5. **Settings (`/settings`):**
   - Configurable Warning Threshold (default: 1500).
   - Configurable Critical Threshold (default: 2800).
   - Polling rate configuration (default: 3000ms).
   - Interactive preview bar showing partition zones.
   - Input validation and persistent save to backend MongoDB.

## 3. Physical State & Actuator Logic Reference

| State | Condition | LED (GPIO 2) | Buzzer (GPIO 4) |
|---|---|---|---|
| **SAFE** | ADC reading below warning threshold | **OFF** | **OFF** |
| **WARNING** | ADC reading reaches warning threshold but below critical | **ON** | **OFF** |
| **CRITICAL** | ADC reading reaches or exceeds critical threshold | **ON** | **ON** |

> **Note:** A fan is NOT part of the physical hardware setup. The local hardware response operates autonomously without internet dependency.

## 4. Running the Dashboard
```bash
# Inside the frontend folder:
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
