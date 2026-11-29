import React, { useRef, useState, useEffect } from "react";
import { 
  X, 
  Printer, 
  Download, 
  Check, 
  CheckSquare, 
  Phone, 
  Smartphone, 
  Globe, 
  Mail, 
  ZoomIn, 
  ZoomOut
} from "lucide-react";
import Portal from "@/components/Portal";
import { NIRT_COMPANY } from "@/data/masterData";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function OrderClosingFormModal({ isOpen, onClose, data = {} }) {
  const documentRef = useRef(null);
  const containerRef = useRef(null);
  const [signatureDataUrl, setSignatureDataUrl] = useState(data?.clientSignature || null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [zoomScale, setZoomScale] = useState(0.72);

  // Sync client signature from parent if passed
  useEffect(() => {
    if (data?.clientSignature) {
      setSignatureDataUrl(data.clientSignature);
    }
  }, [data?.clientSignature]);

  // Dynamic Fit-To-Screen Zoom calculation
  useEffect(() => {
    const calculateFitZoom = () => {
      if (typeof window === "undefined") return;
      const availableHeight = window.innerHeight * 0.82;
      // Target document height ~1120px
      const scale = Math.min(1.0, Math.max(0.55, availableHeight / 1120));
      setZoomScale(Number(scale.toFixed(2)));
    };

    calculateFitZoom();
    window.addEventListener("resize", calculateFitZoom);
    return () => window.removeEventListener("resize", calculateFitZoom);
  }, []);

  if (!isOpen) return null;

  const todayStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });

  const customerName = data.client || data.customerName || "Customer Name";
  const nameInEb = data.nameInEbService || data.nameInEb || customerName;
  const phone = data.phone || data.mobile || "9842100411";
  const altPhone = data.altPhone || data.alternateMobile || "—";
  const ebNo = data.ebServiceNo || data.ebNumber || "04-201-005-1842";
  const sanctionedLoad = data.sanctionedLoad || "5.0";
  const is3Phase = data.connectionType?.includes("3") || data.supplyPhase?.includes("Three");
  const email = data.email || "client@domain.com";
  const orderType = data.orderType || "Self-Payment";
  const orderCategory = data.orderCategory || "Domestic";
  const address = data.siteAddress || data.address || `${data.district || "Salem"}, Tamil Nadu`;
  const capacity = data.capacity || data.suggestedSystemSize || data.finalCapacity || "5.0 kW";
  const numKw = String(capacity).replace(/[^0-9.]/g, "") || "5.0";
  const isAbove10Kw = parseFloat(numKw) >= 10;
  const isCommercial = orderCategory.toLowerCase().includes("commercial");
  const gridConnectionType = isCommercial ? (isAbove10Kw ? "HT Net Feeding" : "LT Net Metering") : "LT Net Metering";
  const isElevated = data.structureHeight?.includes("Elevated") || data.structureType?.includes("Elevated");
  const floors = data.noOfFloors || "2 (G+1)";
  const dimensions = data.dimensions || "35ft × 20ft (700 sq.ft)";
  const isDcr = !data.dcrPreference || data.dcrPreference.includes("DCR");

  // Direct High-Resolution PDF File Download (with transform-safe reset and image preloading)
  const handleDownloadPDF = async () => {
    if (!documentRef.current) return;
    try {
      setIsDownloading(true);
      const element = documentRef.current;
      const parentWrapper = element.parentElement;
      const previousTransform = parentWrapper ? parentWrapper.style.transform : "";

      // Temporarily reset CSS scale to 1:1 so html2canvas renders full 300 DPI A4 without downscaling
      if (parentWrapper) {
        parentWrapper.style.transform = "none";
      }

      // Wait for all images in the document to fully load before html2canvas captures
      const imgs = Array.from(element.querySelectorAll("img"));
      await Promise.all(
        imgs.map(img => {
          if (img.complete) return Promise.resolve();
          return new Promise(resolve => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        })
      );

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
        backgroundColor: "#ffffff",
        imageTimeout: 15000
      });

      // Restore zoom transform immediately
      if (parentWrapper) {
        parentWrapper.style.transform = previousTransform;
      }

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      const safeName = customerName.replace(/[^a-zA-Z0-9]/g, "_");
      pdf.save(`NIRT_Order_Closing_Form_${safeName}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      window.print();
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[100001] bg-white-950/45  flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        <div className="w-full max-w-5xl h-[95vh] max-h-[960px] flex flex-col bg-slate-900 rounded-2xl shadow-2xl border border-slate-700/60 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150 print:m-0 print:p-0 print:border-none print:shadow-none print:rounded-none">
          
          {/* Top Modal Controls Bar */}
          <div className="px-4 sm:px-6 py-3 bg-slate-900 border-b border-slate-800 text-white flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
            <div className="flex items-center space-x-2.5">
              <img
                src="/brandLogo.png"
                alt="NIRT Solar"
                crossOrigin="anonymous"
                className="h-6 w-auto object-contain brightness-0 invert"
              />
              {/* <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-400/30">
                Official V1.26
              </span> */}
              <h3 className="text-sm font-bold tracking-tight text-slate-100 hidden sm:inline">
                Rooftop Solar Project – Order Closing Form
              </h3>
            </div>

            {/* View / Zoom Controls */}
            <div className="flex items-center space-x-1 bg-slate-800/90 p-1 rounded-xl border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setZoomScale(prev => Math.max(0.5, Number((prev - 0.08).toFixed(2))))}
                className="p-1 text-slate-300 hover:text-white rounded-lg hover:bg-slate-700 transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const availableHeight = window.innerHeight * 0.82;
                  setZoomScale(Number(Math.min(1.0, Math.max(0.55, availableHeight / 1120)).toFixed(2)));
                }}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors ${
                  zoomScale < 0.95 ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white hover:bg-slate-700"
                }`}
                title="Fit Entire Page to Screen"
              >
                Fit Page ({Math.round(zoomScale * 100)}%)
              </button>
              <button
                type="button"
                onClick={() => setZoomScale(1.0)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors ${
                  zoomScale === 1.0 ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white hover:bg-slate-700"
                }`}
                title="100% Real Size"
              >
                100%
              </button>
              <button
                type="button"
                onClick={() => setZoomScale(prev => Math.min(1.3, Number((prev + 0.08).toFixed(2))))}
                className="p-1 text-slate-300 hover:text-white rounded-lg hover:bg-slate-700 transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
            
            {/* Primary Action Buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-all flex items-center space-x-1.5 shadow-2xs active:scale-95 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isDownloading ? "Generating PDF..." : "Download Signed PDF"}</span>
              </button>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-900 hover:bg-slate-100 transition-colors flex items-center space-x-1.5 shadow-2xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                title="Close Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Printable Document Scrollable Viewer Viewport */}
          <div ref={containerRef} className="flex-1 overflow-auto bg-slate-200/90 p-3 sm:p-6 flex justify-center items-start print:bg-white print:p-0 print:overflow-visible">
            <div
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: "top center",
                transition: "transform 0.15s ease-out",
                marginBottom: `${Math.max(0, (zoomScale - 1) * 1150)}px`
              }}
              className="print:transform-none print:m-0"
            >
              {/* Authentic A4 Contract Sheet */}
              <div 
                ref={documentRef} 
                className="w-[794px] bg-white text-slate-900 text-xs font-sans shadow-2xl border border-slate-300 p-7 sm:p-8 rounded-sm print:shadow-none print:border-none print:m-0 print:p-4 print:w-full"
              >
                
                {/* Header Banner with Client Brand Logo */}
                <div className="flex items-center justify-between pb-3 border-b-2 border-slate-900 gap-4">
                  <div className="flex items-center space-x-3.5">
                    <img
                      src="/brandLogo.png"
                      alt="NIRT Solar Logo"
                      crossOrigin="anonymous"
                      className="h-16 w-auto object-contain shrink-0"
                    />
                    <div>
                      <h1 className="text-lg sm:text-xl font-black text-slate-950 tracking-wide uppercase leading-tight">
                        {NIRT_COMPANY.legalName}
                      </h1>
                      <p className="text-xs font-semibold text-slate-600 italic">
                        Your Trusted Partner in Clean Energy Solutions
                      </p>
                      <p className="text-[11px] text-slate-600 font-medium leading-tight mt-0.5">
                        104/7, 1ST Floor, SPC Bhawan, Manivannan Street, Opposite New Bus Stand, Salem - 636 004
                      </p>
                    </div>
                  </div>

                  {/* Clean Contact Info with Lucide Icons (Zero Emojis) - Left-aligned */}
                  <div className="text-left text-[10px] text-slate-700 font-mono space-y-1 shrink-0 pl-4 border-l border-slate-200">
                    <div className="flex items-center justify-start gap-2 text-left">
                      <Phone className="w-3 h-3 text-slate-600 shrink-0" />
                      <span className="text-left">0427-4056464</span>
                    </div>
                    <div className="flex items-center justify-start gap-2 text-left">
                      <Smartphone className="w-3 h-3 text-slate-600 shrink-0" />
                      <span className="text-left">+91 96550 46464</span>
                    </div>
                    <div className="flex items-center justify-start gap-2 text-left">
                      <Globe className="w-3 h-3 text-slate-600 shrink-0" />
                      <span className="text-left">www.nirt.net</span>
                    </div>
                    <div className="flex items-center justify-start gap-2 text-left">
                      <Mail className="w-3 h-3 text-slate-600 shrink-0" />
                      <span className="text-left">sales@nirt.net</span>
                    </div>
                  </div>
                </div>

                {/* Document Title - Clean, No BG, No Border per User Request */}
                <div className="text-center my-3">
                  <h2 className="text-sm sm:text-base font-black text-slate-950 uppercase tracking-wider">
                    Rooftop Solar Project – Order Closing Form
                  </h2>
                </div>

                {/* Customer & EB Information Table */}
                <div className="border border-slate-400 text-xs">
                  <div className="grid grid-cols-4 border-b border-slate-300">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300 col-span-1">Customer Name</div>
                    <div className="p-2 col-span-3 font-semibold uppercase">{customerName}</div>
                  </div>

                  <div className="grid grid-cols-4 border-b border-slate-300">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300 col-span-1">Name in EB Service</div>
                    <div className="p-2 col-span-3 font-semibold text-slate-800">{nameInEb}</div>
                  </div>

                  <div className="grid grid-cols-4 border-b border-slate-300">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Mobile Number</div>
                    <div className="p-2 border-r border-slate-300 font-mono">{phone}</div>
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Alternate Mobile Number</div>
                    <div className="p-2 font-mono">{altPhone}</div>
                  </div>

                  <div className="grid grid-cols-6 border-b border-slate-300">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">EB Service No.</div>
                    <div className="p-2 border-r border-slate-300 font-mono font-bold col-span-2">{ebNo}</div>
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Sanctioned Load</div>
                    <div className="p-2 border-r border-slate-300 font-mono">{sanctionedLoad} kW</div>
                    <div className="p-2 flex items-center gap-1.5 font-semibold">
                      <CheckSquare className="w-3.5 h-3.5 text-slate-900" />
                      <span>{is3Phase ? "3 Phase" : "1 Phase"}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 border-b border-slate-300">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Email ID</div>
                    <div className="p-2 col-span-3 font-mono">{email}</div>
                  </div>

                  <div className="grid grid-cols-6 border-b border-slate-300">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Date of Order</div>
                    <div className="p-2 border-r border-slate-300 font-mono">{todayStr}</div>
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Order Type</div>
                    <div className="p-2 border-r border-slate-300 font-semibold">{orderType}</div>
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Order Category</div>
                    <div className="p-2 font-semibold">{orderCategory}</div>
                  </div>

                  <div className="grid grid-cols-4">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Address for Material Dispatch</div>
                    <div className="p-2 col-span-3 leading-relaxed">{address}</div>
                  </div>
                </div>

                {/* Technical Order Details Table */}
                <div className="mt-3 border border-slate-400 text-xs">
                  <div className="bg-slate-100 p-1.5 font-bold uppercase tracking-wider border-b border-slate-300 text-[11px]">
                    Order Details & Rooftop Specifications
                  </div>

                  <div className="grid grid-cols-6 border-b border-slate-300 text-center">
                    <div className="p-1.5 font-bold bg-slate-50 border-r border-slate-300">Plant Capacity</div>
                    <div className="p-1.5 font-bold bg-slate-50 border-r border-slate-300">Panel Capacity</div>
                    <div className="p-1.5 font-bold bg-slate-50 border-r border-slate-300">DCR Status</div>
                    <div className="p-1.5 font-bold bg-slate-50 border-r border-slate-300">Inverter Capacity</div>
                    <div className="p-1.5 font-bold bg-slate-50 border-r border-slate-300">Phase</div>
                    <div className="p-1.5 font-bold bg-slate-50">Structure Height</div>
                  </div>

                  <div className="grid grid-cols-6 border-b border-slate-300 text-center font-mono">
                    <div className="p-2 border-r border-slate-300 font-bold text-slate-900">{numKw} kW</div>
                    <div className="p-2 border-r border-slate-300">550Wp TopCon</div>
                    <div className="p-2 border-r border-slate-300 font-sans font-semibold text-emerald-700">
                      {isDcr ? "DCR Approved" : "Non-DCR"}
                    </div>
                    <div className="p-2 border-r border-slate-300">{numKw} kW On-Grid</div>
                    <div className="p-2 border-r border-slate-300 font-sans">{is3Phase ? "3 Phase" : "1 Phase"}</div>
                    <div className="p-2 font-sans font-semibold">
                      {isElevated ? "Elevated (F.L 8' / B.L 10')" : "Normal (F.L 2' / B.L 4')"}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 border-b border-slate-300">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Building Details</div>
                    <div className="p-2 border-r border-slate-300">
                      <span className="font-bold text-slate-600">Floors:</span> {floors}
                    </div>
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Shadow-Free Area</div>
                    <div className="p-2 font-mono">{dimensions}</div>
                  </div>

                  <div className="grid grid-cols-4 border-b border-slate-300">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Grid Connectivity</div>
                    <div className="p-2 font-semibold text-slate-800 border-r border-slate-300">
                      {gridConnectionType} {isCommercial ? "(Commercial)" : "(Domestic Solar)"}
                    </div>
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">CEIG Safety Gate</div>
                    <div className="p-2 font-semibold">
                      {isAbove10Kw ? (
                        <span className="text-blue-700 font-bold">Mandatory CEIG Clearance (&gt;10 kW)</span>
                      ) : (
                        <span className="text-slate-600 font-normal">Exempt (&le;10 kW standard)</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-4">
                    <div className="p-2 font-bold bg-slate-50 border-r border-slate-300">Specific Requirements</div>
                    <div className="p-2 col-span-3 text-slate-600 italic">
                      {data.remarks || `Walkable elevated structure with staircase access; TANGEDCO ${gridConnectionType} synchronization.`}
                    </div>
                  </div>
                </div>

                {/* The 11-Point Tamil Declaration with Precision Number Alignment */}
                <div className="mt-3 border border-slate-400 p-3 bg-slate-50/30 text-[11px] leading-relaxed">
                  <h4 className="font-bold text-slate-950 text-center border-b border-slate-300 pb-1.5 uppercase tracking-wide">
                    வாடிக்கையாளர் உறுதிமொழி (CUSTOMER DECLARATION)
                  </h4>
                  <div className="mt-2 space-y-1.5 text-slate-800">
                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">1.</span>
                      <span className="flex-1">மேலே குறிப்பிடப்பட்ட தகவல்களை நான் முழுமையாக பரிசீலனை செய்து உறுதி செய்கிறேன்.</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">2.</span>
                      <div className="flex-1">
                        <div>இந்த திட்டத்திற்கான கட்டணத்தை ஒப்புக்கொள்ளப்பட்ட தவணைகளில் செலுத்த வேண்டும் என்பதை நான் புரிந்து கொண்டு ஏற்கிறேன்:</div>
                        <div className="pl-4 font-semibold text-slate-900 mt-0.5 space-y-0.5">
                          <div>a. முதலாவது முன்பணம் (Negotiated Advance / 40% - 80%)</div>
                          <div>b. மீதமுள்ள தவணைத் தொகை (Installation & Net-Meter Sync)</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">3.</span>
                      <span className="flex-1 font-bold text-slate-950">ஒப்புக்கொள்ளப்பட்ட முன்பணத் தொகை (Negotiated Advance / Cheque) பெறப்பட்ட பிறகே மெட்டீரியல் (material) அனுப்பப்படும் என்பதை நான் ஒப்புக்கொள்கிறேன்.</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">4.</span>
                      <span className="flex-1">பெர்ஃபார்மன்ஸ் (Performance) வாரண்ட்டி (உத்தரவாதம்) 25 வருடங்கள் வரை என்பதையும்</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">5.</span>
                      <span className="flex-1">பேனல் வாரண்ட்டி (உத்தரவாதம்) 12 வருடங்கள் என்பதையும்</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">6.</span>
                      <span className="flex-1">இன்வெர்ட்டர் வாரண்ட்டி (உத்தரவாதம்) 10 வருடங்கள் வரை என்பதையும்</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">7.</span>
                      <span className="flex-1">இன்ஸ்டாலேஷன் வாரண்ட்டி (உத்தரவாதம்) 1 வருடம் என்பதையும்</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">8.</span>
                      <span className="flex-1">குறிப்பிட்டுள்ள விலைப்பட்டியல் ஆனது மானியத்தொகை இல்லாமல் என்பதையும்</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">9.</span>
                      <span className="flex-1">{gridConnectionType} கட்டணங்கள் தனி என்பதையும்,</span>
                    </div>

                    {isAbove10Kw && (
                      <div className="flex items-start gap-2 bg-blue-50/70 p-2 rounded border border-blue-200 text-blue-950 font-medium my-1">
                        <span className="font-bold text-blue-700 w-5 shrink-0 text-right">★</span>
                        <span className="flex-1">
                          <strong>CEIG பாதுகாப்பு சான்றிதழ் (&gt;10 kW):</strong> 10 kW-க்கு மேற்பட்ட அனைத்து திட்டங்களுக்கும் தலைமை மின் ஆய்வாளர் (CEIG) பாதுகாப்பு சான்றிதழ் பெறுவது கட்டாயமாகும். NIRT நிறுவனம் இதற்கான ஆவணங்களை சமர்ப்பித்து அனுமதி பெற்றுத்தரும்; ஆனால் அரசு ஆய்வுக் கட்டணங்கள் (Statutory Inspection Fees) வாடிக்கையாளரின் நேரடி பொறுப்பாகும்.
                        </span>
                      </div>
                    )}

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">10.</span>
                      <span className="flex-1">சிவில் பணிகள் (ஏதேனும் கட்டுமானப் பணி) இருப்பின், அதனை வாடிக்கையாளரே செய்து கொள்ளவேண்டும் (அ) இதற்கான செலவுகள் வாடிக்கையாளரின் பொறுப்பாகும் என்பதையும்</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-950 w-5 shrink-0 text-right">11.</span>
                      <span className="flex-1">மேலும், விற்பனைப் பிரதிநிதி எனக்கு விளக்கிய விதிமுறைகள் மற்றும் நிபந்தனைகளை நான் முழுமையாக புரிந்து கொண்டுள்ளேன் என்பதையும், என் சூரிய சக்தி திட்டத்தை செயல்படுத்த ஒப்புதல் அளிக்கிறேன் என்பதையும் உறுதி செய்கிறேன்.</span>
                    </div>
                  </div>
                </div>

                {/* Sign-offs Block with Stamped Digital Signature */}
                <div className="mt-4 pt-3 border-t-2 border-slate-900 grid grid-cols-2 gap-8 text-xs font-semibold">
                  <div className="space-y-4">
                    <div>Date : <span className="font-mono">{todayStr}</span></div>
                    <div className="border-t border-dashed border-slate-400 pt-1">
                      <div>Client Signature:</div>
                      {signatureDataUrl ? (
                        <div className="h-12 flex items-center pt-1">
                          <img
                            src={signatureDataUrl}
                            alt="Client Digital Signature"
                            crossOrigin="anonymous"
                            className="h-10 object-contain filter contrast-125"
                          />
                        </div>
                      ) : (
                        <div className="h-10 text-slate-400 italic flex items-center">
                          (Awaiting client digital signature)
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4 text-right">
                    <div>Order Closed by : <span className="font-mono text-slate-800">{data.salesPerson || "M. Saravanan (Sales Lead)"}</span></div>
                    <div className="border-t border-dashed border-slate-400 pt-1">
                      <div>Signature of Sales Person :</div>
                      <div className="h-10 text-slate-400 italic flex items-center justify-end font-mono">
                        NIRT Authorized EPC
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </Portal>
  );
}
