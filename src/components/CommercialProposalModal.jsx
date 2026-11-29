import React, { useRef, useState, useEffect } from "react";
import { 
  X, 
  Printer, 
  Download, 
  CheckCircle2, 
  Building2, 
  Zap, 
  FileText, 
  Layers, 
  TrendingUp, 
  BarChart3, 
  ShieldCheck, 
  Landmark, 
  AlertCircle, 
  DollarSign, 
  Clock, 
  Calendar, 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  Award, 
  CheckSquare
} from "lucide-react";
import Portal from "@/components/Portal";
import { NIRT_COMPANY } from "@/data/masterData";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function CommercialProposalModal({ isOpen, onClose, data = {} }) {
  const documentRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState("full"); // "full" | "tech" | "financial" | "terms"

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // -------------------------------------------------------------
  // Dynamic Commercial Engineering & Financial Calculations
  // -------------------------------------------------------------
  const clientName = data.clientName || data.customerName || data.name || "M/S ACE ELECTRICAL EQUIPMENTS INDIA PVT LTD";
  const contactPerson = data.contactPerson || data.representative || "Managing Director";
  const phone = data.phone || data.mobile || "+91 96550 46464";
  const email = data.email || "industrial.sales@nirt.net";
  const siteAddress = data.siteAddress || data.address || "SF.No. 470, Old Anekal Road, Karnoor, Hosur, Tamil Nadu";
  const tangedcoConsumerNo = data.ebServiceNo || data.ebNumber || data.tangedcoConsumerNo || "04-201-005-1842";
  const tariffCategory = data.tariffCategory || "LM3B / Industrial";

  // System Capacity (kW)
  const rawCapacity = data.capacity || data.suggestedSystemSize || data.finalCapacity || 50;
  const numKw = Math.max(10, Math.round(parseFloat(String(rawCapacity).replace(/[^0-9.]/g, "")) || 50));
  
  // Grid Connection: LT Net Metering (<= 50kW or LT) vs HT Net Feeding (> 50kW or HT)
  const isHT = numKw > 50 || data.connectionType?.includes("HT") || data.gridType?.includes("HT");
  const gridConnectionType = isHT ? "HT Net Feeding" : "LT Net Metering";

  // Module Specifications (615 Wp TopCon DCR)
  const moduleWp = 615;
  const moduleCount = Math.ceil((numKw * 1000) / moduleWp);
  const totalDckWp = ((moduleCount * moduleWp) / 1000).toFixed(2);
  const moduleMake = data.moduleBrand || "Goldi / Saatvik (TopCon Bifacial)";

  // Inverter Specifications (Solis 3-Phase Grid-Tied)
  let inverterCount = 1;
  let inverterRating = numKw;
  if (numKw === 100) {
    inverterCount = 2;
    inverterRating = 50;
  } else if (numKw > 50) {
    inverterCount = Math.ceil(numKw / 50);
    inverterRating = 50;
  }

  // Turnkey Cost Breakdown (5% Module/Inverter + 18% BOM/Erection)
  // Scaled from empirical NIRT commercial proposals:
  // 20kW: Supply @ 20,500/kW, Service @ 16,800/kW
  // 100kW: Supply @ 18,520/kW, Service @ 13,980/kW
  const scaleRatio = Math.max(0, Math.min(1, (numKw - 20) / 80));
  const rateSupply = Math.round(20500 - scaleRatio * (20500 - 18520));
  const rateService = Math.round(16800 - scaleRatio * (16800 - 13980));

  const baseSupply = rateSupply * numKw;
  const gstSupply = Math.round(baseSupply * 0.05);
  const totalSupply = baseSupply + gstSupply;

  const baseService = rateService * numKw;
  const gstService = Math.round(baseService * 0.18);
  const totalService = baseService + gstService;

  const grandTotal = totalSupply + totalService;
  const totalGst = gstSupply + gstService;
  const baseTotal = baseSupply + baseService;
  const effectiveCostPerWatt = (grandTotal / (numKw * 1000)).toFixed(2);

  // Financial DPR & Solar Yield Metrics
  const dailyGenKwh = Math.round(numKw * 4.5);
  const monthlyGenKwh = dailyGenKwh * 30;
  const annualGenKwh = dailyGenKwh * 360;

  const tangedcoTariff = 8.25; // Rs / kWh
  const wheelingCost = 1.60;   // Rs / kWh
  const netSolarBenefitPerKwh = 6.65; // Rs / kWh

  const annualSavingsRs = Math.round(annualGenKwh * netSolarBenefitPerKwh);
  const monthlySavingsRs = Math.round(annualSavingsRs / 12);
  const paybackYears = (grandTotal / annualSavingsRs).toFixed(2);
  const lifeSavingsRs = Math.round(annualSavingsRs * 25);

  const proposalRef = data.proposalRef || `IP/26-27/${String(numKw).padStart(3, "0")}${Math.floor(100 + Math.random() * 900)}`;
  const proposalDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  // Direct High-Resolution PDF Download
  const handleDownloadPDF = async () => {
    if (!documentRef.current) return;
    try {
      setIsDownloading(true);
      const element = documentRef.current;
      const parentWrapper = element.parentElement;
      const previousTransform = parentWrapper ? parentWrapper.style.transform : "";

      if (parentWrapper) {
        parentWrapper.style.transform = "none";
      }

      const imgs = Array.from(element.querySelectorAll("img"));
      await Promise.all(
        imgs.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((res) => {
            img.onload = res;
            img.onerror = res;
          });
        })
      );

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: "#ffffff",
        windowWidth: 1200
      });

      if (parentWrapper) {
        parentWrapper.style.transform = previousTransform;
      }

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = pdfHeight;
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight, undefined, "FAST");
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight, undefined, "FAST");
        heightLeft -= pageHeight;
      }

      pdf.save(`NIRT_Commercial_Proposal_${numKw}kW_${proposalRef.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      window.print();
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:overflow-visible">
        
        {/* Main Modal Card */}
        <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh] print:max-h-none print:shadow-none print:border-none print:rounded-none">
          
          {/* Top Header Bar (Screen Only) */}
          <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white border-b border-slate-800 print:hidden shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-sm">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold tracking-tight text-white">
                    Commercial Techno-Proposal & DPR Report
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    {numKw} kW Grid-Tied
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    {gridConnectionType}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Reference: <span className="font-mono text-slate-200">{proposalRef}</span> • Cap-Ex Commercial Model
                </p>
              </div>
            </div>

            {/* Actions: Full vs Tab View, Print, Download & Close */}
            <div className="flex items-center space-x-2">
              <div className="hidden md:flex items-center bg-slate-800/80 p-0.5 rounded-lg border border-slate-700 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("full")}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    activeTab === "full" ? "bg-blue-600 text-white shadow-xs" : "text-slate-300 hover:text-white"
                  }`}
                >
                  Full Document
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("financial")}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    activeTab === "financial" ? "bg-blue-600 text-white shadow-xs" : "text-slate-300 hover:text-white"
                  }`}
                >
                  ROI & DPR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("tech")}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    activeTab === "tech" ? "bg-blue-600 text-white shadow-xs" : "text-slate-300 hover:text-white"
                  }`}
                >
                  Technical BOM
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center space-x-1.5 transition-colors"
                title="Print Commercial Proposal"
              >
                <Printer className="w-3.5 h-3.5 text-slate-300" />
                <span className="hidden sm:inline">Print</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm flex items-center space-x-1.5 transition-all disabled:opacity-50"
                title="Download Official Proposal PDF"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDownloading ? "Generating..." : "Download PDF"}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors ml-1"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Stats Bar (Screen Only) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 bg-slate-50 border-b border-slate-200 px-6 py-2.5 text-xs print:hidden shrink-0">
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block">Total Cap-Ex Investment</span>
              <span className="font-mono font-bold text-slate-900 text-sm">₹{grandTotal.toLocaleString("en-IN")}</span>
              <span className="text-[10px] text-slate-500 block">(Inc. 5% & 18% GST)</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block">Annual Electricity Savings</span>
              <span className="font-mono font-bold text-emerald-700 text-sm">₹{annualSavingsRs.toLocaleString("en-IN")}</span>
              <span className="text-[10px] text-slate-500 block">₹{monthlySavingsRs.toLocaleString("en-IN")} / Month</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block">Estimated Payback Period</span>
              <span className="font-mono font-bold text-blue-700 text-sm">{paybackYears} Years</span>
              <span className="text-[10px] text-slate-500 block">Asset Life: 25 Years</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block">CEIG Safety Compliance</span>
              <span className="font-bold text-blue-800 text-xs flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                Mandatory (&gt;10 kW)
              </span>
              <span className="text-[10px] text-slate-500 block">Liaison by NIRT</span>
            </div>
          </div>

          {/* Document Body (Scrollable Container) */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100/60 print:p-0 print:bg-white print:overflow-visible">
            
            {/* The Formal A4 Printable Document Container */}
            <div
              ref={documentRef}
              className="max-w-[210mm] mx-auto bg-white p-8 sm:p-10 shadow-md border border-slate-200/80 rounded-xl print:shadow-none print:border-none print:p-0 text-slate-900 text-xs leading-normal font-sans"
            >
              
              {/* Document Header with Logo & Official Empanelment Details */}
              <div className="border-b-2 border-slate-900 pb-4 mb-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <img
                      src="/brandLogo.png"
                      alt="NIRT Renewable Energy"
                      className="h-11 object-contain filter contrast-125 mb-1.5"
                      crossOrigin="anonymous"
                    />
                    <div className="text-[13px] font-black text-slate-950 tracking-tight uppercase">
                      {NIRT_COMPANY.legalName}
                    </div>
                    <div className="text-[10px] text-slate-600 max-w-md leading-relaxed">
                      {NIRT_COMPANY.headOffice}
                    </div>
                    <div className="text-[10px] text-slate-600 font-mono flex items-center gap-3 pt-0.5">
                      <span>GSTIN: <strong>{NIRT_COMPANY.gstin}</strong></span>
                      <span>CIN: <strong>{NIRT_COMPANY.cin}</strong></span>
                    </div>
                  </div>

                  <div className="text-right space-y-1 shrink-0">
                    <div className="text-[10px] font-bold text-blue-800 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded border border-blue-200 inline-block mb-1">
                      Govt. Empanelled Vendor
                    </div>
                    <div className="text-[9px] text-slate-600 leading-tight">
                      <div>MNRE (Govt. of India)</div>
                      <div>TEDA (Govt. of Tamil Nadu)</div>
                      <div>EESL & MSME Empanelled</div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-700 pt-1">
                      <div>Phone: +91 {NIRT_COMPANY.phone}</div>
                      <div>Web: {NIRT_COMPANY.website}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-[11px] font-bold">
                  <div className="text-blue-900 uppercase tracking-widest font-mono">
                    SOLAR | EPC | POWER TRADING | ENERGY EFFICIENCY | BIOGAS
                  </div>
                  <div className="text-slate-600 font-mono">
                    ISO 9001:2015 Certified
                  </div>
                </div>
              </div>

              {/* Proposal Title Banner */}
              <div className="bg-slate-900 text-white p-3 rounded-lg text-center shadow-xs mb-5">
                <h1 className="text-base font-black uppercase tracking-wider">
                  TECHNO-COMMERCIAL PROPOSAL
                </h1>
                <p className="text-xs text-blue-200 font-medium mt-0.5">
                  {numKw} kW Grid-Tied Rooftop Solar Photovoltaic (PV) Power Project under Cap-Ex Model
                </p>
              </div>

              {/* Reference & Client Letter Block */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-200 mb-5">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Proposal Reference:</span>
                  <span className="font-mono font-bold text-slate-900">{proposalRef}</span>
                  <div className="text-[11px] text-slate-600 font-mono mt-0.5">Date: {proposalDate}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Prepared Exclusively For:</span>
                  <div className="font-bold text-slate-950 text-xs">{clientName}</div>
                  <div className="text-[11px] text-slate-600">{siteAddress}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    TANGEDCO Consumer #: <strong>{tangedcoConsumerNo}</strong> • {tariffCategory}
                  </div>
                </div>
              </div>

              {/* Section 1: Technical Offer & Bill of Materials */}
              <div className="mb-6">
                <div className="flex items-center gap-2 border-b-2 border-slate-800 pb-1.5 mb-2.5">
                  <Layers className="w-4 h-4 text-blue-700" />
                  <h2 className="text-xs font-bold uppercase tracking-wide text-slate-950">
                    A. Technical Specifications & Bill of Materials (BOM)
                  </h2>
                </div>

                <div className="border border-slate-300 rounded-lg overflow-hidden text-[11px]">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-100 font-bold border-b border-slate-300 text-slate-800">
                      <tr>
                        <th className="p-2 border-r border-slate-300 w-10 text-center">#</th>
                        <th className="p-2 border-r border-slate-300">Material Description</th>
                        <th className="p-2 border-r border-slate-300">Technical Specification</th>
                        <th className="p-2 border-r border-slate-300">Make / Standard</th>
                        <th className="p-2 text-center w-24">Quantity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      <tr>
                        <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">1</td>
                        <td className="p-2 border-r border-slate-200 font-semibold">Solar PV Modules</td>
                        <td className="p-2 border-r border-slate-200">
                          {moduleWp} Wp TopCon Bifacial / Mono Crystalline (144 Cells)
                        </td>
                        <td className="p-2 border-r border-slate-200">{moduleMake}</td>
                        <td className="p-2 text-center font-mono font-bold text-slate-900">{moduleCount} Nos ({totalDckWp} kWp)</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">2</td>
                        <td className="p-2 border-r border-slate-200 font-semibold">Solar Inverter</td>
                        <td className="p-2 border-r border-slate-200">
                          {inverterRating} kW 3-Phase Grid-Tied On-Grid, MPPT Full Range
                        </td>
                        <td className="p-2 border-r border-slate-200">Solis / Reputed Tier-1</td>
                        <td className="p-2 text-center font-mono font-bold text-slate-900">{inverterCount} No(s)</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">3</td>
                        <td className="p-2 border-r border-slate-200 font-semibold">Mounting Structure (MMS)</td>
                        <td className="p-2 border-r border-slate-200">
                          Aluminium Standard Rail / Pre-galvanized, 180 km/h wind rated
                        </td>
                        <td className="p-2 border-r border-slate-200">Custom Engineered</td>
                        <td className="p-2 text-center font-mono font-bold text-slate-900">{numKw} kW Array</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">4</td>
                        <td className="p-2 border-r border-slate-200 font-semibold">AC Distribution Box (ACDB)</td>
                        <td className="p-2 border-r border-slate-200">
                          {numKw >= 50 ? "125A 4-Pole MCCB with Class II SPD" : "40A / 63A 4-Pole MCB with SPD"}
                        </td>
                        <td className="p-2 border-r border-slate-200">L&T / Schneider / Reputed</td>
                        <td className="p-2 text-center font-mono font-bold text-slate-900">1 Set</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">5</td>
                        <td className="p-2 border-r border-slate-200 font-semibold">DC Cabling</td>
                        <td className="p-2 border-r border-slate-200">
                          1C × 4 sq.mm Electron-Beam Cross-Linked Copper Solar Cable
                        </td>
                        <td className="p-2 border-r border-slate-200">Polycab / Siechem</td>
                        <td className="p-2 text-center font-mono font-bold text-slate-900">
                          {numKw * 8} Meters
                        </td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">6</td>
                        <td className="p-2 border-r border-slate-200 font-semibold">AC Cabling</td>
                        <td className="p-2 border-r border-slate-200">
                          {numKw >= 100 
                            ? "3.5C × 185 sq.mm Armoured Aluminium" 
                            : numKw >= 50 
                              ? "3.5C × 70 sq.mm Armoured Aluminium" 
                              : "3.5C × 25 sq.mm Armoured Aluminium"}
                        </td>
                        <td className="p-2 border-r border-slate-200">Polycab</td>
                        <td className="p-2 text-center font-mono font-bold text-slate-900">30 Meters</td>
                      </tr>
                      <tr>
                        <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">7</td>
                        <td className="p-2 border-r border-slate-200 font-semibold">Earthing & Lightning</td>
                        <td className="p-2 border-r border-slate-200">
                          25 × 3 mm GI Earthing Strip + 3m Copper Bonded Electrodes + LA
                        </td>
                        <td className="p-2 border-r border-slate-200">Reputed ISO Standard</td>
                        <td className="p-2 text-center font-mono font-bold text-slate-900">Dedicated Pits</td>
                      </tr>
                      {numKw >= 50 && (
                        <tr className="bg-slate-50/50">
                          <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">8</td>
                          <td className="p-2 border-r border-slate-200 font-semibold">Maintenance & Walkway</td>
                          <td className="p-2 border-r border-slate-200">
                            FRP Walkway with Pregalvanized Handrail & UPVC Waterline
                          </td>
                          <td className="p-2 border-r border-slate-200">Avonplast / Reputed</td>
                          <td className="p-2 text-center font-mono font-bold text-slate-900">Rooftop Kit</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 2: Commercial Offer (Two-Component GST Split) */}
              <div className="mb-6">
                <div className="flex items-center gap-2 border-b-2 border-slate-800 pb-1.5 mb-2.5">
                  <DollarSign className="w-4 h-4 text-blue-700" />
                  <h2 className="text-xs font-bold uppercase tracking-wide text-slate-950">
                    B. Commercial Offer & Tax-Optimized Billing Schedule
                  </h2>
                </div>

                <div className="border border-slate-300 rounded-lg overflow-hidden text-[11px] mb-2">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-100 font-bold border-b border-slate-300 text-slate-800">
                      <tr>
                        <th className="p-2 border-r border-slate-300 text-center w-10">S.No</th>
                        <th className="p-2 border-r border-slate-300">Scope Item Description</th>
                        <th className="p-2 border-r border-slate-300 text-center w-16">Qty (kW)</th>
                        <th className="p-2 border-r border-slate-300 text-right w-24">Unit Rate (₹)</th>
                        <th className="p-2 border-r border-slate-300 text-right w-28">Taxable Value (₹)</th>
                        <th className="p-2 border-r border-slate-300 text-center w-16">GST %</th>
                        <th className="p-2 border-r border-slate-300 text-right w-24">GST Tax (₹)</th>
                        <th className="p-2 text-right w-28">Total Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono">
                      <tr>
                        <td className="p-2 border-r border-slate-200 text-center font-bold">1</td>
                        <td className="p-2 border-r border-slate-200 font-sans font-semibold text-slate-900">
                          Supply of Solar PV Modules & Inverters
                        </td>
                        <td className="p-2 border-r border-slate-200 text-center">{numKw}</td>
                        <td className="p-2 border-r border-slate-200 text-right">₹{rateSupply.toLocaleString("en-IN")}</td>
                        <td className="p-2 border-r border-slate-200 text-right">₹{baseSupply.toLocaleString("en-IN")}</td>
                        <td className="p-2 border-r border-slate-200 text-center font-bold text-blue-800">5%</td>
                        <td className="p-2 border-r border-slate-200 text-right">₹{gstSupply.toLocaleString("en-IN")}</td>
                        <td className="p-2 text-right font-bold text-slate-950">₹{totalSupply.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-2 border-r border-slate-200 text-center font-bold">2</td>
                        <td className="p-2 border-r border-slate-200 font-sans font-semibold text-slate-900">
                          Balance of Material (BOM) & Turnkey Erection Work
                        </td>
                        <td className="p-2 border-r border-slate-200 text-center">{numKw}</td>
                        <td className="p-2 border-r border-slate-200 text-right">₹{rateService.toLocaleString("en-IN")}</td>
                        <td className="p-2 border-r border-slate-200 text-right">₹{baseService.toLocaleString("en-IN")}</td>
                        <td className="p-2 border-r border-slate-200 text-center font-bold text-blue-800">18%</td>
                        <td className="p-2 border-r border-slate-200 text-right">₹{gstService.toLocaleString("en-IN")}</td>
                        <td className="p-2 text-right font-bold text-slate-950">₹{totalService.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr className="bg-slate-900 text-white font-bold text-xs">
                        <td colSpan={4} className="p-2 text-right uppercase tracking-wider font-sans">
                          Grand Total (Cap-Ex Turnkey):
                        </td>
                        <td className="p-2 text-right">₹{baseTotal.toLocaleString("en-IN")}</td>
                        <td className="p-2 text-center text-blue-300">Blended</td>
                        <td className="p-2 text-right text-blue-200">₹{totalGst.toLocaleString("en-IN")}</td>
                        <td className="p-2 text-right text-emerald-400 font-black">
                          ₹{grandTotal.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between text-[11px] bg-blue-50 border border-blue-200 p-2.5 rounded-lg text-blue-950">
                  <div>
                    <strong>Total Amount in Words:</strong> Indian Rupees{" "}
                    <span className="font-semibold underline capitalize">
                      {grandTotal.toLocaleString("en-IN")} Only
                    </span>
                  </div>
                  <div className="font-mono font-bold text-slate-800">
                    Turnkey Rate: ~₹{effectiveCostPerWatt} / Wp (All inclusive)
                  </div>
                </div>
              </div>

              {/* Section 3: Financial DPR & Payback Model */}
              <div className="mb-6">
                <div className="flex items-center gap-2 border-b-2 border-slate-800 pb-1.5 mb-2.5">
                  <BarChart3 className="w-4 h-4 text-blue-700" />
                  <h2 className="text-xs font-bold uppercase tracking-wide text-slate-950">
                    C. Post-Solar Energy Generation & Financial Payback Model (DPR)
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-4 border border-slate-300 rounded-lg p-3 text-[11px] bg-slate-50/40">
                  <div className="space-y-1.5 border-r border-slate-200 pr-3 font-mono">
                    <div className="font-bold font-sans text-slate-800 border-b border-slate-200 pb-1 mb-1">
                      Solar Generation Forecast (4.5 Sun Hours/Day)
                    </div>
                    <div className="flex justify-between">
                      <span className="font-sans text-slate-600">Daily Energy Yield:</span>
                      <strong>{dailyGenKwh} kWh / Day</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-sans text-slate-600">Monthly Energy Yield:</span>
                      <strong>{monthlyGenKwh.toLocaleString("en-IN")} kWh / Month</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-sans text-slate-600">Annual Energy Yield:</span>
                      <strong className="text-blue-800">{annualGenKwh.toLocaleString("en-IN")} kWh / Annum</strong>
                    </div>
                    <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-200 text-[10px]">
                      <span className="font-sans">25-Year Cumulative Yield:</span>
                      <span>{(annualGenKwh * 25).toLocaleString("en-IN")} kWh</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 font-mono">
                    <div className="font-bold font-sans text-slate-800 border-b border-slate-200 pb-1 mb-1">
                      TANGEDCO Tariff & Net Financial Savings
                    </div>
                    <div className="flex justify-between">
                      <span className="font-sans text-slate-600">TANGEDCO Energy Tariff (LM3B):</span>
                      <span>₹{tangedcoTariff.toFixed(2)} / kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-sans text-slate-600">Less: DISCOM Wheeling Charges:</span>
                      <span>-₹{wheelingCost.toFixed(2)} / kWh</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900 pt-0.5 border-t border-slate-200">
                      <span className="font-sans">Net Solar Generation Benefit:</span>
                      <span className="text-emerald-700">₹{netSolarBenefitPerKwh.toFixed(2)} / kWh</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-950 pt-1">
                      <span className="font-sans text-xs">Annual Savings from Solar:</span>
                      <span className="text-emerald-700 text-xs">₹{annualSavingsRs.toLocaleString("en-IN")} / Yr</span>
                    </div>
                  </div>
                </div>

                {/* Payback Banner */}
                <div className="mt-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-emerald-950">
                        Cap-Ex Financial Payback Period: <span className="font-mono text-emerald-800 text-sm">{paybackYears} Years</span>
                      </div>
                      <div className="text-[10px] text-emerald-800">
                        Estimated Lifetime 25-Year Cumulative Savings: <strong>₹{lifeSavingsRs.toLocaleString("en-IN")}</strong>
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] text-emerald-900 font-bold shrink-0">
                    IRR: ~28.4%
                  </div>
                </div>
              </div>

              {/* Section 4: Client Scope, CEIG Statutory Gate & Exclusions */}
              <div className="mb-6">
                <div className="flex items-center gap-2 border-b-2 border-slate-800 pb-1.5 mb-2.5">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  <h2 className="text-xs font-bold uppercase tracking-wide text-slate-950">
                    D. Client Scope & Statutory Exclusions
                  </h2>
                </div>

                <div className="border border-slate-300 rounded-lg p-3 text-[11px] space-y-1.5 bg-slate-50/20">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-900 w-4 shrink-0">1.</span>
                    <span>
                      <strong>Shadow-Free Roof Area:</strong> Provision of shadow-free rooftop space proportional to 80 sq.ft per kW ({numKw * 80} sq.ft required).
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-900 w-4 shrink-0">2.</span>
                    <span>
                      <strong>Civil Works & Concrete Coping:</strong> Cost of all civil works including construction of concrete column coping, foundations, and ladders is under client scope.
                    </span>
                  </div>
                  <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded border border-blue-200 text-blue-950">
                    <span className="font-bold text-blue-700 w-4 shrink-0">3.</span>
                    <span>
                      <strong>CEIG Safety Approval (Mandatory for &gt;10 kW):</strong> Systems exceeding 10 kW require mandatory safety certification from the Chief Electrical Inspector to Government (CEIG). NIRT Renewable Energy Pvt. Ltd. will prepare single-line diagrams (SLD) and liaison for approvals; statutory government fees are payable at actuals directly by the Client.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-900 w-4 shrink-0">4.</span>
                    <span>
                      <strong>Bi-directional Metering ({gridConnectionType}):</strong> Statutory application and meter testing charges payable to TANGEDCO portal are to be paid by the client at registration.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-900 w-4 shrink-0">5.</span>
                    <span>
                      <strong>Power & Water Supply:</strong> Client to provide single-phase auxiliary AC power and water supply for installation and module cleaning during testing.
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 5: Payment Terms & Official Bank Account */}
              <div className="mb-6">
                <div className="flex items-center gap-2 border-b-2 border-slate-800 pb-1.5 mb-2.5">
                  <Landmark className="w-4 h-4 text-blue-700" />
                  <h2 className="text-xs font-bold uppercase tracking-wide text-slate-950">
                    E. Payment Terms & Bank Remittance Details
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Payment Milestone */}
                  <div className="border border-slate-300 rounded-lg p-3 text-[11px] bg-slate-50/30">
                    <h3 className="font-bold text-slate-900 mb-2 border-b border-slate-200 pb-1">
                      Agreed Commercial Milestones
                    </h3>
                    <div className="space-y-1.5 text-slate-700">
                      <div className="flex justify-between font-medium">
                        <span>1. Negotiated Advance with PO:</span>
                        <strong className="font-mono text-slate-950">40% – 80% Agreed</strong>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>2. Material Delivery against Dispatch:</span>
                        <strong className="font-mono text-slate-950">Proportional / Balance</strong>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>3. Upon Synchronization & CEIG Inspection:</span>
                        <strong className="font-mono text-slate-950">10% Final Retention</strong>
                      </div>
                    </div>
                  </div>

                  {/* Bank Coordinates */}
                  <div className="border border-slate-300 rounded-lg p-3 text-[11px] bg-slate-50/50 font-mono">
                    <h3 className="font-bold font-sans text-slate-900 mb-2 border-b border-slate-200 pb-1">
                      Official Bank Account Details
                    </h3>
                    <div className="space-y-1 text-slate-800 text-[10px]">
                      <div>Account Name: <strong>{NIRT_COMPANY.legalName}</strong></div>
                      <div>Bank Name: <strong>{NIRT_COMPANY.bankDetails.bank}</strong></div>
                      <div>Branch: <strong>{NIRT_COMPANY.bankDetails.branch}</strong></div>
                      <div>Account #: <strong>{NIRT_COMPANY.bankDetails.accountNumber}</strong></div>
                      <div>IFSC Code: <strong>{NIRT_COMPANY.bankDetails.ifsc}</strong></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warranties & Sign-off Block */}
              <div className="border-t-2 border-slate-900 pt-4 mt-6">
                <div className="grid grid-cols-2 gap-4 text-[11px] mb-6">
                  <div>
                    <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[10px] mb-1">
                      Performance & Product Warranties
                    </h4>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600 text-[10px]">
                      <li>25-Year Linear Power Warranty on Solar PV Modules</li>
                      <li>12-Year Product Warranty against Manufacturing Defects</li>
                      <li>10-Year Comprehensive Inverter Warranty</li>
                      <li>5-Year Turnkey Workmanship & Operations Support</li>
                    </ul>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-slate-500">For NIRT Renewable Energy Pvt. Ltd.</div>
                    <div className="font-bold text-slate-950 text-xs mt-6">Authorized Signatory</div>
                    <div className="text-[10px] text-slate-600 font-mono">Commercial Projects Division</div>
                  </div>
                </div>

                <div className="text-center text-[10px] text-slate-500 border-t border-slate-200 pt-2 font-mono">
                  This document constitutes a formal Techno-Commercial Offer valid for 15 days from the date of issue.
                </div>
              </div>

            </div>
          </div>

          {/* Modal Footer (Screen Only) */}
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs print:hidden shrink-0">
            <div className="text-slate-600">
              Need a tailored institutional quotation? Adjust parameters directly in <span className="font-semibold text-slate-800">Commercial Quotation Sizing (Stage 05)</span>.
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors shadow-2xs"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 shadow-2xs flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDownloading ? "Exporting PDF..." : "Export Official PDF"}</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </Portal>
  );
}
