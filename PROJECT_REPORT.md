# Project Report & Documentation
### **IoT-Based Smart Smoke Detection and Automated Safety System**

*(Prepared in accordance with the specified academic report format based on verified project implementation and codebase analysis)*

---

## 1. Title
**IoT-Based Smart Smoke Detection and Automated Safety System**

---

## 2. Problem Statement
Traditional fire and smoke detection systems in domestic and commercial premises operate primarily as standalone, sound-only alarms. While they provide local acoustic alerts, they suffer from critical operational limitations:

1. **Lack of Remote Visibility:** Property owners, security personnel, and safety managers have no real-time remote monitoring or situational awareness when away from the physical premises.
2. **Binary (All-or-Nothing) Response:** Conventional smoke alarms lack intermediate state awareness. They cannot differentiate between minor transient smoke (such as cooking fumes or dust) and rapidly escalating hazardous smoke concentrations, frequently causing false alarms or panic.
3. **No Centralized Historical Auditing:** Without telemetry logging, it is impossible to reconstruct pre-incident environmental trends, audit past threshold crossings, or analyze sensor baseline drift.
4. **Fragile Cloud Dependency in Smart Alarms:** Many modern smart alarms offload decision logic to cloud servers; if local Wi-Fi or internet connectivity drops, local actuation fails, presenting a severe life-safety risk.

---

## 3. Solution
To address these limitations, this project implements a **two-tier architecture combining autonomous edge control with full-stack IoT telemetry**:

1. **Autonomous Local Safety Edge (ESP32):**
   - The ESP32 continuously samples the MQ-2 smoke sensor's analog output using its internal 12-bit Analog-to-Digital Converter (ADC range: $0 - 4095$).
   - A deterministic three-state threshold engine operates locally inside the firmware:
     - **SAFE:** $ADC < \text{Warning Threshold}$ $\rightarrow$ All physical actuators remain **OFF**.
     - **WARNING:** $\text{Warning Threshold} \le ADC < \text{Critical Threshold}$ $\rightarrow$ Physical visual **LED turns ON**, audible Buzzer remains **OFF**.
     - **CRITICAL:** $ADC \ge \text{Critical Threshold}$ $\rightarrow$ Physical visual **LED turns ON** and audible **Buzzer turns ON**.
   - **Local Autonomy:** This physical safety response executes entirely in hardware loops without relying on Wi-Fi or internet availability.

2. **Secure REST API & Persistence Backend (Node.js / Express.js / MongoDB):**
   - Ingests telemetry via HTTP POST requests at `/api/telemetry`.
   - Validates incoming raw ADC readings ($0 - 4095$) and proportional voltage ($0 - 3.3\text{V}$).
   - Employs state-change detection to log discrete alerts only when state transitions occur, avoiding duplicate alert flooding.
   - Persists historical readings in MongoDB for time-series retrieval.

3. **Responsive Web Monitoring Interface (React / Vite / Tailwind CSS):**
   - Periodically polls the backend every ~3 seconds.
   - Renders live time-series Recharts with configurable Warning ($1500$) and Critical ($2800$) reference lines.
   - Displays real-time device health, GPIO actuator states, alert histories, and an interactive threshold configuration panel.

---

## 4. List of Components (Hardware & Software)

### A. Hardware Components & Specifications
| Component | Function / Role | Operating Specs | Interface Pin / Protocol |
|---|---|---|---|
| **ESP32 Microcontroller** | Core edge processor; reads ADC, runs local threshold logic, controls GPIOs, and transmits Wi-Fi telemetry. | Dual-core Tensilica 240MHz, 3.3V logic, Wi-Fi 802.11 b/g/n, 12-bit SAR ADC. | Integrated Wi-Fi; GPIO 34 (ADC), GPIO 2, GPIO 4 |
| **MQ-2 Gas / Smoke Sensor** | Senses smoke, LPG, combustible gases. (Incense stick used during demos). | 5V heating voltage, internal tin dioxide ($\text{SnO}_2$) sensing layer. | Analog Pin `A0` $\rightarrow$ ESP32 GPIO 34 |
| **Visual LED (5mm Red/Yellow)** | Provides visual warning and emergency state indication. | 2.0V forward voltage, 15–20mA forward current (with 220Ω resistor). | Anode $\rightarrow$ ESP32 GPIO 2 (Digital Output) |
| **Active 5V Buzzer** | Emits loud audible siren alert strictly during CRITICAL smoke events. | 85dB at 10cm, 5V DC, internal oscillator. | Positive ($+$) $\rightarrow$ ESP32 GPIO 4 (Digital Output) |
| **Solderless Breadboard & Jumpers** | Interconnects circuit components for rapid prototyping. | Standard 400/830-point breadboard, male-to-male and male-to-female DuPont wires. | Physical rails |
| **Power Source** | Regulated DC power supply. | 5V / 2A Micro-USB / Type-C cable. | USB VIN to ESP32 board |

