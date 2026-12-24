import React, { useState, useEffect, useMemo } from "react";
import { 
  ShieldCheck, Search, Filter, Download, Printer, 
  Calendar, Clock, User, ArrowRight, FileText, 
  AlertTriangle, CheckCircle2, History, Layers, 
  Eye, Laptop, Smartphone, Building, Sparkles, X,
  ChevronUp, ChevronDown, Copy, Check, RotateCcw
} from "lucide-react";
import { MASTER_AUDIT_LOGS } from "@/data/auditTrailData";
import { useRole } from "@/context/RoleContext";
import { apiFetch } from "@/lib/api";
import Portal from "@/components/Portal";

export default function AuditTrailPage() {
  const { auditLogs } = useRole();
  const [backendLogs, setBackendLogs] = useState([]);

  useEffect(() => {
    let active = true;
    apiFetch("/api/audit?limit=100")
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((data) => {
        if (!active || !data?.logs?.length) return;
        const mapped = data.logs.map((row) => {
          const dt = new Date(row.created_at);
          return {
            id: row.id,
            projectId: row.entity_id,
            leadId: String(row.entity_id || "").startsWith("LEAD-") ? row.entity_id : null,
            entityType: row.entity_type === "lead" ? "Lead" : row.entity_type === "auth" ? "Security" : row.entity_type === "approval" ? "Approval" : "Project",
            entityName: row.action,
            staffName: row.actor || "SYSTEM",
            role: "Authenticated User",
            step: row.action,
            field: row.action,
            timestamp: `${dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}, ${dt.toLocaleTimeString("en-IN")}`,
            oldValue: row.old_value ? JSON.stringify(row.old_value) : "-",
            newValue: row.new_value ? JSON.stringify(row.new_value) : "-",
            reason: row.new_value?.reason || row.new_value?.remarks || "Recorded via backend API"
          };
        });
        setBackendLogs(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [selectedStaff, setSelectedStaff] = useState("all");
  const [datePreset, setDatePreset] = useState("all"); // "all" | "today" | "7days" | "30days" | "custom"
  const [startDate, setStartDate] = useState(""); // "YYYY-MM-DD"
  const [endDate, setEndDate] = useState(""); // "YYYY-MM-DD"
  const [activeLogDetail, setActiveLogDetail] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Keyboard navigation & Esc handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveLogDetail(null);
      }
    };
    if (activeLogDetail) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLogDetail]);

  const handleCopy = (text, idKey) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Robust date normalizer for audit log dates (e.g. "05 Nov 2026", "23 Nov 2026", "23/11/2026")
  const parseLogDate = (dateStr) => {
    if (!dateStr || dateStr === "-") return null;
    const s = String(dateStr).trim();
    if (s.toLowerCase() === "today") {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }
    const dmyMatch = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (dmyMatch) {
      return new Date(parseInt(dmyMatch[3], 10), parseInt(dmyMatch[2], 10) - 1, parseInt(dmyMatch[1], 10));
    }
    const timestamp = Date.parse(s);
    if (!isNaN(timestamp)) {
      const d = new Date(timestamp);
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }
    return null;
  };

  const liveLogs = [...backendLogs, ...auditLogs].map((entry, index) => {
    const [datePart, timePart] = String(entry.timestamp || "").split(",");
    const date = datePart?.trim() || "-";
    const time = timePart?.trim() || "-";
    const rawId = String(entry.projectId || entry.leadId || "");
    const fieldLower = String(entry.field || "").toLowerCase();
    const isSecurity = rawId.includes("RBAC") || fieldLower.includes("role") || fieldLower.includes("permission");
    const isStaff = fieldLower.includes("staff") || fieldLower.includes("employment") || fieldLower.includes("lifecycle");
    const isFinancial = /advance|payment|utr|invoice|balance|pricing/i.test(
      `${entry.field || ""} ${entry.step || ""} ${entry.newValue || ""}`
    );
    const isLead = rawId.startsWith("LEAD") || /sales|enquiry|survey|quotation/i.test(entry.step || "");

    const entityType = isSecurity ? "Security" : isStaff ? "Staff" : isFinancial ? "Payment" : isLead ? "Lead" : "Project";

    return {
      id: entry.id || `AUD-2026-${9100 + index}`,
      projectId: entry.projectId || entry.leadId || "NIRT-AUDIT",
      leadId: entry.leadId || (isLead ? entry.projectId : null),
      isLeadEntity: isLead,
      entityType,
      entityName: entry.clientName || entry.field || "Operational Event",
      createdBy: { name: entry.staffName, role: entry.role, date, time },
      modifiedBy: {
        name: entry.staffName,
        role: entry.role,
        branch: "Live CRM session",
        device: "Web CRM"
      },
      fieldModified: entry.field || entry.step,
      date,
      time,
      previousValue: entry.oldValue,
      newValue: entry.newValue,
      reason: entry.reason,
      source: "live"
    };
  });

  const logs = useMemo(() => [...liveLogs, ...MASTER_AUDIT_LOGS], [liveLogs]);

  // Statistics
  const totalEvents = logs.length;
  const financialEvents = logs.filter(l => l.entityType === "Payment" || /advance|utr|payment|pricing/i.test(l.fieldModified)).length;
  const stageGateEvents = logs.filter(l => l.fieldModified.includes("Stage") || l.fieldModified.includes("Conversion")).length;
  const governanceEvents = logs.filter(l => l.entityType === "Security" || l.entityType === "Staff").length;

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const q = searchQuery.toLowerCase().trim();
      const matchQuery = 
        !q ||
        (log.id && log.id.toLowerCase().includes(q)) ||
        (log.projectId && log.projectId.toLowerCase().includes(q)) ||
        (log.leadId && log.leadId.toLowerCase().includes(q)) ||
        (log.entityName && log.entityName.toLowerCase().includes(q)) ||
        (log.modifiedBy?.name && log.modifiedBy.name.toLowerCase().includes(q)) ||
        (log.fieldModified && log.fieldModified.toLowerCase().includes(q)) ||
        (log.reason && log.reason.toLowerCase().includes(q));

      const matchEntity = selectedEntity === "all" || log.entityType.toLowerCase() === selectedEntity.toLowerCase();
      const matchStaff = selectedStaff === "all" || log.modifiedBy.name.toLowerCase().includes(selectedStaff.toLowerCase());

      // Date Range & From / To Filtering
      let matchDate = true;
      const logDateObj = parseLogDate(log.date);

      if (datePreset === "today") {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        matchDate = !!(logDateObj && logDateObj >= today);
      } else if (datePreset === "7days") {
        const past7 = new Date();
        past7.setDate(past7.getDate() - 7);
        past7.setHours(0, 0, 0, 0);
        matchDate = !!(logDateObj && logDateObj >= past7);
      } else if (datePreset === "30days") {
        const past30 = new Date();
        past30.setDate(past30.getDate() - 30);
        past30.setHours(0, 0, 0, 0);
        matchDate = !!(logDateObj && logDateObj >= past30);
      } else if (datePreset === "custom" || startDate || endDate) {
        if (logDateObj) {
          if (startDate) {
            const from = new Date(startDate + "T00:00:00");
            if (logDateObj < from) matchDate = false;
          }
          if (endDate) {
            const to = new Date(endDate + "T23:59:59");
            if (logDateObj > to) matchDate = false;
          }
        }
      }

      return matchQuery && matchEntity && matchStaff && matchDate;
    });
  }, [logs, searchQuery, selectedEntity, selectedStaff, datePreset, startDate, endDate]);

  // Active Log Index for Prev / Next Navigation
  const activeLogIndex = useMemo(() => {
    if (!activeLogDetail) return -1;
    return filteredLogs.findIndex(l => l.id === activeLogDetail.id);
  }, [activeLogDetail, filteredLogs]);

  const handlePrevRecord = () => {
    if (activeLogIndex > 0) {
      setActiveLogDetail(filteredLogs[activeLogIndex - 1]);
    }
  };

  const handleNextRecord = () => {
    if (activeLogIndex >= 0 && activeLogIndex < filteredLogs.length - 1) {
      setActiveLogDetail(filteredLogs[activeLogIndex + 1]);
    }
  };

  // Export Filtered Audit Trail as CSV
  const handleExportCSV = () => {
    const headers = [
      "Audit Log ID",
      "Date",
      "Time",
      "Entity Type",
      "Record ID",
      "Entity Name",
      "Action Performed By",
      "Role",
      "Field Modified",
      "Previous Value",
      "New Value",
      "Reason / Authorization",
      "Source"
    ];

    const rows = filteredLogs.map(l => [
      `"${l.id}"`,
      `"${l.date}"`,
      `"${l.time}"`,
      `"${l.entityType}"`,
      `"${l.projectId}"`,
      `"${l.entityName}"`,
      `"${l.modifiedBy?.name || ""}"`,
      `"${l.modifiedBy?.role || ""}"`,
      `"${l.fieldModified || ""}"`,
      `"${(l.previousValue || "").replace(/"/g, '""')}"`,
      `"${(l.newValue || "").replace(/"/g, '""')}"`,
      `"${(l.reason || "").replace(/"/g, '""')}"`,
      `"${l.source || "Ledger"}"`
    ]);

    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `NIRT_Solar_Audit_Ledger_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Helper to determine entity badge style
  const getEntityBadge = (log) => {
    const pId = String(log.projectId || "").toUpperCase();
    const field = String(log.fieldModified || "").toUpperCase();
    const entityType = String(log.entityType || "").toUpperCase();

    if (pId.includes("RBAC") || field.includes("RBAC") || field.includes("PERMISSION") || entityType === "SECURITY") {
      return {
        label: "SECURITY",
        className: "bg-slate-100 text-slate-700 border border-slate-200 font-mono font-bold text-[9px] uppercase px-1.5 py-0.5 rounded"
      };
    }
    if (field.includes("STAFF") || field.includes("EMPLOYEE") || field.includes("LIFECYCLE") || entityType === "STAFF") {
      return {
        label: "STAFF",
        className: "bg-blue-50 text-blue-700 border border-blue-200 font-mono font-bold text-[9px] uppercase px-1.5 py-0.5 rounded"
      };
    }
    if (entityType === "PAYMENT" || field.includes("ADVANCE") || field.includes("UTR") || field.includes("PAYMENT")) {
      return {
        label: "FINANCE",
        className: "bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold text-[9px] uppercase px-1.5 py-0.5 rounded"
      };
    }
    if (log.isLeadEntity || pId.startsWith("LEAD") || entityType === "LEAD") {
      return {
        label: "LEAD",
        className: "bg-zinc-100 text-zinc-700 border border-zinc-200 font-mono font-bold text-[9px] uppercase px-1.5 py-0.5 rounded"
      };
    }
    return {
      label: "PROJECT",
      className: "bg-sky-50 text-sky-700 border border-sky-200 font-mono font-bold text-[9px] uppercase px-1.5 py-0.5 rounded"
    };
  };

  // Helper to format pipe-delimited values into stacked key-value rows
  const renderFormattedDiff = (val, isNew = false) => {
    if (!val) return <span className="italic text-slate-400 font-sans">None</span>;
    if (typeof val === "string" && val.includes("|")) {
      const parts = val.split("|").map(s => s.trim()).filter(Boolean);
      return (
        <div className="space-y-1.5 font-mono text-xs">
          {parts.map((p, idx) => {
            const [k, ...vParts] = p.split(":");
            const v = vParts.join(":").trim();
            return (
              <div key={idx} className="flex items-center justify-between gap-2 py-1 px-2 rounded bg-white/70 border border-slate-200/60">
                <span className="text-slate-500 font-medium">{k || "Field"}:</span>
                <span className={`font-semibold ${isNew ? "text-emerald-800" : "text-rose-800"}`}>{v || k}</span>
              </div>
            );
          })}
        </div>
      );
    }
    return <span className="break-words font-mono text-xs font-semibold">{val}</span>;
  };

  const hasActiveFilters = searchQuery || selectedEntity !== "all" || selectedStaff !== "all" || datePreset !== "all" || startDate || endDate;

  return (
    <div className="space-y-4 pb-16">
      {/* Top Header Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
            Audit Trail Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable tracking of record creation, stage advancements, financial verifications, and role policy authorizations.
          </p>
        </div>

        {/* Header Actions */}
        <div className="flex items-center space-x-2 self-start md:self-auto">
          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center space-x-1.5 shadow-2xs transition-colors"
            title="Download complete audit ledger as CSV"
          >
            <Download className="w-3.5 h-3.5 text-zinc-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center space-x-1.5 shadow-2xs transition-colors print:hidden"
          >
            <Printer className="w-3.5 h-3.5 text-zinc-600" />
            <span>Print Ledger</span>
          </button>
        </div>
      </div>

      {/* 4 Interactive KPI Quick-Filter Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => setSelectedEntity("all")}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedEntity === "all"
              ? "border-slate-800 ring-2 ring-slate-900/10 bg-slate-50/70 shadow-2xs"
              : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/50"
          }`}
        >
          <span className="text-[10px] font-bold uppercase text-slate-400 font-mono block">All Records</span>
          <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">{totalEvents}</div>
          <span className="text-[11px] text-slate-500 font-normal">Immutable audit mutations</span>
        </div>

        <div
          onClick={() => setSelectedEntity(selectedEntity === "payment" ? "all" : "payment")}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedEntity === "payment"
              ? "border-slate-800 ring-2 ring-slate-900/10 bg-slate-50/70 shadow-2xs"
              : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/50"
          }`}
        >
          <span className="text-[10px] font-bold uppercase text-slate-400 font-mono block">Financial & Advance</span>
          <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">{financialEvents}</div>
          <span className="text-[11px] text-slate-500 font-normal">Bank UTR & price revisions</span>
        </div>

        <div
          onClick={() => setSelectedEntity(selectedEntity === "project" ? "all" : "project")}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedEntity === "project"
              ? "border-slate-800 ring-2 ring-slate-900/10 bg-slate-50/70 shadow-2xs"
              : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/50"
          }`}
        >
          <span className="text-[10px] font-bold uppercase text-slate-400 font-mono block">Stage-Gates</span>
          <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">{stageGateEvents}</div>
          <span className="text-[11px] text-slate-500 font-normal">Milestone approvals</span>
        </div>

        <div
          onClick={() => setSelectedEntity(selectedEntity === "security" ? "all" : "security")}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedEntity === "security"
              ? "border-slate-800 ring-2 ring-slate-900/10 bg-slate-50/70 shadow-2xs"
              : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/50"
          }`}
        >
          <span className="text-[10px] font-bold uppercase text-slate-400 font-mono block">Governance & Staff</span>
          <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">{governanceEvents}</div>
          <span className="text-[11px] text-slate-500 font-normal">RBAC & lifecycle events</span>
        </div>
      </div>

      {/* Balanced Search & Filter Toolbar */}
      <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-2.5 text-xs">
        {/* Search Input */}
        <div className="relative w-full md:flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search record ID, staff, field, reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 bg-slate-50/60 text-slate-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:bg-white"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="absolute right-2 top-2 text-slate-400 hover:text-slate-600">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Filter Controls Group */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          {/* Date Range Selector & From / To Pickers */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-50/80 p-1 rounded-lg border border-slate-200 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-500 ml-1 shrink-0" />
            <select
              value={datePreset}
              onChange={(e) => {
                const val = e.target.value;
                setDatePreset(val);
                if (val !== "custom") {
                  setStartDate("");
                  setEndDate("");
                }
              }}
              className="text-xs px-2 py-1 rounded-md border-0 bg-transparent text-slate-700 font-medium focus:outline-none focus:ring-0"
            >
              <option value="all">Date: All Time</option>
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="custom">Custom Date Range</option>
            </select>

            {/* From and To Date Inputs */}
            {(datePreset === "custom" || startDate || endDate) && (
              <div className="flex items-center gap-1.5 pl-1.5 border-l border-slate-200 animate-in fade-in duration-150">
                <span className="text-[10px] font-mono text-slate-500 uppercase">From</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setDatePreset("custom");
                  }}
                  className="text-xs px-1.5 py-0.5 rounded border border-slate-200 bg-white text-slate-800 font-mono focus:outline-none focus:ring-1 focus:ring-slate-900 shadow-2xs"
                />
                <span className="text-[10px] font-mono text-slate-500 uppercase">To</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setDatePreset("custom");
                  }}
                  className="text-xs px-1.5 py-0.5 rounded border border-slate-200 bg-white text-slate-800 font-mono focus:outline-none focus:ring-1 focus:ring-slate-900 shadow-2xs"
                />
              </div>
            )}
          </div>

          {/* Entity Type Filter */}
          <select
            value={selectedEntity}
            onChange={(e) => setSelectedEntity(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-zinc-900 shadow-2xs"
          >
            <option value="all">All Entity Types</option>
            <option value="payment">Financial & Payments</option>
            <option value="project">Projects & Stage-Gates</option>
            <option value="security">Security & RBAC</option>
            <option value="staff">Staff Lifecycle</option>
            <option value="lead">Sales Leads</option>
          </select>

          {/* Staff Modifier Filter */}
          <select
            value={selectedStaff}
            onChange={(e) => setSelectedStaff(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-zinc-900 shadow-2xs"
          >
            <option value="all">All Modifiers</option>
            <option value="Syed">Er. A. Syed (Super Admin)</option>
            <option value="Lakshmi">A. Lakshmi (Accounts)</option>
            <option value="Karthik">S. Karthik (PMO)</option>
            <option value="Rajkumar">Rajkumar S (Sales)</option>
            <option value="Suresh">Er. M. Suresh (EPC Lead)</option>
          </select>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedEntity("all");
                setSelectedStaff("all");
                setDatePreset("all");
                setStartDate("");
                setEndDate("");
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-rose-700 hover:bg-rose-50 rounded-lg border border-rose-200 transition-colors"
              title="Reset all filters"
            >
              <RotateCcw className="w-3 h-3 text-rose-600" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Main High-Density Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[1000px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 uppercase tracking-wider text-[10px] font-bold font-mono">
                <th className="py-2.5 px-3 w-[220px]">Record / Entity</th>
                <th className="py-2.5 px-3 w-[180px]">Action By</th>
                <th className="py-2.5 px-3 w-[200px]">Field / Scope Modified</th>
                <th className="py-2.5 px-3">Change Diff (Previous → New)</th>
                <th className="py-2.5 px-3 w-[220px]">Reason / Authorization</th>
                <th className="py-2.5 px-3 text-right w-[70px]">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                    No audit records match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const badge = getEntityBadge(log);
                  const isSelected = activeLogDetail?.id === log.id;

                  return (
                    <tr 
                      key={log.id} 
                      onClick={() => setActiveLogDetail(log)}
                      className={`group cursor-pointer transition-colors ${
                        isSelected ? "bg-slate-100/90" : "hover:bg-slate-50/80"
                      }`}
                    >
                      {/* Record / Entity */}
                      <td className="py-2 px-3 font-mono">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-slate-900 text-xs">{log.projectId}</span>
                          <span className={badge.className}>{badge.label}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 truncate max-w-[190px] block font-sans mt-0.5">
                          {log.entityName}
                        </span>
                      </td>

                      {/* Action By */}
                      <td className="py-2 px-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 leading-tight">
                          {log.modifiedBy.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {log.date} • {log.time}
                        </div>
                      </td>

                      {/* Field Modified */}
                      <td className="py-2 px-3">
                        <span className="font-semibold text-slate-800 text-xs block truncate max-w-[190px]" title={log.fieldModified}>
                          {log.fieldModified}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                          {log.id}
                        </span>
                      </td>

                      {/* Change Diff */}
                      <td className="py-2.5 px-3">
                        <div className="flex items-center space-x-1.5 font-mono text-[11px]">
                          <span
                            className="inline-block px-1.5 py-0.5 rounded text-[11px] font-mono line-through bg-rose-50 text-rose-700 border border-rose-200/70 max-w-[180px] truncate shrink-0"
                            title={log.previousValue}
                          >
                            {log.previousValue || "(empty)"}
                          </span>
                          <span className="text-slate-400 shrink-0">→</span>
                          <span
                            className="inline-block px-1.5 py-0.5 rounded text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/70 max-w-md truncate"
                            title={log.newValue}
                          >
                            {log.newValue || "(empty)"}
                          </span>
                        </div>
                      </td>

                      {/* Reason / Authorization */}
                      <td className="py-2 px-3 max-w-[220px]">
                        <p className="text-slate-600 text-[11px] leading-snug truncate" title={log.reason}>
                          {log.reason}
                        </p>
                      </td>

                      {/* Inspect Indicator */}
                      <td className="py-2 px-3 text-right">
                        <div className="inline-flex items-center justify-end text-slate-400 group-hover:text-slate-900 transition-colors">
                          <Eye className="w-4 h-4" />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AUDIT INSPECTION RIGHT-SIDE SLIDE-OVER DRAWER */}
      {activeLogDetail && (
        <Portal>
          <div className="fixed inset-0 z-[9999] overflow-hidden">
            <div
              onClick={() => setActiveLogDetail(null)}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-[1px] transition-opacity animate-in fade-in duration-200"
            />

            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
              <aside
                aria-label="Audit Log Details"
                className="w-screen max-w-lg bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-250 ease-out"
              >
                {/* Drawer Header with Prev/Next Stepper */}
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      {/* <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-zinc-900 text-white">
                        <span>{activeLogDetail.id}</span>
                        <button
                          onClick={() => handleCopy(activeLogDetail.id, "drawer_log_id")}
                          className="hover:text-zinc-300 ml-0.5"
                          title="Copy Log ID"
                        >
                          {copiedId === "drawer_log_id" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </span> */}
                      <span className={getEntityBadge(activeLogDetail).className}>
                        {getEntityBadge(activeLogDetail).label}
                      </span>
                      {activeLogIndex >= 0 && (
                        <span className="text-[10px] text-slate-400 font-mono">
                          ({activeLogIndex + 1} of {filteredLogs.length})
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      {activeLogDetail.fieldModified}
                    </h3>
                    <div className="text-xs text-slate-500 font-mono flex items-center gap-1.5">
                      {/* <span>Record:</span>
                      <strong className="text-slate-900 font-bold">{activeLogDetail.projectId}</strong> */}
                      {/* <button
                        onClick={() => handleCopy(activeLogDetail.projectId, "drawer_project_id")}
                        className="text-slate-400 hover:text-slate-700"
                        title="Copy Record ID"
                      >
                        {copiedId === "drawer_project_id" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      </button> */}
                    </div>
                  </div>

                  {/* Stepper & Close Buttons */}
                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={handlePrevRecord}
                      disabled={activeLogIndex <= 0}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Previous Log Entry (↑)"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNextRecord}
                      disabled={activeLogIndex >= filteredLogs.length - 1}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Next Log Entry (↓)"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setActiveLogDetail(null)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-md transition-colors ml-1"
                      title="Close Inspector (Esc)"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Drawer Body */}
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                  {/* Provenance Metadata Grid */}
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono mb-2.5">
                      Provenance & Actor Attribution
                    </h4>
                    <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50/70 p-3 rounded-lg border border-slate-200/70">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-mono uppercase">Performed By</span>
                        <span className="font-semibold text-slate-900 block mt-0.5">{activeLogDetail.modifiedBy.name}</span>
                        <span className="text-[11px] text-slate-500 font-mono block">{activeLogDetail.modifiedBy.role}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-mono uppercase">Recorded Timestamp</span>
                        <span className="font-semibold font-mono text-slate-900 block mt-0.5">{activeLogDetail.date}</span>
                        <span className="text-[11px] text-slate-500 font-mono block">{activeLogDetail.time}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-mono uppercase">Scope / Field</span>
                        <span className="font-semibold text-slate-900 block mt-0.5">{activeLogDetail.fieldModified}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-mono uppercase">Ledger Source</span>
                        <span className="font-semibold text-slate-900 block mt-0.5">Web CRM • Live</span>
                        <span className="text-[10px] text-emerald-700 font-mono">Immutable append-only</span>
                      </div>
                    </div>
                  </div>

                  {/* Value Comparison Diff */}
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono mb-2.5">
                      Value Comparison (Diff)
                    </h4>
                    <div className="space-y-3">
                      {/* Previous Value */}
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5 text-gray-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-500 shrink-0" />
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider">Previous Value</span>
                        </div>
                        <div className="p-3 rounded-lg bg-gray-50/60 border border-gray-200/80 text-gray-900">
                          {renderFormattedDiff(activeLogDetail.previousValue, false)}
                        </div>
                      </div>

                      {/* New Value */}
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5 text-emerald-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider">New Value</span>
                        </div>
                        <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200/80 text-emerald-900">
                          {renderFormattedDiff(activeLogDetail.newValue, true)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reason & Authorization */}
                  <div className="space-y-1.5">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                      Reason & Authorization Justification
                    </h4>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-700 text-xs leading-relaxed">
                      {activeLogDetail.reason}
                    </div>
                  </div>
                </div>

                {/* Drawer Footer Actions */}
                <div className="px-6 py-3 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={handlePrevRecord}
                      disabled={activeLogIndex <= 0}
                      className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-medium"
                    >
                      ← Previous
                    </button>
                    <button
                      onClick={handleNextRecord}
                      disabled={activeLogIndex >= filteredLogs.length - 1}
                      className="px-2.5 py-1 text-xs rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-medium"
                    >
                      Next →
                    </button>
                  </div>
                  <button
                    onClick={() => setActiveLogDetail(null)}
                    className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-2xs"
                  >
                    Close Inspector
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
