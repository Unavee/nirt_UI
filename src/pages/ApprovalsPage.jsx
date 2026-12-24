import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "@/lib/api";
import { 
  ShieldCheck, CheckCircle2, RotateCcw, AlertTriangle, 
  Search, Filter, Printer, FileText, ShoppingCart, 
  IndianRupee, CheckSquare, Clock, User, Calendar, 
  ArrowRight, Building, Sparkles, ChevronRight, XCircle, ExternalLink, RefreshCw
} from "lucide-react";
import { 
  APPROVAL_WORKFLOW_TYPES, 
  INITIAL_APPROVAL_REQUESTS 
} from "@/data/approvalsData";
import ApprovalDecisionModal from "@/components/approvals/ApprovalDecisionModal";

export default function ApprovalsPage() {
  const [requests, setRequests] = useState(INITIAL_APPROVAL_REQUESTS);
  const [activeWorkflowTab, setActiveWorkflowTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequestForDecision, setSelectedRequestForDecision] = useState(null);

  useEffect(() => {
    let active = true;
    apiFetch("/api/approvals")
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((data) => {
        if (!active || !data?.approvals?.length) return;
        const mapped = data.approvals.map((a) => ({
          id: a.approval_code,
          workflowType: a.workflow_type,
          title: a.title,
          projectId: a.project_id || "—",
          customerName: a.details?.customerName || "Customer",
          customerCode: a.details?.customerCode || "—",
          branch: a.details?.branch || "Salem (HQ)",
          requestedBy: {
            name: a.requested_by || "Staff",
            role: a.requested_role || "User",
            date: new Date(a.created_at).toLocaleDateString("en-IN"),
            time: new Date(a.created_at).toLocaleTimeString("en-IN")
          },
          details: a.details || {},
          status: a.status,
          history: a.history || [],
          nextStep: "Recorded in Supabase"
        }));
        setRequests((prev) => {
          const existing = new Set(prev.map((x) => x.id));
          return [...mapped.filter((x) => !existing.has(x.id)), ...prev];
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Stats calculation
  const totalPending = requests.filter(r => r.status === "Pending Approval").length;
  const proposalPending = requests.filter(r => r.workflowType === "proposal" && r.status === "Pending Approval").length;
  const purchasePending = requests.filter(r => r.workflowType === "purchase" && r.status === "Pending Approval").length;
  const paymentPending = requests.filter(r => r.workflowType === "payment" && r.status === "Pending Approval").length;
  const completionPending = requests.filter(r => r.workflowType === "completion" && r.status === "Pending Approval").length;

  // Filtered requests
  const filteredRequests = requests.filter(req => {
    const q = searchQuery.toLowerCase();
    const matchesQuery = 
      req.id.toLowerCase().includes(q) ||
      req.title.toLowerCase().includes(q) ||
      req.customerName.toLowerCase().includes(q) ||
      req.projectId.toLowerCase().includes(q) ||
      (req.details?.vendorName || "").toLowerCase().includes(q) ||
      (req.details?.subcontractor || "").toLowerCase().includes(q);

    const matchesWorkflow = activeWorkflowTab === "all" || req.workflowType === activeWorkflowTab;
    const matchesStatus = statusFilter === "all" || req.status === statusFilter;

    return matchesQuery && matchesWorkflow && matchesStatus;
  });

  const handleDecisionSubmit = (requestId, decisionRecord) => {
    setRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        return {
          ...req,
          status: decisionRecord.decision,
          history: [decisionRecord, ...req.history]
        };
      }
      return req;
    }));

    if (String(requestId).startsWith("APR-") && /^APR-\d+$/.test(String(requestId))) {
      apiFetch(`/api/approvals/${encodeURIComponent(requestId)}/decision`, {
        method: "PATCH",
        body: JSON.stringify({
          decision: decisionRecord.decision,
          remarks: decisionRecord.remarks
        })
      }).catch(() => {});
    }
  };

  const handleQuickApprove = (req) => {
    const currentDate = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
    const currentTime = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    }) + " IST";

    const defaultRemarks = 
      req.workflowType === "proposal" ? "Commercial margin and technical specifications approved for client presentation."
      : req.workflowType === "purchase" ? "Customer advance payment confirmed. Purchase Order release authorized."
      : req.workflowType === "payment" ? "Milestone inspection certificates verified. Subcontractor payment released."
      : "Net meter and synchronization verified. Formal handover approved.";

    handleDecisionSubmit(req.id, {
      approver: "Executive Management",
      approverRole: "Super Admin / Management",
      date: currentDate,
      time: currentTime,
      decision: "Approved",
      remarks: defaultRemarks
    });
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Header */}
      <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
           
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1.5">
            Approval 
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Traceable decision checkpoints for Technical DPR Proposals, Material PR-to-PO, Subcontractor Payments, and Handover Closures.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setActiveWorkflowTab("all");
              setStatusFilter("all");
              setSearchQuery("");
            }}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center space-x-1 transition-all"
            title="Reset Filters"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset</span>
          </button>
          {/* <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center space-x-1.5 shadow-2xs print:hidden transition-all"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print Register</span>
          </button> */}
        </div>
      </div>

      {/* 5 Interactive KPI Metric Cards (Click to Filter) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* All Pending Decisions */}
        <button
          onClick={() => {
            setActiveWorkflowTab("all");
            setStatusFilter("Pending Approval");
          }}
          className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
            activeWorkflowTab === "all" && statusFilter === "Pending Approval"
              ? "bg-slate-900 text-white border-slate-900 shadow-sm"
              : "bg-white text-slate-900 border-slate-200/90 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase font-mono block ${activeWorkflowTab === "all" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-400"}`}>
              All Pending
            </span>
            <Clock className={`w-3.5 h-3.5 ${activeWorkflowTab === "all" && statusFilter === "Pending Approval" ? "text-blue-300" : "text-blue-600"}`} />
          </div>
          <div className="text-2xl font-black font-mono mt-1">{totalPending}</div>
          <span className={`text-[10px] block mt-0.5 ${activeWorkflowTab === "all" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-500"}`}>
            Awaiting Decision
          </span>
        </button>

        {/* 1. Proposals */}
        <button
          onClick={() => {
            setActiveWorkflowTab("proposal");
            setStatusFilter("Pending Approval");
          }}
          className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
            activeWorkflowTab === "proposal" && statusFilter === "Pending Approval"
              ? "bg-slate-900 text-white border-slate-900 shadow-sm"
              : "bg-white text-slate-900 border-slate-200/90 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase font-mono block ${activeWorkflowTab === "proposal" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-400"}`}>
              1. Proposals
            </span>
            <FileText className={`w-3.5 h-3.5 ${activeWorkflowTab === "proposal" && statusFilter === "Pending Approval" ? "text-blue-300" : "text-blue-600"}`} />
          </div>
          <div className="text-2xl font-black font-mono mt-1">{proposalPending}</div>
          <span className={`text-[10px] block mt-0.5 ${activeWorkflowTab === "proposal" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-500"}`}>
            Quotation Sizing Gate
          </span>
        </button>

        {/* 2. Purchase PR-to-PO */}
        <button
          onClick={() => {
            setActiveWorkflowTab("purchase");
            setStatusFilter("Pending Approval");
          }}
          className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
            activeWorkflowTab === "purchase" && statusFilter === "Pending Approval"
              ? "bg-slate-900 text-white border-slate-900 shadow-sm"
              : "bg-white text-slate-900 border-slate-200/90 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase font-mono block ${activeWorkflowTab === "purchase" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-400"}`}>
              2. Purchase PR
            </span>
            <ShoppingCart className={`w-3.5 h-3.5 ${activeWorkflowTab === "purchase" && statusFilter === "Pending Approval" ? "text-blue-300" : "text-blue-600"}`} />
          </div>
          <div className="text-2xl font-black font-mono mt-1">{purchasePending}</div>
          <span className={`text-[10px] block mt-0.5 ${activeWorkflowTab === "purchase" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-500"}`}>
            BoM & PO Release Gate
          </span>
        </button>

        {/* 3. Payment Releases */}
        <button
          onClick={() => {
            setActiveWorkflowTab("payment");
            setStatusFilter("Pending Approval");
          }}
          className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
            activeWorkflowTab === "payment" && statusFilter === "Pending Approval"
              ? "bg-slate-900 text-white border-slate-900 shadow-sm"
              : "bg-white text-slate-900 border-slate-200/90 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase font-mono block ${activeWorkflowTab === "payment" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-400"}`}>
              3. Payments
            </span>
            <IndianRupee className={`w-3.5 h-3.5 ${activeWorkflowTab === "payment" && statusFilter === "Pending Approval" ? "text-blue-300" : "text-blue-600"}`} />
          </div>
          <div className="text-2xl font-black font-mono mt-1">{paymentPending}</div>
          <span className={`text-[10px] block mt-0.5 ${activeWorkflowTab === "payment" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-500"}`}>
            Subcontractor Payout
          </span>
        </button>

        {/* 4. Final Closures */}
        <button
          onClick={() => {
            setActiveWorkflowTab("completion");
            setStatusFilter("Pending Approval");
          }}
          className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
            activeWorkflowTab === "completion" && statusFilter === "Pending Approval"
              ? "bg-slate-900 text-white border-slate-900 shadow-sm"
              : "bg-white text-slate-900 border-slate-200/90 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold uppercase font-mono block ${activeWorkflowTab === "completion" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-400"}`}>
              4. Closures
            </span>
            <CheckCircle2 className={`w-3.5 h-3.5 ${activeWorkflowTab === "completion" && statusFilter === "Pending Approval" ? "text-blue-300" : "text-blue-600"}`} />
          </div>
          <div className="text-2xl font-black font-mono mt-1">{completionPending}</div>
          <span className={`text-[10px] block mt-0.5 ${activeWorkflowTab === "completion" && statusFilter === "Pending Approval" ? "text-slate-300" : "text-slate-500"}`}>
            Commissioning Sign-off
          </span>
        </button>
      </div>

      {/* Filter and Control Bar */}
      <div className="p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 text-xs">
        
        {/* Workflow Segmented Buttons */}
        <div className="inline-flex p-0.5 bg-slate-100 rounded-xl overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveWorkflowTab("all")}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-semibold transition-all ${
              activeWorkflowTab === "all"
                ? "bg-white text-slate-950 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All Workflows ({requests.length})
          </button>

          {APPROVAL_WORKFLOW_TYPES.map(wf => {
            const count = requests.filter(r => r.workflowType === wf.id && r.status === "Pending Approval").length;
            return (
              <button
                key={wf.id}
                onClick={() => setActiveWorkflowTab(wf.id)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                  activeWorkflowTab === wf.id
                    ? "bg-white text-slate-950 shadow-2xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>{wf.label}</span>
                {count > 0 && (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-blue-600 text-white">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search ID, customer, project..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses ({requests.length})</option>
            <option value="Pending Approval">Pending Approval ({totalPending})</option>
            <option value="Approved">Approved</option>
            <option value="Returned for Changes">Returned for Changes</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

      </div>

      {/* Approval Requests Cards Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredRequests.map(req => {
          const isPending = req.status === "Pending Approval";
          const isApproved = req.status === "Approved";
          const isReturned = req.status === "Returned for Changes";
          const isRejected = req.status === "Rejected";

          const cardAccent = isPending
            ? "border-l-4 border-l-blue-600"
            : isApproved
            ? "border-l-4 border-l-emerald-600"
            : isReturned
            ? "border-l-4 border-l-amber-500"
            : "border-l-4 border-l-rose-600";

          return (
            <div
              key={req.id}
              className={`p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-xs transition-all space-y-4 ${cardAccent}`}
            >
              
              {/* Header Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-slate-900 font-bold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[10px]">
                    {req.id}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 border border-slate-200 font-mono">
                    {req.workflowType === "proposal" ? "Workflow 1: Proposal Gate"
                      : req.workflowType === "purchase" ? "Workflow 2: Purchase (PR to PO)"
                      : req.workflowType === "payment" ? "Workflow 3: Subcontractor Payment"
                      : "Workflow 4: Handover Sign-off"}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                    isApproved ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : isPending ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : isReturned ? "bg-amber-50 text-amber-800 border border-amber-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}>
                    {isApproved && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />}
                    {isPending && <Clock className="w-2.5 h-2.5 text-blue-600" />}
                    {isReturned && <RotateCcw className="w-2.5 h-2.5 text-amber-600" />}
                    {isRejected && <XCircle className="w-2.5 h-2.5 text-rose-600" />}
                    <span>{req.status}</span>
                  </span>
                </div>

                <div className="text-[11px] font-mono text-slate-400">
                  Requested by <strong className="text-slate-700">{req.requestedBy.name}</strong> ({req.requestedBy.role}) on {req.requestedBy.date}
                </div>
              </div>

              {/* Title & Customer Information */}
              <div>
                <h3 className="font-bold text-slate-900 text-base">{req.title}</h3>
                <div className="text-xs text-slate-500 font-mono mt-0.5 flex flex-wrap items-center gap-2">
                  <span>Project:</span>
                  <Link to={`/projects/${req.projectId}`} className="text-blue-700 font-bold hover:underline inline-flex items-center gap-0.5">
                    <span>{req.projectId}</span>
                    <ExternalLink className="w-2.5 h-2.5 text-blue-500" />
                  </Link>
                  <span>•</span>
                  <span>Customer: <strong className="text-slate-800">{req.customerName}</strong> ({req.customerCode})</span>
                  <span>•</span>
                  <span>Branch: {req.branch}</span>
                </div>
              </div>

              {/* Workflow-Specific Parameters Summary Card */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                {req.workflowType === "proposal" && (
                  <>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Proposed Capacity</span>
                      <strong className="text-emerald-700 text-sm block">{req.details.capacityKw} kWp</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Total Project Value</span>
                      <strong className="text-slate-900 text-sm block">₹{req.details.totalValue.toLocaleString()}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Structure Type</span>
                      <span className="text-slate-700 font-semibold block truncate">{req.details.structureType}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Concession / Rebate</span>
                      <span className="text-blue-700 font-semibold block truncate">{req.details.discountApplied}</span>
                    </div>
                  </>
                )}

                {req.workflowType === "purchase" && (
                  <>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Target Vendor</span>
                      <strong className="text-slate-900 block truncate">{req.details.vendorName}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Requisition Value</span>
                      <strong className="text-slate-900 text-sm block">₹{req.details.requisitionAmount.toLocaleString()}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Material Scope</span>
                      <span className="text-slate-700 font-semibold block truncate">{req.details.materialDescription}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Payment Terms</span>
                      <span className="text-emerald-700 font-semibold block truncate">{req.details.paymentTerms}</span>
                    </div>
                  </>
                )}

                {req.workflowType === "payment" && (
                  <>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Payee Subcontractor</span>
                      <strong className="text-slate-900 block truncate">{req.details.subcontractor}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Gross Bill Amount</span>
                      <strong className="text-slate-900 text-sm block">₹{req.details.billAmount.toLocaleString()}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Progress Verified</span>
                      <span className="text-emerald-700 font-semibold block truncate">{req.details.stageCompletionPercent}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">10% Retention Withheld</span>
                      <span className="text-slate-600 font-semibold block">₹{req.details.retentionAmount?.toLocaleString()}</span>
                    </div>
                  </>
                )}

                {req.workflowType === "completion" && (
                  <>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Commissioned Capacity</span>
                      <strong className="text-emerald-700 text-sm block">{req.details.systemCapacityKw} kWp</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Grid Synchronization</span>
                      <strong className="text-slate-900 block">{req.details.discomSynchronizationDate}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Earthing Pit Test</span>
                      <strong className="text-blue-700 block">{req.details.earthPitReading}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Ledger Outstanding</span>
                      <strong className="text-emerald-800 block truncate">{req.details.ledgerOutstanding}</strong>
                    </div>
                  </>
                )}
              </div>

              {/* 5-Point Traceable Decision Record Card */}
              {req.history && req.history.length > 0 && (
                <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 font-mono flex items-center space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Traceable Approval Decision Record (Section 33 Standard)</span>
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-100 text-emerald-800">
                      DECISION: {req.history[0].decision.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-slate-700 pt-1">
                    <div>
                      <span className="text-slate-400 block text-[9px]">1. APPROVER:</span>
                      <strong>{req.history[0].approver}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">ROLE:</span>
                      <span>{req.history[0].approverRole}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">2. DATE:</span>
                      <strong>{req.history[0].date}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">3. TIME:</span>
                      <strong>{req.history[0].time}</strong>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-emerald-200/60">
                    <span className="text-slate-400 block text-[9px] font-mono">5. APPROVAL REMARKS & JUSTIFICATION:</span>
                    <p className="text-slate-800 font-medium text-xs mt-0.5 italic">
                      "{req.history[0].remarks}"
                    </p>
                  </div>
                </div>
              )}

              {/* Bottom Action Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                <div className="text-[11px] text-slate-500 font-mono">
                  <span className="text-slate-400">Next Action:</span> <strong>{req.nextStep}</strong>
                </div>

                {isPending && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleQuickApprove(req)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-all cursor-pointer flex items-center gap-1"
                      title="Quick 1-click Approval"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Quick Approve</span>
                    </button>
                    <button
                      onClick={() => setSelectedRequestForDecision(req)}
                      className="px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-black flex items-center space-x-1.5 shadow-2xs transition-all cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Review & Record Decision</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </div>
                )}
              </div>

            </div>
          );
        })}

        {filteredRequests.length === 0 && (
          <div className="p-12 rounded-2xl bg-white border border-slate-200 text-center text-slate-400 text-xs font-mono">
            No approval requests match the current filters.
          </div>
        )}
      </div>

      {/* DECISION ACTION MODAL */}
      <ApprovalDecisionModal
        isOpen={!!selectedRequestForDecision}
        request={selectedRequestForDecision}
        onClose={() => setSelectedRequestForDecision(null)}
        onSubmitDecision={handleDecisionSubmit}
      />

    </div>
  );
}
