import { dbStore, TREND_DATA } from './data.js';
import { toast } from '../components/toast.js';
import { modal } from '../components/modal.js';

// Controller State
let charts = {
  slotDistribution: null,
  machineLoads: null,
  inventoryTrend: null,
  replacementTrend: null
};

let tableParams = {
  searchQuery: "",
  machineFilter: "all",
  operatorFilter: "all",
  statusFilter: "all",
  sortColumn: "simId",
  sortOrder: "asc",
  currentPage: 1,
  pageSize: 5
};

let simulationInterval = null;

// Dynamic check/define alert resolver
if (!dbStore.resolveAlert) {
  dbStore.resolveAlert = function(alertId) {
    const alerts = this.getAlerts().filter(a => a.id !== alertId);
    this.saveAlerts(alerts);
    this.addActivity("system", `Operator resolved alert: ${alertId}`);
  };
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    initDashboard();
  }, 50);
});

function initDashboard() {
  updateTimestamp();
  setInterval(updateTimestamp, 60000);

  // Initial renders
  renderStats();
  renderSIMAttentionTable();
  renderMachineCardsGrid();
  renderAllocationValidation();
  renderReplacementRecommendations();
  renderAvailabilityMonitoring();
  renderTimelineActivityFeed();
  renderAlertsFeed();
  initCharts();

  // Bind DB update events
  window.addEventListener('db-update', () => {
    renderStats();
    renderSIMAttentionTable();
    renderMachineCardsGrid();
    renderAllocationValidation();
    renderReplacementRecommendations();
    renderAvailabilityMonitoring();
    renderTimelineActivityFeed();
    renderAlertsFeed();
    updateCharts();
  });

  // Filters toggler
  const toggleFiltersBtn = document.getElementById('toggle-filters-btn');
  const filtersPanel = document.getElementById('filters-collapsible-panel');
  if (toggleFiltersBtn && filtersPanel) {
    toggleFiltersBtn.addEventListener('click', () => {
      filtersPanel.classList.toggle('hidden');
    });
  }

  // Bind Apply & Reset filters
  const applyBtn = document.getElementById('apply-filters-btn');
  const resetBtn = document.getElementById('reset-filters-btn');
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      tableParams.machineFilter = document.getElementById('filter-machine').value;
      tableParams.operatorFilter = document.getElementById('filter-operator').value;
      tableParams.statusFilter = document.getElementById('filter-status').value;
      tableParams.searchQuery = document.getElementById('filter-search').value;
      tableParams.currentPage = 1;
      renderSIMAttentionTable();
      toast.show("Applied advanced operations filters.", "success");
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.getElementById('filter-machine').value = "all";
      document.getElementById('filter-operator').value = "all";
      document.getElementById('filter-status').value = "all";
      document.getElementById('filter-search').value = "";
      
      tableParams.machineFilter = "all";
      tableParams.operatorFilter = "all";
      tableParams.statusFilter = "all";
      tableParams.searchQuery = "";
      tableParams.currentPage = 1;
      renderSIMAttentionTable();
      toast.show("Cleared table filters.", "info");
    });
  }

  // Table Export button
  const exportBtn = document.getElementById('export-table-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      exportSIMsToCSV();
    });
  }

  // Header Search sync
  const headerSearchInput = document.getElementById('top-search-input');
  if (headerSearchInput) {
    headerSearchInput.addEventListener('input', (e) => {
      tableParams.searchQuery = e.target.value;
      tableParams.currentPage = 1;
      renderSIMAttentionTable();
    });
  }

  // Sort listeners
  const sortSimId = document.getElementById('sort-simId');
  const sortSpam = document.getElementById('sort-spamScore');
  const sortBalance = document.getElementById('sort-balance');

  if (sortSimId) sortSimId.addEventListener('click', () => toggleSort('simId'));
  if (sortSpam) sortSpam.addEventListener('click', () => toggleSort('spamScore'));
  if (sortBalance) sortBalance.addEventListener('click', () => toggleSort('balance'));

  // Pagination buttons
  const prevBtn = document.getElementById('sim-prev-page');
  const nextBtn = document.getElementById('sim-next-page');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (tableParams.currentPage > 1) {
        tableParams.currentPage--;
        renderSIMAttentionTable();
      }
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      tableParams.currentPage++;
      renderSIMAttentionTable();
    });
  }

  // Live Auto Traffic Simulator Toggle
  const simToggle = document.getElementById('sim-traffic-checkbox');
  if (simToggle) {
    simToggle.addEventListener('change', (e) => {
      if (e.target.checked) {
        startTrafficSimulation();
        toast.show("Background NOC traffic simulation activated.", "success");
      } else {
        stopTrafficSimulation();
        toast.show("Traffic simulation deactivated.", "info");
      }
    });
  }

  // Bind Quick Actions triggers
  window.addEventListener('quick-action-trigger', (e) => {
    const action = e.detail.action;
    const id = e.detail.id;
    handleQuickAction(action, id);
  });

  const panelBtns = document.querySelectorAll('.quick-panel-btn');
  panelBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      handleQuickAction(action);
    });
  });

  const clearAlertsBtn = document.getElementById('clear-alerts-btn');
  if (clearAlertsBtn) {
    clearAlertsBtn.addEventListener('click', () => {
      dbStore.saveAlerts([]);
      toast.show("Alerts logs cleared.", "info");
    });
  }
}

function updateTimestamp() {
  const timeEl = document.getElementById('current-timestamp');
  if (timeEl) {
    const now = new Date();
    timeEl.innerText = now.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: false
    }) + ' - local';
  }
}

