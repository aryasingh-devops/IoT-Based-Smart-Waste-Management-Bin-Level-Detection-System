"use strict";

const bins = [
  { id: "BIN-001", name: "North Gate", type: "General waste", location: "North Campus", level: 34, updated: "2 min ago", status: "healthy" },
  { id: "BIN-002", name: "Cafeteria East", type: "Mixed recycling", location: "Food court", level: 76, updated: "3 min ago", status: "attention" },
  { id: "BIN-003", name: "Library Entrance", type: "General waste", location: "Main library", level: 28, updated: "5 min ago", status: "healthy" },
  { id: "BIN-004", name: "West Residence", type: "General waste", location: "West residence", level: 51, updated: "1 min ago", status: "healthy" },
  { id: "BIN-005", name: "Student Center", type: "Mixed recycling", location: "Student center", level: 92, updated: "Just now", status: "full" },
  { id: "BIN-006", name: "Garden Walk", type: "Organic waste", location: "East garden", level: 19, updated: "4 min ago", status: "healthy" },
  { id: "BIN-007", name: "Sports Complex", type: "General waste", location: "Sports complex", level: 83, updated: "2 min ago", status: "full" },
  { id: "BIN-008", name: "South Parking", type: "Mixed recycling", location: "South parking", level: 43, updated: "6 min ago", status: "healthy" }
];

const weeklyData = [
  { label: "Mon", value: 150 },
  { label: "Tue", value: 210 },
  { label: "Wed", value: 185 },
  { label: "Thu", value: 320 },
  { label: "Fri", value: 245 },
  { label: "Sat", value: 290 },
  { label: "Sun", value: 260 }
];
const monthlyData = [
  { label: "Wk 1", value: 220 },
  { label: "Wk 2", value: 300 },
  { label: "Wk 3", value: 270 },
  { label: "Wk 4", value: 360 }
];
const locations = {
  "BIN-001": "marker-1", "BIN-002": "marker-2", "BIN-003": "marker-3", "BIN-004": "marker-4",
  "BIN-005": "marker-5", "BIN-006": "marker-6", "BIN-007": "marker-7", "BIN-008": "marker-8"
};
const statusNames = { healthy: "Healthy", attention: "Attention", full: "Needs collection", offline: "Offline" };
let simulationTimer = null;
let lastMutation = 0;

const tableBody = document.querySelector("#bin-table-body");
const searchInput = document.querySelector("#bin-search");
const statusFilter = document.querySelector("#status-filter");

function getStatus(bin) {
  if (bin.status === "offline") return "offline";
  if (bin.level >= 80) return "full";
  if (bin.level >= 65) return "attention";
  return "healthy";
}

function renderTable() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;
  const filtered = bins.filter((bin) => {
    const matchesText = `${bin.id} ${bin.name} ${bin.type} ${bin.location}`.toLowerCase().includes(query);
    return matchesText && (selectedStatus === "all" || getStatus(bin) === selectedStatus);
  });

  document.querySelector("#table-count").textContent = filtered.length;
  document.querySelector("#table-pagination").textContent = `Showing ${filtered.length ? 1 : 0}–${filtered.length} of ${filtered.length} bins`;
  tableBody.innerHTML = filtered.length ? filtered.map((bin) => {
    const status = getStatus(bin);
    const fillClass = status === "full" ? "full" : status === "attention" ? "attention" : "";
    return `<tr>
      <td><div class="bin-name"><span class="bin-avatar" aria-hidden="true">▤</span><div><strong>${bin.name}</strong><span>${bin.id} · ${bin.type}</span></div></div></td>
      <td class="location-cell">${bin.location}</td>
      <td><div class="level-cell"><span class="level-track"><span class="level-fill ${fillClass}" style="width:${bin.level}%"></span></span><span class="level-number">${bin.level}%</span></div></td>
      <td><span class="status-pill status-${status}">${statusNames[status]}</span></td>
      <td class="last-update">${bin.updated}</td>
      <td><button class="row-action" type="button" data-collect="${bin.id}" aria-label="Mark ${bin.name} as collected" title="Mark as collected">···</button></td>
    </tr>`;
  }).join("") : '<tr><td class="no-results" colspan="6">No bins match your search.</td></tr>';
}

function renderAlerts() {
  const alerts = bins.filter((bin) => getStatus(bin) === "full");
  document.querySelector("#alert-count").textContent = alerts.length;
  document.querySelector("#metric-collection").innerHTML = `${String(alerts.length).padStart(2, "0")} <span class="metric-unit">bins</span>`;
  document.querySelector("#alert-list").innerHTML = alerts.length ? alerts.map((bin) => `
    <div class="alert-item">
      <span class="alert-symbol" aria-hidden="true">♧</span>
      <div class="alert-info"><strong>${bin.name}</strong><span>${bin.location} · ${bin.updated}</span></div>
      <span class="alert-level">${bin.level}% full</span>
    </div>`).join("") : '<div class="empty-alerts"><span aria-hidden="true">✓</span> You’re all caught up — no bins need collection.</div>';
  document.querySelector("#all-alerts-button").innerHTML = alerts.length ? `View all alerts <span aria-hidden="true">→</span>` : `All bins up to date <span aria-hidden="true">✓</span>`;

  Object.entries(locations).forEach(([id, className]) => {
    const marker = document.querySelector(`.${className} .marker-pin`);
    const bin = bins.find((item) => item.id === id);
    const status = getStatus(bin);
    marker.className = `marker-pin pin-${status === "full" ? "red" : status === "attention" ? "amber" : "green"}`;
    marker.parentElement.setAttribute("aria-label", `${bin.name}, ${bin.level}% full, ${statusNames[status]}`);
    marker.parentElement.title = `${bin.name}: ${bin.level}% full`;
  });
}

