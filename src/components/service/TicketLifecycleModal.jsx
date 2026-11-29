import React, { useState } from "react";
import { 
  X, CheckCircle2, User, Wrench, ShieldCheck, ArrowRight, Star, 
  Sparkles, Check, Printer, Clock
} from "lucide-react";
import Portal from "@/components/Portal";
import { 
  TICKET_STAGES, 
  getSupportSlaConfig, 
  formatSlaDaysHours 
} from "@/data/serviceTicketsData";

export default function TicketLifecycleModal({
  isOpen,
  ticket,
  onClose,
  onUpdateTicket
}) {
  const [activeStage, setActiveStage] = useState(ticket?.stage || "complaint");
  const [assignedTechnician, setAssignedTechnician] = useState(ticket?.assignedTechnician || "M. Saravanan (EPC Lead)");
  const [actionNotes, setActionNotes] = useState(ticket?.actionNotes || "");
  const [resolutionDetails, setResolutionDetails] = useState(ticket?.resolutionDetails || "");
  const [customerRating, setCustomerRating] = useState(ticket?.rating || 5);
  const [customerFeedback, setCustomerFeedback] = useState(ticket?.customerSignOff?.feedback || "Issue resolved quickly and plant generation restored.");

  if (!isOpen || !ticket) return null;

  const currentStageIndex = TICKET_STAGES.findIndex(s => s.id === activeStage);

  const handleAdvanceStage = (nextStageId) => {
    setActiveStage(nextStageId);
    const updated = {
      ...ticket,
      stage: nextStageId,
      assignedTechnician,
      actionNotes,
      resolutionDetails,
      ...(nextStageId === "closure" ? {
        customerSignOff: {
          confirmedBy: ticket.customerName,
          mode: "Field Resolution Sign-off",
          date: new Date().toLocaleDateString("en-IN") + " " + new Date().toLocaleTimeString("en-IN"),
          rating: customerRating,
          feedback: customerFeedback
        },
        rating: customerRating
      } : {})
    };

    onUpdateTicket(updated);
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[9999] overflow-hidden">
        {/* Backdrop Overlay */}
        <div 
          onClick={onClose} 
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200" 
        />

        {/* Right Slide-Over Drawer Container */}
        <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
          <aside 
            aria-label="Service Ticket Lifecycle Drawer"
            className="w-screen max-w-xl bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-250 ease-out"
          >
            {/* Sticky Header */}
            <div className="shrink-0 px-6 py-4 border-b border-slate-200 bg-white flex items-start justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-blue-700 font-bold bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-[10px]">
                    {ticket.id}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 border border-slate-200 font-mono">
                    {ticket.categoryLabel}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                    ticket.priority === "Critical" ? "bg-rose-100 text-rose-800 border border-rose-300"
                      : ticket.priority === "High" ? "bg-amber-50 text-amber-800 border border-amber-300"
                      : "bg-slate-100 text-slate-700 border border-slate-200"
                  }`}>
                    {ticket.priority} Priority
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">{ticket.title}</h2>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  {ticket.customerName} ({ticket.customerCode}) • {ticket.branch} • Plant Ref: {ticket.projectId}
                </p>
              </div>
              <button 
                type="button"
                onClick={onClose} 
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors ml-3"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs">
              
              {/* 5-Stage Visual Stepper */}
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
                  5-Stage Resolution Lifecycle
                </span>
                <div className="grid grid-cols-5 gap-1.5 text-center text-xs">
                  {TICKET_STAGES.map((stg, idx) => {
                    const isPassed = idx < currentStageIndex;
                    const isCurrent = idx === currentStageIndex;

                    return (
                      <div 
                        key={stg.id}
                        className={`p-2 rounded-md border flex flex-col items-center justify-center transition-all ${
                          isCurrent
                            ? "bg-slate-900 text-white border-slate-900 shadow-2xs font-bold"
                            : isPassed
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200 font-semibold"
                            : "bg-white text-slate-400 border-slate-200"
                        }`}
                      >
                        <span className="text-[9px] font-mono block">0{idx + 1}</span>
                        <span className="text-[11px] font-bold mt-0.5 truncate max-w-full">{stg.shortLabel}</span>
                        {isPassed && <CheckCircle2 className="w-3 h-3 text-emerald-600 mt-0.5" />}
                        {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1 animate-pulse" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Plant & Customer Information Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-white border border-slate-200 font-mono text-xs">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Contact Phone</span>
                  <span className="font-semibold text-slate-800">{ticket.phone}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">EB Consumer #</span>
                  <span className="font-semibold text-slate-800">{ticket.consumerNumber}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Logged Timestamp</span>
                  <span className="font-semibold text-slate-800">{ticket.createdDate}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Resolution SLA</span>
                  <span className="font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 inline-block text-[11px]">
                    {ticket.priority === "Critical" ? "0d 4h Target" :
                     ticket.priority === "High" ? "1d 0h Target" :
                     ticket.priority === "Medium" ? "2d 0h Target" : "3d 12h Target"}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Target Resolution</span>
                  <span className="font-semibold text-slate-800 truncate block">{ticket.targetResolutionDate}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Warranty Coverage</span>
                  <span className="font-bold text-emerald-700 truncate block">{ticket.warrantyLink}</span>
                </div>
              </div>

              {/* Description & Symptoms Card */}
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Reported ISSUE
                </span>
                <p className="text-slate-800 leading-relaxed font-sans">
                  {ticket.description}
                </p>
              </div>

              {/* Current Stage Actions Container */}
              <div className="space-y-4">
                
                {/* STAGE 1: COMPLAINT -> ASSIGNMENT */}
                {activeStage === "complaint" && (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                    <div className="border-b border-slate-100 bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-xs">
                          Stage 2: Assign Technician / O&M Engineer
                        </h4>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200 self-start sm:self-auto">
                        SLA: 24h Response
                      </span>
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                        <label className="font-bold text-slate-700 text-xs block mb-1.5">Select Field Engineer / Lead</label>
                        <select
                          value={assignedTechnician}
                          onChange={(e) => setAssignedTechnician(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium text-xs focus:ring-1 focus:ring-slate-900"
                        >
                          <option value="M. Saravanan (EPC Field Lead)">M. Saravanan (EPC Field Lead)</option>
                          <option value="K. Murali (Site Survey & O&M)">K. Murali (Site Survey & O&M)</option>
                          <option value="V. Thangavel (Liaison & Metering Officer)">V. Thangavel (Liaison & Metering Officer)</option>
                          <option value="K. Anitha (CRM Executive)">K. Anitha (CRM Executive)</option>
                        </select>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleAdvanceStage("assignment")}
                          className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-sm flex items-center space-x-1.5 shadow-xs hover:bg-slate-800 transition-colors"
                        >
                          <span>Assign & Advance &rarr;</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STAGE 2: ASSIGNMENT -> ACTION */}
                {activeStage === "assignment" && (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                    {/* Crisp Header Strip: No Collision, Clean Sans-Serif Assignee Pill */}
                    <div className="border-b border-slate-100 bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                          <Wrench className="w-3.5 h-3.5" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-xs">
                          Stage 3: Dispatch Technician & Field Inspection
                        </h4>
                      </div>
                      
                      {/* Clean Sans-serif Pill for Assignee */}
                      <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 text-xs px-2.5 py-1 rounded-full shadow-2xs shrink-0 self-start sm:self-auto">
                        <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[9px] font-bold text-slate-700">
                          {assignedTechnician.split(" ").map(n => n[0]).filter(Boolean).slice(0, 2).join("").toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-700 text-[11px] truncate max-w-[200px]">
                          {assignedTechnician}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="font-bold text-slate-700 text-xs block">
                            Field Diagnostics & Spares Preparation
                          </label>
                        </div>

                       

                        <textarea
                          rows={3}
                          value={actionNotes}
                          onChange={(e) => setActionNotes(e.target.value)}
                          placeholder=""
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900 text-xs"
                        />
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleAdvanceStage("action")}
                          className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-sm flex items-center space-x-1.5 shadow-xs hover:bg-slate-800 transition-colors"
                        >
                          <span>Log Dispatch & Start &rarr;</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STAGE 3: ACTION -> RESOLUTION */}
                {activeStage === "action" && (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                    <div className="border-b border-slate-100 bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-xs">
                          Stage 3: Record Technical Resolution
                        </h4>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200 self-start sm:self-auto">
                        In-Field Work Active
                      </span>
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="font-bold text-slate-700 text-xs block">
                            Resolution Summary & Test Verifications
                          </label>
                        </div>

                        <textarea
                          rows={3}
                          value={resolutionDetails}
                          onChange={(e) => setResolutionDetails(e.target.value)}
                          placeholder="e.g. Inverter frequency recalibrated. Grid synchronization verified."
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900 text-xs"
                        />
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleAdvanceStage("resolution")}
                          className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-sm flex items-center space-x-1.5 shadow-xs hover:bg-slate-800 transition-colors"
                        >
                          <span>Mark Technical Fix Complete &rarr;</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STAGE 4: RESOLUTION -> CLOSURE (DIRECT CLOSURE) */}
                {activeStage === "resolution" && (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                    <div className="border-b border-slate-100 bg-slate-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-xs">
                          Stage 4: Resolution Sign-off & Final Closure
                        </h4>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
                        Final Stage
                      </span>
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                        <label className="font-bold text-slate-700 text-xs block mb-1">
                          Resolution Summary & Verifications
                        </label>
                        <textarea
                          rows={2}
                          value={resolutionDetails}
                          onChange={(e) => setResolutionDetails(e.target.value)}
                          placeholder=""
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:ring-1 focus:ring-slate-900 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="font-bold text-slate-700 text-xs block mb-1">Customer Rating (1-5 Stars)</label>
                          <div className="flex items-center space-x-1">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setCustomerRating(star)}
                                className={`p-1.5 rounded-lg ${customerRating >= star ? "text-blue-600" : "text-slate-300"}`}
                              >
                                <Star className="w-4 h-4 fill-current" />
                              </button>
                            ))}
                          </div>
                        </div>
                        {/* <div>
                          <label className="font-bold text-slate-700 text-xs block mb-1">Customer Sign-off Note</label>
                          <input
                            type="text"
                            value={customerFeedback}
                            onChange={(e) => setCustomerFeedback(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs"
                          />
                        </div> */}
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleAdvanceStage("closure")}
                          className="px-5 py-2 rounded-lg bg-slate-900 text-white font-bold text-sm flex items-center space-x-1.5 shadow-xs hover:bg-slate-800 transition-colors"
                        >
                          <span>Resolve & Close Ticket</span>
                          <Check className="w-4 h-4 text-emerald-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STAGE 5: CLOSURE (CLOSED STATE) */}
                {activeStage === "closure" && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1.5">
                    <div className="flex items-center space-x-2 font-bold text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Stage 5: Ticket Closed & Permanently Archived</span>
                    </div>
                    <p className="text-[11px] text-emerald-800">
                      This service ticket has completed all 5 stages of the resolution workflow. Customer satisfaction recorded at {ticket.rating || 5}/5 stars.
                    </p>
                  </div>
                )}

              </div>

            </div>

            {/* Sticky Footer */}
            <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-6 py-3.5 flex justify-between items-center">
              <button
                type="button"
                disabled
                title="Printing disabled by System Governance policy"
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed flex items-center space-x-1.5 shadow-none opacity-60"
              >
                <Printer className="w-3.5 h-3.5 text-slate-400" />
                <span>Print Work Order</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Close Drawer
              </button>
            </div>

          </aside>
        </div>
      </div>
    </Portal>
  );
}
