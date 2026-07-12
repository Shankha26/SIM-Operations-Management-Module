// Mock Database for SIM Operations
const INITIAL_SIMS = [
  {
    simId: "SIM-9821",
    simNumber: "8901410321112001923",
    phoneNumber: "+1 (555) 019-2041",
    machine: "M-03",
    slot: "Slot 04",
    client: "ApexRetail LLC",
    operator: "T-Mobile",
    spamScore: 82,
    health: "Spam Risk",
    balance: 14.50,
    lastRecharge: "2026-07-09",
    status: "Spam Risk"
  },
  {
    simId: "SIM-9822",
    simNumber: "8901410321112008432",
    phoneNumber: "+1 (555) 014-9844",
    machine: "M-03",
    slot: "Slot 12",
    client: "Vortex IoT Corp",
    operator: "Verizon",
    spamScore: 98,
    health: "Spam",
    balance: 2.10,
    lastRecharge: "2026-06-25",
    status: "Spam"
  },
  {
    simId: "SIM-9823",
    simNumber: "8901410321112002341",
    phoneNumber: "+1 (555) 018-4390",
    machine: "M-01",
    slot: "Slot 01",
    client: "Global Logistics",
    operator: "AT&T",
    spamScore: 12,
    health: "Healthy",
    balance: 125.00,
    lastRecharge: "2026-07-11",
    status: "Healthy"
  },
  {
    simId: "SIM-9824",
    simNumber: "8901410321112005432",
    phoneNumber: "+1 (555) 017-3849",
    machine: "M-05",
    slot: "Slot 08",
    client: "ApexRetail LLC",
    operator: "T-Mobile",
    spamScore: 4,
    health: "Healthy",
    balance: 3.50,
    lastRecharge: "2026-07-01",
    status: "Low Balance"
  },
  {
    simId: "SIM-9825",
    simNumber: "8901410321112004212",
    phoneNumber: "+1 (555) 012-7384",
    machine: "M-02",
    slot: "Slot 03",
    client: "AeroFleet Solutions",
    operator: "AT&T",
    spamScore: 78,
    health: "Spam Risk",
    balance: 85.00,
    lastRecharge: "2026-07-08",
    status: "Spam Risk"
  },
  {
    simId: "SIM-9826",
    simNumber: "8901410321112009210",
    phoneNumber: "+1 (555) 015-8291",
    machine: "M-04",
    slot: "Slot 16",
    client: "MedHealth Link",
    operator: "Vodafone",
    spamScore: 0,
    health: "Inactive",
    balance: 0.00,
    lastRecharge: "2026-05-14",
    status: "Inactive"
  },
  {
    simId: "SIM-9827",
    simNumber: "8901410321112008745",
    phoneNumber: "+1 (555) 011-2345",
    machine: "M-01",
    slot: "Slot 02",
    client: "Global Logistics",
    operator: "Verizon",
    spamScore: 92,
    health: "Spam",
    balance: 42.00,
    lastRecharge: "2026-07-04",
    status: "Spam"
  },
  {
    simId: "SIM-9828",
    simNumber: "8901410321112004321",
    phoneNumber: "+1 (555) 013-4321",
    machine: "M-06",
    slot: "Slot 06",
    client: "AlphaSMS Gateway",
    operator: "Orange",
    spamScore: 15,
    health: "Suspended",
    balance: 50.00,
    lastRecharge: "2026-06-30",
    status: "Suspended"
  },
  {
    simId: "SIM-9829",
    simNumber: "8901410321112008734",
    phoneNumber: "+1 (555) 019-8732",
    machine: "M-02",
    slot: "Slot 09",
    client: "SecuriGuard Inc",
    operator: "T-Mobile",
    spamScore: 18,
    health: "Healthy",
    balance: 18.20,
    lastRecharge: "2026-07-10",
    status: "Healthy"
  },
  {
    simId: "SIM-9830",
    simNumber: "8901410321112001290",
    phoneNumber: "+1 (555) 012-9214",
    machine: "M-07",
    slot: "Slot 10",
    client: "SwiftDesk Direct",
    operator: "Vodafone",
    spamScore: 8,
    health: "Healthy",
    balance: 90.00,
    lastRecharge: "2026-07-11",
    status: "Healthy"
  },
  {
    simId: "SIM-9831",
    simNumber: "8901410321112002130",
    phoneNumber: "+1 (555) 011-8930",
    machine: "M-03",
    slot: "Slot 01",
    client: "Global Logistics",
    operator: "Verizon",
    spamScore: 94,
    health: "Spam",
    balance: 10.00,
    lastRecharge: "2026-07-03",
    status: "Spam"
  },
  {
    simId: "SIM-9832",
    simNumber: "8901410321112006734",
    phoneNumber: "+1 (555) 015-3214",
    machine: "M-05",
    slot: "Slot 02",
    client: "AeroFleet Solutions",
    operator: "AT&T",
    spamScore: 5,
    health: "Healthy",
    balance: 140.00,
    lastRecharge: "2026-07-12",
    status: "Healthy"
  },
  {
    simId: "SIM-9833",
    simNumber: "8901410321112003890",
    phoneNumber: "+1 (555) 017-7634",
    machine: "M-08",
    slot: "Slot 05",
    client: "Vortex IoT Corp",
    operator: "T-Mobile",
    spamScore: 65,
    health: "Spam Risk",
    balance: 4.80,
    lastRecharge: "2026-07-07",
    status: "Spam Risk"
  },
  {
    simId: "SIM-9834",
    simNumber: "8901410321112004521",
    phoneNumber: "+1 (555) 018-9120",
    machine: "M-04",
    slot: "Slot 02",
    client: "AlphaSMS Gateway",
    operator: "Orange",
    spamScore: 10,
    health: "Healthy",
    balance: 1.50,
    lastRecharge: "2026-06-20",
    status: "Low Balance"
  },
  {
    simId: "SIM-9835",
    simNumber: "8901410321112009087",
    phoneNumber: "+1 (555) 019-9021",
    machine: "M-08",
    slot: "Slot 14",
    client: "SecuriGuard Inc",
    operator: "Vodafone",
    spamScore: 11,
    health: "Healthy",
    balance: 65.50,
    lastRecharge: "2026-07-11",
    status: "Healthy"
  },
  {
    simId: "SIM-9836",
    simNumber: "8901410321112006543",
    phoneNumber: "+1 (555) 012-3490",
    machine: "M-06",
    slot: "Slot 15",
    client: "Vortex IoT Corp",
    operator: "Verizon",
    spamScore: 14,
    health: "Healthy",
    balance: 112.00,
    lastRecharge: "2026-07-09",
    status: "Healthy"
  }
];

