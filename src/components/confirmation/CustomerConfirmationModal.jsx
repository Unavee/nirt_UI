import React, { useState } from "react";
import { 
  CheckCircle2, ShieldCheck, Calendar, User, Zap, 
  IndianRupee, Briefcase, Clock, FileText, ArrowRight, X, 
  AlertCircle, Printer, Download, Sparkles, Building, Phone, Mail
} from "lucide-react";
import Portal from "@/components/Portal";

export default function CustomerConfirmationModal({
  isOpen,
  proposal,
  project,
  onClose,
  onConfirmConversion
}) {
  const [salesperson, setSalesperson] = useState(project?.salesRep || "Rajkumar S");
  const [projectManager, setProjectManager] = useState(project?.assignedEngineer?.split("(")[0]?.trim() || "S. Karthik");
  const [confirmationMode, setConfirmationMode] = useState("Signed Physical Work Order");
  const [workOrderRef, setWorkOrderRef] = useState(`WO-NIRT-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [targetDays, setTargetDays] = useState(30);
  const [confirmedSuccessData, setConfirmedSuccessData] = useState(null);

  if (!isOpen) return null;

  // Auto-generate identifiers
  const generatedProjectId = project?.id?.startsWith("NIRT-") ? project.id : `NIRT-26-00${Math.floor(45 + Math.random() * 50)}`;
  const districtCode = (project?.district || project?.branch || "Salem").substring(0, 3).toUpperCase();
  const generatedCustomerId = project?.customerCode || `CUST-${districtCode}-${Math.floor(100 + Math.random() * 900)}`;
  
  const registrationDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const completionDateObj = new Date();
  completionDateObj.setDate(completionDateObj.getDate() + Number(targetDays));
  const expectedCompletionDate = completionDateObj.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const confirmedCapacity = proposal?.capacityKw || project?.capacityKw || 5.4;
  const confirmedValue = proposal?.totalProjectValue || project?.totalValue || 275396;
  const customerPayable = proposal?.customerPayable || (confirmedValue - (project?.subsidyEligible || 78000));

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const confirmedRecord = {
      projectId: generatedProjectId,
      customerId: generatedCustomerId,
      registrationDate,
      confirmedCapacity: `${confirmedCapacity} kWp`,
      projectValue: confirmedValue,
      customerPayable,
      salesperson,
      projectManager,
      expectedCompletionDate,
      confirmationMode,
      workOrderRef,
      targetDays,
      status: "Confirmed Project",
      pipeline: "approvals",
      stage: "step_07",
      stageName: "80% Advance Receipt Gatekeeper"
    };

    setConfirmedSuccessData(confirmedRecord);
    if (onConfirmConversion) {
      onConfirmConversion(confirmedRecord);
    }
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <Portal>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-150">
        <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
          
          {/* 1. Sticky Header */}
          <div className="p-5 sm:px-6 border-b border-slate-100 flex justify-between items-start shrink-0 bg-white">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono block">
                SECTION 9 · LEAD-TO-PROJECT CONVERSION
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                {confirmedSuccessData ? "Project Confirmed & Converted Successfully!" : "Convert Lead to Confirmed Project"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {confirmedSuccessData 
                  ? "Commercial acceptance verified. Official project registration certificate generated below."
                  : "Customer accepted proposal. System locks commercial parameters, assigns PMO lead, and advances to Stage 7."}
              </p>
            </div>
            <button 
              onClick={onClose} 
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!confirmedSuccessData ? (
            /* CONVERSION FORM */
            <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              
              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:px-6 space-y-4 text-xs">
                
                {/* Flattened Top Summary Block */}
                <div className="rounded-lg bg-slate-50 border border-slate-200 overflow-hidden text-xs">
                  {/* Top Row: Customer & Proposal */}
                  <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Customer & Contact</span>
                      <div className="font-bold text-slate-900 text-sm">{project?.customerName || "K. Sengottaiyan"}</div>
                      <div className="text-[11px] text-slate-500 font-sans">{project?.phone || "9842178234"} • {project?.address || "Salem Circle"}</div>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Proposal Selected</span>
                      <div className="font-semibold text-slate-900">Revision {proposal?.version || "v1.2"} (Accepted)</div>
                      <div className="text-[11px] text-emerald-700 font-medium">DBT Subsidy: ₹{(proposal?.subsidy || 78000).toLocaleString()}</div>
                    </div>
                  </div>

                  {/* Flat 4-Column Parameter Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-t border-slate-200 bg-white">
                    <div className="p-2.5">
                      <span className="text-[9px] font-bold uppercase text-slate-400 block font-mono">1. Project ID</span>
                      <span className="font-mono font-bold text-blue-700 text-xs block truncate">{generatedProjectId}</span>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[9px] font-bold uppercase text-slate-400 block font-mono">2. Customer ID</span>
                      <span className="font-mono font-bold text-slate-800 text-xs block truncate">{generatedCustomerId}</span>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[9px] font-bold uppercase text-slate-400 block font-mono">3. Confirmed Capacity</span>
                      <span className="font-bold text-slate-900 text-xs block"><span className="font-mono">{confirmedCapacity}</span> kWp</span>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[9px] font-bold uppercase text-slate-400 block font-mono">4. Project Value</span>
                      <span className="font-mono font-bold text-slate-900 text-xs block">₹{confirmedValue.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Personnel Assignment & Dates (No Bloat Helper Texts) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* 5. Salesperson */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      5. Salesperson (Closing Executive)
                    </label>
                    <select
                      value={salesperson}
                      onChange={(e) => setSalesperson(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="Rajkumar S">Rajkumar S (Technical Sales)</option>
                      <option value="P. Vijayakumar">P. Vijayakumar (Sales Lead)</option>
                      <option value="K. Anitha">K. Anitha (CRM Executive)</option>
                    </select>
                  </div>

                  {/* 6. Project Manager */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      6. Project Manager (Execution Lead)
                    </label>
                    <select
                      value={projectManager}
                      onChange={(e) => setProjectManager(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="S. Karthik">S. Karthik (Central PMO Lead)</option>
                      <option value="M. Saravanan">M. Saravanan (EPC Lead)</option>
                      <option value="Er. A. Syed">Er. A. Syed (Super Admin)</option>
                    </select>
                  </div>

                  {/* 7. Project Registration Date */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      7. Project Registration Date
                    </label>
                    <div className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 text-xs font-medium flex items-center justify-between">
                      <span className="font-sans">{registrationDate}</span>
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </div>

                  {/* 8. Expected Completion Date */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-bold text-slate-700">8. Expected Completion Date</label>
                      <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200 font-mono text-[10px]">
                        <button
                          type="button"
                          onClick={() => setTargetDays(30)}
                          className={`px-2 py-0.5 rounded transition-all font-bold ${
                            targetDays === 30 ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"
                          }`}
                        >
                          30d
                        </button>
                        <button
                          type="button"
                          onClick={() => setTargetDays(45)}
                          className={`px-2 py-0.5 rounded transition-all font-bold ${
                            targetDays === 45 ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"
                          }`}
                        >
                          45d
                        </button>
                      </div>
                    </div>
                    <div className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 text-xs font-medium flex items-center justify-between">
                      <span className="font-sans">{expectedCompletionDate}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-bold">
                        {targetDays}d SLA
                      </span>
                    </div>
                  </div>
                </div>

                {/* Acceptance Details & Reference */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Customer Acceptance Mode</label>
                    <select
                      value={confirmationMode}
                      onChange={(e) => setConfirmationMode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-medium"
                    >
                      <option value="Signed Physical Work Order">Signed Physical Work Order</option>
                      
                      <option value="Formal Email Authorization">Formal Email Authorization</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Work Order Reference #</label>
                    <input
                      type="text"
                      value={workOrderRef}
                      onChange={(e) => setWorkOrderRef(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-mono font-semibold text-xs"
                    />
                  </div>
                </div>

                {/* Slim Automatic Pipeline Transition Strip */}
                <div className="px-3 py-2 rounded-lg bg-blue-50/70 border border-blue-200/80 text-blue-950 text-xs flex items-center justify-between font-medium">
                  <span className="flex items-center gap-1.5 truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                    <span className="truncate">Next: Sales (Step 06) → Pipeline 2: Advance & Approvals (Step 07)</span>
                  </span>
                  <span className="text-[10px] font-mono text-blue-700 font-bold bg-white px-1.5 py-0.5 rounded border border-blue-200 shrink-0">
                    Auto-Gate
                  </span>
                </div>
              </div>

              {/* 3. Sticky Footer */}
              <div className="p-4 sm:px-6 border-t border-slate-100 bg-white flex justify-end items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-2xs flex items-center gap-1.5 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Confirm Project & Advance</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            </form>
          ) : (
            /* OFFICIAL CONFIRMATION CERTIFICATE (AFTER SUCCESS) */
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-5 sm:px-6 space-y-5 text-xs">
                {/* Printable Certificate Card */}
                <div className="p-5 sm:p-6 rounded-2xl bg-white border-2 border-slate-900 shadow-2xs space-y-4 print:border-none print:shadow-none">
                  
                  {/* Header with NIRT Branding */}
                  <div className="flex justify-between items-start border-b-2 border-slate-900 pb-3">
                    <div>
                      <div className="text-base font-black text-slate-900 tracking-tight font-mono">NIRT ENERGIES PRIVATE LIMITED</div>
                      <div className="text-[10px] text-slate-500 font-mono">Commercial EPC CRM System • Official Customer Confirmation Certificate</div>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-100 text-emerald-800 border border-emerald-300">
                        STATUS: CONFIRMED PROJECT
                      </span>
                      <div className="text-[10px] font-mono text-slate-500 mt-1">Ref: {confirmedSuccessData.workOrderRef}</div>
                    </div>
                  </div>

                  {/* 8 Master Parameters Table */}
                  <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs font-mono">
                    <div className="py-1 border-b border-slate-100">
                      <span className="text-slate-400 block text-[10px]">1. PROJECT ID</span>
                      <span className="font-bold text-blue-700 text-sm">{confirmedSuccessData.projectId}</span>
                    </div>

                    <div className="py-1 border-b border-slate-100">
                      <span className="text-slate-400 block text-[10px]">2. CUSTOMER ID</span>
                      <span className="font-bold text-slate-800 text-sm">{confirmedSuccessData.customerId}</span>
                    </div>

                    <div className="py-1 border-b border-slate-100">
                      <span className="text-slate-400 block text-[10px]">3. PROJECT REGISTRATION DATE</span>
                      <span className="font-bold text-slate-800">{confirmedSuccessData.registrationDate}</span>
                    </div>

                    <div className="py-1 border-b border-slate-100">
                      <span className="text-slate-400 block text-[10px]">4. CONFIRMED CAPACITY</span>
                      <span className="font-bold text-emerald-700">{confirmedSuccessData.confirmedCapacity}</span>
                    </div>

                    <div className="py-1 border-b border-slate-100">
                      <span className="text-slate-400 block text-[10px]">5. PROJECT VALUE</span>
                      <span className="font-bold text-slate-900">₹{confirmedSuccessData.projectValue.toLocaleString()} (Payable: ₹{confirmedSuccessData.customerPayable.toLocaleString()})</span>
                    </div>

                    <div className="py-1 border-b border-slate-100">
                      <span className="text-slate-400 block text-[10px]">6. SALESPERSON (CLOSER)</span>
                      <span className="font-bold text-slate-800">{confirmedSuccessData.salesperson}</span>
                    </div>

                    <div className="py-1 border-b border-slate-100">
                      <span className="text-slate-400 block text-[10px]">7. PROJECT MANAGER (PMO)</span>
                      <span className="font-bold text-slate-800">{confirmedSuccessData.projectManager}</span>
                    </div>

                    <div className="py-1 border-b border-slate-100">
                      <span className="text-slate-400 block text-[10px]">8. EXPECTED COMPLETION DATE</span>
                      <span className="font-bold text-emerald-800">{confirmedSuccessData.expectedCompletionDate} ({confirmedSuccessData.targetDays} Days SLA)</span>
                    </div>
                  </div>

                  {/* Handover & Stage Gate Notice */}
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                    <div className="font-bold flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Transferred to Pipeline 2: Advance & Approvals</span>
                    </div>
                    <p className="text-[11px] text-emerald-800 mt-1">
                      Lead successfully closed and locked. Project handoff initiated to {confirmedSuccessData.projectManager}. Step 07 (80% Advance Payment Gatekeeper) is now active and awaiting accounts verification.
                    </p>
                  </div>
                </div>
              </div>

              {/* Sticky Success Action Buttons */}
              <div className="p-4 sm:px-6 border-t border-slate-100 bg-white flex flex-col sm:flex-row justify-between items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled
                  title="Printing disabled by System Governance policy"
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-400 cursor-not-allowed flex items-center gap-1.5 w-full sm:w-auto justify-center opacity-60"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-400" />
                  <span>Print Certificate (Disabled)</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-2xs flex items-center gap-1.5 w-full sm:w-auto justify-center transition-colors"
                >
                  <span>View Project in Pipeline 2</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
}
