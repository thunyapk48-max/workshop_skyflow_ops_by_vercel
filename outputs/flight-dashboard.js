// ==========================================
// Mock Data Sets (Initial State)
// ==========================================

const INITIAL_FLIGHTS = [
  {
    id: "TG-102",
    airline: "Thai Airways",
    aircraft: "Airbus A320-200",
    route: "BKK - HKT",
    departure: "18:30",
    passengers: 8,
    status: "Maintenance",
    aircraftImage: "images/tg_a320.png",
    pnr: "TG28XA"
  },
  {
    id: "EK-384",
    airline: "Emirates",
    aircraft: "Boeing 777-300ER",
    route: "BKK - DXB",
    departure: "14:05",
    passengers: 12,
    status: "Delayed",
    aircraftImage: "images/ek_b777.png",
    pnr: "EK88PL"
  },
  {
    id: "FD-3101",
    airline: "Thai AirAsia",
    aircraft: "Airbus A321neo",
    route: "DMK - CNX",
    departure: "19:15",
    passengers: 4,
    status: "On Time",
    aircraftImage: "images/fd_a321.png",
    pnr: "FD91KQ"
  },
  {
    id: "SL-518",
    airline: "Thai Lion Air",
    aircraft: "Boeing 737 Max 9",
    route: "DMK - HKT",
    departure: "20:00",
    passengers: 6,
    status: "On Time",
    aircraftImage: "images/tg_a320.png", // Use TG A320 image as placeholder
    pnr: "SL40MZ"
  },
  {
    id: "PG-271",
    airline: "Bangkok Airways",
    aircraft: "ATR-72-600",
    route: "BKK - USM",
    departure: "10:20",
    passengers: 2,
    status: "On Time",
    aircraftImage: "images/fd_a321.png", // Use FD A321 image as placeholder
    pnr: "PG55YN"
  },
  {
    id: "TR-625",
    airline: "Scoot",
    aircraft: "Airbus A320neo",
    route: "BKK - SIN",
    departure: "21:50",
    passengers: 5,
    status: "Cancelled",
    aircraftImage: "images/tr_a320.png",
    pnr: "TR63VB"
  }
];

const INITIAL_TICKETS = [
  {
    ticketId: "TKT-2041",
    flightId: "TG-102",
    aircraft: "Airbus A320-200 (HS-TXA)",
    issue: "Cockpit Windshield Crack",
    severity: "major",
    assignedTo: "Unassigned",
    status: "Pending",
    reportedTime: "16:15",
    imageUrl: ""
  },
  {
    ticketId: "TKT-9912",
    flightId: "EK-384",
    aircraft: "Boeing 777-300ER (A6-EGQ)",
    issue: "Engine 2 Oil Pressure Low Alert",
    severity: "critical",
    assignedTo: "Team A (สมศักดิ์)",
    status: "In Progress",
    reportedTime: "12:30",
    imageUrl: ""
  },
  {
    ticketId: "TKT-1082",
    flightId: "PG-271",
    aircraft: "ATR-72-600 (HS-PGA)",
    issue: "Cabin Row 12 Reading Lights Inoperative",
    severity: "minor",
    assignedTo: "Team B (สมชาย)",
    status: "Resolved",
    reportedTime: "08:10",
    imageUrl: ""
  }
];

// ==========================================
// Application State
// ==========================================
let flights = [];
let tickets = [];
let currentRole = "supervisor";
let filterStatus = "all";
let searchQuery = "";
let maintChart = null; // Chart.js instance pointer

// ==========================================
// Local Storage & Theme Handlers
// ==========================================
function loadState() {
  const savedFlights = localStorage.getItem("ops_flights");
  const savedTickets = localStorage.getItem("ops_tickets");
  const savedRole = localStorage.getItem("ops_role");
  const savedTheme = localStorage.getItem("ops_theme");

  flights = savedFlights ? JSON.parse(savedFlights) : [...INITIAL_FLIGHTS];
  tickets = savedTickets ? JSON.parse(savedTickets) : [...INITIAL_TICKETS];
  currentRole = savedRole ? savedRole : "supervisor";
  
  if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
  } else {
    document.body.classList.remove("dark-theme");
  }
}