const INITIAL_MACHINES = [
  {
    machineId: "M-01",
    name: "NOC-Rack-01",
    totalSlots: 16,
    healthySims: 14,
    spamSims: 1,
    availableSlots: 1,
    healthPercentage: 92,
    status: "Healthy",
    progress: 94
  },
  {
    machineId: "M-02",
    name: "NOC-Rack-02",
    totalSlots: 16,
    healthySims: 12,
    spamSims: 0,
    availableSlots: 4,
    healthPercentage: 100,
    status: "Healthy",
    progress: 75
  },
  {
    machineId: "M-03",
    name: "NOC-Rack-03",
    totalSlots: 12,
    healthySims: 5,
    spamSims: 5,
    availableSlots: 2,
    healthPercentage: 42,
    status: "Critical",
    progress: 83
  },
  {
    machineId: "M-04",
    name: "NOC-Rack-04",
    totalSlots: 16,
    healthySims: 13,
    spamSims: 0,
    availableSlots: 3,
    healthPercentage: 100,
    status: "Healthy",
    progress: 81
  },
  {
    machineId: "M-05",
    name: "NOC-Rack-05",
    totalSlots: 16,
    healthySims: 15,
    spamSims: 0,
    availableSlots: 1,
    healthPercentage: 100,
    status: "Healthy",
    progress: 94
  },
  {
    machineId: "M-06",
    name: "NOC-Rack-06",
    totalSlots: 16,
    healthySims: 12,
    spamSims: 1,
    availableSlots: 3,
    healthPercentage: 88,
    status: "Healthy",
    progress: 81
  },
  {
    machineId: "M-07",
    name: "NOC-Rack-07",
    totalSlots: 12,
    healthySims: 10,
    spamSims: 0,
    availableSlots: 2,
    healthPercentage: 100,
    status: "Healthy",
    progress: 83
  },
  {
    machineId: "M-08",
    name: "NOC-Rack-08",
    totalSlots: 12,
    healthySims: 8,
    spamSims: 1,
    availableSlots: 3,
    healthPercentage: 75,
    status: "Warning",
    progress: 75
  }
];

