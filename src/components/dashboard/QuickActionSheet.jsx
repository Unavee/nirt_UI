"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useRole } from "@/context/RoleContext";
import { 
  X, 
  CheckCircle2, 
  Upload, 
  Camera, 
  ShieldAlert, 
  FileText, 
  Check, 
  ArrowRight,
  AlertCircle,
  FileCheck,
  AlertTriangle,
  Flame,
  ArrowUpRight,
  PenTool,
  RotateCcw,
  Download,
  Layers,
  CreditCard,
  Zap,
  Landmark,
  Building2,
  ShieldCheck,
  Database
} from "lucide-react";
import OrderClosingFormModal from "@/components/OrderClosingFormModal";
import CommercialProposalModal from "@/components/CommercialProposalModal";

// Sub-Pipeline 5-Step Customer KYC Document Gates
const REGISTRATION_DOC_STEPS = [
  {
    id: "aadhaarDoc",
    numField: "aadhaarNo",
    title: "1. Aadhaar Card Copy",
    shortLabel: "Aadhaar",
    description: "Front & Back copy (UIDAI address proof for PM Surya Ghar portal)",
    placeholder: "Enter 12-digit Aadhaar / Masked VID (e.g. 9812-4402-8819)",
    icon: ShieldCheck,
    accept: ".pdf,.png,.jpg,.jpeg"
  },
  {
    id: "panDoc",
    numField: "panNo",
    title: "2. PAN Card Copy",
    shortLabel: "PAN Card",
    description: "Customer PAN copy (Mandatory for TANGEDCO & financial KYC)",
    placeholder: "Enter 10-character PAN (e.g. ABCDE1234F)",
    icon: CreditCard,
    accept: ".pdf,.png,.jpg,.jpeg"
  },
  {
    id: "ebCardDoc",
    numField: "ebConsumerNo",
    title: "3. TANGEDCO EB White Card / Latest Bill",
    shortLabel: "EB Card",
    description: "Electricity meter connection card matching customer name & service #",
    placeholder: "Enter TANGEDCO Consumer # (e.g. 04-201-005-1842)",
    icon: Zap,
    accept: ".pdf,.png,.jpg,.jpeg"
  },
  {
    id: "bankPassbookDoc",
    numField: "bankAccountNo",
    title: "4. Bank Passbook / Cancelled Cheque",
    shortLabel: "Passbook",
    description: "Bank account copy for Central PM Surya Ghar DBT Subsidy Credit",
    placeholder: "Enter Bank A/C No. & IFSC (e.g. SBIN0001234 / 88910023)",
    icon: Landmark,
    accept: ".pdf,.png,.jpg,.jpeg"
  },
  {
    id: "propertyProofDoc",
    numField: "propertyTaxId",
    title: "5. Property Title / Property Tax Receipt",
    shortLabel: "Property",
    description: "Latest local body property tax or patta proving rooftop ownership",
    placeholder: "Enter Tax Assessment / Receipt # (e.g. TAX-SLM-2026-881)",
    icon: Building2,
    accept: ".pdf,.png,.jpg,.jpeg"
  }
];

