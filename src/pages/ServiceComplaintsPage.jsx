import React, { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { 
  Headset, Plus, Search, Filter, AlertTriangle, 
  CheckCircle2, Clock, Wrench, ShieldAlert, Zap, 
  Cpu, Sun, Scale, User, ArrowRight, Kanban, List, 
  ExternalLink, Sparkles, Building, Phone, ChevronRight
} from "lucide-react";
import { 
  COMPLAINT_CATEGORIES, 
  TICKET_STAGES, 
  INITIAL_SERVICE_TICKETS,
  getSupportSlaConfig,
  formatSlaDaysHours
} from "@/data/serviceTicketsData";
import ComplaintTicketModal from "@/components/service/ComplaintTicketModal";
import TicketLifecycleModal from "@/components/service/TicketLifecycleModal";

export default function ServiceComplaintsPage() {
  const [tickets, setTickets] = useState(INITIAL_SERVICE_TICKETS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCircle, setSelectedCircle] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all"); // "all" | "active" | "closed"
  const [assignmentFilter, setAssignmentFilter] = useState("all"); // "all" | "assigned" | "unassigned"
  const [viewMode, setViewMode] = useState("table"); // "table" (default) | "kanban" (secondary)
  const [sortByUrgency, setSortByUrgency] = useState(true);

  // Modals state
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [selectedTicketForLifecycle, setSelectedTicketForLifecycle] = useState(null);

  useEffect(() => {
    let active = true;
    apiFetch("/api/tickets")
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((data) => {
        if (!active || !data?.tickets?.length) return;
        const mapped = data.tickets.map((t) => ({
          id: t.ticket_code,
          projectId: t.project_id || "NIRT-SERVICE",
          customerName: "Registered Customer",
          branch: "Salem (HQ)",
          category: "service",
          title: t.issue_title,
          priority: t.priority || "Medium",
          stage: t.status || "complaint",
          assignedTechnician: t.assigned_to || "Unassigned",
          resolutionSummary: t.resolution_notes || "",
          createdDate: new Date(t.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
          fromBackend: true
        }));
        setTickets((prev) => {
          const existing = new Set(prev.map((x) => x.id));
          return [...mapped.filter((x) => !existing.has(x.id)), ...prev];
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Assignment check helper
  const isTicketAssigned = (t) => t.assignedTechnician && t.assignedTechnician !== "Unassigned" && t.stage !== "complaint";

  // Stats calculation
  const totalActive = tickets.filter(t => t.stage !== "closure").length;
  const closedCount = tickets.filter(t => t.stage === "closure").length;
  const criticalCount = tickets.filter(t => t.priority === "Critical" && t.stage !== "closure").length;
  const inActionCount = tickets.filter(t => t.stage === "action").length;
  const resolvedCount = tickets.filter(t => t.stage === "resolution").length;
  const warrantyClaimsCount = tickets.filter(t => t.category === "warranty").length;
  const unassignedCount = tickets.filter(t => !isTicketAssigned(t) && t.stage !== "closure").length;
  const assignedCount = tickets.filter(t => isTicketAssigned(t)).length;

  // Filtered & sorted tickets (Critical & near-SLA tickets float to top)
  const filteredTickets = tickets
    .filter(t => {
      const matchesQuery = 
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.projectId.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === "all" || t.category === selectedCategory;
      const matchesCircle = selectedCircle === "all" || t.branch.toLowerCase().includes(selectedCircle.toLowerCase());
      const matchesPriority = selectedPriority === "all" || t.priority.toLowerCase() === selectedPriority.toLowerCase();
      const matchesStatus = 
        selectedStatus === "all" ? true :
        selectedStatus === "active" ? t.stage !== "closure" :
        selectedStatus === "closed" ? t.stage === "closure" : true;
      const matchesAssignment =
        assignmentFilter === "all" ? true :
        assignmentFilter === "assigned" ? isTicketAssigned(t) :
        assignmentFilter === "unassigned" ? !isTicketAssigned(t) : true;

      return matchesQuery && matchesCategory && matchesCircle && matchesPriority && matchesStatus && matchesAssignment;
    })
    .sort((a, b) => {
      if (!sortByUrgency) return 0;
      const stageWeight = (t) => (t.stage === "closure" ? 100 : 0);
      const priorityWeight = (t) => {
        if (t.priority === "Critical") return 1;
        if (t.priority === "High") return 2;
        if (t.priority === "Medium") return 3;
        return 4;
      };
      return (stageWeight(a) + priorityWeight(a)) - (stageWeight(b) + priorityWeight(b));
    });

  const handleAddNewTicket = (newTkt) => {
    setTickets((prev) => [{ ...newTkt, fromBackend: true }, ...prev]);
    apiFetch("/api/tickets", {
      method: "POST",
      body: JSON.stringify({
        ticket_code: newTkt.id,
        issue_title: newTkt.title,
        priority: newTkt.priority,
        status: newTkt.stage || "complaint",
        assigned_to: newTkt.assignedTechnician || "Unassigned",
        resolution_notes: newTkt.description || ""
      })
    }).catch(() => {});
  };

  const handleUpdateTicket = (updatedTkt) => {
    setTickets((prev) => prev.map((t) => (t.id === updatedTkt.id ? updatedTkt : t)));
    setSelectedTicketForLifecycle(updatedTkt);
    if (updatedTkt.fromBackend) {
      apiFetch(`/api/tickets/${encodeURIComponent(updatedTkt.id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          issue_title: updatedTkt.title,
          priority: updatedTkt.priority,
          status: updatedTkt.stage,
          assigned_to: updatedTkt.assignedTechnician || "Unassigned",
          resolution_notes: updatedTkt.resolutionSummary || ""
        })
      }).catch(() => {});
    }
  };

  const categoryShortLabels = {
    generation: "Generation",
    inverter: "Inverter",
    module: "Module",
    net_metering: "Net Meter",
    warranty: "Warranty",
    maintenance: "Maintenance",
    general_service: "Service"
  };

  const getSlaChip = (ticket) => {
    if (ticket.stage === "closure") {
      return { label: "Closed", style: "bg-slate-100 text-slate-500 border-slate-200" };
    }
    if (ticket.stage === "resolution") {
      return { label: "Resolved (Ready to Close)", style: "bg-emerald-50 text-emerald-700 border-emerald-200 font-bold" };
    }
    if (ticket.priority === "Critical") {
      return { label: "0d 4h left", style: "bg-rose-50 text-rose-700 border-rose-200 font-bold animate-pulse" };
    }
    if (ticket.priority === "High") {
      return { 
        label: "0d 18h left", 
        style: "bg-amber-50 text-amber-800 border-amber-200 font-bold" 
      };
    }
    if (ticket.priority === "Medium") {
      return { 
        label: "1d 12h left", 
        style: "bg-blue-50 text-blue-700 border-blue-200 font-medium" 
      };
    }
    return { label: "3d 08h left", style: "bg-slate-50 text-slate-600 border-slate-200" };
  };

  return (
    <div className="space-y-1 pb-8">
      
      {/* Top Header with Slim Inline Metrics Bar */}
      <div className="p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200 font-mono">
              Customer Service
            </span>
    
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight mt-1">
            Customer Service & Complaint Management
          </h1>

          {/* Slim Horizontal Text Status Bar (Replaces 5 tall boxes) */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs font-mono">
            <button
              onClick={() => setSelectedPriority("all")}
              className={`hover:underline cursor-pointer text-slate-600 ${selectedPriority === "all" ? "font-bold text-slate-900" : ""}`}
            >
              Active: <strong className="text-slate-900 font-bold">{totalActive}</strong>
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setSelectedPriority(prev => prev === "Critical" ? "all" : "Critical")}
              className={`hover:underline cursor-pointer text-rose-600 transition-colors ${
                selectedPriority === "Critical" ? "bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded font-bold" : ""
              }`}
              title="Click to toggle Critical priority filter"
            >
              Critical: <strong className="text-rose-700 font-bold">{criticalCount}</strong>
            </button>
            <span className="text-slate-300">|</span>
            <span className="text-indigo-600">
              In Field: <strong className="text-indigo-700 font-bold">{inActionCount}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-emerald-600">
              Resolved: <strong className="text-emerald-700 font-bold">{resolvedCount}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">
              Warranty: <strong className="text-slate-700 font-bold">{warrantyClaimsCount}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setSelectedStatus(prev => prev === "closed" ? "all" : "closed")}
              className={`hover:underline cursor-pointer transition-colors ${
                selectedStatus === "closed" ? "bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded font-bold" : "text-slate-600"
              }`}
              title="Click to view Closed & Archived tickets"
            >
              Closed: <strong className="text-slate-900 font-bold">{closedCount}</strong>
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setAssignmentFilter(prev => prev === "unassigned" ? "all" : "unassigned")}
              className={`hover:underline cursor-pointer transition-colors ${
                assignmentFilter === "unassigned" ? "bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold" : "text-amber-800"
              }`}
              title="Click to view Unassigned tickets"
            >
              Unassigned: <strong className="text-amber-900 font-bold">{unassignedCount}</strong>
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => setIsNewTicketOpen(true)}
            className="apple-button px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-sm flex items-center space-x-2 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Raise Service Ticket</span>
          </button>
        </div>
      </div>

      {/* Filter & View Switcher Bar */}
      <div className="glass-surface p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search ticket #, customer, plant ID, issue..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>

        {/* Dropdown Filters & Assignment Toggle */}
        <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto justify-end">
          {/* Assignment Segmented Toggle (All / Assigned / Unassigned) */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs shrink-0">
            <button
              type="button"
              onClick={() => setAssignmentFilter("all")}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                assignmentFilter === "all" ? "bg-white text-slate-900 shadow-2xs font-bold" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setAssignmentFilter("assigned")}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                assignmentFilter === "assigned" ? "bg-white text-slate-900 shadow-2xs font-bold" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Assigned ({assignedCount})
            </button>
            <button
              type="button"
              onClick={() => setAssignmentFilter("unassigned")}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                assignmentFilter === "unassigned" ? "bg-white text-amber-900 shadow-2xs font-bold border border-amber-300" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Unassigned ({unassignedCount})
            </button>
          </div>

          {/* Status Filter (Active / Closed / All) */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses ({tickets.length})</option>
            <option value="active">Active Only ({totalActive})</option>
            <option value="closed">Closed & Archived ({closedCount})</option>
          </select>

          {/* Clean Priority Filter (No Emojis) */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="Critical">Critical (0d 4h SLA)</option>
            <option value="High">High (1d 0h SLA)</option>
            <option value="Medium">Medium (2d 0h SLA)</option>
            <option value="Low">Low (3d 12h SLA)</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">All 7 Categories</option>
            {COMPLAINT_CATEGORIES.map(c => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>

          <select
            value={selectedCircle}
            onChange={(e) => setSelectedCircle(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">All Circles</option>
            <option value="salem">Salem Circle</option>
            <option value="namakkal">Namakkal Circle</option>
            <option value="erode">Erode Circle</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 ${
                viewMode === "kanban" ? "bg-white text-slate-900 shadow-2xs font-bold" : "text-slate-500 hover:text-slate-900"
              }`}
              title="5-Stage Kanban Board"
            >
              <Kanban className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 ${
                viewMode === "table" ? "bg-white text-slate-900 shadow-2xs font-bold" : "text-slate-500 hover:text-slate-900"
              }`}
              title="Tabular Ledger"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* VIEW 1: 5-STAGE KANBAN BOARD */}
      {viewMode === "kanban" ? (
        <div className="overflow-x-auto pb-4 -mx-1 px-1">
          <div className="grid grid-cols-5 gap-3 min-w-[950px] xl:min-w-0 w-full">
            {TICKET_STAGES.map((stage, idx) => {
              const stageTickets = filteredTickets.filter(t => t.stage === stage.id);

              return (
                <div 
                  key={stage.id} 
                  className="flex flex-col bg-slate-100/80 border border-slate-200/80 rounded-xl p-2.5 min-h-[65vh] space-y-2.5"
                >
                  {/* Column Header */}
                  <div className="p-2 rounded-lg bg-white border border-slate-200/80 shadow-2xs flex justify-between items-center">
                    <div className="flex items-center space-x-1.5 truncate">
                      <span className="text-[10px] font-mono font-bold text-slate-400">0{idx + 1}</span>
                      <h3 className="font-bold text-slate-900 text-xs truncate">{stage.shortLabel}</h3>
                    </div>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold font-mono bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                      {stageTickets.length}
                    </span>
                  </div>

                  {/* Cards Lane */}
                  <div className="space-y-2.5 flex-1">
                    {stageTickets.map((ticket) => {
                      // Reserve colored left border strictly for Critical (red) and High (amber)
                      const priorityBorder =
                        ticket.priority === "Critical"
                          ? "border-l-4 border-l-rose-500"
                          : ticket.priority === "High"
                          ? "border-l-4 border-l-amber-500"
                          : "border-l border-slate-200/80";

                      const slaChip = getSlaChip(ticket);

                      // Initials for avatar
                      const initials = ticket.assignedTechnician
                        .split(" ")
                        .map((n) => n[0])
                        .filter(Boolean)
                        .slice(0, 2)
                        .join("")
                        .toUpperCase();

                      return (
                        <div
                          key={ticket.id}
                          onClick={() => setSelectedTicketForLifecycle(ticket)}
                          className={`p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group space-y-2 ${priorityBorder}`}
                        >
                          {/* Tightly stacked Ticket ID & Category */}
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className="font-bold text-slate-600 group-hover:text-blue-700 transition-colors">
                              {ticket.id}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[9px] truncate max-w-[110px] border border-slate-200/60">
                              {categoryShortLabels[ticket.category] || ticket.categoryLabel?.split(" Issues")[0] || ticket.category}
                            </span>
                          </div>

                          {/* Title - line-clamp-2 min-h-[2.5rem] for consistent baseline */}
                          <h4 className="font-semibold text-slate-900 text-xs leading-snug group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem]">
                            {ticket.title}
                          </h4>

                          {/* Customer & Location */}
                          <div className="text-[11px] text-slate-500 truncate font-medium">
                            {ticket.customerName} • <span className="font-mono text-[10px] text-slate-400">{ticket.branch}</span>
                          </div>

                          {/* Footer: Plant ID & SLA Chip + Assignee Avatar */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-1.5 truncate mr-1">
                              <span className="text-[10px] font-mono text-slate-500 font-semibold">
                                {ticket.projectId}
                              </span>
                              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border whitespace-nowrap ${slaChip.style}`}>
                                {slaChip.label}
                              </span>
                            </div>

                            {/* Assignee Avatar Circle or Unassigned Badge */}
                            {!isTicketAssigned(ticket) ? (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono bg-amber-50 text-amber-800 border border-amber-300 shrink-0">
                                Unassigned
                              </span>
                            ) : (
                              <div
                                className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-700 shadow-2xs group-hover:bg-blue-50 group-hover:text-blue-700 group-hover:border-blue-200 transition-colors shrink-0"
                                title={`Assigned Lead: ${ticket.assignedTechnician}`}
                              >
                                {initials}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {stageTickets.length === 0 && (
                      <div className="h-28 rounded-lg border border-dashed border-slate-200/80 flex items-center justify-center text-slate-400 text-xs font-medium">
                        No tickets
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="glass-surface rounded-xl border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                  <th className="py-3 px-4">Ticket ID & Headline</th>
                  <th className="py-3 px-4">Customer & Plant</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Priority</th>
                  <th 
                    className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                    onClick={() => setSortByUrgency(!sortByUrgency)}
                    title="Click to toggle SLA Urgency sorting"
                  >
                    <span className="flex items-center gap-1">
                      <span>SLA Countdown</span>
                      <span className="text-[9px] text-blue-600 font-mono">↕</span>
                    </span>
                  </th>
                  <th className="py-3 px-4">Assignee</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredTickets.map(ticket => {
                  const slaChip = getSlaChip(ticket);
                  const stageIndex = TICKET_STAGES.findIndex(s => s.id === ticket.stage);
                  const stageObj = TICKET_STAGES[stageIndex] || TICKET_STAGES[0];
                  const initials = ticket.assignedTechnician
                    .split(" ")
                    .map(n => n[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join("")
                    .toUpperCase();

                  return (
                    <tr 
                      key={ticket.id} 
                      onClick={() => setSelectedTicketForLifecycle(ticket)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      {/* Ticket ID & Headline */}
                      <td className="py-3.5 px-4 max-w-[280px]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-blue-700 text-xs group-hover:underline">
                            {ticket.id}
                          </span>
                        </div>
                        <div className="font-semibold text-slate-900 text-xs truncate mt-0.5 leading-snug">
                          {ticket.title}
                        </div>
                      </td>

                      {/* Customer & Plant */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-xs">{ticket.customerName}</div>
                        <div className="text-[10px] font-mono text-slate-500">{ticket.projectId} • {ticket.branch}</div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-slate-100 text-slate-800 border border-slate-200/80 whitespace-nowrap">
                          {categoryShortLabels[ticket.category] || ticket.categoryLabel?.split(" Issues")[0] || ticket.category}
                        </span>
                      </td>

                      {/* Stage (01-06) */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-slate-100 text-slate-700 border border-slate-200">
                          0{stageIndex + 1} {stageObj.shortLabel}
                        </span>
                      </td>

                      {/* Priority */}
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                          ticket.priority === "Critical" ? "bg-rose-100 text-rose-800 border border-rose-300"
                            : ticket.priority === "High" ? "bg-amber-50 text-amber-800 border border-amber-300"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}>
                          {ticket.priority}
                        </span>
                      </td>

                      {/* SLA Countdown */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${slaChip.style}`}>
                          {slaChip.label}
                        </span>
                      </td>

                      {/* Assignee */}
                      <td className="py-3.5 px-4 text-slate-700">
                        {!isTicketAssigned(ticket) ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-50 text-amber-800 border border-amber-300 inline-block">
                            Unassigned
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-700 shrink-0">
                              {initials}
                            </div>
                            <span className="truncate max-w-[130px] text-xs font-medium">{ticket.assignedTechnician.split(" (")[0]}</span>
                          </div>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-xs font-semibold text-blue-700 group-hover:text-blue-900 group-hover:underline inline-flex items-center gap-1">
                          <span>Inspect</span>
                          <span className="text-[10px]">&rarr;</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: RAISE NEW COMPLAINT */}
      <ComplaintTicketModal
        isOpen={isNewTicketOpen}
        onClose={() => setIsNewTicketOpen(false)}
        onSubmitTicket={handleAddNewTicket}
      />

      {/* MODAL 2: 6-STAGE LIFECYCLE MANAGEMENT */}
      <TicketLifecycleModal
        isOpen={!!selectedTicketForLifecycle}
        ticket={selectedTicketForLifecycle}
        onClose={() => setSelectedTicketForLifecycle(null)}
        onUpdateTicket={handleUpdateTicket}
      />

    </div>
  );
}