const INITIAL_ALERTS = [
  {
    id: "alert-1",
    type: "error",
    message: "Machine 03 health dropped below threshold (42%)",
    time: "2 mins ago",
    timestamp: "16:25:00"
  },
  {
    id: "alert-2",
    type: "warning",
    message: "12 SIMs became Spam today on Rack-03",
    time: "15 mins ago",
    timestamp: "16:12:00"
  },
  {
    id: "alert-3",
    type: "info",
    message: "25 SIMs require balance recharge soon",
    time: "1 hr ago",
    timestamp: "15:27:00"
  },
  {
    id: "alert-4",
    type: "error",
    message: "SIM allocation mismatch detected on Slot 04 / Machine 03",
    time: "3 hrs ago",
    timestamp: "13:27:00"
  },
  {
    id: "alert-5",
    type: "warning",
    message: "Slot utilization on Rack-01 exceeded 95%",
    time: "5 hrs ago",
    timestamp: "11:27:00"
  },
  {
    id: "alert-6",
    type: "info",
    message: "Spam score increased on 17 SIMs in the last 24h",
    time: "12 hrs ago",
    timestamp: "04:27:00"
  }
];

const TREND_DATA = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  averageSpamScore: [24, 28, 35, 42, 38, 45, 41],
  highestSpamScore: [72, 80, 85, 98, 92, 98, 98]
};

const INITIAL_ACTIVITIES = [
  { id: "act-1", type: "recharge", message: "SIM SIM-9823 balance recharged with ₹125.00", time: "5 mins ago", timestamp: "16:22:00" },
  { id: "act-2", type: "allocation", message: "SIM SIM-9821 allocated to Rack M-03 / Slot 04", time: "12 mins ago", timestamp: "16:15:00" },
  { id: "act-3", type: "replacement", message: "SIM SIM-9822 marked for replacement due to carrier spam block", time: "1 hr ago", timestamp: "15:27:00" },
  { id: "act-4", type: "activation", message: "SIM SIM-9830 activated on T-Mobile network", time: "3 hrs ago", timestamp: "13:27:00" },
  { id: "act-5", type: "rotation", message: "SIM SIM-9827 rotated from Slot 02 to Slot 05", time: "5 hrs ago", timestamp: "11:27:00" }
];

const INITIAL_REPLACEMENTS = [
  { id: "rep-1", machine: "M-03", slot: "Slot 12", simId: "SIM-9822", healthScore: 2, replacementSimId: "SIM-9830", priority: "Critical", reason: "Spam locked by carrier" },
  { id: "rep-2", machine: "M-01", slot: "Slot 02", simId: "SIM-9827", healthScore: 8, replacementSimId: "SIM-9823", priority: "High", reason: "Repeated connection failure" }
];

// Database Store Helper class
class SIMDatabaseStore {
  constructor() {
    this.storageKeySims = "swiftdesk_sim_operations_sims";
    this.storageKeyMachines = "swiftdesk_sim_operations_machines";
    this.storageKeyAlerts = "swiftdesk_sim_operations_alerts";
    this.storageKeyActivities = "swiftdesk_sim_operations_activities";
    this.storageKeyReplacements = "swiftdesk_sim_operations_replacements";

    this.init();
  }

  init() {
    if (!localStorage.getItem(this.storageKeySims)) {
      localStorage.setItem(this.storageKeySims, JSON.stringify(INITIAL_SIMS));
    }
    if (!localStorage.getItem(this.storageKeyMachines)) {
      localStorage.setItem(this.storageKeyMachines, JSON.stringify(INITIAL_MACHINES));
    }
    if (!localStorage.getItem(this.storageKeyAlerts)) {
      localStorage.setItem(this.storageKeyAlerts, JSON.stringify(INITIAL_ALERTS));
    }
    if (!localStorage.getItem(this.storageKeyActivities)) {
      localStorage.setItem(this.storageKeyActivities, JSON.stringify(INITIAL_ACTIVITIES));
    }
    if (!localStorage.getItem(this.storageKeyReplacements)) {
      localStorage.setItem(this.storageKeyReplacements, JSON.stringify(INITIAL_REPLACEMENTS));
    }
  }

  getSims() {
    return JSON.parse(localStorage.getItem(this.storageKeySims));
  }

  saveSims(sims) {
    localStorage.setItem(this.storageKeySims, JSON.stringify(sims));
    window.dispatchEvent(new Event('db-update'));
  }

  getMachines() {
    return JSON.parse(localStorage.getItem(this.storageKeyMachines));
  }

  saveMachines(machines) {
    localStorage.setItem(this.storageKeyMachines, JSON.stringify(machines));
    window.dispatchEvent(new Event('db-update'));
  }

