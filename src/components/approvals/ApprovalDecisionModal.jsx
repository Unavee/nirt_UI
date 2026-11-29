import React, { useState } from "react";
import { 
  X, CheckCircle2, AlertTriangle, ShieldCheck, 
  RotateCcw, FileText, User, Calendar, Clock, 
  Building, IndianRupee, ArrowRight, Sparkles, Check
} from "lucide-react";
import Portal from "@/components/Portal";
import { useRole } from "@/context/RoleContext";

export default function ApprovalDecisionModal({
  isOpen,
  request,
  onClose,
  onSubmitDecision
}) {
  const { activeRole } = useRole();
  const [decision, setDecision] = useState("Approved");
  const [remarks, setRemarks] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen || !request) return null;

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

  // Contextual Quick Justification Chips
  const getQuickRemarks = () => {
    if (decision === "Approved") {
      switch (request.workflowType) {
        case "proposal":
          return [
            "Commercial margin and technical specifications approved for client presentation.",
            "Structural design and BOM engineering verified within standard margins."
          ];
        case "purchase":
          return [
            "Customer advance payment reconciled in bank. Factory PO release authorized.",
            "Warehouse BoM verified against procurement quotation. Cleared for ordering."
          ];
        case "payment":
          return [
            "Milestone inspection passed. 90% subcontractor payout authorized.",
            "Earth pit & electrical safety testing verified. Payment released."
          ];
        case "completion":
          return [
            "TANGEDCO net meter active and grid synchronized. Formal project closure signed.",
            "All statutory closure documents and customer CSAT signed off."
          ];
        default:
          return ["Verified and approved under standard operating guidelines."];
      }
    } else if (decision === "Returned for Changes") {
      return [
        "Please revise pricing margin; maximum permissible concession exceeded.",
        "Missing mandatory rooftop survey geo-photos and SLD drawing.",
        "Customer advance payment slip not yet confirmed in accounts ledger."
      ];
    } else {
      return [
        "Requisition rejected due to regulatory non-compliance.",
        "Site survey indicates insurmountable shading constraints.",
        "Customer cancelled quotation prior to work order execution."
      ];
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!remarks.trim()) {
      setErrorMsg("Please provide an explicit remark or justification before recording your decision.");
      return;
    }

    const decisionRecord = {
      approver: activeRole?.title?.split("/")[0]?.trim() || "Er. A. Syed",
      approverRole: activeRole?.title || "Super Admin / Management",
      date: currentDate,
      time: currentTime,
      decision,
      remarks: remarks.trim()
    };

    onSubmitDecision(request.id, decisionRecord);
    onClose();
  };

  return (
    <Portal>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-150">
        <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
          
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-slate-900 font-bold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[10px]">
                  {request.id}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                  BFRD Section 33 • Decision Action
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-1">
                {request.title}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                Project: {request.projectId} • {request.customerName} ({request.branch})
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
            
            {/* Requisition Summary Card */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                Requisition Origin
              </span>
              <div className="grid grid-cols-2 gap-2 text-slate-700 font-mono text-[11px]">
                <div>
                  <span className="text-slate-400 block text-[9px]">REQUESTED BY:</span>
                  <strong>{request.requestedBy.name} ({request.requestedBy.role})</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px]">SUBMISSION TIME:</span>
                  <strong>{request.requestedBy.date} • {request.requestedBy.time}</strong>
                </div>
              </div>
            </div>

            {/* 3 Decision Choice Buttons */}
            <div>
              <label className="font-bold text-slate-800 block mb-1.5">
                Select Decision
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDecision("Approved");
                    setRemarks("");
                  }}
                  className={`p-3 rounded-xl text-center border font-bold text-xs flex flex-col items-center justify-center space-y-1 transition-all cursor-pointer ${
                    decision === "Approved"
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                      : "bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDecision("Returned for Changes");
                    setRemarks("");
                  }}
                  className={`p-3 rounded-xl text-center border font-bold text-xs flex flex-col items-center justify-center space-y-1 transition-all cursor-pointer ${
                    decision === "Returned for Changes"
                      ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                      : "bg-white text-amber-800 border-amber-200 hover:bg-amber-50"
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Request Revisions</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDecision("Rejected");
                    setRemarks("");
                  }}
                  className={`p-3 rounded-xl text-center border font-bold text-xs flex flex-col items-center justify-center space-y-1 transition-all cursor-pointer ${
                    decision === "Rejected"
                      ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                      : "bg-white text-rose-800 border-rose-200 hover:bg-rose-50"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
              </div>
            </div>

            {/* Quick Justification Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400 font-mono block">
                Quick Justification Presets (1-Click Fill)
              </span>
              <div className="flex flex-col gap-1.5">
                {getQuickRemarks().map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setRemarks(preset);
                      if (errorMsg) setErrorMsg("");
                    }}
                    className={`text-left px-2.5 py-1.5 rounded-lg border text-[11px] transition-all cursor-pointer ${
                      remarks === preset
                        ? "bg-slate-900 text-white border-slate-900 font-medium"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Mandatory Remarks */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Authorization Remarks & Justification <span className="text-rose-600">* (Mandatory)</span>
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => {
                  setRemarks(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder={
                  decision === "Approved"
                    ? "Enter commercial / engineering clearance justification, reference PO/UTR if applicable..."
                    : decision === "Returned for Changes"
                    ? "Specify the exact pricing, drawing, or document amendments required..."
                    : "State the mandatory rejection reason for PMO compliance record..."
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900"
              />
              {errorMsg && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1">{errorMsg}</p>
              )}
            </div>

            {/* 5 Traceable Parameters Live Preview */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] font-mono space-y-1">
              <span className="font-bold text-slate-900 block text-[10px] uppercase">
                Traceable Audit Snapshot Recorded
              </span>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-slate-700">
                <div>Approver: <strong>{activeRole?.title?.split("/")[0] || "Er. A. Syed"}</strong></div>
                <div>Role: <strong>{activeRole?.title || "Super Admin"}</strong></div>
                <div>Date: <strong>{currentDate}</strong></div>
                <div>Time: <strong>{currentTime}</strong></div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-2xs flex items-center space-x-2 transition-all cursor-pointer ${
                  decision === "Approved" ? "bg-emerald-600 hover:bg-emerald-700"
                    : decision === "Returned for Changes" ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-white" />
                <span>Confirm Decision ({decision})</span>
              </button>
            </div>

          </form>
        </div>
      </div>
    </Portal>
  );
}
