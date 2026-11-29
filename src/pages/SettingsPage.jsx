import { useState } from "react";
import { Link } from "react-router-dom";
import { NIRT_COMPANY } from "@/data/masterData";
import { 
  DEFAULT_SUPPORT_SLA_CONFIG, 
  getSupportSlaConfig, 
  formatSlaDaysHours 
} from "@/data/serviceTicketsData";
import { 
  Building2, 
  GitFork, 
  MessageSquare, 
  Save, 
  Check, 
  RotateCcw, 
  ShieldCheck, 
  Users, 
  ArrowRight, 
  Plus, 
  X,
  Headset
} from "lucide-react";

// Default Sales Stages (Master Table 6: 9 Open Stages, 3 Closed Stages)
const DEFAULT_SALES_STAGES = [
  { id: "stage_01", code: "NEW_ENQUIRY", name: "New enquiry", order: 1, type: "OPEN", slaDays: 1, slaHours: 0, gate: "Customer Name, Mobile, Lead Source, and EB bill copy", generatesProjectId: false },
  { id: "stage_02", code: "CONTACTED", name: "Contacted", order: 2, type: "OPEN", slaDays: 1, slaHours: 0, gate: "First response, interest confirmed, preliminary sizing", generatesProjectId: false },
  { id: "stage_03", code: "QUALIFIED", name: "Qualified", order: 3, type: "OPEN", slaDays: 2, slaHours: 0, gate: "Roof viability verified, sanctioned load check, owner consent", generatesProjectId: false },
  { id: "stage_04", code: "SITE_VISIT_SCHEDULED", name: "Site Visit Scheduled", order: 4, type: "OPEN", slaDays: 2, slaHours: 0, gate: "Field surveyor assigned with scheduled date/time", generatesProjectId: false },
  { id: "stage_05", code: "SITE_VISIT_COMPLETED", name: "Site Visit Completed", order: 5, type: "OPEN", slaDays: 2, slaHours: 0, gate: "Survey report uploaded + 4 mandatory rooftop photos", generatesProjectId: false },
  { id: "stage_06", code: "QUOTATION_SENT", name: "Quotation Sent", order: 6, type: "OPEN", slaDays: 3, slaHours: 0, gate: "Formal commercial proposal PDF dispatched with subsidy estimate", generatesProjectId: false },
  { id: "stage_07", code: "NEGOTIATION", name: "Negotiation", order: 7, type: "OPEN", slaDays: 4, slaHours: 0, gate: "Commercial terms, payment schedule, and customer agreement", generatesProjectId: false },
  { id: "stage_08", code: "ADVANCE_PENDING", name: "Advance Payment Pending", order: 8, type: "OPEN", slaDays: 3, slaHours: 0, gate: "Final agreed amount, payment milestone terms, and advance demand dispatched", generatesProjectId: false },
  { id: "stage_09", code: "ADVANCE_RECEIVED", name: "Advance Received", order: 9, type: "OPEN", slaDays: 1, slaHours: 0, gate: "Advance token verified in bank account, payment mode, date & UTR logged", generatesProjectId: true },
  { id: "stage_10", code: "DEAL_CONFIRMED", name: "Deal Confirmed (Won)", order: 10, type: "CLOSED_WON", slaDays: 1, slaHours: 0, gate: "Signed work order, Project ID generated & execution team handed over", generatesProjectId: true },
  { id: "stage_11", code: "NOT_FEASIBLE", name: "Not Feasible", order: 11, type: "CLOSED_LOST", slaDays: null, slaHours: null, gate: "Standard disqualification reason recorded (Roof/Grid)", generatesProjectId: false },
  { id: "stage_12", code: "LOST_ABANDONED", name: "Lost / Abandoned", order: 12, type: "CLOSED_LOST", slaDays: null, slaHours: null, gate: "Lost reason recorded (Price/Competitor/Cancelled)", generatesProjectId: false }
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("company");
  const [savedNotice, setSavedNotice] = useState(false);

  // 1. Company State
  const [companyData, setCompanyData] = useState(() => {
    try {
      const saved = localStorage.getItem("nirt_settings_company");
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      legalName: NIRT_COMPANY.legalName,
      cin: NIRT_COMPANY.cin,
      gstin: NIRT_COMPANY.gstin,
      pan: NIRT_COMPANY.pan,
      headOffice: NIRT_COMPANY.headOffice,
      phone: NIRT_COMPANY.phone,
      email: NIRT_COMPANY.email,
      website: NIRT_COMPANY.website,
      bank: NIRT_COMPANY.bankDetails.bank,
      branch: NIRT_COMPANY.bankDetails.branch,
      accountNumber: NIRT_COMPANY.bankDetails.accountNumber,
      ifsc: NIRT_COMPANY.bankDetails.ifsc,
      signatory: NIRT_COMPANY.authorizedSignatory,
      designation: NIRT_COMPANY.designation
    };
  });

  // 2. Pipeline Stages State
  const [salesStages, setSalesStages] = useState(() => {
    try {
      const saved = localStorage.getItem("nirt_sales_stages_config");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(s => ({
            ...s,
            slaHours: s.slaHours !== undefined ? s.slaHours : (s.slaDays !== null ? 0 : null)
          }));
        }
      }
    } catch {}
    return DEFAULT_SALES_STAGES;
  });

  // 4b. Customer Support Ticket SLAs (Days & Hours)
  const [supportSlaConfig, setSupportSlaConfig] = useState(() => {
    return getSupportSlaConfig();
  });

  // 5. WhatsApp Alerts State
  const [whatsappTemplates, setWhatsappTemplates] = useState(() => {
    const defaultTemplates = [
      {
        id: "lead_qualified",
        title: "Lead Qualified & Welcome Greetings",
        active: true,
        template: "Vanakkam {customer_name}! Welcome to NIRT Solar. Your rooftop solar enquiry has been verified and qualified under PM Surya Ghar: Muft Bijli Yojana (eligible for up to ₹78,000 Central Subsidy). Your assigned Solar Technical Consultant is {advisor_name} ({advisor_phone}). We will reach out shortly to schedule your free rooftop survey."
      },
      {
        id: "survey_scheduled",
        title: "Site Visit Scheduled",
        active: true,
        template: "Vanakkam {customer_name}, your NIRT Solar site technical survey is scheduled for {survey_date} at {survey_time}. Field Engineer: {surveyor_name} ({surveyor_phone})."
      },
      {
        id: "quote_sent",
        title: "Commercial Quotation Dispatched",
        active: true,
        template: "Dear {customer_name}, your official NIRT Solar proposal for {capacity_kw} kW system (PM Surya Ghar Subsidy: ₹{subsidy_amount}) has been sent. View proposal: {quote_url}"
      },
      {
        id: "payment_receipt",
        title: "Advance Payment Verified",
        active: true,
        template: "Thank you {customer_name}! We verified receipt of ₹{advance_amount} via {payment_mode} (UTR: {utr_number}). Project ID {project_id} has been generated."
      },
      {
        id: "commissioned",
        title: "Net Meter Commissioned & Handover",
        active: true,
        template: "Congratulations {customer_name}! Your {capacity_kw} kW rooftop solar system is now energized with TANGEDCO bi-directional net meter. Download warranty packet: {cert_url}"
      },
      {
        id: "customer_service",
        title: "Customer Service & Complaint Status",
        active: true,
        template: "Dear {customer_name}, your service request for Project ID {project_id} (Ticket #{ticket_id}) has been updated. Issue: {issue_type}. Current Status: {ticket_stage}. Assigned Lead: {technician_name} ({technician_phone}). Target Resolution: {sla_target}. For urgent assistance, contact NIRT Service Desk."
      },
      {
        id: "material_dispatch",
        title: "Material Dispatch & Warehouse Transit",
        active: true,
        template: "Hello {customer_name}, project materials for your {capacity_kw} kW solar rooftop plant (Project ID: {project_id}) have been dispatched from our central store. Consignment includes Solar Modules ({module_make}), Inverter ({inverter_make}), and HDGI Structure. Vehicle/DC No: {dispatch_ref}. Expected site delivery: {delivery_date}. NIRT Installation Team Lead: {installer_name} ({installer_phone})."
      },
      {
        id: "eb_inspection",
        title: "TANGEDCO / EB Site Inspection Notice",
        active: true,
        template: "Dear {customer_name}, TANGEDCO has scheduled the official rooftop solar site inspection for your installation (Consumer No: {consumer_number}, Project ID: {project_id}) on {inspection_date} at {inspection_time}. Official: {discom_officer_name} ({discom_section} Section). Our NIRT Liaison Engineer {liaison_name} ({liaison_phone}) will be present at your site to facilitate the Joint Commissioning Report (JCR) and bi-directional meter testing."
      },
      {
        id: "subsidy_status",
        title: "PM Surya Ghar Central Subsidy Status",
        active: true,
        template: "Dear {customer_name}, update regarding your PM Surya Ghar: Muft Bijli Yojana Central Government Subsidy (Project ID: {project_id}). National Portal Application No: {subsidy_app_no}. Status: {subsidy_stage}. Approved Subsidy Amount: INR {subsidy_amount}. Direct Benefit Transfer (DBT) will be credited directly to your registered bank account ({bank_name} - A/C ending in {account_last4}) within {credit_timeline}. Tracking: pmsuryaghar.gov.in"
      }
    ];

    try {
      const saved = localStorage.getItem("nirt_settings_whatsapp");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map(t => t.id));
          const merged = [...parsed];
          defaultTemplates.forEach(dt => {
            if (!existingIds.has(dt.id)) {
              merged.push(dt);
            }
          });
          return merged;
        }
      }
    } catch {}
    return defaultTemplates;
  });

  const triggerSaveAlert = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const saveAll = () => {
    localStorage.setItem("nirt_settings_company", JSON.stringify(companyData));
    localStorage.setItem("nirt_sales_stages_config", JSON.stringify(salesStages));
    localStorage.setItem("nirt_settings_support_sla", JSON.stringify(supportSlaConfig));
    localStorage.setItem("nirt_settings_whatsapp", JSON.stringify(whatsappTemplates));
    triggerSaveAlert();
  };

  const updateSupportSla = (priority, field, value) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setSupportSlaConfig(prev => prev.map(item => {
      if (item.priority !== priority) return item;
      return {
        ...item,
        [field]: field === "hours" ? Math.min(23, num) : Math.min(30, num)
      };
    }));
  };

  const navItems = [
    { id: "company", label: "Company & Bank", icon: Building2, desc: "Legal entity, GSTIN, ICICI Escrow" },
    { id: "stages", label: "Pipeline & SLAs", icon: GitFork, desc: "Master Table 6, exit gates, timers" },
    { id: "automation", label: "WhatsApp Alerts", icon: MessageSquare, desc: "Automated customer trigger notices" },
  ];

  return (
    <div className="space-y-2 pb-16">
      {/* Top Header Card */}
      <div className="p-1 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-100 text-zinc-800 border border-zinc-200 font-mono">
              System Control
            </span>
            
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            Settings & Data Control
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure company branding and operational boundaries.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          {savedNotice && (
            <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 animate-in fade-in shadow-2xs">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Settings Saved!</span>
            </div>
          )}
          <button
            onClick={saveAll}
            className="bg-slate-900 hover:bg-black text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 shadow-2xs active:scale-[0.98]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* Left Column Navigation (Sticky on Desktop) */}
        <aside className="w-full lg:w-72 shrink-0 space-y-4 lg:sticky lg:top-20 self-start">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-2 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono px-3 py-2 block">
              Configuration Domains
            </span>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-start space-x-3 ${
                    isActive
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-300/40"
                  }`}
                >
                  <Icon className={`w-4 h-4 mt-2 shrink-0 ${isActive ? "text-white" : "text-slate-500"}`} />
                  <div>
                    <div className="text-xs font-bold leading-tight">{item.label}</div>
                    <div className={`text-[11px] leading-tight mt-0.5 ${isActive ? "text-slate-300" : "text-slate-400"}`}>
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Jump to User Roles & RBAC */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-slate-700" />
              <span className="text-xs font-bold text-slate-900">User Roles & Staff</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Role permissions, 3-tier hierarchy, and employee accounts are managed in the dedicated RBAC governance console.
            </p>
            <Link
              to="/settings/users"
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors pt-1"
            >
              <span>Open User Access</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* Right Column Content Panel */}
        <main className="flex-1 w-full bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6">
          {/* TAB 1: Company Profile & Bank */}
          {activeTab === "company" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Company Profile & Primary Bank Details</h2>
                <p className="text-xs text-slate-500 mt-0.5">Printed automatically on Proposals, Tax Invoices, Money Receipts, and Handover Certificates.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Legal Entity Name</label>
                  <input
                    type="text"
                    value={companyData.legalName}
                    onChange={(e) => setCompanyData({ ...companyData, legalName: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50/60 font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 font-semibold block mb-1 font-mono">CIN Number</label>
                    <input
                      type="text"
                      value={companyData.cin}
                      onChange={(e) => setCompanyData({ ...companyData, cin: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50/60 font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-slate-700 font-semibold block mb-1 font-mono">GSTIN</label>
                    <input
                      type="text"
                      value={companyData.gstin}
                      onChange={(e) => setCompanyData({ ...companyData, gstin: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50/60 font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-slate-700 font-semibold block mb-1">Registered Head Office Address</label>
                  <textarea
                    rows="2"
                    value={companyData.headOffice}
                    onChange={(e) => setCompanyData({ ...companyData, headOffice: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50/60 text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>

              {/* Bank Details Escrow Box */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 space-y-3">
                <span className="font-semibold text-slate-900 block border-b border-slate-200 pb-2 text-xs">
                  Primary EPC Collection Bank Account (ICICI Bank Escrow)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="text-slate-500 block text-[10px] uppercase font-mono">Bank Name</label>
                    <input
                      type="text"
                      value={companyData.bank}
                      onChange={(e) => setCompanyData({ ...companyData, bank: e.target.value })}
                      className="w-full border border-slate-200 rounded p-2 bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block text-[10px] uppercase font-mono">Branch</label>
                    <input
                      type="text"
                      value={companyData.branch}
                      onChange={(e) => setCompanyData({ ...companyData, branch: e.target.value })}
                      className="w-full border border-slate-200 rounded p-2 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block text-[10px] uppercase font-mono">A/C Number</label>
                    <input
                      type="text"
                      value={companyData.accountNumber}
                      onChange={(e) => setCompanyData({ ...companyData, accountNumber: e.target.value })}
                      className="w-full border border-slate-200 rounded p-2 bg-white text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block text-[10px] uppercase font-mono">IFSC Code</label>
                    <input
                      type="text"
                      value={companyData.ifsc}
                      onChange={(e) => setCompanyData({ ...companyData, ifsc: e.target.value })}
                      className="w-full border border-slate-200 rounded p-2 bg-white text-xs font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Operating Regional Branches */}
              <div className="space-y-2">
                <span className="font-semibold text-slate-900 block text-xs">Operating Regional Offices</span>
                <div className="flex flex-wrap gap-2 text-xs font-medium">
                  {NIRT_COMPANY.branches.map((b, idx) => (
                    <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-lg font-mono">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Pipeline Stages & SLA Governance */}
          {activeTab === "stages" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Sales Pipeline Stages & SLA Governance</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Configure stage SLA timers, exit gate mandates, and project handovers.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSalesStages(DEFAULT_SALES_STAGES);
                      localStorage.removeItem("nirt_sales_stages_config");
                      triggerSaveAlert();
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg bg-white flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-mono font-bold text-slate-500 uppercase">
                    <tr>
                      <th className="p-3 w-10 text-center">#</th>
                      <th className="p-3">Stage Name</th>
                      <th className="p-3">Category</th>
                      <th className="p-3 w-44">SLA Setting (Days & Hours)</th>
                      <th className="p-3">Entity Rule</th>
                      <th className="p-3">Exit Gate Requirements</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {salesStages.map((stg) => (
                      <tr key={stg.code} className="hover:bg-slate-50/50">
                        <td className="p-3 text-center font-mono font-bold text-slate-400">{stg.order}</td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{stg.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{stg.code}</div>
                        </td>
                        <td className="p-3">
                          {stg.type === "OPEN" ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              OPEN
                            </span>
                          ) : stg.type === "CLOSED_WON" ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              WON
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                              LOST
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          {stg.slaDays !== null ? (
                            <div className="flex items-center space-x-1.5">
                              <div className="flex items-center space-x-1">
                                <input
                                  type="number"
                                  min="0"
                                  max="30"
                                  value={stg.slaDays ?? 1}
                                  onChange={(e) => {
                                    const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                                    setSalesStages(prev => prev.map(s => s.code === stg.code ? { ...s, slaDays: val } : s));
                                  }}
                                  className="w-11 p-1 border border-slate-200 rounded font-bold text-center bg-white font-mono text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                                />
                                <span className="text-slate-500 font-mono text-[11px]">d</span>
                              </div>
                              <span className="text-slate-300">+</span>
                              <div className="flex items-center space-x-1">
                                <input
                                  type="number"
                                  min="0"
                                  max="23"
                                  value={stg.slaHours || 0}
                                  onChange={(e) => {
                                    const val = Math.min(23, Math.max(0, parseInt(e.target.value, 10) || 0));
                                    setSalesStages(prev => prev.map(s => s.code === stg.code ? { ...s, slaHours: val } : s));
                                  }}
                                  className="w-11 p-1 border border-slate-200 rounded font-bold text-center bg-white font-mono text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                                />
                                <span className="text-slate-500 font-mono text-[11px]">h</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-mono text-[11px]">—</span>
                          )}
                        </td>
                        <td className="p-3">
                          {stg.generatesProjectId ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[11px]">
                              <ShieldCheck className="w-3 h-3 text-emerald-600" />
                              <span>Spawns Project ID</span>
                            </span>
                          ) : (
                            <span className="text-slate-500 font-mono text-[11px]">Lead ID Only</span>
                          )}
                        </td>
                        <td className="p-3 text-slate-600 text-[11px]">{stg.gate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Customer Support Ticket SLA Governance (Days & Hours) */}
              <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 font-mono">
                        Section 35 O&M
                      </span>
                      <h3 className="text-base font-bold text-slate-900">Customer Support Ticket SLA Governance</h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Configure field resolution target times in Days and Hours by Ticket Priority level.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSupportSlaConfig(DEFAULT_SUPPORT_SLA_CONFIG);
                        localStorage.removeItem("nirt_settings_support_sla");
                        triggerSaveAlert();
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg bg-white flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Ticket SLAs</span>
                    </button>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-mono font-bold text-slate-500 uppercase">
                      <tr>
                        <th className="p-3 w-36">Priority Level</th>
                        <th className="p-3 w-44">SLA Setting (Days & Hours)</th>
                        <th className="p-3 w-36">Total Window</th>
                        <th className="p-3">Qualifying Fault Scenarios</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {supportSlaConfig.map((item) => {
                        const totalHours = (parseInt(item.days, 10) || 0) * 24 + (parseInt(item.hours, 10) || 0);
                        return (
                          <tr key={item.priority} className="hover:bg-slate-50/50">
                            <td className="p-3">
                              <span className={`px-2.5 py-1 rounded-md text-xs font-bold font-mono inline-block ${
                                item.priority === "Critical" ? "bg-rose-50 text-rose-700 border border-rose-200" :
                                item.priority === "High" ? "bg-amber-50 text-amber-800 border border-amber-200" :
                                item.priority === "Medium" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                                "bg-slate-100 text-slate-700 border border-slate-200"
                              }`}>
                                {item.priority}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center space-x-2">
                                <div className="flex items-center space-x-1">
                                  <input
                                    type="number"
                                    min="0"
                                    max="30"
                                    value={item.days}
                                    onChange={(e) => updateSupportSla(item.priority, "days", e.target.value)}
                                    className="w-12 p-1 border border-slate-200 rounded font-bold text-center bg-white font-mono text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                                  />
                                  <span className="text-slate-500 font-mono text-[11px]">d</span>
                                </div>
                                <span className="text-slate-300">+</span>
                                <div className="flex items-center space-x-1">
                                  <input
                                    type="number"
                                    min="0"
                                    max="23"
                                    value={item.hours}
                                    onChange={(e) => updateSupportSla(item.priority, "hours", e.target.value)}
                                    className="w-12 p-1 border border-slate-200 rounded font-bold text-center bg-white font-mono text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                                  />
                                  <span className="text-slate-500 font-mono text-[11px]">h</span>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 font-mono font-bold text-slate-800">
                              <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                                {formatSlaDaysHours(item.days, item.hours)} ({totalHours}h)
                              </span>
                            </td>
                            <td className="p-3 text-slate-600 text-[11px] leading-relaxed">
                              {item.desc}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Customer WhatsApp Automation */}
          {activeTab === "automation" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Automated Customer WhatsApp Notifications</h2>
                <p className="text-xs text-slate-500 mt-0.5">Instant WhatsApp updates dispatched to homeowners upon pipeline milestones.</p>
              </div>

              {/* Supported Dynamic Variables Bar */}
              <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 font-mono shadow-2xs">
                <span className="font-sans font-bold text-slate-700 text-xs mr-1">Available Tags:</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;customer_name&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;project_id&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;capacity_kw&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;survey_date&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;quote_url&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;advance_amount&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;ticket_id&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;technician_name&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;dispatch_ref&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;delivery_date&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;consumer_number&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;inspection_date&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;subsidy_app_no&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;subsidy_amount&#125;</span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200/90 text-slate-800">&#123;bank_name&#125;</span>
              </div>

              <div className="space-y-4">
                {whatsappTemplates.map((item, idx) => (
                  <div key={item.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                          TRIGGER 0{idx + 1}
                        </span>
                        <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
                      </div>
                      <label className="flex items-center cursor-pointer space-x-2">
                        <span className="text-[11px] text-slate-500">{item.active ? "Enabled" : "Disabled"}</span>
                        <input
                          type="checkbox"
                          checked={item.active}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setWhatsappTemplates(prev => prev.map(t => t.id === item.id ? { ...t, active: val } : t));
                          }}
                          className="rounded border-slate-300 text-slate-900 focus:ring-0"
                        />
                      </label>
                    </div>

                    <textarea
                      rows="2"
                      value={item.template}
                      onChange={(e) => {
                        const text = e.target.value;
                        setWhatsappTemplates(prev => prev.map(t => t.id === item.id ? { ...t, template: text } : t));
                      }}
                      className="w-full border border-slate-200 rounded-lg p-2.5 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