function renderMetrics() {
  const average = Math.round(bins.reduce((sum, bin) => sum + bin.level, 0) / bins.length);
  document.querySelector("#metric-total").innerHTML = `${String(bins.length).padStart(2, "0")} <span class="metric-unit">bins</span>`;
  document.querySelector("#metric-average").innerHTML = `${average}<span class="metric-unit">%</span>`;
  document.querySelector("#nav-bin-count").textContent = bins.length;
}

function renderChart(period = "week") {
  const data = period === "month" ? monthlyData : weeklyData;
  const max = Math.max(...data.map((item) => item.value));
  const total = data.reduce((sum, item) => sum + item.value, 0);
  document.querySelector("#chart-total").innerHTML = `${total.toLocaleString()} <span>kg</span>`;
  document.querySelector("#chart-bars").innerHTML = data.map((item) => `
    <div class="bar-column">
      <span class="bar-tooltip">${item.value} kg</span>
      <span class="bar" style="height:${Math.round(item.value / max * 88)}%"></span>
      <span class="bar-label">${item.label}</span>
    </div>`).join("");
}

function updateDashboard() {
  renderMetrics();
  renderAlerts();
  renderTable();
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.querySelector("#toast-region").append(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function setLevel(bin, value) {
  bin.level = Math.max(0, Math.min(100, Math.round(value)));
  bin.updated = "Just now";
  bin.status = "online";
}

function setSimulation(active) {
  const button = document.querySelector("#simulate-button");
  button.querySelector("span").textContent = active ? "Stop simulation" : "Simulate readings";
  button.querySelector("svg").innerHTML = active ? '<path d="M7 7h10v10H7z"/>' : '<path d="M12 5v14m-7-7h14"/>';
  document.querySelector("#connection-label").textContent = active ? "Simulating sensor data" : "Demo data live";
  document.querySelector(".live-dot").style.background = active ? "#d39a43" : "";
}

function simulateReadings() {
  bins.forEach((bin) => {
    const change = Math.round(Math.random() * 12 - 5);
    setLevel(bin, bin.level + change);
  });
  lastMutation = Date.now();
  updateDashboard();
  showToast("Sensor readings updated. Bin statuses are current.");
}

function markCollected(id) {
  const bin = bins.find((item) => item.id === id);
  if (!bin) return;
  setLevel(bin, Math.round(Math.random() * 9));
  lastMutation = Date.now();
  updateDashboard();
  showToast(`${bin.name} marked as collected.`);
}

searchInput.addEventListener("input", renderTable);
statusFilter.addEventListener("change", renderTable);
document.querySelector("#chart-period").addEventListener("change", (event) => renderChart(event.target.value));
document.querySelector("#refresh-button").addEventListener("click", () => {
  if (Date.now() - lastMutation > 60000) {
    bins.forEach((bin) => { bin.updated = bin.status === "offline" ? "12 min ago" : "Just now"; });
    updateDashboard();
  }
  showToast("Dashboard data refreshed.");
});
document.querySelector("#simulate-button").addEventListener("click", () => {
  if (simulationTimer) {
    window.clearInterval(simulationTimer);
    simulationTimer = null;
    setSimulation(false);
    showToast("Sensor simulation paused.");
    return;
  }
  simulateReadings();
  simulationTimer = window.setInterval(simulateReadings, 5000);
  setSimulation(true);
});
tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-collect]");
  if (button) markCollected(button.dataset.collect);
});
document.querySelector("#date-button").addEventListener("click", () => {
  const today = new Date();
  showToast(`Showing dashboard for ${today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}.`);
});
document.querySelector("#view-map-button").addEventListener("click", () => showToast("Map view is showing all connected bin locations."));
document.querySelector("#all-alerts-button").addEventListener("click", () => {
  const count = bins.filter((bin) => getStatus(bin) === "full").length;
  showToast(count ? `${count} bin${count === 1 ? "" : "s"} need collection.` : "No bins currently need collection.");
});
document.querySelectorAll(".map-marker").forEach((marker) => {
  marker.addEventListener("click", () => {
    const bin = bins.find((item) => item.id === marker.dataset.binId);
    if (bin) showToast(`${bin.name}: ${bin.level}% full · ${statusNames[getStatus(bin)]}.`);
  });
});
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((link) => {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    });
    item.classList.add("active");
    item.setAttribute("aria-current", "page");
  });
});

const today = new Date();
const greeting = today.getHours() < 12 ? "Good morning" : today.getHours() < 18 ? "Good afternoon" : "Good evening";
document.querySelector("#heading-date").textContent = today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).toUpperCase();
document.querySelector("h1").firstChild.textContent = `${greeting}, Alex `;
document.querySelector("#current-date").textContent = today.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
document.querySelector(".footer > span:first-child").textContent = `© ${today.getFullYear()} Binwise. Making every pickup count.`;
renderChart();
updateDashboard();