> **Important Note:** A ventilation fan is **NOT** part of the implemented hardware. Actuation is strictly limited to the visual LED and audible Buzzer.

### B. Software Libraries & Online Tools
- **Embedded Firmware:** C++ on Arduino Core for ESP32 (`WiFi.h`, `HTTPClient.h`, `ArduinoJson.h`).
- **Backend Server:** Node.js (v24), Express.js (v4), Mongoose ODM (v8), CORS, Dotenv, Morgan.
- **Database:** MongoDB (Local instance / MongoDB Atlas Cloud).
- **Frontend Dashboard:** React 18, Vite 5, Tailwind CSS, React Router v6, Axios, Recharts (v2), Lucide React.

---

## 5. Flowchart

```mermaid
flowchart TD
    A([System Power ON / Reset]) --> B[Initialize GPIOs: GPIO 34 ADC, GPIO 2 LED, GPIO 4 Buzzer]
    B --> C[Connect to Wi-Fi Network]
    C --> D[Read MQ-2 Analog Pin A0 on GPIO 34]
    D --> E["Sample Raw ADC (0 - 4095)<br/>Calculate Voltage = (ADC / 4095) * 3.3V"]
    
    E --> F{Is ADC >= Critical Threshold?<br/>Default: 2800}
    F -- YES --> G["Set State = CRITICAL<br/>LED = ON (HIGH)<br/>Buzzer = ON (HIGH)"]
    F -- NO --> H{Is ADC >= Warning Threshold?<br/>Default: 1500}
    
    H -- YES --> I["Set State = WARNING<br/>LED = ON (HIGH)<br/>Buzzer = OFF (LOW)"]
    H -- NO --> J["Set State = SAFE<br/>LED = OFF (LOW)<br/>Buzzer = OFF (LOW)"]
    
    G --> K{Wi-Fi Connected?}
    I --> K
    J --> K
    
    K -- YES --> L["Construct JSON Payload<br/>HTTP POST to /api/telemetry"]
    K -- NO --> M[Continue Autonomous Local Operation]
    
    L --> N[Backend Validates & Saves Reading to MongoDB]
    N --> O{Did State Change?}
    O -- YES --> P[Generate & Store Alert Record in Database]
    O -- NO --> Q[Skip Duplicate Alert Generation]
    
    P --> R[Web Dashboard Polls Data Every 3s via REST API]
    Q --> R
    M --> S[Wait Sampling Delay ~1 to 3 seconds]
    R --> S
    S --> D
```

---

## 6. Circuit Diagram & Pin Mapping

### Pin Connection Table

| Hardware Module | Component Pin | ESP32 Pin | Signal / Description |
|---|---|---|---|
| **MQ-2 Smoke Sensor** | `VCC` | `VIN (5V)` | 5V DC heater power supply |
| **MQ-2 Smoke Sensor** | `GND` | `GND` | Common ground reference |
| **MQ-2 Smoke Sensor** | `A0` (Analog Out) | `GPIO 34` (ADC1_CH6) | Analog voltage output proportional to smoke ($0–3.3\text{V}$) |
| **Visual LED** | Anode ($+$) via 220Ω resistor | `GPIO 2` | Active HIGH digital output for visual warning |
| **Visual LED** | Cathode ($-$) | `GND` | Ground return |
| **Active Buzzer** | Positive ($+$) | `GPIO 4` | Active HIGH digital output for critical acoustic alarm |
| **Active Buzzer** | Negative ($-$) | `GND` | Ground return |