function saveState() {
  localStorage.setItem("ops_flights", JSON.stringify(flights));
  localStorage.setItem("ops_tickets", JSON.stringify(tickets));
  localStorage.setItem("ops_role", currentRole);
}

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("ops_theme", isDark ? "dark" : "light");
  
  // Re-draw chart to match new theme colors if it exists
  if (maintChart) {
    drawChart();
  }
}

function resetDemo() {
  localStorage.removeItem("ops_flights");
  localStorage.removeItem("ops_tickets");
  localStorage.removeItem("ops_role");
  loadState();
  showToast("🔄 Reset Successful", "ข้อมูลกลับคืนสู่ค่าเริ่มต้นเรียบร้อยแล้ว", "success");
  updateUI();
}

// ==========================================
// Toast Notification Engine
// ==========================================
function showToast(title, message, type = "info") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-title">${title}</div>
    <div class="toast-message">${message}</div>
  `;

  container.appendChild(toast);

  // Animate slide out and remove
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4000);
}

// ==========================================
// Live Simulator Alert trigger
// ==========================================
function triggerMockAlert() {
  // Check if ticket already exists
  if (tickets.some(t => t.ticketId === "TKT-8840")) {
    showToast("⚠️ System Warning", "แจ้งเตือนจำลอง TKT-8840 ถูกเรียกใช้ในระบบอยู่แล้ว", "warning");
    return;
  }

  const newTicket = {
    ticketId: "TKT-8840",
    flightId: "SL-518",
    aircraft: "Boeing 737 Max 9 (HS-LSA)",
    issue: "Hydraulic System B Pump Overheat Alert",
    severity: "critical",
    assignedTo: "Unassigned",
    status: "Pending",
    reportedTime: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    imageUrl: ""
  };

  tickets.unshift(newTicket);

  // Update corresponding flight status to indicate maintenance grounding
  const flight = flights.find(f => f.id === "SL-518");
  if (flight) {
    flight.status = "Maintenance";
  }

  saveState();
  updateUI();

  showToast(
    "🚨 EMERGENCY ALERT (Simulated)",
    "พบสัญญาณเตือนปั๊มไฮดรอลิกส์ B ร้อนจัดในเที่ยวบิน SL-518!",
    "critical"
  );
}

// ==========================================
// Chart.js Metrics Rendering
// ==========================================
function drawChart() {
  const ctx = document.getElementById("maint-chart-canvas");
  if (!ctx) return;

  // Clean up previous instance
  if (maintChart) {
    maintChart.destroy();
  }

  const pendingCount = tickets.filter(t => t.status === "Pending").length;
  const progressCount = tickets.filter(t => t.status === "In Progress").length;
  const resolvedCount = tickets.filter(t => t.status === "Resolved").length;

  // Render donut chart
  if (typeof Chart !== "undefined") {
    // Check theme colors for labels
    const isDark = document.body.classList.contains("dark-theme");
    const textColor = isDark ? "#cbd5e1" : "#1e293b";
    const gridColor = isDark ? "#334155" : "#e2e8f0";

    maintChart = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Pending (รอดำเนินการ)", "In Progress (กำลังซ่อม)", "Resolved (เสร็จสิ้น)"],
        datasets: [{
          data: [pendingCount, progressCount, resolvedCount],
          backgroundColor: ["#ef4444", "#3b82f6", "#10b981"],
          borderWidth: isDark ? 2 : 1,
          borderColor: isDark ? "#1e293b" : "#ffffff"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false // We use our custom legend in HTML
          }
        },
        cutout: "70%"
      }
    });

    // Update custom HTML legends
    document.getElementById("legend-pending-count").textContent = pendingCount;
    document.getElementById("legend-progress-count").textContent = progressCount;
    document.getElementById("legend-resolved-count").textContent = resolvedCount;
  }
}

// ==========================================
// Mock Image Upload (Base64 Reader)
// ==========================================
function handleImageUpload(event, ticketId) {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 800 * 1024) {
    showToast("⚠️ Image Size Warning", "กรุณาใช้รูปภาพขนาดไม่เกิน 800 KB เพื่อเซฟลงในเบราว์เซอร์", "warning");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const base64Image = e.target.result;
    
    // Attach image base64 URL to ticket object
    const ticket = tickets.find(t => t.ticketId === ticketId);
    if (ticket) {
      ticket.imageUrl = base64Image;
      saveState();
      updateUI();
      showToast("📸 Photo Uploaded", "อัปโหลดภาพรายงานความเสียหายเรียบร้อยแล้ว", "success");
      
      // If modal is active, reload modal content
      const modal = document.getElementById("details-modal");
      if (modal.classList.contains("active")) {
        openFlightDetailsModal(ticket.flightId);
      }
    }
  };
  reader.readAsDataURL(file);
}

// ==========================================
// UI Updates & Rendering
// ==========================================
function updateUI() {
  renderRoleBadge();
  renderKPIs();
  renderFlights();
  renderTickets();
  drawChart();
}

function renderRoleBadge() {
  const btnSupervisor = document.getElementById("btn-role-supervisor");
  const btnTechnician = document.getElementById("btn-role-technician");
  
  if (currentRole === "supervisor") {
    btnSupervisor.classList.add("active");
    btnTechnician.classList.remove("active");
  } else {
    btnSupervisor.classList.remove("active");
    btnTechnician.classList.add("active");
  }

  const badgeContainer = document.getElementById("current-role-badge");
  badgeContainer.className = `role-badge ${currentRole}`;
  badgeContainer.innerHTML = currentRole === "supervisor" 
    ? "👨‍✈️ Supervisor" 
    : "🔧 Technician";
}

function renderKPIs() {
  document.getElementById("kpi-total-flights").textContent = flights.length;
  
  const activeMaint = tickets.filter(t => t.status !== "Resolved").length;
  document.getElementById("kpi-active-maint").textContent = activeMaint;

  const onTimeFlights = flights.filter(f => f.status === "On Time").length;
  const totalNotCancelled = flights.filter(f => f.status !== "Cancelled").length;
  const onTimeRate = totalNotCancelled > 0 
    ? Math.round((onTimeFlights / totalNotCancelled) * 100) 
    : 100;
  document.getElementById("kpi-ontime-rate").textContent = `${onTimeRate}%`;

  const criticalAlerts = tickets.filter(t => t.severity === "critical" && t.status !== "Resolved").length;
  document.getElementById("kpi-critical-alerts").textContent = criticalAlerts;
}

function renderFlights() {
  const container = document.getElementById("flights-container");
  container.innerHTML = "";

  const filtered = flights.filter(flight => {
    const matchesStatus = filterStatus === "all" || flight.status.toLowerCase() === filterStatus.toLowerCase();
    
    const query = searchQuery.toLowerCase();
    const matchesSearch = flight.id.toLowerCase().includes(query) || 
                          flight.route.toLowerCase().includes(query) || 
                          flight.airline.toLowerCase().includes(query) ||
                          flight.aircraft.toLowerCase().includes(query);
    
    return matchesStatus && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 2rem;">
        ไม่พบข้อมูลเที่ยวบินที่ค้นหา
      </div>
    `;
    return;
  }

  filtered.forEach(flight => {
    const statusClass = flight.status.toLowerCase().replace(" ", "");
    
    const ticketElement = document.createElement("div");
    ticketElement.className = "flight-ticket";
    ticketElement.onclick = () => openFlightDetailsModal(flight.id);
    
    ticketElement.innerHTML = `
      <div class="ticket-header">
        <div class="airline-badge">
          <span>✈</span> ${flight.airline} (<strong>${flight.id}</strong>)
        </div>
        <span class="status-badge ${statusClass}">${flight.status}</span>
      </div>
      <div class="ticket-route">
        <div class="route-node origin">
          <span class="route-code">${flight.route.split(" - ")[0]}</span>
          <span class="route-time">Departure</span>
        </div>
        <div class="route-path">
          <span>Direct</span>
          <div class="route-line"></div>
          <span class="route-time">${flight.departure} น.</span>
        </div>
        <div class="route-node destination">
          <span class="route-code">${flight.route.split(" - ")[1]}</span>
          <span class="route-time">Arrival</span>
        </div>
      </div>
      <div class="ticket-footer">
        <div class="crew-tags">
          🎫 Crew: <strong>${flight.passengers} pax</strong> | PNR: <strong>${flight.pnr}</strong>
        </div>
        <div class="aircraft-model">
          ⚙️ ${flight.aircraft}
        </div>
      </div>
    `;
    container.appendChild(ticketElement);
  });
}

