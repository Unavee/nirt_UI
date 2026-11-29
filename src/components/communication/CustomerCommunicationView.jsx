import React, { useState } from "react";
import {
  MessageSquare,
  Phone,
  Mail,
  Share2,
  Users,
  Wrench,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Plus,
  Search,
  UserCheck
} from "lucide-react";
import { COMMUNICATION_CHANNELS } from "../../data/communicationData";

export default function CustomerCommunicationView({
  logs = [],
  project,
  onOpenLogModal,
  onToggleStatus
}) {
  const [activeStatFilter, setActiveStatFilter] = useState("all");
  const [selectedChannel, setSelectedChannel] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLogs = logs.filter((log) => {
    // 1. Channel Filter from Bottom Pills
    if (selectedChannel !== "all" && log.channel !== selectedChannel) return false;

    // 2. Clickable Stats Card Filter
    if (activeStatFilter === "whatsapp" && log.channel !== "WhatsApp") return false;
    if (activeStatFilter === "calls" && log.channel !== "Phone Call" && log.channel !== "Customer Meeting") return false;
    if (activeStatFilter === "pending" && log.status !== "Action Pending") return false;

    // 3. Search Query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const match =
        log.subject?.toLowerCase().includes(q) ||
        log.remarks?.toLowerCase().includes(q) ||
        log.staffPerson?.toLowerCase().includes(q) ||
        log.customerContact?.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const totalLogs = logs.length;
  const whatsappCount = logs.filter((l) => l.channel === "WhatsApp").length;
  const callCount = logs.filter((l) => l.channel === "Phone Call" || l.channel === "Customer Meeting").length;
  const pendingActionCount = logs.filter((l) => l.status === "Action Pending").length;

  const getChannelBadge = (channel) => {
    switch (channel) {
      case "WhatsApp":
        return {
          icon: <Share2 className="w-3.5 h-3.5 text-emerald-600" />,
          classes: "bg-emerald-50 text-emerald-700 border-emerald-200"
        };
      case "Phone Call":
        return {
          icon: <Phone className="w-3.5 h-3.5 text-blue-600" />,
          classes: "bg-blue-50 text-blue-700 border-blue-200"
        };
      case "Email":
        return {
          icon: <Mail className="w-3.5 h-3.5 text-slate-700" />,
          classes: "bg-slate-100 text-slate-800 border-slate-200"
        };
      case "Customer Meeting":
        return {
          icon: <Users className="w-3.5 h-3.5 text-slate-700" />,
          classes: "bg-slate-100 text-slate-800 border-slate-200"
        };
      case "Service Request":
        return {
          icon: <Wrench className="w-3.5 h-3.5 text-cyan-700" />,
          classes: "bg-cyan-50 text-cyan-700 border-cyan-200"
        };
      case "Complaint":
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />,
          classes: "bg-rose-50 text-rose-700 border-rose-200"
        };
      default:
        return {
          icon: <MessageSquare className="w-3.5 h-3.5 text-slate-600" />,
          classes: "bg-slate-50 text-slate-700 border-slate-200"
        };
    }
  };

  const handleQuickWhatsApp = () => {
    const rawNumber = project?.phone ? project.phone.replace(/[^0-9]/g, "") : "919443218920";
    const text = encodeURIComponent(
      `Dear ${project?.customerName || "Customer"}, greetings from NIRT Solar! We are tracking your rooftop solar project (${project?.id || "NIRT-26-0042"}). For any query or technical assistance, our support team is available.`
    );
    window.open(`https://wa.me/${rawNumber}?text=${text}`, "_blank");
  };

  const handleQuickEmail = () => {
    const subject = encodeURIComponent(`NIRT Solar Project Update - ${project?.id || "NIRT-26-0042"}`);
    const body = encodeURIComponent(`Dear ${project?.customerName || "Customer"},\n\nRegarding your rooftop solar system installation at ${project?.branch || "Salem"}...`);
    window.location.href = `mailto:sundaram.kr@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                project Audit Ledger
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              Customer Communication & Interaction History
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Mandatory BFRD audit trail: Date – Communication Type – Person – Subject – Remarks – Next Action.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleQuickWhatsApp}
              className="apple-button px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 flex items-center space-x-1.5 shadow-2xs cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp Dispatch</span>
            </button>
            <button
              onClick={handleQuickEmail}
              className="apple-button px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 border border-slate-200 text-slate-800 hover:bg-slate-200 flex items-center space-x-1.5 shadow-2xs cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5 text-slate-600" />
              <span>Draft Email</span>
            </button>
            <button
              onClick={onOpenLogModal}
              className="apple-button px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-black text-white flex items-center space-x-1.5 shadow-2xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Communication</span>
            </button>
          </div>
        </div>

        {/* 4 Clickable KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveStatFilter("all");
              setSelectedChannel("all");
            }}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeStatFilter === "all" && selectedChannel === "all"
                ? "bg-slate-100 border-slate-900 ring-2 ring-slate-900/10 shadow-xs"
                : "bg-slate-50 border-slate-200/80 hover:bg-slate-100/70 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Total Interactions
              </span>
              {activeStatFilter === "all" && selectedChannel === "all" && (
                <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
              )}
            </div>
            <span className="text-lg font-bold text-slate-900 font-mono mt-0.5 block">
              {totalLogs} Touches
            </span>
            <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
              Click to view all
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveStatFilter(prev => prev === "whatsapp" ? "all" : "whatsapp");
              setSelectedChannel("all");
            }}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeStatFilter === "whatsapp"
                ? "bg-emerald-100/70 border-emerald-600 ring-2 ring-emerald-600/20 shadow-xs"
                : "bg-emerald-50/60 border-emerald-200/80 hover:bg-emerald-100/50 hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
                WhatsApp Updates
              </span>
              {activeStatFilter === "whatsapp" && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              )}
            </div>
            <span className="text-lg font-bold text-emerald-900 font-mono mt-0.5 block">
              {whatsappCount} Logs
            </span>
            <span className="text-[10px] text-emerald-700 font-medium mt-0.5 block">
              Click to filter WhatsApp
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveStatFilter(prev => prev === "calls" ? "all" : "calls");
              setSelectedChannel("all");
            }}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeStatFilter === "calls"
                ? "bg-blue-100/70 border-blue-600 ring-2 ring-blue-600/20 shadow-xs"
                : "bg-blue-50/60 border-blue-200/80 hover:bg-blue-100/50 hover:border-blue-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-blue-800 uppercase tracking-wider">
                Calls & Meetings
              </span>
              {activeStatFilter === "calls" && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              )}
            </div>
            <span className="text-lg font-bold text-blue-900 font-mono mt-0.5 block">
              {callCount} Sessions
            </span>
            <span className="text-[10px] text-blue-700 font-medium mt-0.5 block">
              Click to filter calls
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveStatFilter(prev => prev === "pending" ? "all" : "pending");
              setSelectedChannel("all");
            }}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeStatFilter === "pending"
                ? "bg-blue-50 border-blue-600 ring-2 ring-blue-600/20 shadow-xs border-l-4"
                : "bg-slate-50 border-slate-200/90 hover:bg-slate-100/70 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider">
                Next Action Pending
              </span>
              {activeStatFilter === "pending" && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              )}
            </div>
            <span className="text-lg font-bold text-slate-900 font-mono mt-0.5 block">
              {pendingActionCount} Action
            </span>
            <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
              Click to view pending
            </span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Channel Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {COMMUNICATION_CHANNELS.map((ch) => (
            <button
              key={ch.id}
              onClick={() => {
                setSelectedChannel(ch.id);
                setActiveStatFilter("all");
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedChannel === ch.id && activeStatFilter === "all"
                  ? "bg-slate-900 text-white shadow-2xs font-bold"
                  : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search communications..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400"
          />
        </div>
      </div>

      {/* Communication Feed / Separated Cards */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between px-1 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
              Communication Timeline Ledger
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 font-mono">
              {filteredLogs.length} Records
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Newest First • Auto Synchronised
          </span>
        </div>

        {filteredLogs.map((log) => {
          const badge = getChannelBadge(log.channel);
          const isPending = log.status === "Action Pending";

          return (
            <div
              key={log.id}
              className={`bg-white rounded-xl border p-5 shadow-2xs space-y-3 transition-all ${
                isPending
                  ? "border-slate-200 border-l-4 border-l-blue-600"
                  : "border-slate-200/90"
              }`}
            >
              {/* Card Header: Channel Pill, Unique Type, Ref & Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                  <span
                    className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${badge.classes}`}
                  >
                    {badge.icon}
                    <span>{log.channel}</span>
                  </span>

                  {/* Show secondary type only when it differs from channel */}
                  {log.type && log.type !== log.channel && (
                    <span className="font-mono text-xs font-bold text-slate-800">
                      {log.type}
                    </span>
                  )}

                  <span className="text-xs text-slate-300">•</span>

                  <span className="font-mono text-[11px] text-slate-400">
                    Ref: {log.id}
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold font-mono ${
                      log.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-blue-50 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {log.status}
                  </span>
                </div>

                <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-mono">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{log.date}</span>
                </div>
              </div>

              {/* Subject & Clean Remarks */}
              <div className="space-y-1 max-w-4xl">
                <h4 className="text-sm font-bold text-slate-900">
                  {log.subject}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {log.remarks}
                </p>
              </div>

              {/* Card Footer: Participants & Grounded Next Action */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-2 text-slate-600">
                  <UserCheck className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-medium text-slate-900">{log.staffPerson}</span>
                  <span className="text-slate-400 select-none">↔</span>
                  <span className="font-medium text-slate-700">{log.customerContact}</span>
                </div>

                {/* Right side: Grounded Next Action Pill + Fast Status Action */}
                <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                  {log.nextAction && (
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-1.5 text-xs">
                      <span className="text-[10px] font-bold uppercase font-mono text-blue-700 shrink-0">
                        Next Action ({log.nextActionDate}):
                      </span>
                      <span className="text-slate-800 font-medium truncate max-w-sm sm:max-w-md">
                        {log.nextAction}
                      </span>
                    </div>
                  )}

                  {/* 1-Click Status Update Button */}
                  {onToggleStatus && (
                    <button
                      type="button"
                      onClick={() => onToggleStatus(log.id)}
                      className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                        isPending
                          ? "bg-slate-900 hover:bg-black text-white active:scale-95"
                          : "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200"
                      }`}
                      title={isPending ? "Click to resolve this pending action" : "Click to reopen as pending"}
                    >
                      <CheckCircle2 className={`w-3.5 h-3.5 ${isPending ? "text-emerald-400" : "text-emerald-600"}`} />
                      <span>{isPending ? "Mark Done" : "Completed"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredLogs.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
            No communication records found matching the current filters.
          </div>
        )}
      </div>
    </div>
  );
}