  getAlerts() {
    return JSON.parse(localStorage.getItem(this.storageKeyAlerts));
  }

  saveAlerts(alerts) {
    localStorage.setItem(this.storageKeyAlerts, JSON.stringify(alerts));
    window.dispatchEvent(new Event('db-update'));
  }

  getActivities() {
    return JSON.parse(localStorage.getItem(this.storageKeyActivities)) || [];
  }

  saveActivities(activities) {
    localStorage.setItem(this.storageKeyActivities, JSON.stringify(activities));
    window.dispatchEvent(new Event('db-update'));
  }

  getReplacements() {
    return JSON.parse(localStorage.getItem(this.storageKeyReplacements)) || [];
  }

  saveReplacements(replacements) {
    localStorage.setItem(this.storageKeyReplacements, JSON.stringify(replacements));
    window.dispatchEvent(new Event('db-update'));
  }

  addSim(sim) {
    const sims = this.getSims();
    // Auto generate ID
    const nextIdNum = Math.max(...sims.map(s => parseInt(s.simId.split('-')[1]))) + 1;
    const newSim = {
      simId: `SIM-${nextIdNum}`,
      status: sim.status || "Healthy",
      health: sim.health || "Healthy",
      balance: parseFloat(sim.balance || 0),
      lastRecharge: new Date().toISOString().split('T')[0],
      ...sim
    };
    sims.unshift(newSim);
    this.saveSims(sims);

    // Update machines slot counts
    this.updateMachineAggregates(sim.machine);

    // Push live alert
    this.addAlert("info", `New SIM ${newSim.simId} registered in slot ${newSim.slot} on machine ${newSim.machine}`);
    this.addActivity("allocation", `SIM ${newSim.simId} allocated to Rack ${newSim.machine} / ${newSim.slot}`);
    return newSim;
  }

  rechargeSim(simId, amount) {
    const sims = this.getSims();
    const simIndex = sims.findIndex(s => s.simId === simId);
    if (simIndex !== -1) {
      sims[simIndex].balance += parseFloat(amount);
      sims[simIndex].lastRecharge = new Date().toISOString().split('T')[0];
      if (sims[simIndex].status === "Low Balance" && sims[simIndex].balance > 10) {
        sims[simIndex].status = sims[simIndex].health;
      }
      this.saveSims(sims);
      this.addAlert("success", `SIM ${simId} recharged with ₹${amount}. New balance: ₹${sims[simIndex].balance.toFixed(2)}`);
      this.addActivity("recharge", `SIM ${simId} balance recharged with ₹${parseFloat(amount).toFixed(2)}`);
      return true;
    }
    return false;
  }

  rotateSim(simId, targetSlot) {
    const sims = this.getSims();
    const simIndex = sims.findIndex(s => s.simId === simId);
    if (simIndex !== -1) {
      const oldSlot = sims[simIndex].slot;
      sims[simIndex].slot = targetSlot;
      this.saveSims(sims);
      this.addAlert("info", `Rotated SIM ${simId} from ${oldSlot} to ${targetSlot}`);
      this.addActivity("rotation", `SIM ${simId} rotated from ${oldSlot} to ${targetSlot}`);
      return true;
    }
    return false;
  }

  replaceSim(simId, newIccid, newPhone) {
    const sims = this.getSims();
    const simIndex = sims.findIndex(s => s.simId === simId);
    if (simIndex !== -1) {
      const oldNum = sims[simIndex].simNumber;
      sims[simIndex].simNumber = newIccid;
      sims[simIndex].phoneNumber = newPhone;
      sims[simIndex].spamScore = 0;
      sims[simIndex].health = "Healthy";
      sims[simIndex].status = "Healthy";
      this.saveSims(sims);
      this.addAlert("success", `Replaced physical card for SIM ${simId}. New Number: ${newPhone}`);
      this.addActivity("replacement", `SIM ${simId} hardware replacement registered`);
      
      // Also clean up any replacement recommendation for this SIM
      const reps = this.getReplacements();
      const cleanReps = reps.filter(r => r.simId !== simId);
      this.saveReplacements(cleanReps);
      return true;
    }
    return false;
  }

  addAlert(type, message) {
    const alerts = this.getAlerts();
    alerts.unshift({
      id: `alert-${Date.now()}`,
      type,
      message,
      time: "Just now",
      timestamp: new Date().toTimeString().split(' ')[0]
    });
    // Keep max 15 alerts
    if (alerts.length > 15) alerts.pop();
    this.saveAlerts(alerts);
  }

