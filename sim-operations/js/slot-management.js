import { dbStore } from './data.js';
import { modal } from '../components/modal.js';
import { toast } from '../components/toast.js';

let selectedSlotData = null; // { machineId, slotNum, sim }

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    initSlotsPage();
  }, 50);
});

function initSlotsPage() {
  renderRacksGrid();

  // Listeners
  const filterDropdown = document.getElementById('slots-machine-filter');
  if (filterDropdown) {
    filterDropdown.addEventListener('change', () => {
      renderRacksGrid();
    });
  }

  // Close drawer
  const closeBtn = document.getElementById('close-drawer-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeSlotDrawer);
  }

  // Drawer Actions binding
  const btnRecharge = document.getElementById('drawer-btn-recharge');
  const btnReplace = document.getElementById('drawer-btn-replace');
  const btnDeactivate = document.getElementById('drawer-btn-deactivate');
  const btnHistory = document.getElementById('drawer-btn-history');
  const btnAssign = document.getElementById('drawer-btn-assign');

  if (btnRecharge) {
    btnRecharge.addEventListener('click', () => {
      if (selectedSlotData && selectedSlotData.sim) {
        modal.openRecharge(selectedSlotData.sim.simId);
        closeSlotDrawer();
      } else {
        toast.show("This slot does not hold an active SIM card.", "warning");
      }
    });
  }

  if (btnReplace) {
    btnReplace.addEventListener('click', () => {
      if (selectedSlotData && selectedSlotData.sim) {
        modal.openReplace(selectedSlotData.sim.simId);
        closeSlotDrawer();
      } else {
        toast.show("No hardware card installed in this slot.", "warning");
      }
    });
  }

  if (btnDeactivate) {
    btnDeactivate.addEventListener('click', () => {
      if (selectedSlotData && selectedSlotData.sim) {
        const sims = dbStore.getSims();
        const idx = sims.findIndex(s => s.simId === selectedSlotData.sim.simId);
        if (idx !== -1) {
          sims[idx].status = "Inactive";
          sims[idx].health = "Inactive";
          dbStore.saveSims(sims);
          dbStore.addActivity("system", `Deactivated SIM channel ${selectedSlotData.sim.simId} from Slot Inspector`);
          toast.show(`SIM ${selectedSlotData.sim.simId} status set to Inactive.`, "info");
          closeSlotDrawer();
        }
      } else {
        toast.show("No active connection to deactivate.", "warning");
      }
    });
  }

  if (btnHistory) {
    btnHistory.addEventListener('click', () => {
      if (selectedSlotData && selectedSlotData.sim) {
        modal.open("SIM Health History", `
          <div class="space-y-3 text-xs text-slate-350">
            <p class="font-bold text-white mb-2">Diagnostic Log Ledger (SIM: ${selectedSlotData.sim.simId})</p>
            <div class="border-l-2 border-indigo-500 pl-3.5 space-y-3">
              <div>
                <span class="text-slate-500 font-bold block">15 mins ago</span>
                <span class="text-slate-300 font-semibold">Active data connection established - Signal -68dBm</span>
              </div>
              <div>
                <span class="text-slate-500 font-bold block">3 hrs ago</span>
                <span class="text-slate-350 font-semibold">Recharged balance +₹25.00 via Billing Guard API</span>
              </div>
              <div>
                <span class="text-slate-500 font-bold block">12 hrs ago</span>
                <span class="text-amber-400 font-semibold">Authentication warning - network carrier timeout retried</span>
              </div>
              <div>
                <span class="text-slate-500 font-bold block">2 days ago</span>
                <span class="text-slate-300 font-semibold">Physical hardware card plugged into M-03 slot</span>
              </div>
            </div>
          </div>
        `);
      } else {
        toast.show("Slot is currently unoccupied.", "warning");
      }
    });
  }

  if (btnAssign) {
    btnAssign.addEventListener('click', () => {
      if (selectedSlotData) {
        // Open allocate SIM modal
        modal.openAllocate();
        closeSlotDrawer();
      }
    });
  }

  // Listen to DB update
  window.addEventListener('db-update', () => {
    renderRacksGrid();
  });
}