function renderTickets() {
  const container = document.getElementById("tickets-container");
  container.innerHTML = "";

  if (tickets.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 2rem;">
        ไม่มีงานซ่อมบำรุงในระบบ
      </div>
    `;
    return;
  }

  tickets.forEach(ticket => {
    const card = document.createElement("div");
    card.className = "maintenance-card";
    
    let actionButtons = "";
    
    if (ticket.status === "Pending") {
      if (currentRole === "supervisor") {
        actionButtons = `
          <button class="btn btn-primary btn-sm" onclick="assignTicketDialog('${ticket.ticketId}')">
            📋 Assign Crew
          </button>
        `;
      } else {
        actionButtons = `
          <button class="btn btn-outline btn-sm" disabled title="Requires Supervisor Role">
            🔒 Locked
          </button>
        `;
      }
    } else if (ticket.status === "In Progress") {
      actionButtons = `
        <div class="upload-btn-wrapper">
          <button class="btn btn-outline btn-sm">📸 Upload Photo</button>
          <input type="file" accept="image/*" onchange="handleImageUpload(event, '${ticket.ticketId}')" />
        </div>
        <button class="btn btn-success btn-sm" onclick="resolveTicket('${ticket.ticketId}')">
          ✅ Mark Resolved
        </button>
      `;
    } else if (ticket.status === "Resolved") {
      actionButtons = `
        <span style="font-size: 0.8rem; color: var(--status-ontime-txt); font-weight:600; display:flex; align-items:center; gap:0.25rem;">
          ✓ Completed
        </span>
      `;
    }

    card.innerHTML = `
      <div class="maint-header">
        <span class="maint-id">${ticket.ticketId} (${ticket.flightId})</span>
        <span class="maint-severity ${ticket.severity}">${ticket.severity.toUpperCase()}</span>
      </div>
      <div class="maint-desc">${ticket.issue}</div>
      
      ${ticket.imageUrl ? `<img class="ticket-attachment-preview" src="${ticket.imageUrl}" alt="Damage Image" />` : ""}
      
      <div class="maint-meta">
        <div>🔧 Assigned: <strong>${ticket.assignedTo}</strong></div>
        <div>🕒 Reported: ${ticket.reportedTime}</div>
      </div>
      <div class="maint-meta" style="font-size: 0.75rem; border-top: 1px dashed var(--border-color); padding-top: 0.35rem; margin-top: 0.25rem;">
        Status: <strong>${ticket.status}</strong>
      </div>
      ${actionButtons ? `<div class="maint-actions">${actionButtons}</div>` : ""}
    `;
    container.appendChild(card);
  });
}

// ==========================================
// Interactive Actions & State Changes
// ==========================================

function switchRole(role) {
  currentRole = role;
  saveState();
  updateUI();
  showToast("👤 Role Changed", `เข้าใช้งานในบทบาท ${role.toUpperCase()}`, "info");
}

function filterFlights(status, event) {
  filterStatus = status;
  
  const tags = document.querySelectorAll(".filter-tag");
  tags.forEach(t => t.classList.remove("active"));
  
  if (event) {
    event.target.classList.add("active");
  }
  
  renderFlights();
}

function handleSearch(event) {
  searchQuery = event.target.value;
  renderFlights();
}

function assignTicketDialog(ticketId) {
  const ticket = tickets.find(t => t.ticketId === ticketId);
  if (!ticket) return;

  const staffName = prompt("ใส่ชื่อช่างเครื่องหรือทีมที่มอบหมาย (เช่น Team A, ช่างสมพงษ์, Team B):", "Team B (ช่างสมศักดิ์)");
  if (staffName === null) return;
  
  const finalName = staffName.trim() === "" ? "Team A" : staffName.trim();
  
  ticket.assignedTo = finalName;
  ticket.status = "In Progress";

  const flight = flights.find(f => f.id === ticket.flightId);
  if (flight && flight.status !== "Cancelled") {
    flight.status = "Maintenance";
  }

  saveState();
  updateUI();
  showToast("📋 Task Assigned", `มอบหมายงาน ${ticketId} ให้แก่ ${finalName}`, "success");
}

function resolveTicket(ticketId) {
  const ticket = tickets.find(t => t.ticketId === ticketId);
  if (!ticket) return;

  ticket.status = "Resolved";
  
  const unresolvedForFlight = tickets.some(t => t.flightId === ticket.flightId && t.status !== "Resolved");
  if (!unresolvedForFlight) {
    const flight = flights.find(f => f.id === ticket.flightId);
    if (flight && flight.status !== "Cancelled") {
      flight.status = "On Time";
    }
  }

  saveState();
  updateUI();
  showToast("✅ Task Resolved", `งานซ่อมบำรุง ${ticketId} เสร็จสิ้น เรียบร้อยแล้ว`, "success");
  
  const modal = document.getElementById("details-modal");
  if (modal.classList.contains("active")) {
    openFlightDetailsModal(ticket.flightId);
  }
}

// Print Handler
function printPass() {
  window.print();
}

// ==========================================
// Modal Window Logic
// ==========================================
function openFlightDetailsModal(flightId) {
  const flight = flights.find(f => f.id === flightId);
  if (!flight) return;

  const modal = document.getElementById("details-modal");
  const modalBody = document.getElementById("modal-body-content");
  
  const flightTickets = tickets.filter(t => t.flightId === flightId);
  
  let ticketSection = "";
  if (flightTickets.length > 0) {
    ticketSection = `
      <div style="margin-top: 1rem;">
        <h4 style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.5rem;">🚨 Maintenance Issues</h4>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${flightTickets.map(t => `
            <div class="issue-alert-box ${t.severity === 'critical' ? 'critical' : ''}">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="issue-alert-title">${t.ticketId} - Severity: ${t.severity.toUpperCase()}</span>
                <span style="font-size: 0.75rem; font-weight: bold; text-transform: uppercase; color: var(--text-muted);">${t.status}</span>
              </div>
              <div class="issue-alert-desc">${t.issue}</div>
              
              ${t.imageUrl ? `<img class="ticket-attachment-preview" src="${t.imageUrl}" alt="Issue photo" style="margin-top:0.5rem;"/>` : ""}
              
              <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">
                Assigned to: <strong>${t.assignedTo}</strong>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    ticketSection = `
      <div style="margin-top: 1rem; text-align: center; color: var(--status-ontime-txt); background-color: var(--status-ontime-bg); border: 1px solid #a7f3d0; border-radius: var(--radius-md); padding: 0.75rem;">
        ✔ เครื่องบินอยู่ในสถานะปกติ ไม่มีรายการซ่อมบำรุง
      </div>
    `;
  }

  // Handle aircraft image display
  const aircraftImgTag = flight.aircraftImage 
    ? `<div class="bp-aircraft-img-container">
         <img class="bp-aircraft-preview" src="${flight.aircraftImage}" alt="${flight.aircraft}" />
       </div>`
    : "";

  modalBody.innerHTML = `
    <!-- Boarding Pass Style -->
    <div class="boarding-pass">
      <div class="bp-header">
        <span>BOARDING PASS & STATUS</span>
        <span>${flight.airline}</span>
      </div>
      <div class="bp-route">
        <div class="bp-code">${flight.route.split(" - ")[0]}</div>
        <div class="bp-plane-icon">✈</div>
        <div class="bp-code">${flight.route.split(" - ")[1]}</div>
      </div>
      <div class="bp-details" style="grid-template-columns: repeat(4, 1fr);">
        <div>
          <div class="bp-label">Flight</div>
          <div class="bp-val">${flight.id}</div>
        </div>
        <div>
          <div class="bp-label">Departure</div>
          <div class="bp-val">${flight.departure} น.</div>
        </div>
        <div>
          <div class="bp-label">Crew Boarding</div>
          <div class="bp-val">${flight.passengers} Pax</div>
        </div>
        <div>
          <div class="bp-label">PNR Code</div>
          <div class="bp-val" style="color: #fde047; font-weight: 700;">${flight.pnr}</div>
        </div>
      </div>
      
      <!-- Aircraft Image Preview -->
      ${aircraftImgTag}
    </div>

    <!-- Additional Ops details -->
    <div class="modal-info-grid">
      <div class="modal-info-item">
        <h4>Aircraft Model</h4>
        <p>${flight.aircraft}</p>
      </div>
      <div class="modal-info-item">
        <h4>Flight Status</h4>
        <p><span class="status-badge ${flight.status.toLowerCase().replace(" ", "")}">${flight.status}</span></p>
      </div>
    </div>

    ${ticketSection}
  `;

  const modalFooter = document.getElementById("modal-footer-actions");
  modalFooter.innerHTML = "";

  const activeTicket = flightTickets.find(t => t.status !== "Resolved");
  if (activeTicket) {
    if (activeTicket.status === "Pending" && currentRole === "supervisor") {
      modalFooter.innerHTML = `
        <button class="btn btn-primary" onclick="assignTicketDialog('${activeTicket.ticketId}')">Assign Work</button>
      `;
    } else if (activeTicket.status === "In Progress") {
      modalFooter.innerHTML = `
        <div class="upload-btn-wrapper">
          <button class="btn btn-outline">📸 Upload Photo</button>
          <input type="file" accept="image/*" onchange="handleImageUpload(event, '${activeTicket.ticketId}')" />
        </div>
        <button class="btn btn-success" onclick="resolveTicket('${activeTicket.ticketId}')">Mark Resolved</button>
      `;
    }
  }
  
  modalFooter.innerHTML += `
    <button class="btn btn-outline" onclick="printPass()">🖨️ Print Pass</button>
    <button class="btn btn-outline" onclick="closeModal()">Close</button>
  `;

  modal.classList.add("active");
}

function closeModal() {
  document.getElementById("details-modal").classList.remove("active");
}

window.onclick = function(event) {
  const modal = document.getElementById("details-modal");
  if (event.target === modal) {
    closeModal();
  }
}

// ==========================================
// Initialization
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  updateUI();
  
  const searchInput = document.getElementById("flight-search");
  if (searchInput) {
    searchInput.addEventListener("input", handleSearch);
  }

  // Simulate an incident report after 25 seconds of loading the app
  setTimeout(() => {
    // Only schedule if TKT-8840 doesn't exist yet
    if (!tickets.some(t => t.ticketId === "TKT-8840")) {
      triggerMockAlert();
    }
  }, 25000);
});
