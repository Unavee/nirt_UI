import React, { useState } from "react";
import { 
  FileText, Plus, History, CheckCircle2, Clock, 
  ArrowRight, Download, Printer, Shield, Eye, AlertCircle, 
  RefreshCw, X, Layers, Zap, IndianRupee, Save, Split, ShieldCheck,
  Upload, MessageSquare, Mail, ExternalLink, Send
} from "lucide-react";
import CustomerConfirmationModal from "@/components/confirmation/CustomerConfirmationModal";
import Portal from "@/components/Portal";

// Technical & Commercial Proposal Manager with manual file upload & 1-click dispatch
export default function ProposalManager({ project, onProposalUpdate }) {
  const [activeVersion, setActiveVersion] = useState("v1.2");
  const [showNewRevisionModal, setShowNewRevisionModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  
  // 19 BFRD Proposal Parameters with Complete Multi-Revision History
  const [revisions, setRevisions] = useState([
    {
      version: "v1.2",
      status: "Accepted / Active",
      date: "02 Nov 2026, 11:30 IST",
      author: "Er. A. Syed (Technical Sales Lead)",
      reason: "Customer approved 1.5m elevated HDGI structure for terrace utility access; applied MD-authorized 3% goodwill concession.",
      fileName: "Proposal_NIRT_26_0042_v1_2_Signed.pdf",
      fileSize: "3.1 MB",
      fileUploadedAt: "02 Nov 2026, 11:35 IST",
      dispatchedVia: ["WhatsApp", "Email"],
      lastDispatchedAt: "02 Nov 2026, 11:40 IST",
      
      // 1. Proposed System Capacity
      capacityKw: 5.4,
      systemType: "Grid-Tied Dual-String Rooftop PV",
      
      // 2. Solar Modules
      module: { 
        make: "Waaree Bi-facial TOPCon Glass-to-Glass", 
        wattage: 540, 
        count: 10, 
        totalWp: 5400,
        warranty: "12-Year Product / 30-Year Linear Yield"
      },
      
      // 3. Inverter
      inverter: { 
        make: "Sungrow Grid-Tied Dual-MPPT", 
        capacity: "5.0 kW", 
        phase: "Single Phase 230V / 50Hz",
        efficiency: "98.4%",
        warranty: "10-Year Replacement Warranty"
      },
      
      // 4. MMS / Structure
      mms: { 
        type: "Elevated HDGI (1.5m Clearance)", 
        coating: "80 Microns Hot-Dip Galvanized Iron", 
        windRating: "150 km/h Wind Speed Certified",
        tiltAngle: "12° South Orientation"
      },
      
      // 5. DC Cables
      dcCables: { 
        make: "Polycab Solar PV 4 sq.mm UV-Resistant Dual-Core", 
        lengthMeters: 65,
        rating: "1500V DC TUV 2PfG 1169 Certified"
      },
      
      // 6. AC Cables
      acCables: { 
        make: "Polycab 4 sq.mm 3-Core Armored Copper", 
        lengthMeters: 25,
        rating: "1100V Heavy Duty IS:1554"
      },
      
      // 7. Earthing
      earthing: { 
        pits: "3 Nos Maintenance-Free Chemical Gel Pits", 
        strip: "25x3 mm GI Strip with copper bonding", 
        resistance: "3.8 Ω (Verified Pass < 5.0 Ω TANGEDCO Standard)" 
      },
      
      // 8. Protection System
      protection: { 
        spd: "DC SPD Type II (1000V DC) + AC SPD Type II (320V AC)", 
        la: "Class A Solid Copper Lightning Arrester (15m radius cone)", 
        breaker: "25A Double Pole MCB + 30mA RCBO Shock Protection" 
      },
      
      // 9 & 10. Installation & Civil Works
      installationCharges: 22000,
      civilWorks: { 
        base: "Surface chipping, column grouting & M20 concrete pedestals", 
        curing: "7-Day chemical water-proofing membrane curing" 
      },
      
      // 11. Other Components
      otherComponents: "TANGEDCO Net Meter Enclosure, Walkway, Fire Extinguisher (CO2 2kg), Danger Cautionary Signages",
      
      // 12. GST (13.8% Composite Rate)
      basePlantCost: 242000,
      gstRate: "13.8% Composite (70% Goods @ 12% + 30% Services @ 18%)",
      gstAmount: 33396,
      
      // 13. Total Project Value
      totalProjectValue: 275396,
      
      // 14. Subsidy (PM Surya Ghar DBT)
      subsidy: 78000,
      
      // 15. Customer Payable Amount
      customerPayable: 197396,
      
      // 16. Payment Terms (Flexible Milestones: Min. 20% Initial Advance)
      paymentTerms: {
        advance20: 55079,
        dispatch60: 165238,
        netMeter20: 55079
      },
      
      // 17. Expected Generation
      dailyGenerationKwh: 24.3,
      monthlyGenerationKwh: 729,
      annualGenerationKwh: 8748,
      
      // 18. Estimated Savings
      monthlySavingsRs: 5832,
      annualSavingsRs: 69984,
      
      // 19. Payback Period
      paybackYears: "2.8"
    },
    {
      version: "v1.1",
      status: "Superseded",
      date: "28 Oct 2026, 15:45 IST",
      author: "P. Vijayakumar (Sales Engineer)",
      reason: "Initial flush mount revised to elevated after site survey flagged parapet wall shadow analysis.",
      fileName: "Proposal_NIRT_26_0042_v1_1.docx",
      fileSize: "2.9 MB",
      fileUploadedAt: "28 Oct 2026, 15:50 IST",
      dispatchedVia: ["WhatsApp"],
      lastDispatchedAt: "28 Oct 2026, 16:00 IST",
      capacityKw: 5.0,
      systemType: "Grid-Tied Single-String Rooftop PV",
      module: { make: "Waaree Mono PERC", wattage: 500, count: 10, totalWp: 5000 },
      inverter: { make: "Growatt Dual-MPPT", capacity: "5.0 kW", phase: "Single Phase 230V" },
      mms: { type: "Flush HDGI Structure", coating: "60 Microns GI", windRating: "130 km/h" },
      totalProjectValue: 262000,
      subsidy: 78000,
      customerPayable: 184000,
      dailyGenerationKwh: 22.5,
      annualSavingsRs: 64800,
      paybackYears: "2.9"
    },
    {
      version: "v1.0",
      status: "Superseded",
      date: "24 Oct 2026, 10:15 IST",
      author: "P. Vijayakumar (Sales Engineer)",
      reason: "Preliminary quotation based on initial customer electricity bill intake before site survey.",
      fileName: "Proposal_NIRT_26_0042_v1_0.pdf",
      fileSize: "2.8 MB",
      fileUploadedAt: "24 Oct 2026, 10:20 IST",
      dispatchedVia: ["Email"],
      lastDispatchedAt: "24 Oct 2026, 10:25 IST",
      capacityKw: 4.0,
      systemType: "Grid-Tied Standard Rooftop PV",
      module: { make: "Adani Mono PERC", wattage: 400, count: 10, totalWp: 4000 },
      inverter: { make: "Growatt Single-MPPT", capacity: "4.0 kW", phase: "Single Phase 230V" },
      mms: { type: "Standard Aluminum Rail", coating: "Anodized Aluminum", windRating: "120 km/h" },
      totalProjectValue: 215000,
      subsidy: 78000,
      customerPayable: 137000,
      dailyGenerationKwh: 18.0,
      annualSavingsRs: 51840,
      paybackYears: "3.1"
    }
  ]);

  // Form State for Drafting New Revision
  const [newRevCapacity, setNewRevCapacity] = useState("5.4");
  const [newRevModule, setNewRevModule] = useState("Waaree Bi-facial TOPCon (540Wp)");
  const [newRevInverter, setNewRevInverter] = useState("Sungrow 5.0 kW Dual-MPPT");
  const [newRevMms, setNewRevMms] = useState("Elevated HDGI (1.5m Clearance)");
  const [newRevBaseCost, setNewRevBaseCost] = useState("242000");
  const [newRevDiscount, setNewRevDiscount] = useState("0");
  const [newRevReason, setNewRevReason] = useState("");

  const currentProp = revisions.find(r => r.version === activeVersion) || revisions[0];

  // Handle Creating a New Proposal Revision
  const handleCreateRevision = (e) => {
    e.preventDefault();
    if (!newRevReason.trim()) {
      alert("Please enter the mandatory reason for proposal revision.");
      return;
    }

    const nextVerNumber = (parseFloat(revisions[0].version.replace("v", "")) + 0.1).toFixed(1);
    const capNum = parseFloat(newRevCapacity) || 5.0;
    const baseCostNum = Math.max(0, parseFloat(newRevBaseCost) - (parseFloat(newRevDiscount) || 0));
    const gstCalc = Math.round(baseCostNum * 0.138);
    const totalCalc = baseCostNum + gstCalc;
    const subCalc = capNum >= 3 ? 78000 : capNum >= 2 ? 66000 : 33000;
    const payableCalc = Math.max(0, totalCalc - subCalc);
    const annualSavCalc = Math.round(capNum * 4.5 * 30 * 12 * 8.0);
    const paybackCalc = annualSavCalc > 0 ? (payableCalc / annualSavCalc).toFixed(1) : "3.0";

    const newRevisionObj = {
      version: `v${nextVerNumber}`,
      status: "Accepted / Active",
      date: new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata"
      }).format(new Date()) + " IST",
      author: "Er. A. Syed (Technical Sales Lead)",
      reason: newRevReason,
      capacityKw: capNum,
      systemType: `${capNum} kWp Grid-Tied Dual-String Rooftop PV`,
      module: { make: newRevModule, wattage: 540, count: Math.ceil((capNum * 1000) / 540) },
      inverter: { make: newRevInverter, capacity: `${capNum} kW`, phase: "Single Phase 230V" },
      mms: { type: newRevMms, coating: "80 Microns Hot-Dip Galvanized Iron", windRating: "150 km/h" },
      dcCables: { make: "Polycab Solar PV 4 sq.mm Dual-Core", lengthMeters: 65 },
      acCables: { make: "Polycab 4 sq.mm Armored Copper", lengthMeters: 25 },
      earthing: { pits: "3 Nos Chemical Gel Pits", strip: "25x3 mm GI Strip", resistance: "3.8 Ω (< 5.0 Ω Pass)" },
      protection: { spd: "DC SPD Type II + AC SPD Type II", la: "Class A Copper Lightning Arrester" },
      installationCharges: 22000,
      civilWorks: { base: "Surface chipping & M20 pedestals", curing: "7-Day chemical curing" },
      otherComponents: "TANGEDCO Net Meter Enclosure, Walkway, Fire Extinguisher, Signages",
      basePlantCost: baseCostNum,
      gstRate: "13.8% Composite Rate",
      gstAmount: gstCalc,
      totalProjectValue: totalCalc,
      subsidy: subCalc,
      customerPayable: payableCalc,
      paymentTerms: {
        advance20: Math.round(totalCalc * 0.2),
        dispatch60: Math.round(totalCalc * 0.6),
        netMeter20: Math.round(totalCalc * 0.2)
      },
      dailyGenerationKwh: (capNum * 4.5).toFixed(1),
      monthlyGenerationKwh: Math.round(capNum * 4.5 * 30),
      annualGenerationKwh: Math.round(capNum * 4.5 * 365),
      monthlySavingsRs: Math.round(annualSavCalc / 12),
      annualSavingsRs: annualSavCalc,
      paybackYears: paybackCalc,
      fileName: `Proposal_${project?.id || "NIRT-PROJ"}_v${nextVerNumber}.pdf`,
      fileSize: "3.0 MB",
      fileUploadedAt: "Just now",
      dispatchedVia: [],
      lastDispatchedAt: null
    };

    // Mark previous active revision as superseded
    const updatedRevs = revisions.map(r => ({ ...r, status: "Superseded" }));
    setRevisions([newRevisionObj, ...updatedRevs]);
    setActiveVersion(`v${nextVerNumber}`);
    setShowNewRevisionModal(false);
    setNewRevReason("");
    if (onProposalUpdate) onProposalUpdate(newRevisionObj);
  };

  const [dispatchToast, setDispatchToast] = useState(null);

  // Handle uploading manual proposal file (PDF / DOCX)
  const handleProposalFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formattedSize = file.size > 1024 * 1024 
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
      : `${Math.round(file.size / 1024)} KB`;

    const nowFormatted = new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata"
    }).format(new Date()) + " IST";

    setRevisions(prev => prev.map(r => {
      if (r.version === activeVersion) {
        return {
          ...r,
          fileName: file.name,
          fileSize: formattedSize,
          fileUploadedAt: nowFormatted
        };
      }
      return r;
    }));

    setDispatchToast(`Attached "${file.name}" to Proposal ${activeVersion}.`);
    setTimeout(() => setDispatchToast(null), 3500);
  };

  // Handle WhatsApp dispatch
  const handleSendWhatsApp = () => {
    const custPhone = project?.phone ? project.phone.replace(/[^0-9]/g, "") : "";
    const custName = project?.customerName || "Customer";
    const projId = project?.id || "NIRT-PROJ";
    const fileName = currentProp.fileName || `Proposal_${projId}_${activeVersion}.pdf`;
    
    const text = encodeURIComponent(
      `Hello ${custName},\n\nGreetings from NIRT Renewable Energy!\n\nPlease find your Rooftop Solar Technical & Commercial Proposal (Version ${activeVersion}) for Project ID: ${projId}.\n\n` +
      `• Proposed System Capacity: ${currentProp.capacityKw} kW\n` +
      `• Solar Modules: ${currentProp.module?.make || "Tier-1 Mono PERC/TOPCon"}\n` +
      `• Inverter: ${currentProp.inverter?.make || "Dual-MPPT Solar Inverter"}\n` +
      `• Total Project Value: ₹${(currentProp.totalProjectValue || 0).toLocaleString("en-IN")}\n` +
      `• Central Subsidy (PM Surya Ghar): ₹${(currentProp.subsidy || 0).toLocaleString("en-IN")}\n` +
      `• Net Customer Payable: ₹${(currentProp.customerPayable || 0).toLocaleString("en-IN")}\n` +
      `• Estimated Annual Savings: ₹${(currentProp.annualSavingsRs || 0).toLocaleString("en-IN")}\n` +
      `• Document Attached: ${fileName}\n\n` +
      `Our engineering team is at your service for any technical or site queries.\n\nWarm regards,\nNIRT Renewable Energy Team`
    );

    const nowFormatted = new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata"
    }).format(new Date()) + " IST";

    setRevisions(prev => prev.map(r => {
      if (r.version === activeVersion) {
        const existing = r.dispatchedVia || [];
        return {
          ...r,
          dispatchedVia: Array.from(new Set([...existing, "WhatsApp"])),
          lastDispatchedAt: nowFormatted
        };
      }
      return r;
    }));

    setDispatchToast(`Proposal dispatched to ${custName} via WhatsApp!`);
    setTimeout(() => setDispatchToast(null), 4000);

    if (custPhone) {
      window.open(`https://wa.me/91${custPhone}?text=${text}`, "_blank");
    } else {
      window.open(`https://wa.me/?text=${text}`, "_blank");
    }
  };

  // Handle Email dispatch
  const handleSendEmail = () => {
    const custEmail = project?.email || "";
    const custName = project?.customerName || "Customer";
    const projId = project?.id || "NIRT-PROJ";
    const fileName = currentProp.fileName || `Proposal_${projId}_${activeVersion}.pdf`;
    const subject = encodeURIComponent(`[${projId}] Rooftop Solar Proposal (${currentProp.capacityKw} kW) - NIRT Renewable Energy`);
    const body = encodeURIComponent(
      `Dear ${custName},\n\nThank you for choosing NIRT Renewable Energy for your rooftop solar project.\n\n` +
      `Please find attached the official Technical & Commercial Proposal (${activeVersion}) for Project ID: ${projId}.\n\n` +
      `Key System Specifications:\n` +
      `- System Capacity: ${currentProp.capacityKw} kW\n` +
      `- Solar Modules: ${currentProp.module?.make || "Tier-1 Mono PERC/TOPCon"}\n` +
      `- Inverter: ${currentProp.inverter?.make || "Dual-MPPT Inverter"}\n` +
      `- Total Cost (incl. GST): ₹${(currentProp.totalProjectValue || 0).toLocaleString("en-IN")}\n` +
      `- Direct Benefit Subsidy: ₹${(currentProp.subsidy || 0).toLocaleString("en-IN")}\n` +
      `- Net Investment: ₹${(currentProp.customerPayable || 0).toLocaleString("en-IN")}\n` +
      `- Estimated Annual Savings: ₹${(currentProp.annualSavingsRs || 0).toLocaleString("en-IN")}\n` +
      `- Attached Reference File: ${fileName}\n\n` +
      `Please review and reply with your confirmation to proceed with the DISCOM grid sanction.\n\n` +
      `Best regards,\nNIRT Sales & Engineering Team\nNIRT Renewable Energy Private Limited`
    );

    const nowFormatted = new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata"
    }).format(new Date()) + " IST";

    setRevisions(prev => prev.map(r => {
      if (r.version === activeVersion) {
        const existing = r.dispatchedVia || [];
        return {
          ...r,
          dispatchedVia: Array.from(new Set([...existing, "Email"])),
          lastDispatchedAt: nowFormatted
        };
      }
      return r;
    }));

    setDispatchToast(`Proposal email drafted for ${custName}!`);
    setTimeout(() => setDispatchToast(null), 4000);

    window.location.href = `mailto:${custEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-6">
      
      {/* Top Unified Header Card with Integrated Revisions & Audit Note */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs divide-y divide-slate-200">
        <div className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Technical & Commercial Proposal (Section 8)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold font-mono whitespace-nowrap">
                {currentProp.version} • {currentProp.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Engineered bill of materials, statutory taxes, payment gates, generation model, and audit revisions
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
            <button
              onClick={() => setShowConfirmationModal(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 flex items-center gap-1.5 shadow-2xs whitespace-nowrap transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>Confirm (Sec 9)</span>
            </button>

            <button
              onClick={() => setShowCompareModal(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 shadow-2xs whitespace-nowrap transition-colors cursor-pointer"
              title="Compare Revisions"
            >
              <Split className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Compare</span>
            </button>

            <button
              disabled
              title="Printing disabled by System Governance policy"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-400 cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap opacity-60"
            >
              <Printer className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>PDF</span>
            </button>

            <button
              onClick={() => setShowNewRevisionModal(true)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-black flex items-center gap-1.5 shadow-2xs whitespace-nowrap transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>New Revision</span>
            </button>
          </div>
        </div>

        {/* Integrated Revision Switcher Bar & Author Strip */}
        <div className="p-3 sm:px-5 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 font-mono shrink-0 mr-1">
              <History className="w-3.5 h-3.5" />
              <span>Revisions:</span>
            </span>
            {revisions.map((rev) => {
              const isSelected = activeVersion === rev.version;
              return (
                <button
                  key={rev.version}
                  onClick={() => setActiveVersion(rev.version)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? "bg-white text-slate-900 shadow-2xs border border-slate-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <span className="font-mono">{rev.version}</span>
                  <span className={`text-[10px] px-1 py-0.2 rounded font-sans font-semibold ${
                    rev.status.includes("Active") ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
                  }`}>
                    {rev.status.includes("Active") ? "Active" : "Superseded"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 text-[11px] text-slate-500">
            <span className="shrink-0">
              Author: <strong className="text-slate-800 font-medium">{currentProp.author.split("(")[0].trim()}</strong>
            </span>
            <span className="hidden sm:inline font-mono text-slate-400 shrink-0">•</span>
            <span className="leading-snug text-slate-600" title={currentProp.reason}>
              <strong className="text-slate-700">Reason:</strong> {currentProp.reason}
            </span>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {dispatchToast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs transition-all">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{dispatchToast}</span>
          </div>
          <button onClick={() => setDispatchToast(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Manual Proposal Document Attachment & 1-Click Client Dispatch Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0 mt-0.5">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mt-2.5">
                <span className="text-xs font-bold text-slate-900">
                  Official Proposal Document:
                </span>
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded flex items-center gap-1">
                  <span>{currentProp.fileName || `Proposal_${project?.id || "NIRT-PROJ"}_${activeVersion}.pdf`}</span>
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {currentProp.fileSize || "3.1 MB"}
                </span>
                {currentProp.fileUploadedAt && (
                  <span className="text-[11px] text-slate-400">
                    • Uploaded: {currentProp.fileUploadedAt}
                  </span>
                )}
              </div>
              
            </div>
          </div>

          {/* Action Buttons: Upload Manual Document, Send via WhatsApp, Send via Email */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0 w-full lg:w-auto">
            {/* Upload Button */}
            <label className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer transition-colors w-full sm:w-auto">
              <Upload className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Upload Proposal (PDF/Word)</span>
              <input 
                type="file" 
                accept=".pdf,.doc,.docx" 
                className="hidden" 
                onChange={handleProposalFileUpload} 
              />
            </label>

            {/* Send via WhatsApp */}
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer w-full sm:w-auto"
              title="Dispatch Proposal summary and document reference directly to Customer WhatsApp"
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span>Send WhatsApp</span>
            </button>

            {/* Send via Email */}
            <button
              type="button"
              onClick={handleSendEmail}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer w-full sm:w-auto"
              title="Draft Proposal email to client with project quotation details"
            >
              <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Send Email</span>
            </button>
          </div>
        </div>

        {/* Dispatch History Strip */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Client Delivery Status:
            </span>
            {currentProp.dispatchedVia && currentProp.dispatchedVia.length > 0 ? (
              currentProp.dispatchedVia.map((ch) => (
                <span
                  key={ch}
                  className={`px-2 py-0.5 rounded-md font-semibold text-[11px] flex items-center gap-1 border ${
                    ch === "WhatsApp"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-blue-50 text-blue-700 border-blue-200"
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Delivered via {ch}</span>
                </span>
              ))
            ) : (
              <span className="text-slate-400 font-medium italic text-[11px]">
                Not yet dispatched for {activeVersion}
              </span>
            )}
            {currentProp.lastDispatchedAt && (
              <span className="text-slate-400 text-[11px]">
                (Last: {currentProp.lastDispatchedAt})
              </span>
            )}
          </div>

          <div className="text-[11px] text-slate-500 font-medium">
            Satisfies Bigin Mandatory Gate: <strong className="text-slate-800">Quotation Sent (Stage 06)</strong>
          </div>
        </div>
      </div>

      {/* Grid: 19 Parameter Technical & Commercial Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Technical Bill of Materials (BOM) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-300 pb-3">
            <Shield className="w-4 h-4 text-blue-600" />
            <span>1. Technical Specifications & Engineered BOM</span>
          </h4>

          <div className="divide-y divide-slate-400 text-xs">
            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">1. Proposed Capacity</span>
              <div className="text-slate-900 font-sans font-semibold text-sm">
                <span className="font-mono font-bold">{currentProp.capacityKw} kWp</span> Grid-Tied
              </div>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">2. Solar Modules</span>
              <div className="space-y-0.5">
                <strong className="text-slate-900 font-sans font-semibold block">{currentProp.module?.make}</strong>
                <span className="text-[11px] text-slate-500 block">
                  <span className="font-mono">{currentProp.module?.count}</span> Panels × <span className="font-mono">{currentProp.module?.wattage}Wp</span> (<span className="font-mono">{currentProp.module?.totalWp || currentProp.capacityKw * 1000} Wp</span>)
                </span>
                {currentProp.module?.warranty && (
                  <span className="text-[11px] text-slate-500 block">{currentProp.module?.warranty}</span>
                )}
              </div>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">3. Inverter</span>
              <div className="space-y-0.5">
                <strong className="text-slate-900 font-sans font-semibold block">{currentProp.inverter?.make}</strong>
                <span className="text-[11px] text-slate-500 block">
                  <span className="font-mono">{currentProp.inverter?.capacity}</span> • {currentProp.inverter?.phase}
                </span>
                {currentProp.inverter?.warranty && (
                  <span className="text-[11px] text-slate-500 block">{currentProp.inverter?.warranty}</span>
                )}
              </div>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">4. MMS / Structure</span>
              <div className="space-y-0.5">
                <strong className="text-slate-900 font-sans font-semibold block">{currentProp.mms?.type}</strong>
                <span className="text-[11px] text-slate-500 block">
                  {currentProp.mms?.coating} • Rated <span className="font-mono">{currentProp.mms?.windRating}</span>
                </span>
              </div>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">5. DC Cables</span>
              <div className="space-y-0.5">
                <strong className="text-slate-900 font-sans font-semibold block">{currentProp.dcCables?.make}</strong>
                <span className="text-[11px] text-slate-500 font-mono block">Length: {currentProp.dcCables?.lengthMeters}m</span>
              </div>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">6. AC Cables</span>
              <div className="space-y-0.5">
                <strong className="text-slate-900 font-sans font-semibold block">{currentProp.acCables?.make}</strong>
                <span className="text-[11px] text-slate-500 font-mono block">Length: {currentProp.acCables?.lengthMeters}m</span>
              </div>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">7. Earthing Array</span>
              <div className="space-y-0.5">
                <strong className="text-slate-900 font-sans font-semibold block">{currentProp.earthing?.pits}</strong>
                <span className="text-[11px] text-emerald-700 font-mono font-semibold block">{currentProp.earthing?.resistance}</span>
              </div>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">8. Protection System</span>
              <span className="text-slate-800 font-sans font-medium">{currentProp.protection?.spd}</span>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">9. Installation Charges</span>
              <span className="font-mono text-slate-900 font-bold">₹{(currentProp.installationCharges || 22000).toLocaleString("en-IN")}</span>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">10. Civil Works</span>
              <span className="text-slate-800 font-sans font-medium">{currentProp.civilWorks?.base}</span>
            </div>

            <div className="py-2.5 flex items-start gap-4">
              <span className="w-40 sm:w-44 shrink-0 text-slate-500 font-medium">11. Other Components</span>
              <span className="text-slate-800 font-sans font-medium">{currentProp.otherComponents}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Commercial Financial Breakdown, GST & Payback */}
        <div className="space-y-6">
          
          {/* Commercial Pricing & 80/10/10 Terms */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 shadow-xs">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-300 pb-3">
              <IndianRupee className="w-4 h-4 text-slate-500" />
              <span>2. Commercial Terms, GST & Subsidy (Items 12–16)</span>
            </h4>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-400">
                <span className="text-slate-600">Base Turnkey Plant Cost</span>
                <span className="font-mono font-bold text-slate-900">₹{(currentProp.basePlantCost || 242000).toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">12. GST (13.8% Composite Rate)</span>
                <span className="font-mono text-slate-900 font-semibold">₹{(currentProp.gstAmount || 33396).toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between py-2.5">
                <div>
                  <span className="font-extrabold text-slate-900 block text-xs">13. Total Project Value</span>
                  <span className="text-[10px] text-slate-400">Gross Turnkey Contract (Payable to NIRT)</span>
                </div>
                <span className="font-mono font-black text-slate-900 text-sm sm:text-base">
                  ₹{(currentProp.totalProjectValue || 275396).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between py-2 text-slate-700 font-medium">
                <div>
                  <span className="block font-bold text-slate-900">14. PM Surya Ghar Central DBT Subsidy</span>
                  <span className="text-[10px] text-slate-500 font-medium">Disbursed to customer bank account post net-metering</span>
                </div>
                <span className="font-mono font-bold text-sm text-emerald-700">- ₹{(currentProp.subsidy || 78000).toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between items-center py-3 text-white border-slate-900">
                <div>
                  <span className="font-black text-black block text-sm">15. Customer Payable Amount</span>
                  <span className="text-[10px] text-slate-400 font-medium">Net Effective Investment after DBT Subsidy</span>
                </div>
                <span className="font-mono font-black text-black text-base sm:text-lg">
                  ₹{(currentProp.customerPayable || 197396).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* 16. Payment Terms (Flexible Milestones: Min. 20% Initial Advance) */}
            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  16. Flexible Milestone Payment Terms
                </span>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                  Min. 20% Initial Advance
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="block text-[10px] text-slate-500 font-bold">1. Booking (Min. 20%)</span>
                  <strong className="font-mono text-slate-900 text-xs sm:text-sm">
                    ₹{Math.round(currentProp.totalProjectValue * 0.2).toLocaleString("en-IN")}
                  </strong>
                  <span className="block text-[9px] text-slate-400 mt-0.5">Booking & DISCOM Filing</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="block text-[10px] text-slate-500 font-bold">2. Dispatch (60%)</span>
                  <strong className="font-mono text-slate-900 text-xs sm:text-sm">
                    ₹{Math.round(currentProp.totalProjectValue * 0.6).toLocaleString("en-IN")}
                  </strong>
                  <span className="block text-[9px] text-slate-400 mt-0.5">Prior to Site Delivery</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="block text-[10px] text-slate-500 font-bold">3. Grid Sync (20%)</span>
                  <strong className="font-mono text-slate-900 text-xs sm:text-sm">
                    ₹{Math.round(currentProp.totalProjectValue * 0.2).toLocaleString("en-IN")}
                  </strong>
                  <span className="block text-[9px] text-slate-400 mt-0.5">Upon Net Meter Activation</span>
                </div>
              </div>
            </div>
          </div>

          {/* 17, 18, 19. Generation Modeling & Payback Analytics */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3.5 shadow-xs">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-100 pb-3">
              {/* <Zap className="w-4 h-4 text-violet-600" /> */}
              <span>3. Generation Modeling & Payback Analytics (Items 17–19)</span>
            </h4>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                <span className="text-[10px] font-bold text-blue-600 uppercase block">17. Generation</span>
                <span className="text-base sm:text-lg font-black font-mono text-slate-900">
                  {currentProp.dailyGenerationKwh || 24.3}
                </span>
                <span className="text-[10px] text-slate-500 block">kWh / Day</span>
                <span className="text-[9px] text-slate-400 font-mono block mt-0.5">
                  {(currentProp.annualGenerationKwh || 8748).toLocaleString()} kWh/yr
                </span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <span className="text-[10px] font-bold text-emerald-600 uppercase block">18. Savings</span>
                <span className="text-base sm:text-lg font-black font-mono text-slate-900">
                  ₹{(currentProp.annualSavingsRs || 69984).toLocaleString("en-IN")}
                </span>
                <span className="text-[10px] text-slate-500 block">Per Year</span>
                <span className="text-[9px] text-slate-400 font-mono block mt-0.5">
                  ₹{(currentProp.monthlySavingsRs || 5832).toLocaleString()} /mo
                </span>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
                <span className="text-[10px] font-bold text-indigo-600 uppercase block">19. Payback</span>
                <span className="text-base sm:text-lg font-black font-mono text-indigo-700">
                  {currentProp.paybackYears || "2.8"}
                </span>
                <span className="text-[10px] text-slate-500 block">Years</span>
                <span className="text-[9px] text-indigo-500 font-medium block mt-0.5">
                  ROI Break-even
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* =========================================================================
          MODAL 1: Create New Proposal Revision (v1.x)
          ========================================================================= */}
      {showNewRevisionModal && (
        <Portal>
          <div className="fixed inset-0 z-[9999] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
              
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900">Draft New Proposal Revision</h4>
                    <span className="text-[11px] text-slate-400">Creates an append-only revision trail</span>
                  </div>
                </div>
                <button onClick={() => setShowNewRevisionModal(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateRevision} className="space-y-4 text-xs">
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">1. Proposed Capacity (kWp)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newRevCapacity}
                      onChange={(e) => setNewRevCapacity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:outline-hidden focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Base Plant Cost (₹)</label>
                    <input
                      type="number"
                      value={newRevBaseCost}
                      onChange={(e) => setNewRevBaseCost(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold focus:outline-hidden focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">2. Solar Module Specification</label>
                  <select
                    value={newRevModule}
                    onChange={(e) => setNewRevModule(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden bg-white"
                  >
                    <option value="Waaree Bi-facial TOPCon (540Wp)">Waaree Bi-facial TOPCon Glass-to-Glass (540Wp)</option>
                    <option value="Adani Mono PERC (540Wp)">Adani Mono PERC Tier-1 (540Wp)</option>
                    <option value="Vikram Solar TOPCon (550Wp)">Vikram Solar TOPCon Half-Cut (550Wp)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">3. Inverter Model</label>
                    <select
                      value={newRevInverter}
                      onChange={(e) => setNewRevInverter(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden bg-white"
                    >
                      <option value="Sungrow 5.0 kW Dual-MPPT">Sungrow 5.0 kW Dual-MPPT</option>
                      <option value="Growatt 5.0 kW Single Phase">Growatt 5.0 kW Single Phase</option>
                      <option value="Solis 5.0 kW Dual-MPPT">Solis 5.0 kW Dual-MPPT</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">4. MMS Structure</label>
                    <select
                      value={newRevMms}
                      onChange={(e) => setNewRevMms(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden bg-white"
                    >
                      <option value="Elevated HDGI (1.5m Clearance)">Elevated HDGI (1.5m Clearance)</option>
                      <option value="Flush Mount HDGI (300mm)">Flush Mount HDGI (300mm)</option>
                      <option value="Ground Mount Super Structure">Ground Mount Super Structure</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">MD-Approved Goodwill Discount (₹)</label>
                  <input
                    type="number"
                    value={newRevDiscount}
                    onChange={(e) => setNewRevDiscount(e.target.value)}
                    placeholder="e.g. 5000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">Discounts &gt; 5% require Managing Director authorization.</span>
                </div>

                <div>
                  <label className="font-bold text-slate-900 block mb-1">
                    Mandatory Reason for Revision <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={newRevReason}
                    onChange={(e) => setNewRevReason(e.target.value)}
                    placeholder="e.g. Customer requested 1.5m elevated structure to use terrace space for walking / laundry."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-blue-500"
                    required
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowNewRevisionModal(false)}
                    className="apple-button px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="apple-button px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-black font-semibold flex items-center space-x-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Revision</span>
                  </button>
                </div>

              </form>

            </div>
          </div>
        </Portal>
      )}

      {/* =========================================================================
          MODAL 2: Compare Revisions Side-by-Side
          ========================================================================= */}
      {showCompareModal && (
        <Portal>
          <div className="fixed inset-0 z-[9999] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
              
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <Split className="w-4 h-4 text-violet-600" />
                  <h4 className="font-extrabold text-sm text-slate-900">Side-by-Side Proposal Revision Audit</h4>
                </div>
                <button onClick={() => setShowCompareModal(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="p-3 font-bold text-slate-500">Parameter</th>
                      {revisions.slice(0, 3).map((r) => (
                        <th key={r.version} className="p-3 font-bold text-slate-900">
                          {r.version} ({r.status.includes("Active") ? "Active" : "Archived"})
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-3 font-semibold text-slate-600">Capacity</td>
                      {revisions.slice(0, 3).map((r) => (
                        <td key={r.version} className="p-3 font-mono font-bold text-slate-900">{r.capacityKw} kWp</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-600">Structure Type</td>
                      {revisions.slice(0, 3).map((r) => (
                        <td key={r.version} className="p-3 text-slate-800">{r.mms?.type || "Standard"}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-600">Turnkey Contract Value</td>
                      {revisions.slice(0, 3).map((r) => (
                        <td key={r.version} className="p-3 font-mono font-bold text-slate-900">₹{r.totalProjectValue.toLocaleString("en-IN")}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-600">Net Customer Payable</td>
                      {revisions.slice(0, 3).map((r) => (
                        <td key={r.version} className="p-3 font-mono font-bold text-emerald-700">₹{r.customerPayable.toLocaleString("en-IN")}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-600">Payback Period</td>
                      {revisions.slice(0, 3).map((r) => (
                        <td key={r.version} className="p-3 font-mono text-indigo-700">{r.paybackYears} Years</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-600">Revision Reason</td>
                      {revisions.slice(0, 3).map((r) => (
                        <td key={r.version} className="p-3 text-slate-600 text-[11px] italic">{r.reason}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  onClick={() => setShowCompareModal(false)}
                  className="apple-button px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                >
                  Close Comparison
                </button>
              </div>

            </div>
          </div>
        </Portal>
      )}

      {/* =========================================================================
          MODAL 3: Official Printable Letterhead Proposal PDF
          ========================================================================= */}
      {showPrintModal && (
        <Portal>
          <div className="fixed inset-0 z-[9999] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl border border-slate-300 max-w-3xl w-full p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-150">
              
              {/* Header Letterhead */}
              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 p-1 flex items-center justify-center shadow-xs">
                    <img src="/brandLogo.png" alt="NIRT Solar Logo" width={40} height={40} className="object-contain" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-slate-900 tracking-tight leading-none">
                      NIRT RENEWABLE ENERGY PRIVATE LIMITED
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium mt-1">
                      104/7, 1st Floor, SPC Bhawan, Opp. New Bus Stand, Salem - 636 004, Tamil Nadu
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      GSTIN: 33AAFCN4764L1Z5 • CIN: U74999TZ2017PTC028477
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowPrintModal(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Proposal Document Meta */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold">CLIENT INFORMATION</span>
                  <strong className="text-slate-900 text-sm block">{project?.customerName || "K. Sengottaiyan"}</strong>
                  <span className="text-slate-600 block">{project?.siteAddress || "142/3 Trichy Main Road, Dadagapatty, Salem - 636 006"}</span>
                  <span className="text-slate-500 font-mono text-[11px]">EB No: {project?.consumerNumber || "04-201-008-1420"}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px] font-bold">PROPOSAL REFERENCE</span>
                  <strong className="text-slate-900 text-sm block font-mono">PROP-2026-NIRT-0042</strong>
                  <span className="text-slate-600 block">Version: <strong className="text-emerald-700">{currentProp.version}</strong> ({currentProp.date})</span>
                  <span className="text-slate-500 text-[11px]">Valid Until: 30 Days from issue</span>
                </div>
              </div>

              {/* Technical Specifications Summary */}
              <div className="space-y-2 text-xs">
                <h5 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200 pb-1.5">
                  1. Engineered Technical Summary
                </h5>
                <div className="grid grid-cols-2 gap-2 text-slate-700">
                  <div>Capacity: <strong className="text-slate-900 font-mono">{currentProp.capacityKw} kWp Grid-Tied</strong></div>
                  <div>Modules: <strong className="text-slate-900">{currentProp.module?.make} ({currentProp.module?.count} Nos)</strong></div>
                  <div>Inverter: <strong className="text-slate-900">{currentProp.inverter?.make}</strong></div>
                  <div>Structure: <strong className="text-slate-900">{currentProp.mms?.type}</strong></div>
                  <div>DC Cable: <strong className="text-slate-900">{currentProp.dcCables?.make}</strong></div>
                  <div>Earthing: <strong className="text-slate-900">{currentProp.earthing?.pits}</strong></div>
                </div>
              </div>

              {/* Commercial Pricing Table */}
              <div className="space-y-2 text-xs">
                <h5 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200 pb-1.5">
                  2. Commercial Schedule &amp; Taxes
                </h5>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  <div className="p-2.5 flex justify-between bg-slate-50 font-semibold">
                    <span>Base EPC Turnkey Value (Modules + Inverter + MMS + Installation)</span>
                    <span className="font-mono">₹{currentProp.basePlantCost.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="p-2.5 flex justify-between">
                    <span>Composite GST ({currentProp.gstRate})</span>
                    <span className="font-mono">₹{currentProp.gstAmount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="p-3 flex justify-between bg-slate-100 font-black text-slate-900">
                    <span>Total Turnkey Contract Value Payable to NIRT Energy</span>
                    <span className="font-mono text-sm">₹{currentProp.totalProjectValue.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="p-2.5 flex justify-between text-emerald-700 font-bold">
                    <span>PM Surya Ghar Direct DBT Subsidy (Reimbursed by Central Govt)</span>
                    <span className="font-mono">- ₹{currentProp.subsidy.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="p-3 flex justify-between bg-emerald-50 text-emerald-900 font-black">
                    <span>Net Effective Customer Investment</span>
                    <span className="font-mono text-sm sm:text-base">₹{currentProp.customerPayable.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Payment Terms & Bank Remittance */}
              <div className="border border-slate-200 p-4 rounded-xl bg-slate-50 text-xs space-y-2">
                <span className="font-extrabold text-slate-900 block text-[11px] uppercase tracking-wider">
                  Bank Remittance Details (80% Advance Gatekeeper)
                </span>
                <div className="grid grid-cols-2 gap-2 text-slate-600 font-mono text-[11px]">
                  <div>Bank: <strong>ICICI BANK</strong></div>
                  <div>Branch: <strong>SALEM MAIN BRANCH</strong></div>
                  <div>Account No: <strong>611905057857</strong></div>
                  <div>IFSC Code: <strong>ICIC0006119</strong></div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2.5 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="apple-button px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-xs"
                >
                  Dismiss
                </button>
                <button
                  disabled
                  title="Printing disabled by System Governance policy"
                  className="apple-button px-5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 font-semibold text-xs flex items-center space-x-1.5 shadow-none cursor-not-allowed opacity-60"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-400" />
                  <span>Print Disabled</span>
                </button>
              </div>

            </div>
          </div>
        </Portal>
      )}

      {/* SECTION 9: CUSTOMER CONFIRMATION MODAL */}
      <CustomerConfirmationModal
        isOpen={showConfirmationModal}
        proposal={currentProp}
        project={project}
        onClose={() => setShowConfirmationModal(false)}
        onConfirmConversion={(confirmedData) => {
          setRevisions(prev => prev.map(r => r.version === currentProp.version ? { ...r, status: "Accepted & Confirmed" } : r));
          if (onProposalUpdate) onProposalUpdate(confirmedData);
        }}
      />

    </div>
  );
}
