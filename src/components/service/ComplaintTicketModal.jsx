import React, { useState } from "react";
import { 
  X, Headset, Search, Clock
} from "lucide-react";
import Portal from "@/components/Portal";
import { 
  COMPLAINT_CATEGORIES, 
  getSupportSlaConfig, 
  formatSlaDaysHours 
} from "@/data/serviceTicketsData";
import { MOCK_PROJECTS } from "@/data/mockProjects";

export default function ComplaintTicketModal({
  isOpen,
  prefilledProject,
  onClose,
  onSubmitTicket
}) {
  const [selectedProjectId, setSelectedProjectId] = useState(prefilledProject?.id || MOCK_PROJECTS[0].id);
  const [projectSearch, setProjectSearch] = useState("");
  const [category, setCategory] = useState("inverter");
  const [priority, setPriority] = useState("High");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contactPhone, setContactPhone] = useState(prefilledProject?.phone || "9842178234");

  if (!isOpen) return null;

  const filteredProjects = MOCK_PROJECTS.filter(p => 
    !projectSearch || 
    p.customerName.toLowerCase().includes(projectSearch.toLowerCase()) ||
    p.id.toLowerCase().includes(projectSearch.toLowerCase()) ||
    (p.branch && p.branch.toLowerCase().includes(projectSearch.toLowerCase())) ||
    (p.consumerNumber && p.consumerNumber.includes(projectSearch))
  );

  const currentProject = prefilledProject || MOCK_PROJECTS.find(p => p.id === selectedProjectId) || MOCK_PROJECTS[0];
  const activeCategoryObj = COMPLAINT_CATEGORIES.find(c => c.id === category) || COMPLAINT_CATEGORIES[0];
  const supportSlaConfig = getSupportSlaConfig();
  const activeSla = supportSlaConfig.find(s => s.priority === priority) || { days: 1, hours: 0 };
  const totalSlaHours = (parseInt(activeSla.days, 10) || 0) * 24 + (parseInt(activeSla.hours, 10) || 0);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const ticketId = `TKT-2026-${Math.floor(100 + Math.random() * 900)}`;
    const now = new Date();
    const deadline = new Date(now.getTime() + totalSlaHours * 3600 * 1000);

    const newTicket = {
      id: ticketId,
      projectId: currentProject.id,
      customerName: currentProject.customerName,
      customerCode: currentProject.customerCode || "CUST-SLM-0089",
      phone: contactPhone,
      branch: currentProject.branch || "Salem (HQ)",
      consumerNumber: currentProject.consumerNumber || "04-219-002-1482",
      category,
      categoryLabel: activeCategoryObj.label,
      title,
      description,
      priority,
      stage: "complaint", // 1. Complaint
      assignedTechnician: "Unassigned (Pending PMO Queue)",
      createdDate: now.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }) + ", " + now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST",
      targetResolutionDate: deadline.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }) + ", " + deadline.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST",
      slaDays: activeSla.days,
      slaHours: activeSla.hours,
      slaTotalHours: totalSlaHours,
      slaStatus: `On Track (< ${formatSlaDaysHours(activeSla.days, activeSla.hours)} SLA)`,
      actionNotes: "",
      resolutionDetails: "",
      customerSignOff: null,
      rating: null,
      warrantyLink: `${currentProject.capacityKw} kWp Turnkey O&M Protection`
    };

    onSubmitTicket(newTicket);
    onClose();
  };

  const getPriorityStyle = (p) => {
    const isSelected = priority === p;
    if (isSelected) {
      switch (p) {
        case "Critical":
          return "bg-rose-600 text-white shadow-xs font-bold ring-1 ring-rose-600";
        case "High":
          return "bg-amber-500 text-white shadow-xs font-bold ring-1 ring-amber-500";
        case "Medium":
          return "bg-blue-600 text-white shadow-xs font-bold ring-1 ring-blue-600";
        case "Low":
        default:
          return "bg-slate-700 text-white shadow-xs font-bold ring-1 ring-slate-700";
      }
    } else {
      switch (p) {
        case "Critical":
          return "text-rose-600 hover:bg-rose-50 font-medium";
        case "High":
          return "text-amber-700 hover:bg-amber-50 font-medium";
        case "Medium":
          return "text-blue-700 hover:bg-blue-50 font-medium";
        case "Low":
        default:
          return "text-slate-600 hover:bg-slate-100 font-medium";
      }
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-150">
        <div className="flex flex-col max-h-[85vh] w-full max-w-2xl rounded-xl overflow-hidden bg-white shadow-2xl border border-slate-200">
          
          {/* Sticky Header */}
          <div className="shrink-0 border-b border-slate-200 px-6 py-4 bg-white flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">Raise Customer Support Ticket</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Log service, generation, inverter, or warranty claims for customer plants.
              </p>
            </div>
            <button 
              type="button"
              onClick={onClose} 
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body - Form Fields Only */}
          <form id="raise-ticket-form" onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs">
            
            {/* Project / Customer Selection: Search Box + Dropdown in the same line */}
            {!prefilledProject && (
              <div>
                <label className="font-bold text-slate-700 block mb-1">Select Commissioned Customer Plant</label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative w-full sm:w-48 shrink-0">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search plant / name..."
                      value={projectSearch}
                      onChange={(e) => setProjectSearch(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900 text-xs"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <select
                      value={selectedProjectId}
                      onChange={(e) => {
                        setSelectedProjectId(e.target.value);
                        const found = MOCK_PROJECTS.find(p => p.id === e.target.value);
                        if (found) setContactPhone(found.phone);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900 text-xs truncate"
                    >
                      {filteredProjects.length > 0 ? (
                        filteredProjects.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.customerName} ({p.id}) • {p.capacityKw} kWp • {p.branch}
                          </option>
                        ))
                      ) : (
                        <option value="">No matching customer plants</option>
                      )}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Customer Plant Summary Card (rounded-lg) */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Customer</span>
                <span className="font-bold text-slate-900 block truncate">{currentProject.customerName}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Project ID</span>
                <span className="font-bold text-blue-700 block truncate">{currentProject.id}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">System Capacity</span>
                <span className="font-bold text-emerald-700 block">{currentProject.capacityKw} kWp</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">EB Consumer #</span>
                <span className="font-bold text-slate-700 block truncate">{currentProject.consumerNumber || "04-219-002-1482"}</span>
              </div>
            </div>

            {/* Complaint Category Dropdown (Clean select without covers text) */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">Complaint Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900 text-xs"
              >
                {COMPLAINT_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority (Joined Segmented Bar with Exact Color Codes) & Contact Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700 block">Issue Severity / Priority</label>
                  <span className="text-[10px] font-mono font-semibold text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>SLA: <strong className="text-slate-800">{formatSlaDaysHours(activeSla.days, activeSla.hours)}</strong> ({totalSlaHours}h)</span>
                  </span>
                </div>
                <div className="grid grid-cols-4 rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
                  {["Low", "Medium", "High", "Critical"].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-1.5 rounded-md text-center transition-all ${getPriorityStyle(p)}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Customer Callback Phone</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-mono font-semibold"
                  placeholder="10-digit mobile number"
                />
              </div>
            </div>

            {/* Complaint Title & Details */}
            <div className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Complaint Headline / Summary</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Inverter showing Error E014 or Generation dropped on String 2"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Detailed Symptoms & Inspection Notes</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe when the issue started, meter readings, fault lights observed, or weather conditions..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

          </form>

          {/* Sticky Footer */}
          <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-6 py-3.5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="raise-ticket-form"
              className="px-5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-xs flex items-center space-x-1.5 transition-colors"
            >
              <Headset className="w-3.5 h-3.5 text-blue-400" />
              <span>Submit Ticket & Generate ID</span>
            </button>
          </div>

        </div>
      </div>
    </Portal>
  );
}
