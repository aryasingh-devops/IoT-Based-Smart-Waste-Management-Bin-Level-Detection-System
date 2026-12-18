# 🚮 Smart Waste Management and Bin Level Detection System

---

## 📖 Overview

Binwise is a responsive browser dashboard prototype for an IoT-based smart waste management system. It brings bin fill levels, collection alerts, location status, and waste collection trends into one interface. The included sample data and sensor simulator let you explore the experience without a physical ESP32 or cloud account.

The dashboard currently runs in demo mode. Its readings are generated in the browser; it does not connect to MQTT, send notifications, or control real collection operations.

---

## 📸 Output Screenshots

![alt text](<Screenshot 2026-12-16 211408-1.png>)
![alt text](<Screenshot 2026-12-16 211446.png>)

---

## 🎥 Demo Video

https://youtu.be/Xc84fyvdaas?si=thzVjP_n8flOiqPu

---

## 🎯 Problem Statement

Bins are often collected on fixed schedules, even when they are not full. This can waste staff time and fuel, while bins that fill sooner than expected can overflow. A network of fill-level sensors can give campus or municipal teams timely information to prioritize pickups and plan more efficient routes.

---

## 💼 Industry Relevance

Smart waste monitoring is used in smart-city, university, and corporate-campus programs to improve collection efficiency and public cleanliness. Companies including Bigbelly, Ecube Labs, and Enevo work in this broader market. Binwise is an educational prototype inspired by these use cases; it is not affiliated with or endorsed by those companies.

---

## ⚙️ Tech Stack

- HTML, CSS, and vanilla JavaScript
- Responsive browser UI with no framework or package dependencies
- ESP32, HC-SR04 ultrasonic sensor, MQTT, and Node-RED are the proposed hardware/integration stack for a future connected version

---

## 📄 Dataset

The dashboard uses an in-memory sample dataset defined in `app.js`; no external dataset is downloaded or required. Each bin record contains:

| Field | Description | Example |
| --- | --- | --- |
| `id` | Stable bin identifier | `BIN-001` |
| `name` | Display name | `North Gate` |
| `type` | Waste stream | `General waste` |
| `location` | Campus area | `North Campus` |
| `level` | Estimated fill percentage, 0–100 | `34` |
| `updated` | Relative reading time | `2 min ago` |

Collection alerts are derived from a fill level of 80% or higher. The Attention state begins at 65%. The demo chart uses illustrative weekly and monthly weights, not measured production data.

---

## 🏛️ Architecture

### Dashboard prototype

```text
In-memory sample bins
        ↓
JavaScript status and threshold logic
        ↓
Bin table · campus map · collection alerts · trend chart
```

### Proposed connected deployment

```text
HC-SR04 → ESP32 → Wi-Fi → MQTT broker → Node-RED/dashboard → staff alert
```

An ESP32 measures the distance from the lid to the waste surface and converts it to a calibrated fill percentage. It can publish a JSON message such as:

```json
{
  "bin_id": "BIN-001",
  "level": 34.0,
  "temperature_c": 22.4,
  "humidity_pct": 48.0,
  "recorded_at": "2026-12-16T15:32:00Z"
}
```

Use a unique MQTT topic per bin, for example `smartbin/BIN-001/data`. A broker consumer should validate readings, persist history, update the dashboard, and notify staff when a bin reaches the configured pickup threshold. Protect the broker with authentication and TLS for real deployments; a public demo broker is not suitable for production.

### Hardware safety and calibration

- HC-SR04 is typically powered from 5 V; its ECHO output can be 5 V. Use a resistor divider or appropriate logic-level shifter so the ESP32 GPIO receives no more than 3.3 V. Never connect a 5 V ECHO signal directly to an ESP32 input.
- Calibrate empty-bin distance and usable bin depth before calculating fill percentage. Reject timeout and out-of-range readings; take multiple samples and use a median or other noise-resistant filter.
- Keep sensor placement clear of bin walls and moving lids. Protect electronics from moisture and debris, and select an enclosure and power system rated for the actual deployment environment.
- An MQ-135 is a broad gas-response sensor, not a calibrated safety instrument. Do not rely on it for hazardous-gas detection.

---

## 👩‍💻 Installation

No package installation or browser extension is needed.

1. Open a terminal in this project folder.
2. Start a local static web server:

   ```powershell
   python -m http.server 8000
   ```

3. Visit [http://localhost:8000](http://localhost:8000) in a browser.
4. Stop the server with `Ctrl+C` when finished.

You can also open `index.html` directly, but a local server is recommended for consistent browser behavior.

---

## 🧩 Usage

- Review the summary cards for network size, average fill, collection priority, and uptime.
- Select a numbered pin on the map for a bin’s current status.
- Search by bin name, ID, waste type, or location; filter the table by status.
- Choose **Simulate readings** to update levels every five seconds. Choose **Stop simulation** to pause it.
- Use **Refresh data** to refresh the demo view.
- Hover over a chart bar to see its illustrative collected weight. Switch between the weekly and monthly chart.
- Use the row action to mark a bin as collected; its demo level resets to a low value.

---

## 📂 Results

The prototype displays eight sample bins, derived health/attention/collection states, a live-updating alert list, a searchable and filterable table, map markers, and an illustrative waste collection chart. It is designed to demonstrate the user experience and basic threshold logic; it does not establish sensor accuracy, MQTT reliability, battery life, or real-world cost savings.

---

## 🎓 Learning Outcomes

- Design a sensor-to-cloud IoT data flow for a smart-bin use case.
- Understand fill-percentage thresholds and the importance of sensor calibration and filtering.
- Present operational readings with responsive, accessible UI components.
- Connect ESP32 telemetry to MQTT and a dashboard in a future integration.
- Consider electrical safety, device protection, privacy, and the limitations of prototype data.

---

## 📝 Project Files

```text
index.html   Dashboard structure and accessible controls
styles.css   Responsive layout and visual styling
app.js       Sample data, rendering, filters, alerts, and simulation
README.md    Project documentation
```
