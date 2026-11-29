// Section 35: Customer Service & Complaint Management Data
// Supports the 7 complaint categories and 6 sequential resolution stages:
// Complaint -> Assignment -> Action -> Resolution -> Customer Confirmation -> Closure

export const COMPLAINT_CATEGORIES = [
  { id: "generation", label: "Generation-Related Issues", icon: "Zap", color: "blue", desc: "Low units generated vs. simulation, string voltage dip, shadow obstruction" },
  { id: "inverter", label: "Inverter Issues", icon: "Cpu", color: "indigo", desc: "Inverter error codes (E014, Grid Failure), WiFi datalogger offline, DC tripping" },
  { id: "module", label: "Module Issues", icon: "Sun", color: "emerald", desc: "Micro-cracks, hot spots, bird fouling, glass breakage, bypass diode failure" },
  { id: "net_metering", label: "Net Metering Issues", icon: "Scale", color: "violet", desc: "TANGEDCO bidirectional meter not recording export units, billing mismatch" },
  { id: "warranty", label: "Warranty Claims", icon: "ShieldAlert", color: "rose", desc: "OEM Tier-1 component replacement claims for panels, inverters or MMS" },
  { id: "maintenance", label: "Maintenance Requests", icon: "Wrench", color: "slate", desc: "Rooftop module cleaning, earthing pit resistance test (<5Ω), bolt torque check" },
  { id: "general_service", label: "Service Complaints", icon: "Headset", color: "blue", desc: "Customer portal login, cable tray re-alignment, general queries" },
];

export const TICKET_STAGES = [
  { id: "complaint", stepNumber: 1, label: "1. Complaint Logged", shortLabel: "Complaint", color: "rose", desc: "Initial customer issue intake & ticket generation" },
  { id: "assignment", stepNumber: 2, label: "2. Technician Assignment", shortLabel: "Assignment", color: "blue", desc: "Assigned to O&M Field Lead with SLA commitment" },
  { id: "action", stepNumber: 3, label: "3. Action & Field Diagnostics", shortLabel: "Action", color: "indigo", desc: "On-site inspection, multimeter testing & spare parts dispatch" },
  { id: "resolution", stepNumber: 4, label: "4. Resolution Implemented", shortLabel: "Resolution", color: "violet", desc: "Technical fix applied, root cause verified and test passed" },
  { id: "closure", stepNumber: 5, label: "5. Closed & Archived", shortLabel: "Closure", color: "slate", desc: "Ticket closed with customer satisfaction audit" }
];

// Customer Support Ticket SLA Defaults (Days and Hours)
export const DEFAULT_SUPPORT_SLA_CONFIG = [
  { priority: "Critical", days: 0, hours: 4, desc: "Grid tripping, inverter fault code E014, zero daytime generation", color: "rose" },
  { priority: "High", days: 1, hours: 0, desc: "TANGEDCO bidirectional net meter zero export, >30% generation dip", color: "amber" },
  { priority: "Medium", days: 2, hours: 0, desc: "Single string bypass fault, datalogger offline, MC4 loose connection", color: "blue" },
  { priority: "Low", days: 3, hours: 12, desc: "Routine cleaning, scheduled earthing check, customer portal queries", color: "slate" }
];