### Circuit Schematic Overview

```
                      +-----------------------------+
                      |         ESP32 Board         |
                      |                             |
  +5V (VIN) ----------+ VIN                         |
  GND ----------------+ GND                         |
                      |                             |
  MQ-2 (A0) --------->| GPIO 34 (ADC1_CH6)          |
                      |                             |
                      | GPIO 2  ---+                |
                      |            |                |
                      | GPIO 4  ---|-------+        |
                      +------------|-------|--------+
                                   |       |
                                   |       |
                             [ 220Ω Resistor ]
                                   |       |
                                  (LED)    |
                                   |       |
                                  GND      |
                                           |
                                       (+) [BUZZER] (-)
                                               |
                                              GND
```

---

## 7. Project Photo (Demonstration Setup)

*(Include your physical hardware demonstration photograph here for your final submission)*

### Suggested Lab Demonstration Setup Layout:

```
+-----------------------------------------------------------------------------------------+
|                                    DEMONSTRATION BENCH                                  |
|                                                                                         |
|   +-----------------------+     +------------------------+      +--------------------+  |
|   |    MQ-2 Gas Sensor    |     |      ESP32 Board       |      |   Laptop Display   |  |
|   |                       |     |                        |      |                    |  |
|   |  [Incense Stick Smoke]|===> | [LED: GPIO 2 (Active)] |      | React Web Dashboard|  |
|   |      (Smoke Source)   |     | [Buzzer: GPIO 4 (Siren]| ===> | (Live Recharts     |  |
|   +-----------------------+     +------------------------+ (WiFi|  Graph & Status)   |  |
|               |                             |                   +--------------------+  |
|               +------ Standard Breadboard --+                                           |
|                                                                                         |
+-----------------------------------------------------------------------------------------+
```

**Demonstration Steps for Examiners / Viva:**
1. **Baseline Reading:** In ambient air, the dashboard displays `SAFE` (ADC reading $\approx 350 - 450$). LED and Buzzer are inactive.
2. **Warning Test:** An incense stick is brought into proximity with the MQ-2 sensor. As the raw ADC reading passes the **Warning Threshold ($1500$)**, the physical **LED turns ON**, while the Buzzer remains silent. The web dashboard transitions to the yellow `WARNING` status.
3. **Critical Test:** Bringing the smoke source directly onto the sensor grid elevates the ADC reading above the **Critical Threshold ($2800$)**. The physical **Buzzer sounds continuously**, the **LED stays ON**, and the dashboard displays a flashing red `CRITICAL` alert with an immediate log entry.
4. **Dissipation Recovery:** Removing the incense stick lets fresh air circulate; the ADC value drops back below $1500$. Actuators turn **OFF** automatically, and the system logs a `SAFE` recovery event.

---

## 8. Selected Implementation Code

### 8.1 ESP32 Microcontroller Firmware (`sketch_smoke_node.ino`)
```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Wi-Fi Credentials
const char* ssid     = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Backend REST API Endpoint
const char* serverUrl = "http://192.168.1.100:5000/api/telemetry";

// Hardware Pin Configuration
const int MQ2_PIN    = 34; // ADC1 Channel 6
const int LED_PIN    = 2;  // Visual Warning Actuator
const int BUZZER_PIN = 4;  // Audible Critical Actuator

// Autonomous Local Thresholds
const int WARNING_THRESHOLD  = 1500;
const int CRITICAL_THRESHOLD = 2800;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);

  analogReadResolution(12); // ESP32 12-bit ADC (0 - 4095)

  WiFi.begin(ssid, password);
  Serial.println("System Initialized. Connecting to Wi-Fi...");
}

void loop() {
  // 1. Read Analog Sensor Value
  int rawAdc = analogRead(MQ2_PIN);
  float voltage = (rawAdc / 4095.0) * 3.3;
  String status = "SAFE";
  bool ledState = false;
  bool buzzerState = false;

  // 2. Deterministic Local Safety Actuation (No network dependency)
  if (rawAdc >= CRITICAL_THRESHOLD) {
    status = "CRITICAL";
    ledState = true;
    buzzerState = true;
  } else if (rawAdc >= WARNING_THRESHOLD) {
    status = "WARNING";
    ledState = true;
    buzzerState = false;
  } else {
    status = "SAFE";
    ledState = false;
    buzzerState = false;
  }

  digitalWrite(LED_PIN, ledState ? HIGH : LOW);
  digitalWrite(BUZZER_PIN, buzzerState ? HIGH : LOW);

  // 3. Transmit Telemetry over Wi-Fi
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    StaticJsonDocument<200> doc;
    doc["deviceId"] = "ESP32-SMOKE-01";
    doc["adcValue"] = rawAdc;
    doc["voltage"]  = serialized(String(voltage, 2));
    doc["source"]   = "HARDWARE";

    String jsonString;
    serializeJson(doc, jsonString);
    http.POST(jsonString);
    http.end();
  }

  delay(3000); // 3-second polling cadence
}
```

