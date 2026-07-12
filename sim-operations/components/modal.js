import { dbStore } from '../js/data.js';
import { toast } from './toast.js';

class ModalManager {
  constructor() {
    this.modalOverlay = null;
    this.createOverlay();
  }

  createOverlay() {
    this.modalOverlay = document.createElement('div');
    this.modalOverlay.id = 'modal-overlay';
    this.modalOverlay.className = 'fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-[999] flex items-center justify-center p-4 opacity-0 pointer-events-none transition-opacity duration-300';
    document.body.appendChild(this.modalOverlay);

    // Click outside to close
    this.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.modalOverlay) {
        this.close();
      }
    });
  }

  open(title, contentHtml, onConfirm = null) {
    if (!this.modalOverlay) this.createOverlay();

    this.modalOverlay.innerHTML = `
      <div class="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden transform scale-95 opacity-0 transition-all duration-300">
        <!-- Modal Header -->
        <div class="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <h3 class="text-sm font-bold text-white tracking-wide">${title}</h3>
          <button id="modal-close-btn" class="p-1 rounded-md text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>
        <!-- Modal Content -->
        <div class="px-6 py-5 max-h-[70vh] overflow-y-auto">
          ${contentHtml}
        </div>
        <!-- Modal Footer -->
        <div class="px-6 py-4 bg-slate-900/50 border-t border-slate-800/80 flex items-center justify-end gap-3">
          <button id="modal-cancel-btn" class="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors">Cancel</button>
          <button id="modal-submit-btn" class="px-4.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white shadow-lg shadow-indigo-600/10 transition-all">Confirm</button>
        </div>
      </div>
    `;

    // Make visible
    this.modalOverlay.classList.remove('opacity-0', 'pointer-events-none');
    
    // Animate scale in
    const dialog = this.modalOverlay.querySelector('div');
    setTimeout(() => {
      dialog.classList.remove('scale-95', 'opacity-0');
    }, 10);

    if (window.lucide) {
      window.lucide.createIcons({ node: this.modalOverlay });
    }

    // Modal Action Bindings
    const closeBtn = this.modalOverlay.querySelector('#modal-close-btn');
    const cancelBtn = this.modalOverlay.querySelector('#modal-cancel-btn');
    const submitBtn = this.modalOverlay.querySelector('#modal-submit-btn');

    closeBtn.addEventListener('click', () => this.close());
    cancelBtn.addEventListener('click', () => this.close());

    submitBtn.addEventListener('click', () => {
      const form = this.modalOverlay.querySelector('form');
      let data = {};
      if (form) {
        if (!form.reportValidity()) return;
        const formData = new FormData(form);
        for (let [key, value] of formData.entries()) {
          data[key] = value;
        }
      }

      if (onConfirm) {
        const success = onConfirm(data);
        if (success !== false) {
          this.close();
        }
      } else {
        this.close();
      }
    });
  }

  close() {
    if (!this.modalOverlay) return;
    const dialog = this.modalOverlay.querySelector('div');
    if (dialog) {
      dialog.classList.add('scale-95', 'opacity-0');
    }
    setTimeout(() => {
      this.modalOverlay.classList.add('opacity-0', 'pointer-events-none');
      this.modalOverlay.innerHTML = '';
    }, 150);
  }

  // --- Specialized Modals ---

  openAddSim() {
    const machines = dbStore.getMachines();
    const content = `
      <form class="space-y-4 text-xs">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-slate-400 font-semibold mb-1">SIM Number (ICCID)</label>
            <input type="text" name="simNumber" required placeholder="89014..." class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
          </div>
          <div>
            <label class="block text-slate-400 font-semibold mb-1">Phone Number (MSISDN)</label>
            <input type="text" name="phoneNumber" required placeholder="+1 (555) ..." class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-slate-400 font-semibold mb-1">Assign Machine</label>
            <select name="machine" required class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
              ${machines.map(m => `<option value="${m.machineId}">${m.machineId} (${m.name})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-slate-400 font-semibold mb-1">Assign Slot</label>
            <select name="slot" required class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
              ${Array.from({ length: 16 }, (_, i) => `Slot ${String(i + 1).padStart(2, '0')}`).map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-slate-400 font-semibold mb-1">Operator</label>
            <select name="operator" required class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
              <option value="T-Mobile">T-Mobile</option>
              <option value="AT&T">AT&T</option>
              <option value="Verizon">Verizon</option>
              <option value="Vodafone">Vodafone</option>
              <option value="Orange">Orange</option>
            </select>
          </div>
          <div>
            <label class="block text-slate-400 font-semibold mb-1">Initial Balance (₹)</label>
            <input type="number" name="balance" required min="0" step="0.01" value="10.00" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
          </div>
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Client Name</label>
          <input type="text" name="client" required placeholder="e.g. ApexRetail LLC" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
        </div>
      </form>
    `;

    this.open("Add New SIM Card", content, (data) => {
      if (data.simNumber && data.phoneNumber) {
        dbStore.addSim(data);
        toast.show(`SIM Card ${data.phoneNumber} added successfully.`, 'success');
        return true;
      }
      return false;
    });
  }

  openImportSims() {
    const content = `
      <form class="space-y-4 text-xs">
        <div class="border-2 border-dashed border-slate-800 hover:border-indigo-500/40 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-950/40">
          <i data-lucide="cloud-upload" class="w-8 h-8 text-slate-500 mb-2.5"></i>
          <span class="font-semibold text-slate-300 mb-1">Drag and drop file here</span>
          <span class="text-slate-500 text-[10px]">Supports .csv, .txt (Limit 5MB)</span>
          <input type="file" required accept=".csv,.txt" class="hidden" id="import-file-input">
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Select Mapping Schema</label>
          <select class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none">
            <option>Default (ICCID, MSISDN, Operator, Machine, Slot)</option>
            <option>Telecom-Standard (ICCID, MSISDN)</option>
          </select>
        </div>
      </form>
    `;
    this.open("Bulk Import SIM Cards", content, () => {
      // Simulate import
      const importedCount = Math.floor(Math.random() * 15) + 5;
      dbStore.addAlert("success", `Bulk imported ${importedCount} SIM Cards from template file`);
      toast.show(`Successfully imported ${importedCount} SIM records into the database.`, 'success');
      return true;
    });
  }

  openRecharge(simId = "") {
    const sims = dbStore.getSims();
    const content = `
      <form class="space-y-4 text-xs">
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Select SIM to Recharge</label>
          <select name="simId" required class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
            ${sims.map(s => `<option value="${s.simId}" ${s.simId === simId ? 'selected' : ''}>${s.simId} - ${s.phoneNumber} (Bal: ₹${s.balance.toFixed(2)})</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Recharge Amount (₹)</label>
          <div class="grid grid-cols-4 gap-2 mb-2">
            <button type="button" onclick="document.getElementById('recharge-amt-input').value = '10.00'" class="p-2 border border-slate-800 hover:border-indigo-500 rounded bg-slate-950 font-bold hover:text-white transition-colors">₹10</button>
            <button type="button" onclick="document.getElementById('recharge-amt-input').value = '25.00'" class="p-2 border border-slate-800 hover:border-indigo-500 rounded bg-slate-950 font-bold hover:text-white transition-colors">₹25</button>
            <button type="button" onclick="document.getElementById('recharge-amt-input').value = '50.00'" class="p-2 border border-slate-800 hover:border-indigo-500 rounded bg-slate-950 font-bold hover:text-white transition-colors">₹50</button>
            <button type="button" onclick="document.getElementById('recharge-amt-input').value = '100.00'" class="p-2 border border-slate-800 hover:border-indigo-500 rounded bg-slate-950 font-bold hover:text-white transition-colors">₹100</button>
          </div>
          <input type="number" id="recharge-amt-input" name="amount" required min="1" value="25.00" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
        </div>
      </form>
    `;
    this.open("Recharge Carrier Balance", content, (data) => {
      if (data.simId && data.amount) {
        dbStore.rechargeSim(data.simId, data.amount);
        toast.show(`SIM ${data.simId} balance charged by ₹${parseFloat(data.amount).toFixed(2)}.`, 'success');
        return true;
      }
      return false;
    });
  }

  openRotate(simId = "") {
    const sims = dbStore.getSims();
    const content = `
      <form class="space-y-4 text-xs">
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Select SIM to Rotate</label>
          <select name="simId" required class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
            ${sims.map(s => `<option value="${s.simId}" ${s.simId === simId ? 'selected' : ''}>${s.simId} - ${s.phoneNumber} (Current: ${s.machine} / ${s.slot})</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Select Target Slot</label>
          <select name="slot" required class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
            ${Array.from({ length: 16 }, (_, i) => `Slot ${String(i + 1).padStart(2, '0')}`).map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
        </div>
      </form>
    `;
    this.open("Rotate Slot Assignment", content, (data) => {
      if (data.simId && data.slot) {
        dbStore.rotateSim(data.simId, data.slot);
        toast.show(`SIM ${data.simId} rotated to ${data.slot} successfully.`, 'success');
        return true;
      }
      return false;
    });
  }

  openReplace(simId = "") {
    const sims = dbStore.getSims();
    const sim = sims.find(s => s.simId === simId) || sims[0];
    const content = `
      <form class="space-y-4 text-xs">
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Select SIM to Replace</label>
          <select name="simId" required class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
            ${sims.map(s => `<option value="${s.simId}" ${s.simId === simId ? 'selected' : ''}>${s.simId} - ${s.phoneNumber}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">New Physical ICCID</label>
          <input type="text" name="iccid" required value="8901410321112${Math.floor(1000000 + Math.random() * 9000000)}" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">New Phone Number (MSISDN)</label>
          <input type="text" name="phone" required value="+1 (555) 01${Math.floor(10 + Math.random() * 89)}-${Math.floor(1000 + Math.random() * 8999)}" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
        </div>
      </form>
    `;
    this.open("Replace Physical SIM Card", content, (data) => {
      if (data.simId && data.iccid && data.phone) {
        dbStore.replaceSim(data.simId, data.iccid, data.phone);
        toast.show(`SIM ${data.simId} hardware replacement registered.`, 'success');
        return true;
      }
      return false;
    });
  }

  openAllocate(simId = "") {
    const sims = dbStore.getSims();
    const content = `
      <form class="space-y-4 text-xs">
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Select SIM to Allocate</label>
          <select name="simId" id="allocate-sim-select" required class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
            <option value="">-- Choose a SIM card --</option>
            ${sims.map(s => `<option value="${s.simId}" ${s.simId === simId ? 'selected' : ''}>${s.simId} - ${s.phoneNumber}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Select Target Group Pool (Routing)</label>
          <select id="allocate-group-select" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
            <option value="T-Mobile">T-Mobile (SMS Broadcast Pool)</option>
            <option value="AT&T">AT&T (Smart IoT Telemetry)</option>
            <option value="Verizon">Verizon (VPN Gateway)</option>
            <option value="Vodafone">Vodafone (Corporate Roaming)</option>
            <option value="Orange">Orange (Data Roaming)</option>
          </select>
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Client Association</label>
          <input type="text" name="client" required placeholder="e.g. ApexRetail LLC" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
        </div>
        
        <!-- Live Checklist Validation Display -->
        <div id="allocate-checklist-container" class="hidden p-3 bg-slate-950/80 border border-slate-900 rounded-xl space-y-2">
          <p class="font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1"><i data-lucide="shield-check" class="w-3.5 h-3.5 text-indigo-400"></i> Healthy SIM Verification Check</p>
          <div id="check-item-active" class="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
            <i data-lucide="circle" class="w-3.5 h-3.5 text-slate-600"></i> <span>SIM channel is active (not Inactive)</span>
          </div>
          <div id="check-item-suspended" class="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
            <i data-lucide="circle" class="w-3.5 h-3.5 text-slate-600"></i> <span>SIM channel is not suspended</span>
          </div>
          <div id="check-item-available" class="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
            <i data-lucide="circle" class="w-3.5 h-3.5 text-slate-600"></i> <span>SIM card is currently unallocated / available</span>
          </div>
          <div id="check-item-replacement" class="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
            <i data-lucide="circle" class="w-3.5 h-3.5 text-slate-600"></i> <span>SIM is not flagged for hardware replacement</span>
          </div>
          <div id="check-item-group" class="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
            <i data-lucide="circle" class="w-3.5 h-3.5 text-slate-600"></i> <span>SIM operator matches target group configuration</span>
          </div>
        </div>
      </form>
    `;

    this.open("Allocate SIM Channel", content, (data) => {
      // Validate once more on submit
      const selectSimId = document.getElementById('allocate-sim-select').value;
      const selectGroup = document.getElementById('allocate-group-select').value;
      const checkResult = dbStore.verifySimForAssignment(selectSimId, selectGroup);

      if (!checkResult.valid) {
        toast.show("Verification failed! Cannot allocate: " + checkResult.errors[0], "error");
        return false;
      }

      if (data.simId && data.client) {
        const sims = dbStore.getSims();
        const index = sims.findIndex(s => s.simId === data.simId);
        if (index !== -1) {
          sims[index].client = data.client;
          sims[index].operator = selectGroup;
          sims[index].status = "Assigned";
          sims[index].health = "Healthy";
          // Mock assigning slot if they have machine
          if (!sims[index].machine) {
            sims[index].machine = "M-01";
            sims[index].slot = "Slot 05";
          }
          dbStore.saveSims(sims);
          dbStore.addActivity("allocation", `Allocated SIM ${data.simId} to client ${data.client} on ${selectGroup} pool`);
          toast.show(`Successfully allocated SIM ${data.simId} to client: ${data.client}`, 'success');
          return true;
        }
      }
      return false;
    });

    // Hook checklist verification handlers
    setTimeout(() => {
      const simSelect = document.getElementById('allocate-sim-select');
      const groupSelect = document.getElementById('allocate-group-select');
      const container = document.getElementById('allocate-checklist-container');
      const submitBtn = document.getElementById('modal-submit-btn');

      const runChecklistUpdate = () => {
        const val = simSelect.value;
        const groupVal = groupSelect.value;
        if (!val) {
          container.classList.add('hidden');
          return;
        }

        container.classList.remove('hidden');
        const res = dbStore.verifySimForAssignment(val, groupVal);

        updateCheckIndicator("check-item-active", res.checks.active, "SIM channel is active");
        updateCheckIndicator("check-item-suspended", res.checks.notSuspended, "SIM is not suspended");
        updateCheckIndicator("check-item-available", res.checks.available, "SIM card is available & unassigned");
        updateCheckIndicator("check-item-replacement", res.checks.notReplacement, "SIM is not marked for replacement");
        updateCheckIndicator("check-item-group", res.checks.belongsToGroup, `SIM operator belongs to selected group profile (${groupVal})`);

        if (submitBtn) {
          submitBtn.disabled = !res.valid;
          if (!res.valid) {
            submitBtn.classList.add('opacity-45', 'cursor-not-allowed');
          } else {
            submitBtn.classList.remove('opacity-45', 'cursor-not-allowed');
          }
        }
      };

      if (simSelect) simSelect.addEventListener('change', runChecklistUpdate);
      if (groupSelect) groupSelect.addEventListener('change', runChecklistUpdate);

      // Trigger initial
      if (simId) runChecklistUpdate();
    }, 20);
  }

  openAddMachine() {
    const content = `
      <form class="space-y-4 text-xs">
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Rack Name</label>
          <input type="text" name="name" required placeholder="e.g. NOC-Rack-09" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Total Slot Capacity</label>
          <select name="totalSlots" class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500">
            <option value="12">12 Slots</option>
            <option value="16">16 Slots</option>
            <option value="24">24 Slots</option>
          </select>
        </div>
      </form>
    `;
    this.open("Register New Machine / Rack", content, (data) => {
      if (data.name) {
        const machines = dbStore.getMachines();
        const nextIdNum = Math.max(...machines.map(m => parseInt(m.machineId.split('-')[1]))) + 1;
        const newMachine = {
          machineId: `M-${String(nextIdNum).padStart(2, '0')}`,
          name: data.name,
          totalSlots: parseInt(data.totalSlots),
          healthySims: 0,
          spamSims: 0,
          availableSlots: parseInt(data.totalSlots),
          healthPercentage: 100,
          status: "Healthy",
          progress: 0
        };
        machines.push(newMachine);
        dbStore.saveMachines(machines);
        dbStore.addAlert("success", `Registered machine ${newMachine.machineId} (${data.name})`);
        toast.show(`Machine ${newMachine.machineId} initialized successfully.`, 'success');
        return true;
      }
      return false;
    });
  }

  openExportReport() {
    const content = `
      <form class="space-y-4 text-xs">
        <div>
          <label class="block text-slate-400 font-semibold mb-1">Select Report Type</label>
          <select class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none">
            <option>SIM Spam Monitoring Daily Summary</option>
            <option>Machine Health Metrics Profile</option>
            <option>Recharge & Balance Transaction Logs</option>
          </select>
        </div>
        <div>
          <label class="block text-slate-400 font-semibold mb-1">File Format</label>
          <div class="grid grid-cols-3 gap-2">
            <label class="border border-slate-800 rounded-lg p-2.5 text-center flex flex-col items-center cursor-pointer hover:border-indigo-500 transition-colors">
              <i data-lucide="file-text" class="w-5 h-5 text-indigo-400 mb-1"></i>
              <span>PDF Report</span>
              <input type="radio" name="format" checked class="hidden">
            </label>
            <label class="border border-slate-800 rounded-lg p-2.5 text-center flex flex-col items-center cursor-pointer hover:border-indigo-500 transition-colors">
              <i data-lucide="sheet" class="w-5 h-5 text-emerald-400 mb-1"></i>
              <span>Excel (XLSX)</span>
              <input type="radio" name="format" class="hidden">
            </label>
            <label class="border border-slate-800 rounded-lg p-2.5 text-center flex flex-col items-center cursor-pointer hover:border-indigo-500 transition-colors">
              <i data-lucide="file-code-2" class="w-5 h-5 text-sky-400 mb-1"></i>
              <span>Raw CSV</span>
              <input type="radio" name="format" class="hidden">
            </label>
          </div>
        </div>
      </form>
    `;
    this.open("Generate Export Report", content, () => {
      toast.show("Generating report bundle... Your download will begin shortly.", 'info');
      setTimeout(() => {
        toast.show("Report download complete.", 'success');
      }, 2000);
      return true;
    });
  }
}

export const modal = new ModalManager();
export default modal;

function updateCheckIndicator(elementId, isValid, label) {
  const el = document.getElementById(elementId);
  if (!el) return;

  if (isValid) {
    el.innerHTML = `<i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-400"></i> <span class="text-emerald-400 font-semibold">${label}</span>`;
  } else {
    el.innerHTML = `<i data-lucide="x-circle" class="w-3.5 h-3.5 text-rose-500"></i> <span class="text-rose-500 font-bold">${label}</span>`;
  }

  if (window.lucide) {
    window.lucide.createIcons({ node: el });
  }
}