export const getSupportSlaConfig = () => {
  try {
    const saved = localStorage.getItem("nirt_settings_support_sla");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_SUPPORT_SLA_CONFIG;
};

export const formatSlaDaysHours = (days, hours) => {
  const d = parseInt(days, 10) || 0;
  const h = parseInt(hours, 10) || 0;
  if (d === 0 && h === 0) return "Immediate";
  if (d === 0) return `${h}h`;
  if (h === 0) return `${d}d`;
  return `${d}d ${h}h`;
};

export const INITIAL_SERVICE_TICKETS = [
  {
    id: "TKT-2026-0081",
    projectId: "NIRT-26-0042",
    customerName: "K. Sengottaiyan",
    customerCode: "CUST-SLM-0089",
    phone: "9842178234",
    branch: "Salem (HQ)",
    consumerNumber: "04-219-002-1482",
    category: "inverter",
    categoryLabel: "Inverter Issues",
    title: "Sungrow 5kW Inverter Showing Error E014 (Grid Frequency Fluctuation)",
    description: "Inverter tripped at 11:30 AM with red fault LED. Customer reports no power generation during peak solar hours.",
    priority: "Critical",
    stage: "action",
    assignedTechnician: "M. Saravanan (EPC Lead)",
    createdDate: "05 Nov 2026, 09:15 IST",
    targetResolutionDate: "06 Nov 2026, 18:00 IST",
    slaStatus: "On Track (< 24h SLA)",
    actionNotes: "Technician visited site at 02:00 PM. Verified AC grid voltage (248V) and updated inverter grid-code firmware to Indian Standard CEA 2019.",
    resolutionDetails: "",
    customerSignOff: null,
    rating: null,
    warrantyLink: "10-Year Sungrow Warranty (Active till 2036)"
  },
  {
    id: "TKT-2026-0082",
    projectId: "NIRT-26-0043",
    customerName: "Sri Murugan Tex Processors",
    customerCode: "CUST-ERD-0122",
    phone: "9443219800",
    branch: "Erode",
    consumerNumber: "03-112-005-0911",
    category: "net_metering",
    categoryLabel: "Net Metering Issues",
    title: "TANGEDCO Bidirectional Meter Not Registering Export Units (KWh Export = 0)",
    description: "Customer solar generation shows 110 units exported on inverter logger, but TANGEDCO energy meter export register shows zero.",
    priority: "High",
    stage: "assignment",
    assignedTechnician: "V. Thangavel (Liaison Officer)",
    createdDate: "05 Nov 2026, 14:30 IST",
    targetResolutionDate: "07 Nov 2026, 18:00 IST",
    slaStatus: "On Track",
    actionNotes: "Liaison team scheduled joint inspection with TANGEDCO Erode AE for tomorrow 11:00 AM.",
    resolutionDetails: "",
    customerSignOff: null,
    rating: null,
    warrantyLink: "Turnkey EPC Warranty (Valid)"
  },
  {
    id: "TKT-2026-0083",
    projectId: "NIRT-26-0044",
    customerName: "P. Shanmugam",
    customerCode: "CUST-NMK-0054",
    phone: "9842144550",
    branch: "Namakkal",
    consumerNumber: "04-188-003-0821",
    category: "generation",
    categoryLabel: "Generation-Related Issues",
    title: "Daily Generation Dropped by 35% on String 2",
    description: "Monitoring dashboard shows String 1 producing 14.2 kWh but String 2 producing only 9.1 kWh on identical clear sunny day.",
    priority: "Medium",
    stage: "resolution",
    assignedTechnician: "K. Murali (Survey & O&M)",
    createdDate: "04 Nov 2026, 10:00 IST",
    targetResolutionDate: "06 Nov 2026, 12:00 IST",
    slaStatus: "Resolved",
    actionNotes: "Checked MC4 connector on Panel #5. Detected loose crimp causing high resistance drop. Replaced MC4 connector and recrimped with 4 sq.mm solar tool.",
    resolutionDetails: "String 2 current restored to 12.8A. Generation matched String 1 at 24.1 kWh/day.",
    customerSignOff: {
      confirmedBy: "P. Shanmugam",
      mode: "OTP Verification",
      date: "05 Nov 2026, 16:40 IST",
      rating: 5,
      feedback: "Quick on-site fix by Murali. Generation back to normal."
    },
    rating: 5,
    warrantyLink: "25-Year Linear Yield Warranty"
  },
  {
    id: "TKT-2026-0084",
    projectId: "NIRT-26-0045",
    customerName: "V. Rajalakshmi",
    customerCode: "CUST-SLM-0091",
    phone: "9788112233",
    branch: "Salem (HQ)",
    consumerNumber: "04-219-004-1920",
    category: "maintenance",
    categoryLabel: "Maintenance Requests",
    title: "Routine Scheduled Chemical Cleaning & Earth Pit Resistance Check",
    description: "Semi-annual O&M contract visit requested for 6.6 kWp residential system in Fairlands.",
    priority: "Low",
    stage: "complaint",
    assignedTechnician: "Unassigned",
    createdDate: "06 Nov 2026, 01:10 IST",
    targetResolutionDate: "09 Nov 2026, 18:00 IST",
    slaStatus: "Pending Assignment",
    actionNotes: "",
    resolutionDetails: "",
    customerSignOff: null,
    rating: null,
    warrantyLink: "NIRT Gold O&M Contract"
  },
  {
    id: "TKT-2026-0085",
    projectId: "NIRT-26-0042",
    customerName: "K. Sengottaiyan",
    customerCode: "CUST-SLM-0089",
    phone: "9842178234",
    branch: "Salem (HQ)",
    consumerNumber: "04-219-002-1482",
    category: "warranty",
    categoryLabel: "Warranty Claims",
    title: "Waaree 540W Panel Micro-crack Inspection Claim",
    description: "Thermal scan photo showed potential hotspot on panel #3 after lightning thunderstorm.",
    priority: "High",
    stage: "resolution",
    assignedTechnician: "M. Saravanan (EPC Lead)",
    createdDate: "02 Nov 2026, 11:00 IST",
    targetResolutionDate: "05 Nov 2026, 18:00 IST",
    slaStatus: "Resolution Complete",
    actionNotes: "EL camera inspection performed. Replaced panel with spare Waaree 540W from warehouse. Dispatched RMA ticket to Waaree OEM.",
    resolutionDetails: "New panel installed, serial #WAR-2026-8812. Tested IV curve passed.",
    customerSignOff: null,
    rating: null,
    warrantyLink: "12-Year Product / 30-Year Yield Warranty"
  },
  {
    id: "TKT-2026-0079",
    projectId: "NIRT-26-0040",
    customerName: "S. Balasubramanian",
    customerCode: "CUST-SLM-0076",
    phone: "9842011223",
    branch: "Salem (HQ)",
    consumerNumber: "04-219-001-0982",
    category: "general_service",
    categoryLabel: "Service Complaints",
    title: "Customer Mobile App Datalogger Re-sync",
    description: "Customer changed home WiFi router SSID and password, inverter lost cloud sync.",
    priority: "Low",
    stage: "closure",
    assignedTechnician: "K. Anitha (CRM Executive)",
    createdDate: "28 Oct 2026, 09:30 IST",
    targetResolutionDate: "29 Oct 2026, 18:00 IST",
    slaStatus: "Closed on Time",
    actionNotes: "Guided customer over phone to reconnect Sungrow WiFi dongle via WPS button.",
    resolutionDetails: "Inverter reporting live on iSolarCloud and NIRT CRM.",
    customerSignOff: {
      confirmedBy: "S. Balasubramanian",
      mode: "WhatsApp Sign-off",
      date: "28 Oct 2026, 14:20 IST",
      rating: 5,
      feedback: "Patient support by Anitha. App working fine."
    },
    rating: 5,
    warrantyLink: "Lifetime CRM Access"
  }
];