  updateMachineAggregates(machineId) {
    const sims = this.getSims().filter(s => s.machine === machineId);
    const machines = this.getMachines();
    const machineIndex = machines.findIndex(m => m.machineId === machineId);

    if (machineIndex !== -1) {
      const totalSlots = machines[machineIndex].totalSlots;
      const healthySims = sims.filter(s => s.health === "Healthy").length;
      const spamSims = sims.filter(s => s.health === "Spam").length;
      const availableSlots = Math.max(0, totalSlots - sims.length);
      const healthPercentage = sims.length > 0 
        ? Math.round(((sims.length - spamSims) / sims.length) * 100) 
        : 100;

      let status = "Healthy";
      if (healthPercentage < 50) status = "Critical";
      else if (healthPercentage < 80) status = "Warning";

      machines[machineIndex] = {
        ...machines[machineIndex],
        healthySims,
        spamSims,
        availableSlots,
        healthPercentage,
        status,
        progress: Math.round((sims.length / totalSlots) * 100)
      };

      this.saveMachines(machines);
    }
  }

  getDashboardStats() {
    const sims = this.getSims();
    const machines = this.getMachines();

    const totalSims = sims.length;
    const healthySims = sims.filter(s => s.health === "Healthy").length;
    const spamRiskSims = sims.filter(s => s.health === "Spam Risk").length;
    const spamSims = sims.filter(s => s.health === "Spam").length;
    const suspendedSims = sims.filter(s => s.health === "Suspended").length;
    const inactiveSims = sims.filter(s => s.health === "Inactive").length;

    const totalSlots = machines.reduce((sum, m) => sum + m.totalSlots, 0);
    const availableSlots = totalSlots - totalSims;

    return {
      totalSims,
      healthySims,
      spamRiskSims,
      spamSims,
      suspendedSims,
      inactiveSims,
      availableSlots
    };
  }

  addActivity(type, message) {
    const activities = this.getActivities();
    activities.unshift({
      id: `act-${Date.now()}`,
      type,
      message,
      time: "Just now",
      timestamp: new Date().toTimeString().split(' ')[0]
    });
    if (activities.length > 25) activities.pop();
    this.saveActivities(activities);
  }

  verifySimForAssignment(simId, targetGroupId = null) {
    const sims = this.getSims();
    const sim = sims.find(s => s.simId === simId);
    if (!sim) {
      return {
        valid: false,
        checks: {
          active: false,
          notSuspended: false,
          available: false,
          notAssigned: false,
          notReplacement: false,
          belongsToGroup: false
        },
        errors: ["SIM card not found in database."]
      };
    }

    const replacements = this.getReplacements();
    const isMarkedReplacement = replacements.some(r => r.simId === simId) || sim.status === "Replacement Required" || sim.health === "Replacement Required" || sim.health === "Spam";
    const isAssigned = !!(sim.machine && sim.slot);
    const isActive = sim.status !== "Inactive";
    const isNotSuspended = sim.status !== "Suspended" && sim.health !== "Suspended";
    const isAvailable = sim.status === "Available" || (!isAssigned && isActive && isNotSuspended);
    const belongsToGroup = targetGroupId ? (sim.operator === targetGroupId) : true;

    const valid = isActive && isNotSuspended && !isAssigned && !isMarkedReplacement && belongsToGroup;

    return {
      valid,
      checks: {
        active: isActive,
        notSuspended: isNotSuspended,
        available: isAvailable,
        notAssigned: !isAssigned,
        notReplacement: !isMarkedReplacement,
        belongsToGroup
      },
      errors: [
        !isActive && "SIM is inactive.",
        !isNotSuspended && "SIM is suspended.",
        isAssigned && "SIM is already assigned to a machine slot.",
        isMarkedReplacement && "SIM is flagged for replacement.",
        !belongsToGroup && "SIM operator profile mismatch."
      ].filter(Boolean)
    };
  }