---

### 8.2 Backend Core Telemetry & State Evaluation (`backend/controllers/telemetryController.js`)
```javascript
export const processTelemetryData = async ({
  deviceId = 'ESP32-SMOKE-01',
  adcValue,
  voltage,
  source = 'HARDWARE',
  ipAddress = '192.168.1.45',
}) => {
  const parsedAdc = Math.round(Number(adcValue));
  const parsedVoltage = voltage !== undefined 
    ? Number(Number(voltage).toFixed(2)) 
    : Number(((parsedAdc / 4095) * 3.3).toFixed(2));

  // Retrieve threshold settings from database
  const { warningThreshold, criticalThreshold } = await getActiveThresholds();

  // Evaluate safety status
  let status = 'SAFE';
  let led = false;
  let buzzer = false;

  if (parsedAdc >= criticalThreshold) {
    status = 'CRITICAL';
    led = true;
    buzzer = true;
  } else if (parsedAdc >= warningThreshold) {
    status = 'WARNING';
    led = true;
    buzzer = false;
  }

  const timestamp = new Date();
  const readingData = { deviceId, adcValue: parsedAdc, voltage: parsedVoltage, status, led, buzzer, source, timestamp };

  // Generate Alert ONLY when state changes (avoids flood)
  if (status !== memoryStore.previousStatus) {
    const alertRecord = {
      deviceId,
      type: status,
      status,
      message: status === 'CRITICAL' 
        ? `CRITICAL SMOKE DETECTED! ADC ${parsedAdc} exceeded threshold (${criticalThreshold}).`
        : status === 'WARNING'
        ? `WARNING: Elevated smoke level. ADC ${parsedAdc} reached threshold (${warningThreshold}).`
        : `System restored to SAFE status. ADC ${parsedAdc} normalized.`,
      adcValue: parsedAdc,
      timestamp,
      resolved: status === 'SAFE',
    };
    memoryStore.previousStatus = status;
    if (mongoose.connection.readyState === 1) await Alert.create(alertRecord);
  }

  // Persist telemetry reading to database
  if (mongoose.connection.readyState === 1) {
    await SensorReading.create(readingData);
  }
  return { reading: readingData };
};
```

---

### 8.3 Frontend Asynchronous Live Polling (`frontend/src/context/SensorContext.jsx`)
```javascript
// Periodic live polling engine
useEffect(() => {
  fetchLiveData(); // Initial fetch

  const interval = setInterval(() => {
    fetchLiveData(); // Executes asynchronous REST calls every 3000ms
  }, 3000);

  return () => clearInterval(interval); // Memory leak cleanup on unmount
}, [fetchLiveData]);

const fetchLiveData = useCallback(async () => {
  try {
    const [telemetry, histData, alertsData, devData, settsData] = await Promise.allSettled([
      apiService.getLatestTelemetry(),       // GET /api/telemetry/latest
      apiService.getTelemetryHistory(30),     // GET /api/telemetry/history
      apiService.getAlerts(50),              // GET /api/alerts
      apiService.getDeviceStatus(),          // GET /api/device
      apiService.getSettings(),              // GET /api/settings
    ]);

    if (telemetry.status === 'fulfilled' && telemetry.value) {
      setLatestReading(telemetry.value);
      setBackendConnected(true);
    }
  } catch (err) {
    setBackendConnected(false);
  }
}, []);
```