export function QuickActionSheet({
  isOpen,
  onClose,
  defaultAction = null,
  project = null,
  stage = null,
  onStepComplete = null,
  onStageComplete = null
}) {
  const { activeRole, addAuditEntry } = useRole();
  const [selectedAction, setSelectedAction] = useState(defaultAction || activeRole.operationalActions?.[0]);
  const [formData, setFormData] = useState({});
  const [selectedFileName, setSelectedFileName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
  const [isCommercialProposalOpen, setIsCommercialProposalOpen] = useState(false);
  const fileInputRef = useRef(null);
  const modalRef = useRef(null);

  // Auto-detect Commercial project vs Domestic
  const isCommercialProject = Boolean(
    project?.leadCategory === "Commercial" || 
    project?.category === "Commercial" || 
    parseFloat(project?.capacity || formData?.capacity || 0) >= 20 || 
    formData?.orderCategory === "Commercial"
  );

  // Digital Signature Pad state for On-Site Order Closing
  const stageCanvasRef = useRef(null);
  const [isStageDrawing, setIsStageDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState(null);

  // Customer Document Locker Sub-Pipeline State (Stage 2: Registration / Step 08)
  const [docFiles, setDocFiles] = useState({});
  const [docNumbers, setDocNumbers] = useState({});
  const [docVersions, setDocVersions] = useState({});
  const [isLongTermRetention, setIsLongTermRetention] = useState(
    project?.leadCategory === "Commercial" || project?.category === "Commercial" || false
  );

  const handleDocFileUpload = (docId, file) => {
    if (!file) return;
    const isReplaced = Boolean(docFiles[docId]);
    setDocVersions(prev => ({ ...prev, [docId]: (prev[docId] || 1) + (isReplaced ? 1 : 0) }));
    setDocFiles(prev => ({ ...prev, [docId]: file }));
    setFormData(prev => ({ ...prev, [docId]: file.name }));
    if (errorMessage) setErrorMessage("");
    if (isReplaced && addAuditEntry) {
      addAuditEntry({
        action: "DOCUMENT_REUPLOADED",
        details: `Replaced ${docFiles[docId]?.name} with ${file.name} for ${docId}`,
        timestamp: new Date().toISOString(),
        actor: activeRole?.name || "Liaison Officer"
      });
    }
  };

  const handleDocNumberChange = (docNumField, value) => {
    setDocNumbers(prev => ({ ...prev, [docNumField]: value }));
    setFormData(prev => ({ ...prev, [docNumField]: value }));
  };

  const getStageCoordinates = (e) => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startStageDrawing = (e) => {
    e.preventDefault();
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { x, y } = getStageCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsStageDrawing(true);
  };

  const drawStage = (e) => {
    e.preventDefault();
    if (!isStageDrawing) return;
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { x, y } = getStageCoordinates(e);
    ctx.lineTo(x, y);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    setHasSignature(true);
  };

  const stopStageDrawing = () => {
    if (!isStageDrawing) return;
    setIsStageDrawing(false);
    const canvas = stageCanvasRef.current;
    if (canvas) {
      const url = canvas.toDataURL("image/png");
      setSignatureDataUrl(url);
      setFormData(prev => ({ ...prev, clientSignature: url }));
    }
  };

  const clearStageSignature = () => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    setSignatureDataUrl(null);
    setFormData(prev => ({ ...prev, clientSignature: null }));
  };

  useEffect(() => {
    if (!isOpen) return;

    if (stage || defaultAction) {
      setSelectedAction(defaultAction || activeRole.operationalActions?.[0]);
      // Pre-fill initial project data if provided
      const initial = {};
      if (project) {
        initial.projectId = project.id;
        initial.customerName = project.client || project.customerName || "";
        initial.clientName = project.client || project.customerName || "";
        const numericKw = String(project.capacity || "").replace(/[^0-9.]/g, "");
        initial.proposedCapacity = numericKw;
        initial.preferredCapacity = numericKw;
        initial.finalCapacity = numericKw;
        initial.suggestedSystemSize = numericKw;
        initial.interestedCapacity = numericKw;
        initial.districtCircle = project.district || "";
        initial.location = project.district || "";
        initial.siteAddress = project.district ? `${project.district} District Rooftop Site` : "";
        if (project.valueNumeric) {
          initial.finalAgreedAmount = project.valueNumeric;
          initial.estimatedCost = project.valueNumeric;
          initial.advanceAmountReceived = Math.round(project.valueNumeric * 0.5);
          initial.partialPaymentReceived = Math.round(project.valueNumeric * 0.5);
          initial.pendingAmount = Math.round(project.valueNumeric * 0.1);
        }

        // Pre-fill Execution Pipeline stage fields if present on project
        if (project.ebApplicationNumber) initial.ebApplicationNumber = project.ebApplicationNumber;
        if (project.submissionDate) initial.submissionDate = project.submissionDate;
        if (project.requiredDocumentsUploaded) initial.requiredDocumentsUploaded = project.requiredDocumentsUploaded;
        if (project.inspectionDate) initial.inspectionDate = project.inspectionDate;
        if (project.inspectorDetails) initial.inspectorDetails = project.inspectorDetails;
        if (project.pendingCorrections) initial.pendingCorrections = project.pendingCorrections;
        if (project.netMeterInstalled) initial.netMeterInstalled = project.netMeterInstalled;
        if (project.netMeterSerial) initial.netMeterSerial = project.netMeterSerial;
        if (project.activationDate) initial.activationDate = project.activationDate;
        if (project.initialGenerationReading) initial.initialGenerationReading = project.initialGenerationReading;
        if (project.customerTrainingCompleted) initial.customerTrainingCompleted = project.customerTrainingCompleted;

        // Pre-fill existing KYC document status if available from project
        const initialDocs = {};
        const initialNumbers = {
          ebConsumerNo: project.consumerNumber || project.ebNumber || project.ebConsumerNo || "",
          aadhaarNo: project.aadhaarNo || "",
          panNo: project.panNo || "",
          bankAccountNo: project.bankAccountNo || "",
          propertyTaxId: project.propertyTaxId || ""
        };
        if (Array.isArray(project.documents)) {
          project.documents.forEach(doc => {
            const lower = (doc.name || "").toLowerCase();
            if (lower.includes("aadhaar")) initialDocs.aadhaarDoc = { name: `${doc.name}.pdf`, preVerified: doc.status === "Verified" };
            if (lower.includes("pan")) initialDocs.panDoc = { name: `${doc.name}.pdf`, preVerified: doc.status === "Verified" };
            if (lower.includes("bill") || lower.includes("eb")) initialDocs.ebCardDoc = { name: `${doc.name}.pdf`, preVerified: doc.status === "Verified" };
            if (lower.includes("tax") || lower.includes("property")) initialDocs.propertyProofDoc = { name: `${doc.name}.pdf`, preVerified: doc.status === "Verified" };
            if (lower.includes("bank") || lower.includes("cheque") || lower.includes("passbook")) initialDocs.bankPassbookDoc = { name: `${doc.name}.pdf`, preVerified: doc.status === "Verified" };
          });
        }
        setDocFiles(initialDocs);
        setDocNumbers(initialNumbers);
      }
      setFormData(initial);
      setSelectedFileName("");
      setErrorMessage("");
    } else if (activeRole.operationalActions?.[0]) {
      setSelectedAction(activeRole.operationalActions[0]);
    }
  }, [stage, defaultAction, activeRole, project, isOpen]);

  // Dialog accessibility: Escape to close, focus containment and scroll lock.
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
        return;
      }

      if (event.key !== "Tab" || !modalRef.current) return;
      const focusable = modalRef.current.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      const firstInput = modalRef.current?.querySelector("input:not([type=hidden]), select, textarea, button");
      firstInput?.focus();
    }, 30);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrorMessage("");
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFileName(file.name);
      handleInputChange("uploadedDocName", file.name);
    }
  };

  // Full 20-Step Inputs Model with enriched Step 01, Step 02, and Step 05
  function getRequiredFields(stepRaw) {
    const step = String(stepRaw || "").padStart(2, "0");
    switch (step) {
      // -------------------------------------------------------------
      // PIPELINE 1: SALES & FEASIBILITY (Steps 01 - 06)
      // -------------------------------------------------------------
      case "01":
        return [
          { id: "customerName", label: "Customer Full Name", type: "text", placeholder: "" },
          { id: "phone", label: "Primary Phone Number", type: "tel", placeholder: "" },
          { id: "address", label: "Site Address / Village", type: "text", placeholder: "" },
          { id: "circle", label: "Electricity Circle / District", type: "text", placeholder: "" },
          { id: "ebNumber", label: "TANGEDCO EB Consumer #", type: "text", placeholder: "" },
          { id: "leadSource", label: "Where Lead Came From (Acquisition Channel)", type: "select", options: [
            "WhatsApp Campaign",
            "Customer Reference",
            "Direct Walk-in",
            "Electrical Contractor",
            "Digital / Social Media",
            "Local Print / Newspaper Ad",
            "Expo / Trade Fair",
            "Custom / Other Source"
          ]},
          { id: "customLeadSource", label: "Custom Lead Source Name", type: "text", placeholder: "", isCustomSource: true },
          { id: "leadSourceDetails", label: "Source Details / Referrer Name", type: "text", placeholder: "" }
        ];

      case "02":
        return [
          { id: "qualificationStatus", label: "Lead Qualification Status (BFRD §6)", type: "select", options: [
            "New",
            "Contacted",
            "Qualified",
            "Site Survey Required",
            "Not Qualified",
            "Not Feasible (technical)",
            "Lost",
            "Converted"
          ]},
          { id: "sanctionedLoad", label: "Sanctioned Load (kW)", type: "number", placeholder: "e.g. 5" },
          { id: "monthlyUnits", label: "Monthly Consumption (Units / kWh)", type: "number", placeholder: "e.g. 480" },
          { id: "roofType", label: "Roof Type", type: "select", options: [
            "RCC Concrete Flat Roof",
            "Industrial Metal Shed",
            "Tiled Roof",
            "Ground Mount / Farm",
            "Elevated Superstructure"
          ]},
          { id: "viability", label: "Viability Classification", type: "select", options: [
            "Cat A: Prime Viable (>4kW)",
            "Cat B: Standard Viable (2-3kW)",
            "Cat C: Budget Viable (1-2kW)",
            "Cat D: Dropped / Unqualified"
          ]},
          { id: "dropReason", label: "Mandatory Reason for Loss / Rejection (BFRD §6)", type: "select", options: [
            "Not Applicable (Lead Active/Qualified)",
            "Lead rejected",
            "Customer not interested",
            "Price issue",
            "Technical issue",
            "Competitor selected",
            "Customer postponed",
            "Other reason"
          ]},
          { id: "dropRemarks", label: "Mandatory Reason Details & Field Notes (BFRD §6)", type: "text", placeholder: "e.g. Price too high for customer / Chose competitor offering cheap panel / Weak roof structure." }
        ];

      case "03":
        return [
          { id: "nameInEbService", label: "Name in EB Service (As in TANGEDCO Card)", type: "text", placeholder: "e.g. K. Sengottaiyan (if different from customer)" },
          { id: "ebNumber", label: "TANGEDCO EB Consumer Service #", type: "text", placeholder: "e.g. 04-201-005-1842" },
          { id: "sanctionedLoad", label: "Sanctioned Load (kW)", type: "number", placeholder: "e.g. 5.0" },
          { id: "supplyPhase", label: "Existing Electrical Phase", type: "select", options: [
            "Single-Phase LT (230V)",
            "Three-Phase LT (415V)",
            "High Tension HT (11kV / 22kV)"
          ]},
          { id: "structureHeight", label: "Structure Specification", type: "select", options: [
            "Normal Roof GI Structure (Front Leg 2' / Back Leg 4')",
            "Walkable Elevated Superstructure (Front Leg 8' / Back Leg 10')",
            "Industrial Metal Sheet (Trapezoidal Clamps)",
            "Tiled Roof (Custom Hook Mounting)"
          ]},
          { id: "noOfFloors", label: "Number of Floors (Building Height)", type: "number", placeholder: "e.g. 2" },
          { id: "dimensions", label: "Shadow-Free Area: Length × Width (sq.ft)", type: "text", placeholder: "e.g. 35ft × 20ft (700 sq.ft)" },
          { id: "orderType", label: "Order Payment Mode", type: "select", options: [
            "Self-Payment (Direct Bank Transfer)",
            "Bank Solar Loan / EMI (Financed)"
          ]},
          { id: "dcrPreference", label: "Module Sourcing Compliance", type: "select", options: [
            "DCR Approved (PM Surya Ghar Subsidy)",
            "Non-DCR (Commercial / Non-Subsidy)"
          ]},
          { id: "suggestedSystemSize", label: "Recommended System Size (kW)", type: "number", placeholder: "e.g. 5.0" }
        ];

      case "04":
        return [
          { id: "kwSizing", label: "Proposed System Capacity (kW)", type: "number", placeholder: "e.g. 10.0" },
          { id: "inverterModel", label: "Inverter OEM & Model", type: "text", placeholder: "e.g. Sungrow SG10RT 10kW Three-Phase" },
          { id: "strings", label: "String Configuration", type: "text", placeholder: "e.g. 2 Strings × 10 Modules (550Wp TopCon)" }
        ];

      case "05":
        return [
          { id: "proposedKw", label: "Proposed Solar System Capacity (kW)", type: "number", placeholder: "e.g. 5.0" },
          { id: "moduleSelection", label: "Solar Module Selection & Quantity", type: "text", placeholder: "e.g. 10x 550Wp Mono PERC TopCon = 5.5 kWp DC" },
          { id: "inverterSelection", label: "Inverter OEM & Capacity", type: "text", placeholder: "e.g. 5kW Single-Phase Hybrid On-Grid" },
          { id: "structureType", label: "Mounting Structure Specification", type: "select", options: [
            "Standard Hot-Dip Galvanized (HDG) Roof Mount",
            "Elevated Superstructure (>7ft clearance)",
            "Industrial Metal Shed Sheet Clamps",
            "Ground Poured Concrete Piers"
          ]},
          { id: "bomPricing", label: "Gross Equipment BOM Price (₹ Excl. GST)", type: "number", placeholder: "e.g. 240000" },
          { id: "gstRate", label: "Applicable Solar EPC GST Scheme", type: "select", options: [
            "13.8% Composite Solar Scheme (70% Goods @12% + 30% Service @18%)",
            "18% Standard Commercial GST",
            "12% Equipment GST"
          ]},
          { id: "discount", label: "Authorized Commercial Discount (%)", type: "number", placeholder: "e.g. 3.0 (Discounts > 5% require MD sign-off)" },
          { id: "totalQuotedValue", label: "Net Customer Payable Contract Value (₹)", type: "number", placeholder: "e.g. 264926" },
          { id: "estimatedSubsidy", label: "Estimated PM Surya Ghar DBT Subsidy (₹)", type: "select", options: [
            "₹78,000 Central DBT Benefit (3kW and above)",
            "₹60,000 Central DBT Benefit (2kW system)",
            "₹30,000 Central DBT Benefit (1kW system)",
            "₹0.00 Commercial LT / HT Non-Subsidy"
          ]},
          { id: "terms", label: "Commercial Milestone Payment Terms", type: "select", options: [
            "Flexible: 40% - 50% Negotiated Advance + 40% Material + 10% Net-Meter",
            "Standard 80% Advance + 10% On Install + 10% Net-Meter",
            "Commercial 70/20/10 with Custom Bank Guarantee",
            "Special Institutional Split Payment"
          ]},
          { id: "validityDays", label: "Quotation Price Validity", type: "select", options: [
            "15 Days (Recommended for commodity module pricing)",
            "30 Days Standard Quotation"
          ]}
        ];

      case "06":
        return [
          { id: "paymentMode", label: "Selected Payment Mode", type: "select", options: [
            "NEFT / RTGS Bank Transfer",
            "Digital UPI / Net Banking",
            "Account Payee Cheque"
          ]},
          { id: "targetDate", label: "Target Installation Date", type: "date" },
          { id: "projectId", label: "Generated Project ID", type: "text", placeholder: "e.g. NIRT-2610-0046" }
        ];

      // -------------------------------------------------------------
      // PIPELINE 2: ADVANCE & APPROVALS (Steps 07 - 10)
      // -------------------------------------------------------------
      case "07":
        return [
          { id: "bankUtr", label: "Bank UTR / Cheque Reference #", type: "text", placeholder: "e.g. ICIC26110599182 / CHQ-00291" },
          { id: "amountPaid", label: "Negotiated Advance Amount (₹)", type: "number", placeholder: "e.g. 200000 (Flexible 40% - 80%)" },
          { id: "advanceBracket", label: "Negotiated Advance Terms", type: "select", options: [
            "50% Advance (Updated Company Policy Standard)",
            "40% Advance Negotiated + Cheque Assurance",
            "80% Upfront Full Advance",
            "Custom Agreed Partial Advance"
          ]},
          { id: "paymentDate", label: "Bank Credit / Cheque Date", type: "date" },
          { id: "paymentMode", label: "Payment Clearance Mode", type: "select", options: [
            "Bank NEFT / RTGS",
            "Digital UPI / QR",
            "Account Payee Cheque Clearance",
            "Advance Cheque in Safe Custody"
          ]}
        ];

      case "08":
        return [
          { id: "aadhaarNo", label: "Customer Aadhaar Number (12 Digits)", type: "text", placeholder: "e.g. 9812-4402-8819" },
          { id: "consumerNo", label: "TANGEDCO EB Consumer #", type: "text", placeholder: "e.g. 04-123-004-981" },
          { id: "panNo", label: "Customer PAN Number", type: "text", placeholder: "e.g. ABCDE1234F" },
          { id: "taxReceiptId", label: "Property Tax Receipt / Assessment ID", type: "text", placeholder: "e.g. TAX-SLM-2026-881" }
        ];

      case "09":
        return [
          { id: "portalAppId", label: "TANGEDCO Form 1 Portal Application ID", type: "text", placeholder: "e.g. TANGEDCO-2026-APP-4401" },
          { id: "submissionDate", label: "Portal Online Submission Date", type: "date" },
          { id: "sectionOffice", label: "DISCOM Distribution Section Office", type: "text", placeholder: "e.g. Salem West Section Office" }
        ];

      case "10":
        return [
          { id: "sanctionRefNo", label: "Technical Feasibility Sanction Ref #", type: "text", placeholder: "e.g. TNEB/SE/FEAS/2026/8910" },
          { id: "sanctionedKw", label: "Sanctioned Solar Capacity (kW)", type: "number", placeholder: "e.g. 10" },
          { id: "sanctionDate", label: "Sanction Issue Date", type: "date" }
        ];

      // -------------------------------------------------------------
      // PIPELINE 3: PROCUREMENT & STORES (Steps 11 - 13)
      // -------------------------------------------------------------
      case "11":
        return [
          { id: "poNumber", label: "Purchase Order (PO) Number", type: "text", placeholder: "e.g. NIRT-PO-2026-088" },
          { id: "vendorName", label: "Tier-1 Vendor / Manufacturer Name", type: "text", placeholder: "e.g. Waaree / Vikram Solar / Sungrow" },
          { id: "moduleInvSpecs", label: "Module & Inverter Technical Specs", type: "text", placeholder: "e.g. 18x 550Wp Mono PERC TopCon + 10kW Inverter" }
        ];

      case "12":
        return [
          { id: "grnNumber", label: "Goods Receipt Note (GRN) #", type: "text", placeholder: "e.g. GRN-2026-0419" },
          { id: "serialNumbers", label: "Module Barcodes & Inverter Serial Numbers", type: "text", placeholder: "e.g. MOD-8891001 to MOD-8891018, INV-SG-991" },
          { id: "qcStatus", label: "Warehouse QC Inspection Status", type: "select", options: [
            "QC Passed (All Verified)",
            "QC On Hold (Minor Transit Damage)",
            "QC Rejected"
          ]}
        ];

      case "13":
        return [
          { id: "vehicleNo", label: "Transport Vehicle Registration #", type: "text", placeholder: "e.g. TN 30 AX 4410" },
          { id: "driverPhone", label: "Driver Mobile Phone Number", type: "tel", placeholder: "e.g. 9443100220" },
          { id: "dispatchDate", label: "Site Dispatch Date", type: "date" }
        ];

      // -------------------------------------------------------------
      // PIPELINE 4: EPC SITE EXECUTION (Steps 14 - 17)
      // -------------------------------------------------------------
      case "14":
        return [
          { id: "torqueNm", label: "Structure Bolt Torque Check (Nm)", type: "number", placeholder: "e.g. 45" },
          { id: "tiltAngleDeg", label: "Structure Tilt Angle (Degrees)", type: "number", placeholder: "e.g. 12" },
          { id: "waterproofing", label: "Roof Penetration Waterproofing", type: "select", options: [
            "EPDM Washer + Chemical Sealant Applied",
            "Non-Penetrating Ballast Mounting",
            "Ground Concrete Piers"
          ]}
        ];

      case "15":
        return [
          { id: "earthResistance", label: "Chemical Earth Pit Resistance (< 5.0 Ω)", type: "text", placeholder: "e.g. 1.8 Ohms" },
          { id: "polarity", label: "String DC Polarity Check", type: "select", options: [
            "Verified Correct (+/- Tested)",
            "Reversed (Rewiring Scheduled)"
          ]},
          { id: "vocIsc", label: "Voc & Isc String Output Test", type: "text", placeholder: "e.g. String 1: 420V / 13.2A, String 2: 420V / 13.1A" }
        ];

      case "16":
        return [
          { id: "installationUtr", label: "10% Installation Bank UTR", type: "text", placeholder: "e.g. HDFC2611058820" },
          { id: "amountPaid", label: "Amount Received (10% Milestone ₹)", type: "number", placeholder: "e.g. 48000" },
          { id: "receiptNo", label: "Accounts Receipt Voucher #", type: "text", placeholder: "e.g. RCP-2026-1102" }
        ];

      case "exec_eb_application_submitted":
        return [
          { id: "ebApplicationNumber", label: "EB Application Number", type: "text", placeholder: "e.g. TNEB-NM-2026-4410", required: true },
          { id: "submissionDate", label: "Submission Date", type: "date", required: true },
          {
            id: "requiredDocumentsUploaded",
            label: "Required Documents Uploaded",
            type: "select",
            required: true,
            options: [
              "All Required Documents Uploaded (Form 1, Test Reports, SLD)",
              "Sanction Letter Awaiting Acknowledgment Slip",
              "Discrepancy Clarification Resubmitted"
            ]
          }
        ];

      case "exec_eb_inspection_pending":
        return [
          { id: "inspectionDate", label: "Inspection Date", type: "date", required: true },
          { id: "inspectorDetails", label: "Inspector Details", type: "text", placeholder: "e.g. Er. K. Srinivasan, AE / O&M Salem West", required: true },
          {
            id: "pendingCorrections",
            label: "Pending Corrections",
            type: "select",
            required: true,
            options: [
              "None (Inspection Cleared)",
              "Signage / Caution Tag Rectification Required",
              "Earth Pit Resistance (<5 Ω) Rectification Required",
              "ACDB / DCDB Earthing Lug Fix Required",
              "Other Minor Correction (See Notes)"
            ]
          }
        ];

      case "17":
      case "exec_system_activated":
        return [
          {
            id: "netMeterInstalled",
            label: "Net Meter Installed",
            type: "select",
            required: true,
            options: [
              "Yes - Bi-directional Meter Installed & Sealed",
              "Meter Dropped Awaiting Final Sync",
              "Pending Meter Installation"
            ]
          },
          { id: "activationDate", label: "Activation Date", type: "date", required: true },
          { id: "initialGenerationReading", label: "Initial Generation Reading (kWh)", type: "number", placeholder: "e.g. 14.5", required: true },
          {
            id: "customerTrainingCompleted",
            label: "Customer Training Completed",
            type: "select",
            required: true,
            options: [
              "Yes - Customer Trained on Inverter LCD & Mobile App",
              "Training Session Scheduled",
              "Customer Training Video Handed Over"
            ]
          }
        ];

      // -------------------------------------------------------------
      // PIPELINE 5: CLOSURE & SUBSIDY (Steps 18 - 20)
      // -------------------------------------------------------------
      case "18":
        return [
          { id: "finalUtr", label: "Final 10% Settlement Bank UTR", type: "text", placeholder: "e.g. SBIN2611057710" },
          { id: "receiptNo", label: "Final Tax Invoice #", type: "text", placeholder: "e.g. INV-2026-042" },
          { id: "balanceZero", label: "Customer Outstanding Balance Confirmation", type: "select", options: [
            "Customer Balance = ₹0.00 (Fully Settled)",
            "Pending Commercial Dispute Deduction"
          ]}
        ];

      case "19":
        return [
          { id: "portalClaimRef", label: "National Portal Subsidy Claim Reference #", type: "text", placeholder: "e.g. PMSG-TN-2026-9901" },
          { id: "bankIfsc", label: "Customer DBT Bank IFSC Code", type: "text", placeholder: "e.g. SBIN0001234" }
        ];

      case "20":
        return [
          { id: "subsidyDbtUtr", label: "Central Government DBT Subsidy UTR #", type: "text", placeholder: "e.g. GOV-DBT-2611048821" },
          { id: "sanctionedAmount", label: "Disbursed Subsidy Amount (₹)", type: "number", placeholder: "e.g. 78000" },
          { id: "tripleClosureStatus", label: "Triple Closure Gate Verification", type: "select", options: [
            "All 3 Closures Verified: Technical (17) + Commercial (18) + Subsidy (20)",
            "Pending Verification"
          ]}
        ];

      default:
        return [
          { id: "referenceId", label: "Operational Reference / Doc #", type: "text", placeholder: "e.g. REF-2026-001" },
          { id: "notes", label: "Field Verification Notes", type: "text", placeholder: "e.g. Verified according to standard manual" }
        ];
    }
  }

  // Exact Uploads strictly extracted from Page 1 of NIRT_Solar_Standard_Process.pdf
  function getRequiredUpload(stepRaw) {
    const step = String(stepRaw || "").padStart(2, "0");
    switch (step) {
      case "01": return "Optional Lead Card / Inquiry Document (PDF / JPG)";
      case "02": return "None (Outcome automatically categorized into Cat A-D)";
      case "03": return "4 Mandatory Photos: [1] Roof Area, [2] EB Meter, [3] Main DB, [4] Inverter Wall + Terrace 360° Walkthrough Video";
      case "04": return "Single Line Diagram (SLD) & Roof CAD Layout PDF";
      case "05": return "None (Auto-generates Formal PDF Quotation)";
      case "06": return "Signed Customer Work Order Copy (PDF / Scan)";
      case "07": return "Bank Credit Counterfoil / Receipt Advice Slip";
      case "08": return "KYC Package: Aadhaar Copy, EB Bill, Cancelled Cheque, Property Tax Receipt";
      case "09": return "TANGEDCO DISCOM Online Acknowledgment Receipt PDF";
      case "10": return "Official TANGEDCO Feasibility Sanction Letter PDF";
      case "11": return "Vendor Purchase Order (PO) PDF Copy";
      case "12": return "QC Pass Sheet & Supplier Delivery Challan";
      case "13": return "Stamped Site Delivery Challan / E-Way Bill PDF";
      case "14": return "4 Erection Milestone Photos: Structure Legs, Purlins, Modules, Waterproofing";
      case "15": return "Inverter LCD Display Photo & Chemical Earth Pit Test Report";
      case "16": return "Bank Credit Advice / Slip (10% Installation Milestone)";
      case "exec_eb_application_submitted": return "EB Online Application Acknowledgment PDF";
      case "exec_eb_inspection_pending": return "Official EB Inspection Report / Defect Clearance Slip";
      case "17":
      case "exec_system_activated": return "Joint Commissioning Report (JCR) + Net Meter Photo";
      case "18": return "Final Commercial Tax Invoice & Zero Balance Voucher";
      case "19": return "Combined JCR Report + Installed Bi-Directional Net-Meter Photo";
      case "20": return "Customer Bank Passbook / DBT Credit Statement Proof";
      default: return "Attach Milestone Proof / Document (PDF, Photo)";
    }
  }

  // Progressive Next-Step Workflow helper (Zero-Confusing Step-by-Step advancement)
  function getProgressiveMilestone(stepRaw, viabilityValue, qualificationStatus) {
    const step = String(stepRaw || "").padStart(2, "0");
    const isTerminal = step === "02" && (
      qualificationStatus === "Not Qualified" ||
      qualificationStatus === "Not Feasible (technical)" ||
      qualificationStatus === "Lost" ||
      qualificationStatus === "Lead rejected" ||
      viabilityValue?.includes("Cat D")
    );

    if (isTerminal) {
      return {
        isTerminal: true,
        badge: "Lead Disqualified / Lost (BFRD §6)",
        nextTitle: "Lead Closed & Formally Archived",
        nextDesc: `Lead status is "${qualificationStatus || "Lost"}". It is stopped from proceeding to Step 03 (Site Survey) and archived in the PMO Audit Log.`,
        buttonText: `Confirm & Archive ${qualificationStatus || "Lost"} Lead`
      };
    }

    const NEXT_STAGE_MAP = {
      "01": { code: "Step 02", name: "Lead Qualification (Viability)" },
      "02": { code: "Step 03", name: "Site Survey & Feasibility Audit" },
      "03": { code: "Step 04", name: "System Design & Engineering DPR" },
      "04": { code: "Step 05", name: "Commercial Quotation Sizing" },
      "05": { code: "Step 06", name: "Customer Order Confirmation" },
      "06": { code: "Step 07", name: "80% Advance Receipt Gatekeeper" },
      "07": { code: "Step 08", name: "Document Locker KYC Assembly" },
      "08": { code: "Step 09", name: "TANGEDCO DISCOM Portal Filing" },
      "09": { code: "Step 10", name: "Technical Feasibility Sanction" },
      "10": { code: "Step 11", name: "Vendor PO Issuance" },
      "11": { code: "Step 12", name: "Warehouse QC & Inwarding (GRN)" },
      "12": { code: "Step 13", name: "Material Dispatch to Site" },
      "13": { code: "Step 14", name: "Civil Structure & Module Mounting" },
      "14": { code: "Step 15", name: "Electrical Cabling & Inverter Setup" },
      "15": { code: "Step 16", name: "10% On Installation Receipt" },
      "16": { code: "Step 17", name: "TANGEDCO Net Metering & Sync" },
      "17": { code: "Step 18", name: "10% Final Balance Collection" },
      "18": { code: "Step 19", name: "PM Surya Ghar Subsidy Submission" },
      "19": { code: "Step 20", name: "DBT Subsidy Credit & Formal Closure" },
      "20": { code: "Complete", name: "Triple Project Closure Achieved ✓" }
    };

    const next = NEXT_STAGE_MAP[step] || { code: "Next Gate", name: "Sequential Pipeline Milestone" };

    return {
      isTerminal: false,
      badge: `Progresses to ${next.code}`,
      nextTitle: next.name,
      nextDesc: `Signing this step authorizes handover and immediately unlocks ${next.code} for the responsible department.`,
      buttonText: `Complete Step ${step} & Advance to ${next.code}`
    };
  }

  const currentAction = selectedAction || activeRole.operationalActions?.[0];
  const currentStep = stage?.formStep || stage?.id || currentAction?.step;
  const isSiteVisitStage = stage
    ? (stage.id === "sales_site_visit_completed")
    : (currentStep === 3 || currentStep === "03" || currentStep === "3");
  const isRegistrationStage = stage
    ? (stage.id === "exec_registration" || stage.id === "step_08")
    : (currentStep === "08" || currentStep === 8 || currentStep === "8");
  const uploadedDocsCount = REGISTRATION_DOC_STEPS.filter(doc => Boolean(docFiles[doc.id])).length;
  const fields = stage?.formFields || getRequiredFields(currentStep);
  const uploadRequirement = stage
    ? stage.upload || "None (stage has no document requirement)"
    : getRequiredUpload(currentStep);
  const isNoUploadRequired = !uploadRequirement || uploadRequirement.startsWith("None");
  const isUploadRequired = Boolean(stage?.uploadRequired);
  const isConfirmOnly = Boolean(stage?.confirmOnly);
  const isCatDSelected = currentStep === "02" && (
    formData.qualificationStatus === "Not Qualified" ||
    formData.qualificationStatus === "Not Feasible (technical)" ||
    formData.qualificationStatus === "Lost" ||
    formData.qualificationStatus === "Lead rejected" ||
    formData.viability?.includes("Cat D")
  );

  const milestone = stage
    ? {
        isTerminal: false,
        badge: stage.closed ? "Closed / exit stage" : `Stage ${stage.number} of ${stage.stageTotal || stage.number}`,
        nextTitle: stage.nextStageTitle || (stage.nextStage ? "Next stage unlocked" : "Stage completion"),
        nextDesc: stage.nextStage
          ? `Completing this gate records the evidence and moves the project to ${stage.nextStageTitle || "the next stage"}.`
          : stage.description,
        buttonText: submitted
          ? "Stage Saved"
          : stage.actionLabel || `Complete ${stage.title}`
      }
    : getProgressiveMilestone(currentStep, formData.viability, formData.qualificationStatus);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isRegistrationStage) {
      if (uploadedDocsCount < 5) {
        const missing = REGISTRATION_DOC_STEPS.filter(d => !docFiles[d.id]).map(m => m.shortLabel);
        setErrorMessage(`Registration Sub-Pipeline Incomplete: Please upload all 5 customer documents (${missing.join(", ")}).`);
        return;
      }
    } else if (!isConfirmOnly) {
      // Validate visible fields. Fields marked optional are deliberately skipped.
      for (const rf of fields) {
        if (rf.optional) continue;
        if (rf.id === "customLeadSource" && formData.leadSource !== "Custom / Other Source") continue;
        if (currentStep === "02" && (rf.id === "dropReason" || rf.id === "dropRemarks") && !isCatDSelected) continue;

        if (rf.id === "dropReason" || rf.id === "dropRemarks") {
          if (isCatDSelected && !formData[rf.id]) {
            setErrorMessage(`Please provide: ${rf.label}`);
            return;
          }
        } else if (!formData[rf.id]) {
          setErrorMessage(`Please fill out: ${rf.label}`);
          return;
        }
      }
    }

    if (isUploadRequired && !selectedFileName && !isRegistrationStage) {
      setErrorMessage(`This stage gate requires a document: ${uploadRequirement}`);
      return;
    }

    // Determine audit log description
    let outcomeReason = stage ? `${stage.gateRule} • Verified by ${activeRole.title.split("/")[0].trim()}` : "Initial authorized milestone verification";
    let auditStepTitle = stage
      ? `${stage.pipelineTitle || "Pipeline"} • ${stage.title}`
      : `Step ${currentStep}: ${currentAction?.title}`;
    let newValue = String(formData[fields[0]?.id] || "Submitted");

    if (isRegistrationStage) {
      outcomeReason = `KYC Dossier Verified: 5/5 Documents Uploaded (Aadhaar, PAN, EB Card, Passbook, Property Proof) • Verified by ${activeRole.title.split("/")[0].trim()}`;
      newValue = "5/5 Customer KYC Documents Approved";
    }

    if (isCatDSelected) {
      outcomeReason = `Lead Dropped: ${formData.dropReason} • ${formData.dropRemarks || "Unqualified"}`;
      auditStepTitle = `${stage?.pipelineTitle || "Sales"} • Lead Dropped (Closed)`;
      newValue = "Cat D: Dropped / Pipeline Terminated";
    }

    // Never persist a full Aadhaar/PAN in the audit value.
    if (fields[0]?.id === "aadhaarNo" && newValue) {
      newValue = `XXXX-XXXX-${String(newValue).replace(/\D/g, "").slice(-4)}`;
    }

    addAuditEntry({
      staffName: activeRole.title.split("/")[0].trim(),
      projectId: formData.projectId || project?.id || "NIRT-2610-0045",
      clientName: formData.customerName || formData.clientName || project?.client || "Apex Spinning Mill",
      step: auditStepTitle,
      field: fields[0]?.label || "Operational Record",
      oldValue: isCatDSelected ? "Active Inquiry" : "Pending Creation",
      newValue: newValue,
      reason: outcomeReason
    });

    if (onStageComplete) {
      onStageComplete({
        project,
        stage,
        formData,
        isCatDSelected,
        fileName: selectedFileName
      });
    }

    if (onStepComplete) {
      onStepComplete({
        project,
        step: currentStep,
        stage,
        formData,
        isCatDSelected,
        fileName: selectedFileName
      });
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({});
      setSelectedFileName("");
      onClose();
    }, 1200);
  };

  return createPortal(
    <div className="modal-backdrop-root flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      {/* Tap backdrop to close */}
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      {/* Sheet Modal Container */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-action-title"
        className="relative w-full sm:max-w-xl max-h-[88vh] bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col z-10 animate-in zoom-in-95 duration-150"
      >
        
        {/* Modal Header: Title First + Subtitle + 1-Line Description */}
        <div className="shrink-0 px-5 sm:px-6 py-3.5 border-b border-slate-200/80 bg-slate-50/70">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`w-2 h-2 rounded-full shrink-0 ${isCatDSelected ? "bg-rose-500 animate-pulse" : "bg-blue-600"}`} />
                <h3 id="quick-action-title" className="text-base font-bold text-slate-900 tracking-tight">
                  {stage?.title || currentAction?.title}
                </h3>
                {stage?.isHardGate && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 uppercase tracking-wide">
                    HARD GATE
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span>{stage ? `Stage ${stage.number} of ${stage.stageTotal || 10}` : `Step ${currentStep}`}</span>
                <span className="text-slate-300">•</span>
                <span>Owner: <strong className="font-semibold text-slate-700">{stage?.responsibleRole || activeRole.title.split("/")[0]}</strong></span>
                {stage?.slaDays > 0 && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span>SLA {stage.slaDays}d</span>
                  </>
                )}
              </p>
              {stage?.description && (
                <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                  {stage.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close stage dialog"
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-3.5">

          {/* Slim Single-Line Next Stage Strip */}
          <div className={`px-3 py-1.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
            isCatDSelected 
              ? "bg-rose-50 border-rose-200 text-rose-900" 
              : "bg-blue-50/70 border-blue-200/80 text-blue-900"
          }`}>
            <div className="flex items-center gap-1.5 min-w-0">
              {isCatDSelected ? (
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              )}
              <span className="text-xs truncate">
                <span className="font-semibold text-slate-600">Next:</span> <strong className="font-bold text-slate-900">{stage?.nextStageTitle || milestone.nextTitle}</strong>
              </span>
            </div>
            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-slate-700 shrink-0">
              {milestone.badge}
            </span>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isConfirmOnly ? (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 space-y-2">
              <div className="flex items-center space-x-2 text-blue-900">
                <ShieldAlert className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Stage gate confirmation</h4>
              </div>
              <p className="text-xs text-blue-900/80 leading-relaxed">
                This stage has no data-entry form. Confirm that the gate rule below is satisfied,
                then move the project forward.
              </p>
              <div className="rounded-xl bg-white border border-blue-100 p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Gate rule</span>
                <p className="text-xs font-medium text-slate-800 mt-1">{stage?.gateRule}</p>
              </div>
            </div>
          ) : isRegistrationStage ? (
            <div className="space-y-4">
              {/* Clean Light KYC Progress Banner + Retention Toggle */}
              <div className="p-3 rounded-lg bg-slate-50/90 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-2 min-w-0">
                    <Layers className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="font-bold text-slate-800 truncate">Customer KYC & Registration (5 Documents)</span>
                  </div>
                  <span className="font-mono font-bold text-[11px] text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                    {uploadedDocsCount} / 5 Ready ({Math.round((uploadedDocsCount / 5) * 100)}%)
                  </span>
                </div>

                {/* Thin Progress Track */}
                <div className="h-1.5 w-full bg-slate-200/90 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${(uploadedDocsCount / 5) * 100}%` }}
                  />
                </div>

                {/* Compact Long-Term Retention Bar */}
                <div className="flex items-center justify-between pt-0.5 text-[11px] text-slate-500">
                  <span className="truncate">Commercial Long-Term Storage (Default 40-day lifecycle)</span>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-2">
                    <input
                      type="checkbox"
                      checked={isLongTermRetention}
                      onChange={(e) => setIsLongTermRetention(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-7 h-4 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600" />
                  </label>
                </div>
              </div>

              {/* The 5 Individual Document Intake Cards */}
              <div className="space-y-3">
                {REGISTRATION_DOC_STEPS.map((doc) => {
                  const hasFile = Boolean(docFiles[doc.id]);
                  const versionNum = docVersions[doc.id] || 1;
                  return (
                    <div 
                      key={doc.id}
                      className={`p-3.5 rounded-xl border transition-all ${
                        hasFile 
                          ? "bg-emerald-50/20 border-emerald-300/80 shadow-2xs" 
                          : "bg-white border-slate-200/90 hover:border-slate-300 shadow-2xs"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center space-x-2.5">
                          <div className={`p-2 rounded-lg shrink-0 ${
                            hasFile ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
                          }`}>
                            <doc.icon className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{doc.title}</span>
                              <span className="text-[10px] text-rose-500 font-bold">*</span>
                            </h4>
                            <p className="text-[11px] text-slate-500">{doc.description}</p>
                          </div>
                        </div>

                        {/* Status Badge */}
                        {hasFile ? (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1 font-mono">
                              <Check className="w-3 h-3" />
                              <span>Uploaded ✓</span>
                            </span>
                            {versionNum > 1 && (
                              <span className="text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded font-mono">
                                v{versionNum} (Audit Logged)
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md font-mono shrink-0">
                            Pending
                          </span>
                        )}
                      </div>

                      {/* Number Input & Upload Button */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-2.5">
                        <input
                          type="text"
                          placeholder={doc.placeholder}
                          value={docNumbers[doc.numField] || formData[doc.numField] || ""}
                          onChange={(e) => handleDocNumberChange(doc.numField, e.target.value)}
                          className="w-full sm:flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                        />
                        <label className="w-full sm:w-auto px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 hover:text-slate-900 cursor-pointer flex items-center justify-center gap-1.5 transition-colors shadow-2xs shrink-0">
                          <Upload className="w-3.5 h-3.5 text-slate-500" />
                          <span>{hasFile ? "Change / Re-upload" : "Upload File"}</span>
                          <input
                            type="file"
                            className="hidden"
                            accept={doc.accept}
                            onChange={(e) => handleDocFileUpload(doc.id, e.target.files?.[0])}
                          />
                        </label>
                      </div>

                      {hasFile && (
                        <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-emerald-800">
                          <span className="truncate">Attached: {docFiles[doc.id]?.name || "Customer_Document.pdf"}</span>
                          <span className="text-[9px] text-emerald-600 font-bold shrink-0">
                            {isLongTermRetention ? "Permanent Storage" : "Standard Dossier Ready"}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
          (() => {
            const visibleFields = fields.filter((field) => {
              if (currentStep === "02" && (field.id === "dropReason" || field.id === "dropRemarks") && !isCatDSelected) return false;
              if (field.id === "customLeadSource" && formData.leadSource !== "Custom / Other Source") return false;
              return true;
            });

            const getSectionTitle = (fieldId) => {
              if (stage?.id === "sales_site_visit_completed") {
                if (fieldId === "nameInEbService") return "1. EB & Connection Details";
                if (fieldId === "orderType") return "2. Roof & Mounting Specs";
                if (fieldId === "dcrPreference") return "3. Sizing & Commercial Compliance";
              }
              return null;
            };

            const resolveFieldMeta = (field) => {
              let label = field.label;
              let placeholder = field.placeholder;

              if (field.id === "bankUtr") {
                const mode = formData.paymentMode || "";
                if (mode.includes("Cash")) {
                  label = "Cash Receipt Voucher / Receipt #";
                  placeholder = "e.g. CASH-RCPT-2026-081";
                } else if (mode.includes("Cheque")) {
                  label = "Cheque Number & Issuing Bank";
                  placeholder = "e.g. CHQ-449102 (HDFC Bank, Salem)";
                } else if (mode.includes("UPI")) {
                  label = "UPI Transaction ID / Ref #";
                  placeholder = "e.g. UPI-40291882190";
                } else if (mode.includes("NEFT") || mode.includes("RTGS")) {
                  label = "Bank UTR Reference Number";
                  placeholder = "e.g. UTR-ICIC26110599182";
                } else if (mode.includes("Demand Draft")) {
                  label = "Demand Draft (DD) # & Issuing Bank";
                  placeholder = "e.g. DD-889102 (SBI Main Branch)";
                }
              }

              if (field.id === "paymentDate") {
                const mode = formData.paymentMode || "";
                if (mode.includes("Cash")) {
                  label = "Cash Receipt Date";
                } else if (mode.includes("Cheque")) {
                  label = "Cheque Date";
                } else if (mode.includes("Demand Draft")) {
                  label = "DD Date";
                }
              }

              return { label, placeholder };
            };

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleFields.map((field, idx) => {
                  const sectionTitle = getSectionTitle(field.id);
                  const meta = resolveFieldMeta(field);
                  const isOddLast = (idx === visibleFields.length - 1) && (visibleFields.length % 2 !== 0);
                  const isFullWidth = field.type === "textarea" || 
                                      isOddLast ||
                                      field.id === "nameInEbService" || 
                                      field.id === "customerName" || 
                                      field.id === "address" || 
                                      field.id === "siteAddress" ||
                                      field.id === "googleLocation" ||
                                      field.id === "suggestedSystemSize" ||
                                      field.id === "discussionNotes" ||
                                      field.id === "dropRemarks" ||
                                      field.id === "customerConcerns";

                  return (
                    <React.Fragment key={field.id}>
                      {sectionTitle && (
                        <div className="sm:col-span-2 pt-2.5 pb-1 border-t border-slate-200/80 first:border-0 first:pt-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                            {sectionTitle}
                          </span>
                        </div>
                      )}
                      <div className={`space-y-1 ${isFullWidth ? "sm:col-span-2" : "sm:col-span-1"}`}>
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-semibold text-slate-700">
                            {meta.label}
                            {!field.optional && <span className="text-rose-500 ml-0.5">*</span>}
                          </label>
                          {field.optional && (
                            <span className="text-[10px] text-slate-400 font-medium">Optional</span>
                          )}
                          {field.id === "discount" && formData.discount > 5 && (
                            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200">
                              Requires MD Approval (&gt;5%)
                            </span>
                          )}
                        </div>

                        {field.type === "select" ? (
                          <select
                            value={formData[field.id] || ""}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 transition-all"
                          >
                            <option value="">Select option...</option>
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : field.type === "textarea" ? (
                          <textarea
                            rows={3}
                            placeholder={meta.placeholder}
                            value={formData[field.id] || ""}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 transition-all placeholder:text-slate-400 resize-none"
                          />
                        ) : field.type === "checkbox" ? (
                          <label className="flex items-start space-x-2.5 p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!formData[field.id]}
                              onChange={(e) => handleInputChange(field.id, e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded text-slate-900 focus:ring-slate-900"
                            />
                            <span className="text-xs text-slate-700 font-medium leading-tight">
                              {field.labelExtra}
                            </span>
                          </label>
                        ) : (
                          <input
                            type={field.type}
                            placeholder={meta.placeholder}
                            value={formData[field.id] || ""}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 transition-all placeholder:text-slate-400"
                          />
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            );
          })()
          )}

          {/* Client Digital Signature Pad for Site Visit */}
          {isSiteVisitStage && (
            <div className="mt-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <PenTool className="w-4 h-4 text-blue-600" />
                  <label className="text-xs font-bold text-slate-900">
                    Client Digital Signature Pad (On-Site Order Closing)
                  </label>
                  {hasSignature && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-mono">
                      Signed ✓
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={clearStageSignature}
                  className="text-xs font-medium text-slate-500 hover:text-rose-600 flex items-center gap-1 transition-colors px-2 py-1 rounded hover:bg-slate-200/60"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>
              <div className="w-full border-2 border-dashed border-slate-300 rounded-lg bg-white overflow-hidden shadow-2xs">
                <canvas
                  ref={stageCanvasRef}
                  width={500}
                  height={80}
                  onMouseDown={startStageDrawing}
                  onMouseMove={drawStage}
                  onMouseUp={stopStageDrawing}
                  onMouseLeave={stopStageDrawing}
                  onTouchStart={startStageDrawing}
                  onTouchMove={drawStage}
                  onTouchEnd={stopStageDrawing}
                  className="cursor-crosshair touch-none w-full h-[80px] bg-white"
                />
              </div>
            </div>
          )}

          {/* Interactive File Upload Area */}
          {!isNoUploadRequired && !isRegistrationStage && (
          <div className="mt-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Stage evidence {isUploadRequired && <span className="text-rose-500">*</span>}
              </label>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                isUploadRequired
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : "bg-slate-50 text-slate-500 border-slate-200"
              }`}>
                {isUploadRequired ? "Required at this gate" : "Optional"}
              </span>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-3 text-center transition-all cursor-pointer ${
                selectedFileName
                  ? "border-emerald-300 bg-emerald-50/40"
                  : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/50 hover:border-slate-300"
              }`}
            >
              {selectedFileName ? (
                <div className="flex items-center justify-center space-x-2 text-emerald-700">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold truncate max-w-xs">{selectedFileName}</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-mono">Ready ✓</span>
                </div>
              ) : (
                <>
                  <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                  <span className="text-xs font-semibold text-slate-700 block">
                    {uploadRequirement}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Click to browse & upload stage evidence
                  </span>
                </>
              )}
            </div>
          </div>
          )}
        </div>

        {/* Pinned Submit Action Footer with Guaranteed 1-Row Layout */}
        <div className="shrink-0 px-5 py-3 border-t border-slate-200/80 bg-slate-50/90 flex items-center justify-between gap-2.5 flex-nowrap">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors"
            >
              Cancel
            </button>
            {isRegistrationStage && (
              <span className={`px-2 py-1 rounded-md border text-[11px] font-mono font-bold flex items-center gap-1 ${
                uploadedDocsCount === 5 
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                  : "bg-white text-slate-700 border-slate-200"
              }`}>
                <Layers className="w-3 h-3 text-blue-600" />
                <span>{uploadedDocsCount}/5</span>
              </span>
            )}
            {isSiteVisitStage && (
              <>
                <button
                  type="button"
                  title={isCommercialProject ? "Preview Proposal & DPR" : "Preview Order Closing Form"}
                  onClick={() => isCommercialProject ? setIsCommercialProposalOpen(true) : setIsOrderFormOpen(true)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1 shadow-2xs"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span className="hidden sm:inline">{isCommercialProject ? "Proposal" : "Contract"}</span>
                </button>
                <button
                  type="button"
                  title="Download Signed PDF"
                  onClick={() => isCommercialProject ? setIsCommercialProposalOpen(true) : setIsOrderFormOpen(true)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 transition-colors flex items-center gap-1 shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={submitted}
            className={`apple-button shrink-0 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white shadow-xs hover:shadow-sm flex items-center justify-center gap-1.5 transition-all truncate ${
              submitted 
                ? "bg-emerald-600" 
                : isCatDSelected
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-slate-900 hover:bg-slate-800"
            }`}
          >
            {submitted ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>{isCatDSelected ? "Lead Closed" : "Milestone Logged"}</span>
              </>
            ) : (
              <>
                <span className="truncate">{milestone.buttonText}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* V1.26 Order Closing Form Modal (Domestic) */}
      {isOrderFormOpen && (
        <OrderClosingFormModal
          isOpen={isOrderFormOpen}
          onClose={() => setIsOrderFormOpen(false)}
          data={{ ...project, ...formData, clientSignature: signatureDataUrl || formData.clientSignature }}
        />
      )}

      {/* Commercial Proposal & DPR Report Modal (Commercial 20kW - 100kW) */}
      {isCommercialProposalOpen && (
        <CommercialProposalModal
          isOpen={isCommercialProposalOpen}
          onClose={() => setIsCommercialProposalOpen(false)}
          data={{ ...project, ...formData, clientSignature: signatureDataUrl || formData.clientSignature }}
        />
      )}

      </div>
    </div>,
    document.body
  );
}