function renderRacksGrid() {
  const filter = document.getElementById('slots-machine-filter').value;
  const container = document.getElementById('slots-grid-container');
  if (!container) return;

  const sims = dbStore.getSims();
  let machines = dbStore.getMachines();

  if (filter !== 'all') {
    machines = machines.filter(m => m.machineId === filter);
  }

  container.innerHTML = machines.map(m => {
    const totalSlots = m.totalSlots;
    let slotCardsHtml = "";

    for (let i = 1; i <= totalSlots; i++) {
      const slotName = `Slot ${String(i).padStart(2, '0')}`;
      const sim = sims.find(s => s.machine === m.machineId && s.slot === slotName);

      // Color mapping logic
      let colorClass = "bg-slate-800/80 border-slate-700 shadow-none"; // Empty
      let stateDot = "bg-slate-600";
      let statusText = "EMPTY";

      if (sim) {
        if (sim.balance <= 5) {
          colorClass = "bg-amber-950/20 border-amber-900/50 hover:border-amber-500/40";
          stateDot = "bg-amber-500 shadow-amber-500/20";
          statusText = sim.simId;
        } else {
          switch (sim.status) {
            case "Healthy":
              colorClass = "bg-emerald-950/20 border-emerald-900/50 hover:border-emerald-500/40";
              stateDot = "bg-emerald-500 shadow-emerald-500/20";
              statusText = sim.simId;
              break;
            case "Assigned":
              colorClass = "bg-blue-950/20 border-blue-900/50 hover:border-blue-500/40";
              stateDot = "bg-blue-500 shadow-blue-500/20";
              statusText = sim.simId;
              break;
            case "Spam Risk":
              colorClass = "bg-amber-950/20 border-amber-900/50 hover:border-amber-500/40";
              stateDot = "bg-amber-500 shadow-amber-500/20";
              statusText = sim.simId;
              break;
            case "Spam":
            case "Replacement Required":
              colorClass = "bg-rose-950/20 border-rose-900/50 hover:border-rose-500/40";
              stateDot = "bg-rose-500 shadow-rose-500/20";
              statusText = sim.simId;
              break;
            case "Suspended":
              colorClass = "bg-purple-950/20 border-purple-900/50 hover:border-purple-500/40";
              stateDot = "bg-purple-500 shadow-purple-500/20";
              statusText = sim.simId;
              break;
            case "Inactive":
              colorClass = "bg-slate-800/40 border-slate-900 hover:border-slate-800";
              stateDot = "bg-slate-500";
              statusText = sim.simId;
              break;
          }
        }
      }

      slotCardsHtml += `
        <div class="p-2 bg-slate-950 border rounded-lg flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:scale-102 ${colorClass}"
             onclick="window.dispatchEvent(new CustomEvent('slot-card-click', { detail: { machineId: '${m.machineId}', slotName: '${slotName}', simId: '${sim ? sim.simId : ''}' } }))">
          <span class="text-[8px] text-slate-500 font-bold mb-1">${String(i).padStart(2, '0')}</span>
          <span class="w-2 h-2 rounded-full ${stateDot} mb-1.5"></span>
          <span class="text-[8px] font-bold tracking-wide truncate w-full ${sim ? 'text-slate-350' : 'text-slate-500'}">${statusText}</span>
        </div>
      `;
    }

    return `
      <div class="glass-panel border border-slate-900 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
        <div class="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-4">
          <span class="text-xs font-bold text-white flex items-center gap-1.5"><i data-lucide="cpu" class="w-4 h-4 text-indigo-400"></i> ${m.name} (${m.machineId})</span>
          <span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">${m.healthPercentage}% Load Health</span>
        </div>
        <div class="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
          ${slotCardsHtml}
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons({ node: container });
}

// Slot click listener
window.addEventListener('slot-card-click', (e) => {
  const { machineId, slotName, simId } = e.detail;
  openSlotDrawer(machineId, slotName, simId);
});

function openSlotDrawer(machineId, slotName, simId) {
  const drawer = document.getElementById('slot-detail-drawer');
  const content = document.getElementById('drawer-content');
  if (!drawer || !content) return;

  const sims = dbStore.getSims();
  const sim = simId ? sims.find(s => s.simId === simId) : null;

  selectedSlotData = { machineId, slotNum: slotName, sim };

  // Fill content
  if (sim) {
    const isSpam = sim.spamScore >= 80;
    const isWarn = sim.spamScore >= 50 && sim.spamScore < 80;
    const recommendation = isSpam ? "CRITICAL: Replace card immediately" : (isWarn ? "HIGH: Cooldown rotation recommended" : "None - Channel healthy");

    content.innerHTML = `
      <div class="space-y-3 text-[11px]">
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Machine Rack</label><span class="text-white font-semibold">${machineId}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Slot Position</label><span class="text-white font-semibold">${slotName}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">SIM ID</label><span class="text-indigo-400 font-bold font-mono">${sim.simId}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Operator</label><span class="text-slate-200 font-semibold">${sim.operator}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Associated Client</label><span class="text-slate-200 font-semibold">${sim.client}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Status Badge</label><span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-950 border border-slate-800 text-slate-350">${sim.status}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Spam score risk</label><span class="font-bold text-amber-500">${sim.spamScore}%</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Carrier Balance</label><span class="text-emerald-400 font-bold">₹${sim.balance.toFixed(2)}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">MSISDN Number</label><span class="text-slate-300 font-mono">${sim.phoneNumber}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Physical ICCID</label><span class="text-slate-400 font-mono">${sim.simNumber}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Activation Date</label><span class="text-slate-400">2026-04-12</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Last Recharge Date</label><span class="text-slate-400">${sim.lastRecharge}</span></div>
        <div><label class="text-slate-500 text-[9px] block uppercase font-bold">Hourly Data Usage</label><span class="text-slate-300">18.4 KB / hr</span></div>
        <div class="border-t border-slate-800 pt-2.5 mt-2">
          <label class="text-slate-500 text-[9px] block uppercase font-bold">System Recommendation</label>
          <span class="font-extrabold ${isSpam ? 'text-rose-500' : (isWarn ? 'text-amber-500' : 'text-emerald-500')}">${recommendation}</span>
        </div>
      </div>
    `;

    // Show/hide correct buttons
    document.getElementById('drawer-btn-recharge').classList.remove('hidden');
    document.getElementById('drawer-btn-replace').classList.remove('hidden');
    document.getElementById('drawer-btn-deactivate').classList.remove('hidden');
    document.getElementById('drawer-btn-history').classList.remove('hidden');
    document.getElementById('drawer-btn-assign').classList.add('hidden');
  } else {
    content.innerHTML = `
      <div class="space-y-3 text-[11px] py-4 text-center text-slate-500">
        <i data-lucide="info" class="w-8 h-8 mx-auto text-slate-500 mb-2"></i>
        <p class="font-semibold text-slate-400 mb-1">Unoccupied Slot</p>
        <p class="text-[10px] text-slate-500">Machine: ${machineId} | ${slotName}</p>
        <p class="text-[10px] text-slate-500 leading-normal mt-2">This physical connector has no registered SIM profile active. You can allocate a spares SIM card to this slot.</p>
      </div>
    `;

    document.getElementById('drawer-btn-recharge').classList.add('hidden');
    document.getElementById('drawer-btn-replace').classList.add('hidden');
    document.getElementById('drawer-btn-deactivate').classList.add('hidden');
    document.getElementById('drawer-btn-history').classList.add('hidden');
    document.getElementById('drawer-btn-assign').classList.remove('hidden');
  }

  // Slide-in
  drawer.classList.remove('translate-x-full');
  if (window.lucide) window.lucide.createIcons({ node: drawer });
}

function closeSlotDrawer() {
  const drawer = document.getElementById('slot-detail-drawer');
  if (drawer) {
    drawer.classList.add('translate-x-full');
  }
  selectedSlotData = null;
}
