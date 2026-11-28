# Backend — IoT-Based Smart Smoke Detection and Automated Safety System

Node.js + Express.js + MongoDB backend service handling telemetry ingestion from the ESP32 microcontroller, automated threshold-based state determination, alert generation, device metadata management, and REST APIs for the React dashboard.

## 1. Technology Stack
- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Database:** MongoDB & Mongoose ODM
- **Environment Management:** dotenv
- **Cross-Origin Resource Sharing:** CORS
- **Request Logger:** Morgan

## 2. Directory Architecture
```
backend/
├── config/
│   └── db.js                 # MongoDB connection logic with resilient fallback
├── controllers/
│   ├── telemetryController.js # Core ESP32 pipeline & threshold classification
│   ├── alertController.js     # Safety event alert management
│   ├── deviceController.js    # ESP32 metadata & health status
│   ├── settingsController.js  # Warning & critical thresholds persistence
│   └── simulationController.js# Backend simulation engine (hardware vs sim)
├── middleware/
│   └── errorHandler.js        # Centralized HTTP error middleware
├── models/
│   ├── Device.js              # ESP32 node model
│   ├── SensorReading.js       # Time-series ADC readings model
│   ├── Alert.js               # Threshold crossing safety event model
│   └── Settings.js            # Thresholds and configuration model
├── routes/
│   ├── telemetryRoutes.js     # /api/telemetry
│   ├── alertRoutes.js         # /api/alerts
│   ├── deviceRoutes.js        # /api/device
│   ├── settingsRoutes.js      # /api/settings
│   ├── simulationRoutes.js    # /api/simulation
│   └── index.js               # Route aggregator & /api/health
├── .env                       # Environment configuration
├── package.json               # Backend dependencies and scripts
└── server.js                  # Application entry point
```

## 3. Working Safety Logic & Threshold Rules

The backend evaluates incoming raw 12-bit ADC values ($0 - 4095$) against configurable thresholds stored in the database:

| State | Condition | LED (GPIO 2) | Buzzer (GPIO 4) |
|---|---|---|---|
| **SAFE** | $ADC < \text{Warning Threshold}$ | **OFF** | **OFF** |
| **WARNING** | $\text{Warning Threshold} \le ADC < \text{Critical Threshold}$ | **ON** | **OFF** |
| **CRITICAL** | $ADC \ge \text{Critical Threshold}$ | **ON** | **ON** |

*Default Thresholds:* Warning = 1500, Critical = 2800.

## 4. API Specification

### Telemetry Endpoints
- `POST /api/telemetry`: ESP32 sends telemetry payload:
  ```json
  {
    "deviceId": "ESP32-SMOKE-01",
    "adcValue": 1620,
    "voltage": 1.31,
    "source": "HARDWARE"
  }
  ```
- `GET /api/telemetry/latest`: Retrieves current reading, status, and physical actuator states.
- `GET /api/telemetry/history?limit=30`: Retrieves chronologically sorted readings for dashboard Recharts graph.

### Alerts Endpoints
- `GET /api/alerts?limit=50&type=CRITICAL`: Retrieves alerts filtered by severity.
- `DELETE /api/alerts`: Clears recorded alerts.

### Device Endpoints
- `GET /api/device`: Returns ESP32 node connectivity, MAC, IP, RSSI, and last heartbeat.
- `PUT /api/device`: Updates device settings.

### Settings Endpoints
- `GET /api/settings`: Returns warningThreshold, criticalThreshold, and pollInterval.
- `PUT /api/settings`: Updates thresholds with strict validation ($100 \le \text{Warning} < \text{Critical} \le 4095$).

### Simulation Endpoints
- `POST /api/simulation/toggle`: Starts/stops backend background telemetry simulation.
- `POST /api/simulation/trigger`: Injects an instant condition (`{"level": "CRITICAL"}`).

## 5. Running the Backend Server
```bash
# Inside the backend folder:
npm install
npm start
```
Server runs on `http://localhost:5000`.