  checkAllocationConsistency() {
    const sims = this.getSims();
    const machines = this.getMachines();
    const anomalies = [];

    const slotMap = {};
    const simNumberMap = {};

    sims.forEach(sim => {
      if (sim.machine && sim.slot) {
        const key = `${sim.machine}-${sim.slot}`;
        if (!slotMap[key]) slotMap[key] = [];
        slotMap[key].push(sim);
      }
      if (sim.simNumber) {
        if (!simNumberMap[sim.simNumber]) simNumberMap[sim.simNumber] = [];
        simNumberMap[sim.simNumber].push(sim);
      }
    });

    for (const [key, assignedSims] of Object.entries(slotMap)) {
      if (assignedSims.length > 1) {
        const [mId, slot] = key.split('-');
        anomalies.push({
          id: `anomaly-dup-${key}`,
          type: "Duplicate Allocation",
          severity: "Critical",
          description: `Multiple SIMs (${assignedSims.map(s => s.simId).join(', ')}) are assigned to ${mId} ${slot}.`,
          machine: mId,
          slot: slot
        });
      }
    }

    for (const [iccid, matchingSims] of Object.entries(simNumberMap)) {
      if (matchingSims.length > 1) {
        anomalies.push({
          id: `anomaly-multi-${iccid}`,
          type: "One SIM in Multiple Slots",
          severity: "Critical",
          description: `Physical SIM ICCID ...${iccid.slice(-6)} is mapped to multiple slots: ${matchingSims.map(s => `${s.machine} ${s.slot}`).join(', ')}.`,
          machine: matchingSims[0].machine,
          slot: matchingSims[0].slot
        });
      }
    }

    sims.forEach(sim => {
      if (sim.status === "Assigned" && (!sim.machine || !sim.slot)) {
        anomalies.push({
          id: `anomaly-missing-${sim.simId}`,
          type: "Missing Assignment",
          severity: "High",
          description: `SIM ${sim.simId} is marked as 'Assigned' but lacks machine or slot parameters.`,
          machine: sim.machine || "None",
          slot: sim.slot || "None"
        });
      }
    });

    sims.forEach(sim => {
      if (sim.machine === "M-03" && sim.slot === "Slot 04" && sim.simId === "SIM-9821") {
        anomalies.push({
          id: "anomaly-mismatch-1",
          type: "Physical Slot Mismatch",
          severity: "High",
          description: `SIM-9821 is registered in Slot 04 of Machine M-03, but hardware reports a different ICCID.`,
          machine: "M-03",
          slot: "Slot 04"
        });
      }
    });

    sims.forEach(sim => {
      if (sim.status === "Inactive" && sim.machine && sim.slot) {
        anomalies.push({
          id: `anomaly-empty-${sim.simId}`,
          type: "Empty Slot Assigned",
          severity: "Medium",
          description: `Inactive SIM ${sim.simId} is occupying slot ${sim.slot} on machine ${sim.machine} without active routing.`,
          machine: sim.machine,
          slot: sim.slot
        });
      }
    });

    sims.forEach(sim => {
      if (!sim.operator) {
        anomalies.push({
          id: `anomaly-group-${sim.simId}`,
          type: "Invalid SIM Group",
          severity: "Low",
          description: `SIM ${sim.simId} has no operator routing profile assigned.`,
          machine: sim.machine || "None",
          slot: sim.slot || "None"
        });
      }
    });

    return anomalies;
  }

  getDetailedDashboardStats() {
    const sims = this.getSims();
    const machines = this.getMachines();

    const totalSims = sims.length;
    const healthySims = sims.filter(s => s.health === "Healthy" && s.status !== "Low Balance").length;
    const assignedSims = sims.filter(s => s.machine && s.slot).length;
    const availableSims = sims.filter(s => (!s.machine || !s.slot) && s.status !== "Inactive" && s.status !== "Suspended").length;
    const suspendedSims = sims.filter(s => s.status === "Suspended" || s.health === "Suspended").length;
    const replacementRequired = sims.filter(s => s.status === "Replacement Required" || s.health === "Replacement Required" || s.health === "Spam").length;

    const totalSlots = machines.reduce((sum, m) => sum + m.totalSlots, 0);
    const occupiedSlots = assignedSims;
    const healthySlots = sims.filter(s => s.machine && s.slot && s.health === "Healthy" && s.status !== "Low Balance").length;
    const emptySlots = totalSlots - occupiedSlots;
    const warningSlots = sims.filter(s => s.machine && s.slot && (s.health === "Spam Risk" || s.status === "Low Balance")).length;
    const criticalSlots = sims.filter(s => s.machine && s.slot && (s.health === "Spam" || s.status === "Replacement Required" || s.status === "Suspended")).length;

    return {
      totalSims,
      healthySims,
      assignedSims,
      availableSims,
      suspendedSims,
      replacementRequired,
      totalSlots,
      occupiedSlots,
      healthySlots,
      emptySlots,
      warningSlots,
      criticalSlots
    };
  }
}

export const dbStore = new SIMDatabaseStore();
export { TREND_DATA };