// 1. 12 KPI Stats Grid Cards
function renderStats() {
  const stats = dbStore.getDetailedDashboardStats();
  const grid = document.getElementById('kpi-grid');
  if (!grid) return;

  const cardConfig = [
    { id: "total-sims", label: "Total SIMs", val: stats.totalSims, percentage: "100%", trend: "Stable", icon: "database", color: "text-indigo-400", bg: "hover:border-indigo-500/20", tip: "Total SIM profiles loaded in SwiftDesk database", filterValue: "all" },
    { id: "healthy-sims", label: "Healthy SIMs", val: stats.healthySims, percentage: Math.round((stats.healthySims / stats.totalSims) * 100) + "%", trend: "+1.2%", icon: "check-circle", color: "text-emerald-400", bg: "hover:border-emerald-500/20", tip: "SIMs running healthy without low balance or spam triggers", filterValue: "Healthy" },
    { id: "assigned-sims", label: "Assigned SIMs", val: stats.assignedSims, percentage: Math.round((stats.assignedSims / stats.totalSims) * 100) + "%", trend: "Active", icon: "git-merge", color: "text-blue-400", bg: "hover:border-blue-500/20", tip: "SIM cards plugged into hardware slot modules", filterValue: "all" },
    { id: "available-sims", label: "Available SIMs", val: stats.availableSims, percentage: Math.round((stats.availableSims / stats.totalSims) * 100) + "%", trend: "Standby", icon: "sparkles", color: "text-teal-400", bg: "hover:border-teal-500/20", tip: "SIMs initialized but unallocated (ready for swap)", filterValue: "Healthy" },
    { id: "suspended-sims", label: "Suspended", val: stats.suspendedSims, percentage: Math.round((stats.suspendedSims / stats.totalSims) * 100) + "%", trend: "Flagged", icon: "pause-circle", color: "text-purple-400", bg: "hover:border-purple-500/20", tip: "SIMs disabled due to carrier locking or settings policy", filterValue: "Suspended" },
    { id: "replace-required", label: "Replace Req.", val: stats.replacementRequired, percentage: Math.round((stats.replacementRequired / stats.totalSims) * 100) + "%", trend: "Action Required", icon: "alert-octagon", color: "text-rose-500", bg: "hover:border-rose-500/20", tip: "SIMs flagged for physical hardware card swaps", filterValue: "Replacement Required" },
    { id: "total-slots", label: "Total Slots", val: stats.totalSlots, percentage: "100%", trend: "Capacity", icon: "grid", color: "text-slate-400", bg: "hover:border-slate-800", tip: "Aggregate card slots across all active server racks", filterValue: "all" },
    { id: "occupied-slots", label: "Occupied Slots", val: stats.occupiedSlots, percentage: Math.round((stats.occupiedSlots / stats.totalSlots) * 100) + "%", trend: "Load", icon: "layers", color: "text-indigo-500", bg: "hover:border-indigo-500/20", tip: "Slots holding registered SIM cards", filterValue: "all" },
    { id: "healthy-slots", label: "Healthy Slots", val: stats.healthySlots, percentage: Math.round((stats.healthySlots / stats.totalSlots) * 100) + "%", trend: "95% OK", icon: "check-square", color: "text-emerald-500", bg: "hover:border-emerald-500/20", tip: "Occupied slots running healthy SIMs", filterValue: "Healthy" },
    { id: "empty-slots", label: "Empty Slots", val: stats.emptySlots, percentage: Math.round((stats.emptySlots / stats.totalSlots) * 100) + "%", trend: "Available", icon: "box", color: "text-slate-500", bg: "hover:border-slate-700", tip: "Unoccupied racks slots available for cards", filterValue: "Inactive" },
    { id: "warning-slots", label: "Warning Slots", val: stats.warningSlots, percentage: Math.round((stats.warningSlots / stats.totalSlots) * 100) + "%", trend: "Attn Needed", icon: "alert-triangle", color: "text-amber-500", bg: "hover:border-amber-500/20", tip: "Slots holding low balance or spam risk SIM cards", filterValue: "Low Balance" },
    { id: "critical-slots", label: "Critical Slots", val: stats.criticalSlots, percentage: Math.round((stats.criticalSlots / stats.totalSlots) * 100) + "%", trend: "Action Req", icon: "zap", color: "text-rose-500", bg: "hover:border-rose-500/20", tip: "Slots holding spam-blocked or suspended cards", filterValue: "Spam" }
  ];

  grid.innerHTML = cardConfig.map(card => {
    return `
      <div class="glass-panel ${card.bg} rounded-xl p-3 flex flex-col justify-between min-h-[96px] border border-slate-900 transition-all cursor-pointer relative group" 
           title="${card.tip}"
           onclick="window.dispatchEvent(new CustomEvent('kpi-click-filter', { detail: '${card.filterValue}' }))">
        <div class="flex items-center justify-between gap-1 mb-1">
          <span class="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate w-20">${card.label}</span>
          <i data-lucide="${card.icon}" class="w-3.5 h-3.5 ${card.color}"></i>
        </div>
        <div class="mt-2 flex flex-col">
          <span class="text-lg font-extrabold text-white tracking-tight leading-none">${card.val}</span>
          <div class="flex items-center justify-between mt-1.5 text-[8px] text-slate-500 font-bold">
            <span>${card.percentage}</span>
            <span class="${card.trend.includes('+') || card.trend === 'Active' || card.trend === '95% OK' ? 'text-emerald-400' : 'text-slate-400'}">${card.trend}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons({ node: grid });
}

// Bind KPI click filters
window.addEventListener('kpi-click-filter', (e) => {
  const filter = e.detail;
  const selectFilter = document.getElementById('filter-status');
  if (selectFilter) {
    selectFilter.value = filter;
    tableParams.statusFilter = filter;
    tableParams.currentPage = 1;
    renderSIMAttentionTable();
    toast.show(`Filtered table by: ${filter}`, "info");
  }
});

// 2. Machine Health Summary Cards Grid
function renderMachineCardsGrid() {
  const machines = dbStore.getMachines();
  const grid = document.getElementById('machine-health-summary-grid');
  if (!grid) return;

  grid.innerHTML = machines.map(m => {
    let badgeColor = "bg-emerald-500/10 border-emerald-500/25 text-emerald-400";
    let fillGlow = "bg-emerald-500";
    
    if (m.status === "Critical" || m.healthPercentage < 50) {
      badgeColor = "bg-rose-500/10 border-rose-500/25 text-rose-400";
      fillGlow = "bg-rose-500";
    } else if (m.status === "Warning" || m.healthPercentage < 80) {
      badgeColor = "bg-amber-500/10 border-amber-500/25 text-amber-400";
      fillGlow = "bg-amber-500";
    } else if (m.status === "Offline") {
      badgeColor = "bg-slate-500/10 border-slate-500/25 text-slate-400";
      fillGlow = "bg-slate-700";
    }

    const occupiedSlots = m.totalSlots - m.availableSlots;
    const replacementPending = dbStore.getReplacements().filter(r => r.machine === m.machineId).length;

    return `
      <div class="glass-panel border border-slate-900 rounded-xl p-4 flex flex-col justify-between hover:border-slate-800 transition-all">
        <div>
          <div class="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-3">
            <div class="flex items-center gap-2">
              <i data-lucide="cpu" class="w-4 h-4 text-indigo-400"></i>
              <span class="text-xs font-bold text-white">${m.name} (${m.machineId})</span>
            </div>
            <span class="px-2 py-0.5 rounded border text-[9px] font-extrabold uppercase tracking-wider ${badgeColor}">${m.status}</span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-semibold mb-3">
            <div>Healthy Slots: <span class="text-emerald-400">${m.healthySims} / ${m.totalSlots}</span></div>
            <div>Occupied Slots: <span class="text-white">${occupiedSlots} / ${m.totalSlots}</span></div>
            <div>Replacements: <span class="${replacementPending > 0 ? 'text-rose-400' : 'text-slate-500'} font-bold">${replacementPending} Pending</span></div>
            <div>Health Ratio: <span class="text-slate-200">${m.healthPercentage}%</span></div>
          </div>
        </div>
        <div class="space-y-1">
          <div class="flex items-center justify-between text-[9px] text-slate-500 font-bold">
            <span>Module Load Utilization</span>
            <span>${m.progress}%</span>
          </div>
          <div class="w-full bg-slate-950 border border-slate-900 rounded-full h-1.5 overflow-hidden">
            <div class="h-full rounded-full ${fillGlow} transition-all duration-300" style="width: ${m.progress}%"></div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons({ node: grid });
}

// 3. SIM Attention Board Table
function renderSIMAttentionTable() {
  const sims = dbStore.getSims();
  const tbody = document.getElementById('sim-attention-table-body');
  if (!tbody) return;

  // Filter SIMs
  let filtered = sims.filter(sim => {
    let matchesSearch = true;
    if (tableParams.searchQuery.trim() !== "") {
      const q = tableParams.searchQuery.toLowerCase();
      matchesSearch = sim.simId.toLowerCase().includes(q) || 
                      sim.phoneNumber.toLowerCase().includes(q) || 
                      sim.client.toLowerCase().includes(q) || 
                      sim.simNumber.toLowerCase().includes(q);
    }

    let matchesMachine = tableParams.machineFilter === "all" || sim.machine === tableParams.machineFilter;
    let matchesOperator = tableParams.operatorFilter === "all" || sim.operator === tableParams.operatorFilter;
    
    let matchesStatus = true;
    if (tableParams.statusFilter !== "all") {
      if (tableParams.statusFilter === "Low Balance") {
        matchesStatus = sim.balance <= 5;
      } else if (tableParams.statusFilter === "Replacement Required") {
        matchesStatus = sim.status === "Replacement Required" || sim.health === "Spam";
      } else {
        matchesStatus = sim.status === tableParams.statusFilter;
      }
    }

    return matchesSearch && matchesMachine && matchesOperator && matchesStatus;
  });

  // Sort logic
  filtered.sort((a, b) => {
    let valA = a[tableParams.sortColumn];
    let valB = b[tableParams.sortColumn];

    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return tableParams.sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return tableParams.sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Paginate
  const totalRecords = filtered.length;
  const totalPages = Math.ceil(totalRecords / tableParams.pageSize) || 1;
  if (tableParams.currentPage > totalPages) tableParams.currentPage = totalPages;

  const startIdx = (tableParams.currentPage - 1) * tableParams.pageSize;
  const paginated = filtered.slice(startIdx, startIdx + tableParams.pageSize);

  // Update labels
  const infoEl = document.getElementById('sim-pagination-info');
  if (infoEl) {
    infoEl.innerText = totalRecords > 0 
      ? `Showing ${startIdx + 1} to ${Math.min(startIdx + tableParams.pageSize, totalRecords)} of ${totalRecords} records`
      : `No matches found`;
  }

  const prevBtn = document.getElementById('sim-prev-page');
  const nextBtn = document.getElementById('sim-next-page');
  if (prevBtn) prevBtn.disabled = tableParams.currentPage === 1;
  if (nextBtn) nextBtn.disabled = tableParams.currentPage === totalPages;

  if (paginated.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-8 text-center text-slate-500 font-semibold bg-slate-900/10 rounded-xl border border-slate-900/40">
          <i data-lucide="info" class="w-6 h-6 mx-auto text-slate-500 mb-2"></i>
          <span>No SIM cards found matching operations query.</span>
        </td>
      </tr>
    `;
    if (window.lucide) window.lucide.createIcons({ node: tbody });
    return;
  }

  tbody.innerHTML = paginated.map(sim => {
    let badgeClass = "status-pill-green";
    let statusText = sim.status;

    if (sim.balance <= 5) {
      badgeClass = "status-pill-orange";
      statusText = "Low Balance";
    } else if (sim.status === "Spam") {
      badgeClass = "status-pill-red";
      statusText = "Replacement Req.";
    } else {
      switch (sim.status) {
        case "Spam Risk": badgeClass = "status-pill-orange"; break;
        case "Suspended": badgeClass = "status-pill-purple"; break;
        case "Inactive": badgeClass = "status-pill-gray"; break;
        case "Healthy": badgeClass = "status-pill-green"; break;
      }
    }

    let scoreColor = "text-emerald-400";
    if (sim.spamScore >= 80) scoreColor = "text-rose-500 font-extrabold";
    else if (sim.spamScore >= 50) scoreColor = "text-amber-500 font-semibold";

    const isLowBalance = sim.balance <= 5;
    const balanceColor = isLowBalance ? "text-rose-400 font-extrabold" : "text-slate-200";

    return `
      <tr class="hover:bg-slate-900/40 border-b border-slate-900/50 group transition-colors">
        <td class="py-3">
          <div class="flex flex-col">
            <span class="text-slate-100 font-semibold flex items-center gap-1.5 hover:text-indigo-400 cursor-pointer transition-colors" onclick="window.dispatchEvent(new CustomEvent('quick-action-trigger', { detail: { action: 'view-sim', id: '${sim.simId}' } }))">
              ${sim.simId}
              <i data-lucide="external-link" class="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity"></i>
            </span>
            <span class="text-[9px] text-slate-500 font-mono">${sim.simNumber.substring(0, 6)}...${sim.simNumber.slice(-4)}</span>
          </div>
        </td>
        <td class="py-3">
          <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400">${sim.machine || 'None'}</span>
          <span class="text-[10px] text-slate-500 font-bold ml-1">${sim.slot || 'Unassigned'}</span>
        </td>
        <td class="py-3">
          <div class="flex flex-col">
            <span class="text-slate-350 text-[11px] truncate max-w-[120px] font-semibold">${sim.client}</span>
            <span class="text-[9px] text-indigo-400 font-bold">${sim.operator}</span>
          </div>
        </td>
        <td class="py-3 text-center">
          <span class="px-2 py-0.5 rounded-full bg-slate-950/80 border border-slate-900 text-[10px] ${scoreColor}">${sim.spamScore}%</span>
        </td>
        <td class="py-3 font-semibold ${balanceColor}">₹${sim.balance.toFixed(2)}</td>
        <td class="py-3">
          <span class="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${badgeClass}">${statusText}</span>
        </td>
        <td class="py-3 text-right">
          <div class="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
            <button class="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white" title="Recharge Balance" onclick="window.dispatchEvent(new CustomEvent('quick-action-trigger', { detail: { action: 'recharge', id: '${sim.simId}' } }))">
              <i data-lucide="credit-card" class="w-3.5 h-3.5 text-sky-400"></i>
            </button>
            <button class="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white" title="Rotate Slot" onclick="window.dispatchEvent(new CustomEvent('quick-action-trigger', { detail: { action: 'rotate', id: '${sim.simId}' } }))">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-indigo-400"></i>
            </button>
            <button class="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white" title="Replace SIM" onclick="window.dispatchEvent(new CustomEvent('quick-action-trigger', { detail: { action: 'replace', id: '${sim.simId}' } }))">
              <i data-lucide="swap" class="w-3.5 h-3.5 text-amber-400"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons({ node: tbody });
}

function toggleSort(col) {
  if (tableParams.sortColumn === col) {
    tableParams.sortOrder = tableParams.sortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    tableParams.sortColumn = col;
    tableParams.sortOrder = 'asc';
  }
  renderSIMAttentionTable();
}

// 4. Allocation Validation Panel
function renderAllocationValidation() {
  const anomalies = dbStore.checkAllocationConsistency();
  const listEl = document.getElementById('allocation-validation-list');
  if (!listEl) return;

  if (anomalies.length === 0) {
    listEl.innerHTML = `
      <div class="py-6 text-center text-slate-500 font-semibold">
        <i data-lucide="shield-check" class="w-5 h-5 mx-auto text-emerald-500 mb-1.5"></i>
        <span>Database mappings are fully consistent.</span>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ node: listEl });
    return;
  }

  listEl.innerHTML = anomalies.map(an => {
    let badgeColor = "bg-rose-500/10 text-rose-450 border border-rose-500/20";
    if (an.severity === "High") badgeColor = "bg-orange-500/10 text-orange-400 border border-orange-500/20";
    else if (an.severity === "Medium") badgeColor = "bg-amber-500/10 text-amber-400 border border-amber-500/20";
    else if (an.severity === "Low") badgeColor = "bg-blue-500/10 text-blue-400 border border-blue-500/20";

    return `
      <div class="p-3 bg-slate-900 border border-slate-850 rounded-xl flex flex-col justify-between gap-2 text-xs">
        <div class="flex items-center justify-between">
          <span class="font-bold text-white flex items-center gap-1.5"><i data-lucide="alert-circle" class="w-3.5 h-3.5 text-rose-500"></i> ${an.type}</span>
          <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${badgeColor}">${an.severity}</span>
        </div>
        <p class="text-[10px] text-slate-400 font-medium">${an.description}</p>
        <div class="flex items-center justify-between border-t border-slate-950 pt-2 mt-1">
          <span class="text-[9px] text-slate-500">Target: ${an.machine} / ${an.slot}</span>
          <button class="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 hover:bg-slate-800 text-[9px] font-bold text-slate-300" 
                  onclick="toast.show('Validation log exception muted.', 'info')">Mute</button>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons({ node: listEl });
}

// 5. Replacement Recommendations widget
function renderReplacementRecommendations() {
  const recommendations = dbStore.getReplacements();
  const listEl = document.getElementById('replacement-recommendations-list');
  if (!listEl) return;

  if (recommendations.length === 0) {
    listEl.innerHTML = `
      <tr>
        <td colspan="7" class="py-6 text-center text-slate-500 font-semibold bg-slate-900/10 rounded-xl border border-slate-900/40">
          <i data-lucide="check-square" class="w-5 h-5 mx-auto text-emerald-500 mb-1.5"></i>
          <span>No pending SIM replacements required.</span>
        </td>
      </tr>
    `;
    if (window.lucide) window.lucide.createIcons({ node: listEl });
    return;
  }

  listEl.innerHTML = recommendations.map(rec => {
    let pBadge = "bg-rose-500/10 text-rose-450 border border-rose-500/20";
    if (rec.priority === "High") pBadge = "bg-orange-500/10 text-orange-400 border border-orange-500/20";
    else if (rec.priority === "Medium") pBadge = "bg-amber-500/10 text-amber-400 border border-amber-500/20";
    else if (rec.priority === "Low") pBadge = "bg-slate-800 text-slate-400";

    return `
      <tr class="hover:bg-slate-900/40 border-b border-slate-900/50 transition-colors">
        <td class="py-3">
          <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400">${rec.machine}</span>
          <span class="text-[10px] text-slate-500 font-bold ml-1">${rec.slot}</span>
        </td>
        <td class="py-3 font-semibold text-white">${rec.simId}</td>
        <td class="py-3 text-center"><span class="px-1.5 py-0.5 rounded bg-slate-950 text-rose-500 font-bold text-[10px]">${rec.healthScore}/100</span></td>
        <td class="py-3 text-slate-300 font-semibold">${rec.replacementSimId || "SIM-Reserve"}</td>
        <td class="py-3">
          <span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide ${pBadge}">${rec.priority}</span>
        </td>
        <td class="py-3 text-slate-400 truncate max-w-[120px]" title="${rec.reason}">${rec.reason}</td>
        <td class="py-3 text-right">
          <div class="flex items-center justify-end gap-1.5">
            <button class="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-bold shadow shadow-indigo-600/10" 
                    onclick="window.dispatchEvent(new CustomEvent('quick-action-trigger', { detail: { action: 'replace', id: '${rec.simId}' } }))">Replace Now</button>
            <button class="px-2 py-1 rounded bg-slate-900 hover:bg-slate-850 text-slate-500 text-[9px] font-bold border border-slate-800" 
                    onclick="toast.show('Replacement suggestion deferred.', 'info')">Ignore</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons({ node: listEl });
}

// 6. Availability Monitoring Widget (Progress indicators)
function renderAvailabilityMonitoring() {
  const stats = dbStore.getDetailedDashboardStats();
  const panel = document.getElementById('availability-monitoring-panel');
  if (!panel) return;

  const sims = dbStore.getSims();
  const replacements = dbStore.getReplacements();

  const totalReserve = sims.filter(s => !s.machine || !s.slot).length;
  const reservePending = replacements.length;
  const totalSlots = stats.totalSlots;
  const healthyOccupied = stats.healthySlots;
  const emptySlots = stats.emptySlots;
  const threshold = 5; // Alert if active spares goes under 5

  const sparesPercentage = Math.round((totalReserve / threshold) * 100);
  const healthySlotsPercentage = Math.round((healthyOccupied / totalSlots) * 100);
  const emptySlotsPercentage = Math.round((emptySlots / totalSlots) * 100);

  panel.innerHTML = `
    <!-- Reserve Replacement Reserve -->
    <div class="space-y-1">
      <div class="flex items-center justify-between text-[10px]">
        <span>Spares In Stock (Threshold: ${threshold})</span>
        <span class="${totalReserve < threshold ? 'text-rose-500 font-extrabold' : 'text-emerald-400'}">${totalReserve} Spares</span>
      </div>
      <div class="w-full bg-slate-950 border border-slate-900 rounded-full h-1.5 overflow-hidden">
        <div class="h-full rounded-full ${totalReserve < threshold ? 'bg-rose-500 shadow-rose-500/20' : 'bg-sky-400'} transition-all duration-300" style="width: ${Math.min(100, sparesPercentage)}%"></div>
      </div>
    </div>

    <!-- Active Swaps Queue -->
    <div class="space-y-1">
      <div class="flex items-center justify-between text-[10px]">
        <span>Replacements Pending Swaps</span>
        <span class="${reservePending > 0 ? 'text-rose-400 animate-pulse' : 'text-slate-500'}">${reservePending} queued</span>
      </div>
      <div class="w-full bg-slate-950 border border-slate-900 rounded-full h-1.5 overflow-hidden">
        <div class="h-full rounded-full bg-amber-500 transition-all duration-300" style="width: ${Math.min(100, reservePending * 10)}%"></div>
      </div>
    </div>

    <!-- Healthy Occupied slots cap -->
    <div class="space-y-1">
      <div class="flex items-center justify-between text-[10px]">
        <span>Healthy Mapped Slots</span>
        <span class="text-emerald-400">${healthyOccupied} / ${totalSlots}</span>
      </div>
      <div class="w-full bg-slate-950 border border-slate-900 rounded-full h-1.5 overflow-hidden">
        <div class="h-full rounded-full bg-emerald-500 transition-all duration-300" style="width: ${healthySlotsPercentage}%"></div>
      </div>
    </div>

    <!-- Empty slots cap -->
    <div class="space-y-1">
      <div class="flex items-center justify-between text-[10px]">
        <span>Rack Slots Availability</span>
        <span class="text-sky-400">${emptySlots} Empty Slots</span>
      </div>
      <div class="w-full bg-slate-950 border border-slate-900 rounded-full h-1.5 overflow-hidden">
        <div class="h-full rounded-full bg-sky-400 transition-all duration-300" style="width: ${emptySlotsPercentage}%"></div>
      </div>
    </div>
  `;
}

// 7. Timeline Activity Feed
function renderTimelineActivityFeed() {
  const activities = dbStore.getActivities();
  const feed = document.getElementById('activity-timeline-feed');
  if (!feed) return;

  if (activities.length === 0) {
    feed.innerHTML = `
      <p class="py-6 text-center text-slate-500 font-semibold">No operational updates logged.</p>
    `;
    return;
  }

  feed.innerHTML = activities.slice(0, 5).map(act => {
    let icon = "activity";
    let iconColor = "text-indigo-400";
    let iconBg = "bg-indigo-500/10";

    switch (act.type) {
      case "recharge":
        icon = "credit-card";
        iconColor = "text-sky-400";
        iconBg = "bg-sky-500/10";
        break;
      case "rotation":
        icon = "refresh-cw";
        iconColor = "text-indigo-400";
        iconBg = "bg-indigo-500/10";
        break;
      case "allocation":
        icon = "git-merge";
        iconColor = "text-teal-400";
        iconBg = "bg-teal-500/10";
        break;
      case "replacement":
        icon = "swap";
        iconColor = "text-amber-400";
        iconBg = "bg-amber-500/10";
        break;
      case "system":
        icon = "settings";
        iconColor = "text-slate-400";
        iconBg = "bg-slate-800";
        break;
    }

    return `
      <div class="flex gap-3 text-xs items-start">
        <div class="w-7 h-7 rounded-lg ${iconBg} border border-slate-850 flex items-center justify-center shrink-0 mt-0.5">
          <i data-lucide="${icon}" class="w-3.5 h-3.5 ${iconColor}"></i>
        </div>
        <div class="flex-grow min-w-0">
          <p class="text-slate-300 font-semibold leading-normal">${act.message}</p>
          <div class="flex items-center gap-1.5 mt-1 text-[9px] text-slate-500 font-bold">
            <span>${act.time}</span>
            <span>•</span>
            <span class="font-mono">${act.timestamp}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons({ node: feed });
}

// 8. Alerts Feed with Resolving
function renderAlertsFeed() {
  const alerts = dbStore.getAlerts();
  const feed = document.getElementById('dashboard-alerts-feed');
  if (!feed) return;

  if (alerts.length === 0) {
    feed.innerHTML = `
      <div class="py-8 text-center text-slate-500 font-medium">
        <i data-lucide="shield-check" class="w-6 h-6 mx-auto text-emerald-500/80 mb-2"></i>
        <span>No live alerts reported.</span>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ node: feed });
    return;
  }

  feed.innerHTML = alerts.map(alert => {
    let borderGlow = "border-l-indigo-500";
    let icon = "info";
    let iconColor = "text-sky-400";

    if (alert.type === "error") {
      borderGlow = "border-l-rose-500";
      icon = "shield-alert";
      iconColor = "text-rose-400 animate-pulse";
    } else if (alert.type === "warning") {
      borderGlow = "border-l-amber-500";
      icon = "alert-triangle";
      iconColor = "text-amber-400";
    } else if (alert.type === "success") {
      borderGlow = "border-l-emerald-500";
      icon = "check-circle";
      iconColor = "text-emerald-400";
    }

    return `
      <div class="p-3 bg-slate-900/60 border border-slate-850 border-l-4 ${borderGlow} rounded-xl shadow flex flex-col gap-2.5 transition-all hover:bg-slate-850/60">
        <div class="flex gap-2.5 items-start">
          <i data-lucide="${icon}" class="w-4 h-4 mt-0.5 flex-shrink-0 ${iconColor}"></i>
          <div class="flex-grow min-w-0">
            <p class="text-slate-350 font-semibold leading-tight text-[11px]">${alert.message}</p>
            <div class="flex items-center gap-1.5 mt-1.5 text-[9px] text-slate-500 font-bold">
              <span>${alert.time}</span>
              <span>•</span>
              <span class="font-mono text-slate-600">${alert.timestamp}</span>
            </div>
          </div>
        </div>
        <div class="flex items-center justify-end gap-1.5 border-t border-slate-950/40 pt-2 mt-1">
          <button class="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 hover:bg-rose-900/20 hover:text-rose-400 text-[9px] font-bold text-slate-400 transition-colors" 
                  onclick="dbStore.resolveAlert('${alert.id}')">Resolve</button>
          <button class="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 hover:bg-indigo-650 hover:text-white text-[9px] font-bold text-slate-400 transition-colors" 
                  onclick="toast.show('Details: ${alert.message.replace(/'/g, "\\'")}', 'info')">Details</button>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons({ node: feed });
}

// 9. Upgraded Chart.js Controllers (4 Charts)
function initCharts() {
  const stats = dbStore.getDetailedDashboardStats();
  const machines = dbStore.getMachines();

  // 1. Slot Statuses Pie Chart
  const slotCtx = document.getElementById('chart-slot-distribution');
  if (slotCtx) {
    charts.slotDistribution = new Chart(slotCtx, {
      type: 'pie',
      data: {
        labels: ["Healthy", "Occupied", "Empty", "Spam Warning", "Replacement Required", "Suspended"],
        datasets: [{
          data: [stats.healthySlots, stats.assignedSims, stats.emptySlots, stats.warningSlots, stats.replacementRequired, stats.suspendedSims],
          backgroundColor: ["#10b981", "#3b82f6", "#334155", "#f59e0b", "#ef4444", "#8b5cf6"],
          borderWidth: 2,
          borderColor: "#0f172a"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        }
      }
    });
    renderSlotLegend(stats);
  }

  // 2. Machine loads (Horizontal Bar Chart)
  const loadCtx = document.getElementById('chart-machine-loads');
  if (loadCtx) {
    charts.machineLoads = new Chart(loadCtx, {
      type: 'bar',
      data: {
        labels: machines.map(m => m.machineId),
        datasets: [{
          label: "Capacity Utilization %",
          data: machines.map(m => m.progress),
          backgroundColor: machines.map(m => {
            if (m.progress > 90) return "rgba(239, 68, 68, 0.7)";
            if (m.progress > 75) return "rgba(245, 158, 11, 0.7)";
            return "rgba(99, 102, 241, 0.7)";
          }),
          borderRadius: 4,
          borderWidth: 0
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            min: 0,
            max: 100,
            grid: { color: "rgba(255,255,255,0.02)" },
            ticks: { color: "#64748b", font: { size: 8 } }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#64748b", font: { size: 8 } }
          }
        }
      }
    });
  }

  // 3. Healthy SIM Inventory Trend (Area Chart - Last 30 Days)
  const invCtx = document.getElementById('chart-inventory-trend');
  if (invCtx) {
    charts.inventoryTrend = new Chart(invCtx, {
      type: 'line',
      data: {
        labels: ["Day 05", "Day 10", "Day 15", "Day 20", "Day 25", "Day 30"],
        datasets: [{
          label: "Reserve Spares",
          data: [8, 12, 10, 15, 14, stats.availableSims],
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56, 189, 248, 0.05)",
          borderWidth: 2,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            grid: { color: "rgba(255,255,255,0.02)" },
            ticks: { color: "#64748b", font: { size: 8 } }
          },
          x: {
            grid: { display: false },
            ticks: { color: "#64748b", font: { size: 8 } }
          }
        }
      }
    });
  }

  // 4. Replacement Trend (Line Chart)
  const repCtx = document.getElementById('chart-replacement-trend');
  if (repCtx) {
    charts.replacementTrend = new Chart(repCtx, {
      type: 'line',
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [
          {
            label: "Completed",
            data: [3, 2, 4, 1, 5, 2, 3],
            borderColor: "#10b981",
            borderWidth: 1.5,
            tension: 0.1,
            fill: false
          },
          {
            label: "Pending",
            data: [1, 2, 3, 2, 2, 3, stats.replacementRequired],
            borderColor: "#f59e0b",
            borderWidth: 1.5,
            borderDash: [4, 4],
            tension: 0.1,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: {
              boxWidth: 8,
              font: { size: 8, weight: 'bold' },
              color: '#94a3b8'
            }
          }
        },
        scales: {
          y: {
            grid: { color: "rgba(255,255,255,0.02)" },
            ticks: { color: "#64748b", font: { size: 8 } }
          },
          x: {
            grid: { display: false },
            ticks: { color: "#64748b", font: { size: 8 } }
          }
        }
      }
    });
  }
}

function updateCharts() {
  const stats = dbStore.getDetailedDashboardStats();
  const machines = dbStore.getMachines();

  if (charts.slotDistribution) {
    charts.slotDistribution.data.datasets[0].data = [
      stats.healthySlots,
      stats.assignedSims,
      stats.emptySlots,
      stats.warningSlots,
      stats.replacementRequired,
      stats.suspendedSims
    ];
    charts.slotDistribution.update();
    renderSlotLegend(stats);
  }

  if (charts.machineLoads) {
    charts.machineLoads.data.labels = machines.map(m => m.machineId);
    charts.machineLoads.data.datasets[0].data = machines.map(m => m.progress);
    charts.machineLoads.update();
  }

  if (charts.inventoryTrend) {
    charts.inventoryTrend.data.datasets[0].data[5] = stats.availableSims;
    charts.inventoryTrend.update();
  }

  if (charts.replacementTrend) {
    charts.replacementTrend.data.datasets[1].data[6] = stats.replacementRequired;
    charts.replacementTrend.update();
  }
}

function renderSlotLegend(stats) {
  const legend = document.getElementById('chart-slot-legend');
  if (!legend) return;

  legend.innerHTML = `
    <div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded bg-emerald-500"></span><span>Healthy: ${stats.healthySlots}</span></div>
    <div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded bg-blue-500"></span><span>Occupied: ${stats.assignedSims}</span></div>
    <div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded bg-slate-600"></span><span>Empty: ${stats.emptySlots}</span></div>
    <div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded bg-amber-500"></span><span>Warn: ${stats.warningSlots}</span></div>
  `;
}

// 10. Advanced Filters - CSV Export utility
function exportSIMsToCSV() {
  const sims = dbStore.getSims();
  
  // Format table rows into CSV
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "SIM ID,Phone Number,ICCID,Operator,Machine,Slot,Client,Spam Score,Balance,Status\n";

  sims.forEach(s => {
    const row = [
      s.simId,
      `"${s.phoneNumber}"`,
      `"${s.simNumber}"`,
      s.operator,
      s.machine || "None",
      s.slot || "Unassigned",
      `"${s.client}"`,
      s.spamScore,
      s.balance.toFixed(2),
      s.status
    ].join(",");
    csvContent += row + "\n";
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `sim_operations_export_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  toast.show("Successfully generated and downloaded CSV report.", "success");
  dbStore.addActivity("system", "CSV raw inventory exported by operator.");
}

// Background Traffic Simulation
function startTrafficSimulation() {
  simulationInterval = setInterval(() => {
    const sims = dbStore.getSims();
    if (sims.length === 0) return;

    // Pick random SIM to mutate
    const idx = Math.floor(Math.random() * sims.length);
    const targetSim = sims[idx];

    // Decrement balance or increment spam
    const decision = Math.random();
    if (decision < 0.6) {
      // Deduct balance
      const deduction = parseFloat((Math.random() * 1.5).toFixed(2));
      targetSim.balance = Math.max(0, targetSim.balance - deduction);
      
      if (targetSim.balance <= 5 && targetSim.balance + deduction > 5) {
        dbStore.addAlert("warning", `SIM ${targetSim.simId} balance fell under threshold limit (Low Balance: ₹${targetSim.balance.toFixed(2)})`);
        dbStore.addActivity("system", `Alert: SIM ${targetSim.simId} balance falls below threshold`);
      }
    } else {
      // Increase spam score
      const spamIncrease = Math.floor(Math.random() * 12) + 2;
      targetSim.spamScore = Math.min(100, targetSim.spamScore + spamIncrease);

      if (targetSim.spamScore >= 80 && targetSim.spamScore - spamIncrease < 80) {
        targetSim.health = "Spam";
        targetSim.status = "Replacement Required";
        dbStore.addAlert("error", `Critical: SIM ${targetSim.simId} score hit spam threshold (${targetSim.spamScore}%)`);
        dbStore.addActivity("system", `System marked SIM ${targetSim.simId} for card replacement`);

        // Insert into replacements
        const replacements = dbStore.getReplacements();
        if (!replacements.some(r => r.simId === targetSim.simId)) {
          replacements.push({
            id: `rep-${Date.now()}`,
            machine: targetSim.machine || "M-01",
            slot: targetSim.slot || "Slot 01",
            simId: targetSim.simId,
            healthScore: 100 - targetSim.spamScore,
            replacementSimId: "SIM-Reserve",
            priority: "High",
            reason: "Simulated traffic spam signature lock"
          });
          dbStore.saveReplacements(replacements);
        }
      }
    }

    dbStore.saveSims(sims);
  }, 12000);
}

function stopTrafficSimulation() {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }
}

// Action Handlers Router
function handleQuickAction(action, id = null) {
  const actionName = typeof action === 'string' ? action : action.action;

  switch (actionName) {
    case 'add-sim':
      modal.openAddSim();
      break;
    case 'import-sims':
    case 'import-inventory':
      modal.openImportSims();
      break;
    case 'recharge':
    case 'recharge-sim':
      modal.openRecharge(id);
      break;
    case 'rotate':
      modal.openRotate(id);
      break;
    case 'replace':
      modal.openReplace(id);
      break;
    case 'allocate':
      modal.openAllocate(id);
      break;
    case 'add-machine':
      modal.openAddMachine();
      break;
    case 'export':
    case 'export-inventory':
    case 'generate-report':
      exportSIMsToCSV();
      break;
    case 'activate':
      if (id) {
        updateSIMStatus(id, "Healthy");
        toast.show(`SIM ${id} activated successfully.`, "success");
      } else {
        modal.open("Activate Channel", `
          <form class="space-y-4 text-xs">
            <div>
              <label class="block text-slate-400 font-semibold mb-1">Select SIM to Activate</label>
              <select id="act-sim-id" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200">
                ${dbStore.getSims().filter(s => s.status === 'Inactive' || s.status === 'Suspended').map(s => `<option value="${s.simId}">${s.simId} (${s.phoneNumber})</option>`).join('')}
              </select>
            </div>
          </form>
        `, () => {
          const simId = document.getElementById('act-sim-id').value;
          updateSIMStatus(simId, "Healthy");
          toast.show(`SIM channel ${simId} boot loader active.`, 'success');
        });
      }
      break;
    case 'deactivate':
      if (id) {
        updateSIMStatus(id, "Inactive");
        toast.show(`SIM ${id} status set to Inactive.`, "info");
      } else {
        modal.open("Deactivate Channel", `
          <form class="space-y-4 text-xs">
            <div>
              <label class="block text-slate-400 font-semibold mb-1">Select SIM to Deactivate</label>
              <select id="deact-sim-id" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200">
                ${dbStore.getSims().filter(s => s.status !== 'Inactive').map(s => `<option value="${s.simId}">${s.simId} (${s.phoneNumber})</option>`).join('')}
              </select>
            </div>
          </form>
        `, () => {
          const simId = document.getElementById('deact-sim-id').value;
          updateSIMStatus(simId, "Inactive");
          toast.show(`SIM channel ${simId} status set to Inactive.`, 'info');
        });
      }
      break;
    case 'create-group':
      modal.open("Create SIM Group", `
        <form class="space-y-4 text-xs">
          <div>
            <label class="block text-slate-400 font-semibold mb-1">Group Title Pool</label>
            <input type="text" required placeholder="e.g. Roaming VPN Pool" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200">
          </div>
          <div>
            <label class="block text-slate-400 font-semibold mb-1">Routing Carrier</label>
            <select class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200">
              <option>AT&T</option>
              <option>T-Mobile</option>
              <option>Verizon</option>
            </select>
          </div>
        </form>
      `, () => {
        toast.show("New operations group pool registered.", "success");
        dbStore.addActivity("system", "New network routing group profile created.");
      });
      break;
    case 'view-alerts':
      window.location.href = "alerts.html";
      break;
    case 'health-scan':
      toast.show("Full NOC network slots health scan initiated...", "info");
      dbStore.addActivity("system", "Operator triggered full module health scan.");
      setTimeout(() => {
        toast.show("Racks diagnostic complete. 0 new issues.", "success");
      }, 1500);
      break;
    case 'view-sim':
      if (id) {
        const sims = dbStore.getSims();
        const sim = sims.find(s => s.simId === id);
        if (sim) {
          modal.open("SIM Card Profile Details", `
            <div class="space-y-3.5 text-xs text-slate-300 font-medium">
              <div class="grid grid-cols-2 gap-4">
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">SIM Identification ID</label><span class="text-white font-semibold">${sim.simId}</span></div>
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">Network Operator</label><span class="text-indigo-400 font-bold">${sim.operator}</span></div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">Mobile MSISDN</label><span class="text-white">${sim.phoneNumber}</span></div>
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">Physical ICCID</label><span class="font-mono text-slate-400">${sim.simNumber}</span></div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">Machine Rack</label><span class="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-400">${sim.machine || 'None'}</span></div>
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">Device Slot</label><span class="text-slate-300">${sim.slot || 'Unassigned'}</span></div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">Associated Client</label><span class="text-slate-200 font-semibold">${sim.client}</span></div>
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">Account Balance</label><span class="text-emerald-400 font-semibold">₹${sim.balance.toFixed(2)}</span></div>
              </div>
              <div class="grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-3">
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">Spam score risk</label><span class="text-amber-500 font-bold">${sim.spamScore}%</span></div>
                <div><label class="text-slate-500 text-[10px] block uppercase font-bold">System Status</label><span class="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold text-indigo-400">${sim.status}</span></div>
              </div>
            </div>
          `);
        }
      }
      break;
  }
}

function updateSIMStatus(simId, status) {
  const sims = dbStore.getSims();
  const idx = sims.findIndex(s => s.simId === simId);
  if (idx !== -1) {
    sims[idx].status = status;
    sims[idx].health = status;
    dbStore.saveSims(sims);
    dbStore.addActivity("system", `SIM ${simId} status set to ${status}`);
  }
}
