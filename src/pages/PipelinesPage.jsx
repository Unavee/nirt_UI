import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import {
  PIPELINES,
  PIPELINE_LIST,
  CHECKLIST_BY_NUMBER,
  getStageById,
  getPipelineForStage,
  getStageForStep,
  STAGE_ALIASES
} from "@/data/pipelineStages";
import { useRole } from "@/context/RoleContext";
import { QuickActionSheet } from "@/components/dashboard/QuickActionSheet";
import { EditWithReasonModal } from "@/components/pipeline/EditWithReasonModal";
import {
  Layers,
  ShieldCheck,
  Clock,
  Lock,
  CheckCircle2,
  Search,
  Plus,
  Building2,
  ArrowRight,
  Sparkles,
  Archive,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Maximize2,
  Minimize2,
  ShieldAlert,
  PauseCircle,
  PlayCircle,
  Waypoints,
  X,
  FileCheck,
  TrendingUp,
  Banknote,
  Award,
  Info,
  MapPin,
  Calendar,
  Filter,
  FileSpreadsheet,
  FileText,
  Zap,
  RefreshCw,
  Phone,
  MessageSquare,
  Mail
} from "lucide-react";
import ExcelLeadImportModal from "@/components/ExcelLeadImportModal";
import OrderClosingFormModal from "@/components/OrderClosingFormModal";
import CommercialProposalModal from "@/components/CommercialProposalModal";

const PIPELINE_ALIASES = {
  1: "sales",
  s1: "sales",
  sales: "sales",
  2: "execution",
  s2: "execution",
  execution: "execution",
  project_execution: "execution",
  3: "subsidy",
  s3: "subsidy",
  subsidy: "subsidy",
  subsidy_flow: "subsidy"
};

const PIPELINE_THEME = {
  sales: {
    dot: "bg-blue-500",
    pill: "bg-blue-50 text-blue-700 border-blue-200",
    accent: "text-blue-600",
    border: "border-blue-500/20",
    soft: "bg-blue-50/60 text-blue-800 border-blue-200"
  },
  execution: {
    dot: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accent: "text-emerald-600",
    border: "border-emerald-500/20",
    soft: "bg-emerald-50/60 text-emerald-800 border-emerald-200"
  },
  subsidy: {
    dot: "bg-violet-500",
    pill: "bg-violet-50 text-violet-700 border-violet-200",
    accent: "text-violet-600",
    border: "border-violet-500/20",
    soft: "bg-violet-50/60 text-violet-800 border-violet-200"
  }
};

const DISTRICTS = ["All", "Salem", "Namakkal", "Erode", "Dharmapuri", "Coimbatore"];

// Initial Projects mapped across all stages of the 3 client pipelines
const INITIAL_PROJECTS = [
  // 1. SALES PIPELINE (9 Open Stages) — Strictly Leads (Basic intake data from Meta Ads / Enquiries; kW, Tariff & Contract Value unlock only after deal confirmation)
  { id: "LEAD-2610-0043", leadId: "LEAD-2610-0043", projectId: null, entityType: "LEAD", client: "S. Murugesan", leadType: "DOM", source: "Meta Ads", district: "Salem", stage: "sales_new_enquiry", status: "New enquiry", advanceCleared: false, daysInStage: 1 },
  { id: "LEAD-2610-0042", leadId: "LEAD-2610-0042", projectId: null, entityType: "LEAD", client: "Green Agro Cold Storage", leadType: "COM", source: "Meta Ads", district: "Namakkal", stage: "sales_contacted", status: "Contacted", advanceCleared: false, daysInStage: 2 },
  { id: "LEAD-2610-0041", leadId: "LEAD-2610-0041", projectId: null, entityType: "LEAD", client: "Dr. K. Arulmani", leadType: "DOM", source: "Meta Ads", district: "Namakkal", stage: "sales_qualified", status: "Qualified", advanceCleared: false, daysInStage: 2 },
  { id: "LEAD-2610-0040", leadId: "LEAD-2610-0040", projectId: null, entityType: "LEAD", client: "Aravind Hospital", leadType: "COM", source: "Referral", district: "Erode", stage: "sales_site_visit_scheduled", status: "Site Visit Scheduled", advanceCleared: false, daysInStage: 1 },
  { id: "LEAD-2610-0039", leadId: "LEAD-2610-0039", projectId: null, entityType: "LEAD", client: "Balu Poultry Farm", leadType: "COM", source: "Direct", district: "Namakkal", stage: "sales_site_visit_completed", status: "Site Visit Completed", advanceCleared: false, daysInStage: 3 },
  { id: "LEAD-2610-0038", leadId: "LEAD-2610-0038", projectId: null, entityType: "LEAD", client: "V. Thangavel", leadType: "DOM", source: "Meta Ads", district: "Salem", stage: "sales_quotation_sent", status: "Quotation Sent", advanceCleared: false, daysInStage: 2 },
  { id: "LEAD-2610-0037", leadId: "LEAD-2610-0037", projectId: null, entityType: "LEAD", client: "R. Jayaprakash", leadType: "COM", source: "Meta Ads", district: "Coimbatore", stage: "sales_negotiation", status: "Negotiation", advanceCleared: false, daysInStage: 4 },
  { id: "LEAD-2610-0033", leadId: "LEAD-2610-0033", projectId: null, entityType: "LEAD", client: "K. R. Sengottaiyan", leadType: "DOM", source: "Referral", district: "Namakkal", stage: "sales_advance_pending", status: "Advance Payment Pending", advanceCleared: false, daysInStage: 1 },
  { id: "NIRT-PRJ-26-0032", leadId: "LEAD-2610-0032", projectId: "NIRT-PRJ-26-0032", entityType: "PROJECT", client: "Sri Balaji Spinning Mill", leadType: "COM", capacity: "50 kW", tariff: "LT-IIIB", value: "₹24.0L", valueNumeric: 2400000, district: "Erode", stage: "sales_advance_received", status: "Advance Received", advanceCleared: true, daysInStage: 2 },

  // 1. SALES PIPELINE (Closed Stages) — Won Deal Generates Official Project ID with confirmed technical/commercial specs!
  { id: "NIRT-PRJ-26-0036", leadId: "LEAD-2610-0036", projectId: "NIRT-PRJ-26-0036", entityType: "PROJECT", client: "M. Saravanan", leadType: "DOM", capacity: "5 kW", tariff: "LT-IA", value: "₹2.6L", valueNumeric: 260000, district: "Salem", stage: "sales_deal_confirmed", status: "Deal Confirmed", advanceCleared: true, daysInStage: 1 },
  { id: "LEAD-2610-0035", leadId: "LEAD-2610-0035", projectId: null, entityType: "LEAD", client: "P. Karunakaran", leadType: "DOM", source: "Meta Ads", district: "Dharmapuri", stage: "sales_not_feasible", status: "Not Feasible", advanceCleared: false, daysInStage: 6 },
  { id: "LEAD-2610-0034", leadId: "LEAD-2610-0034", projectId: null, entityType: "LEAD", client: "V. Mohanraj", leadType: "COM", source: "Meta Ads", district: "Coimbatore", stage: "sales_lost", status: "Lost", advanceCleared: false, daysInStage: 8 },

  // 2. PROJECT EXECUTION PIPELINE (10 Open Stages) — Multi-Track Parallel Projects
  { id: "NIRT-PRJ-26-0031", leadId: "LEAD-2610-0031", projectId: "NIRT-PRJ-26-0031", entityType: "PROJECT", client: "S. K. Periasamy", leadType: "DOM", capacity: "6 kW", tariff: "LT-IA", value: "₹3.1L", valueNumeric: 310000, district: "Salem", stage: "exec_loan_processing", status: "Loan Processing", advanceCleared: true, daysInStage: 3, liaisonStage: "exec_registration", epcStage: "exec_material_planning" },
  { id: "NIRT-PRJ-26-0030", leadId: "LEAD-2610-0030", projectId: "NIRT-PRJ-26-0030", entityType: "PROJECT", client: "Annai Medicals", leadType: "COM", capacity: "8 kW", tariff: "LT-V", value: "₹4.2L", valueNumeric: 420000, district: "Salem", stage: "exec_registration", status: "Registration", advanceCleared: true, daysInStage: 2, liaisonStage: "exec_registration", epcStage: "exec_material_planning" },
  { id: "NIRT-PRJ-26-0029", leadId: "LEAD-2610-0029", projectId: "NIRT-PRJ-26-0029", entityType: "PROJECT", client: "Kongu Polytex", leadType: "COM", capacity: "30 kW", tariff: "LT-IIIB", value: "₹14.2L", valueNumeric: 1420000, district: "Erode", stage: "exec_material_planning", status: "Material Planning", advanceCleared: true, daysInStage: 1, liaisonStage: "exec_eb_application_submitted", epcStage: "exec_material_planning", ebApplicationNumber: "TNEB-NM-2026-4408" },
  { id: "NIRT-PRJ-26-0028", leadId: "LEAD-2610-0028", projectId: "NIRT-PRJ-26-0028", entityType: "PROJECT", client: "V. C. Palanisamy", leadType: "DOM", capacity: "5 kW", tariff: "LT-IA", value: "₹2.6L", valueNumeric: 260000, district: "Namakkal", stage: "exec_material_dispatched", status: "Material Dispatched", advanceCleared: true, daysInStage: 2, liaisonStage: "exec_eb_application_submitted", epcStage: "exec_material_dispatched", ebApplicationNumber: "TNEB-NM-2026-4409" },
  { id: "NIRT-PRJ-26-0027", leadId: "LEAD-2610-0027", projectId: "NIRT-PRJ-26-0027", entityType: "PROJECT", client: "Dr. M. Soundararajan", leadType: "COM", capacity: "12 kW", tariff: "LT-IIB2", value: "₹5.9L", valueNumeric: 590000, district: "Salem", stage: "exec_installation_in_progress", status: "Installation In Progress", advanceCleared: true, daysInStage: 3, liaisonStage: "exec_eb_application_submitted", epcStage: "exec_installation_in_progress", ebApplicationNumber: "TNEB-NM-2026-4411" },
  { id: "NIRT-PRJ-26-0026", leadId: "LEAD-2610-0026", projectId: "NIRT-PRJ-26-0026", entityType: "PROJECT", client: "Lakshmi Tex Mills", leadType: "COM", capacity: "20 kW", tariff: "LT-IIIB", value: "₹9.8L", valueNumeric: 980000, district: "Coimbatore", stage: "exec_installation_completed", status: "Installation Completed", advanceCleared: true, daysInStage: 1, liaisonStage: "exec_eb_inspection_pending", epcStage: "exec_installation_completed", ebApplicationNumber: "TNEB-NM-2026-4412" },
  { id: "NIRT-PRJ-26-0025", leadId: "LEAD-2610-0025", projectId: "NIRT-PRJ-26-0025", entityType: "PROJECT", client: "S. Selvakumar", leadType: "DOM", capacity: "3 kW", tariff: "LT-IA", value: "₹1.65L", valueNumeric: 165000, district: "Dharmapuri", stage: "exec_eb_application_submitted", status: "EB Application Submitted", advanceCleared: true, daysInStage: 4, liaisonStage: "exec_eb_application_submitted", epcStage: "exec_installation_in_progress", ebApplicationNumber: "TNEB-NM-2026-4410", submissionDate: "2026-11-20", requiredDocumentsUploaded: "All Required Documents Uploaded to Portal" },
  { id: "NIRT-PRJ-26-0024", leadId: "LEAD-2610-0024", projectId: "NIRT-PRJ-26-0024", entityType: "PROJECT", client: "Thangavel Poultry", leadType: "COM", capacity: "15 kW", tariff: "LT-IIIB", value: "₹7.2L", valueNumeric: 720000, district: "Namakkal", stage: "exec_eb_inspection_pending", status: "EB Inspection Pending", advanceCleared: true, daysInStage: 2, liaisonStage: "exec_eb_inspection_pending", epcStage: "exec_installation_completed", inspectionDate: "2026-11-24", inspectorDetails: "Er. K. Srinivasan, AE / O&M Salem West", pendingCorrections: "None (Inspection Cleared)" },
  { id: "NIRT-PRJ-26-0023", leadId: "LEAD-2610-0023", projectId: "NIRT-PRJ-26-0023", entityType: "PROJECT", client: "K. R. Natarajan", leadType: "DOM", capacity: "5 kW", tariff: "LT-IA", value: "₹2.6L", valueNumeric: 260000, district: "Salem", stage: "exec_system_activated", status: "System Activated", advanceCleared: true, daysInStage: 1, liaisonStage: "exec_system_activated", epcStage: "exec_installation_completed", netMeterInstalled: "Yes - Bi-directional Meter Installed & Sealed", netMeterSerial: "TNEB-MTR-88910", activationDate: "2026-11-25", initialGenerationReading: "14.5", customerTrainingCompleted: "Yes - Customer Trained on Inverter LCD & Mobile App" },
  { id: "NIRT-PRJ-26-0022", leadId: "LEAD-2610-0022", projectId: "NIRT-PRJ-26-0022", entityType: "PROJECT", client: "Sri Krishna Rice Mill", leadType: "COM", capacity: "40 kW", tariff: "LT-IIIB", value: "₹18.5L", valueNumeric: 1850000, district: "Erode", stage: "exec_final_payment_pending", status: "Final Payment Pending", advanceCleared: true, daysInStage: 2, liaisonStage: "exec_system_activated", epcStage: "exec_installation_completed" },

  // 2. PROJECT EXECUTION PIPELINE (Closed Stages)
  { id: "NIRT-PRJ-26-0021", leadId: "LEAD-2610-0021", projectId: "NIRT-PRJ-26-0021", entityType: "PROJECT", client: "M. P. Velusamy", leadType: "DOM", capacity: "5 kW", tariff: "LT-IA", value: "₹2.6L", valueNumeric: 260000, district: "Salem", stage: "exec_project_completed", status: "Project Completed", advanceCleared: true, daysInStage: 0 },
  { id: "NIRT-PRJ-26-0020", leadId: "LEAD-2610-0020", projectId: "NIRT-PRJ-26-0020", entityType: "PROJECT", client: "Cauvery Water Services", leadType: "COM", capacity: "10 kW", tariff: "LT-IIIB", value: "₹5.1L", valueNumeric: 510000, district: "Erode", stage: "exec_on_hold", status: "On Hold", advanceCleared: true, daysInStage: 14, heldFromStage: "exec_loan_processing" },

  // 3. SUBSIDY FLOW PIPELINE (3 Open Stages)
  { id: "NIRT-PRJ-26-0019", leadId: "LEAD-2610-0019", projectId: "NIRT-PRJ-26-0019", entityType: "PROJECT", client: "Dr. N. Rajendran", leadType: "DOM", capacity: "3 kW", tariff: "LT-IA", value: "₹78,000", valueNumeric: 78000, district: "Salem", stage: "subsidy_applied", status: "Subsidy Applied", advanceCleared: true, daysInStage: 3 },
  { id: "NIRT-PRJ-26-0018", leadId: "LEAD-2610-0018", projectId: "NIRT-PRJ-26-0018", entityType: "PROJECT", client: "S. Dharmalingam", leadType: "DOM", capacity: "3 kW", tariff: "LT-IA", value: "₹78,000", valueNumeric: 78000, district: "Namakkal", stage: "subsidy_under_verification", status: "Under Verification", advanceCleared: true, daysInStage: 5 },
  { id: "NIRT-PRJ-26-0017", leadId: "LEAD-2610-0017", projectId: "NIRT-PRJ-26-0017", entityType: "PROJECT", client: "R. Shanmugam", leadType: "DOM", capacity: "3 kW", tariff: "LT-IA", value: "₹78,000", valueNumeric: 78000, district: "Erode", stage: "subsidy_approved", status: "Subsidy Approved", advanceCleared: true, daysInStage: 2 },

  // 3. SUBSIDY FLOW PIPELINE (Closed Stages)
  { id: "NIRT-PRJ-26-0016", leadId: "LEAD-2610-0016", projectId: "NIRT-PRJ-26-0016", entityType: "PROJECT", client: "P. Subramaniam", leadType: "DOM", capacity: "3 kW", tariff: "LT-IA", value: "₹78,000", valueNumeric: 78000, district: "Salem", stage: "subsidy_received", status: "Subsidy Received", advanceCleared: true, daysInStage: 0 }
];

const INITIAL_DROPPED_PROJECTS = [
  {
    id: "NIRT-2610-0035",
    client: "P. Karunakaran",
    capacity: "3 kW",
    value: "₹1.65L",
    district: "Dharmapuri",
    status: "Not Feasible",
    droppedAtStage: "1. Sales Pipeline · Site Visit Completed",
    dropReason: "Technical issue",
    dropRemarks: "Old asbestos sheet shed structure cannot support calculated wind uplift load. Client unwilling to reconstruct purlins.",
    droppedDate: "14-Nov-2026",
    droppedBy: "Saravanan (Surveyor)"
  },
  {
    id: "NIRT-2610-0034",
    client: "V. Mohanraj",
    capacity: "10 kW",
    value: "₹5.1L",
    district: "Coimbatore",
    status: "Lost",
    droppedAtStage: "1. Sales Pipeline · Negotiation",
    dropReason: "Price negotiation failed",
    dropRemarks: "Competitor offered substandard non-DCR modules at ₹42/watt. Customer refused Tier-1 mono-PERC DCR quality standard.",
    droppedDate: "13-Nov-2026",
    droppedBy: "K. Boopathi (Sales)"
  }
];

function stageWithMeta(stage, pipeline) {
  const nextStageObj = stage.nextStage ? getStageById(stage.nextStage) : null;
  return {
    ...stage,
    pipelineId: pipeline.id,
    pipelineTitle: pipeline.titleLong,
    pipelineCode: pipeline.code,
    stageTotal: stage.closed ? pipeline.stages.length + pipeline.closedStages.length : pipeline.stages.length,
    nextStageTitle: nextStageObj?.title || "Next stage",
    nextStageLabel: stage.nextStage
      ? `${getPipelineForStage(stage.nextStage)?.title || ""} · ${nextStageObj?.title || "Next stage"}`
      : "Stage clearance complete"
  };
}

function formatINR(amount) {
  if (!amount || Number.isNaN(amount)) return "₹0";
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} Lakhs`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function PipelinesPage() {
  const { activeRole, isExecutive, isCoordinator, addAuditEntry, can } = useRole();
  const [searchParams, setSearchParams] = useSearchParams();
  const pipelineParam = searchParams.get("pipeline");
  const stepParam = searchParams.get("step");

  const initialKey = (pipelineParam && PIPELINE_ALIASES[pipelineParam.toLowerCase()]) || "sales";
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [droppedProjects, setDroppedProjects] = useState(INITIAL_DROPPED_PROJECTS);
  const [viewMode, setViewMode] = useState("active"); // "active" | "closed" | "archive"
  const [selectedPipelineKey, setSelectedPipelineKey] = useState(initialKey);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [selectedLeadType, setSelectedLeadType] = useState("All"); // "All" | "DOM" | "COM"
  const [selectedSlaFilter, setSelectedSlaFilter] = useState("all"); // "all" | "on_time" | "overdue"
  const [selectedDatePreset, setSelectedDatePreset] = useState("all"); // "all" | "today" | "yesterday" | "7d" | "month" | "custom"
  const [customFromDate, setCustomFromDate] = useState("");
  const [customToDate, setCustomToDate] = useState("");
  const [stageFilterMode, setStageFilterMode] = useState("role");
  const [expandedInfoStageId, setExpandedInfoStageId] = useState(null);
  const [isExcelImportModalOpen, setIsExcelImportModalOpen] = useState(false);

  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState(null);
  const [actionTargetProject, setActionTargetProject] = useState(null);
  const [editTargetProject, setEditTargetProject] = useState(null);
  const [orderClosingTarget, setOrderClosingTarget] = useState(null);
  const [commercialProposalTarget, setCommercialProposalTarget] = useState(null);
  const [statusNotification, setStatusNotification] = useState(null);
  const [reasonDialog, setReasonDialog] = useState(null);
  const [reasonText, setReasonText] = useState("");
  const [reasonError, setReasonError] = useState("");

  const [isCompactView, setIsCompactView] = useState(false);
  const [toggledCardIds, setToggledCardIds] = useState(new Set());
  const [isSyncingMeta, setIsSyncingMeta] = useState(false);
  const [leadDrawerTarget, setLeadDrawerTarget] = useState(null);
  const [reassignStageId, setReassignStageId] = useState("");
  const [reassignOwner, setReassignOwner] = useState("");
  const [reassignReason, setReassignReason] = useState("");
  const [isReassigning, setIsReassigning] = useState(false);
  const [drawerAuditLogs, setDrawerAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(false);

  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchDrawerAudit = async (entityId) => {
    if (!entityId) return;
    setLoadingAudit(true);
    try {
      const resp = await fetch(`${apiBase}/api/audit/${encodeURIComponent(entityId)}`);
      if (resp.ok) {
        const data = await resp.json();
        setDrawerAuditLogs(data.logs || []);
      }
    } catch {
      setDrawerAuditLogs([]);
    } finally {
      setLoadingAudit(false);
    }
  };

  useEffect(() => {
    if (!leadDrawerTarget?.project) return;
    const p = leadDrawerTarget.project;
    setReassignStageId(p.stage || "");
    setReassignOwner(p.assignedOwner || "");
    setReassignReason("");
    fetchDrawerAudit(p.leadId || p.id);
  }, [leadDrawerTarget?.project?.id]);

  const handleDrawerReassign = async (e) => {
    e.preventDefault();
    if (!leadDrawerTarget?.project) return;
    if (reassignReason.trim().length < 5) {
      showNotification("Enter an audit reason (min 5 characters) before reassigning.");
      return;
    }

    const p = leadDrawerTarget.project;
    const leadCode = p.leadId || p.id;
    const targetStageObj = getStageById(reassignStageId);
    const actor = activeRole.title.split("/")[0].trim();

    setIsReassigning(true);
    try {
      const resp = await fetch(`${apiBase}/api/leads/${encodeURIComponent(leadCode)}/reassign`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: reassignStageId || undefined,
          status: targetStageObj?.title || undefined,
          assignedOwner: reassignOwner.trim() || undefined,
          reason: reassignReason.trim(),
          actor
        })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Reassignment failed");

      setProjects((prev) =>
        prev.map((item) =>
          item.id === p.id
            ? {
                ...item,
                stage: reassignStageId || item.stage,
                status: targetStageObj?.title || item.status,
                assignedOwner: reassignOwner.trim() || item.assignedOwner,
                daysInStage: 0
              }
            : item
        )
      );

      setLeadDrawerTarget((prev) =>
        prev
          ? {
              ...prev,
              stage: targetStageObj || prev.stage,
              project: {
                ...prev.project,
                stage: reassignStageId || prev.project.stage,
                status: targetStageObj?.title || prev.project.status,
                assignedOwner: reassignOwner.trim() || prev.project.assignedOwner
              }
            }
          : null
      );

      addAuditEntry({
        staffName: actor,
        projectId: leadCode,
        clientName: p.client,
        step: `${pipeline.titleLong} · Reassignment`,
        field: "Stage / Owner Reassigned",
        oldValue: p.status || p.stage,
        newValue: `${targetStageObj?.title || reassignStageId}${reassignOwner ? ` (${reassignOwner.trim()})` : ""}`,
        reason: reassignReason.trim()
      });

      setReassignReason("");
      await fetchDrawerAudit(leadCode);
      showNotification(`${p.client} reassigned & recorded in Audit Trail.`);
    } catch (err) {
      showNotification(err.message || "Could not reassign lead.");
    } finally {
      setIsReassigning(false);
    }
  };

  const mapBackendLeadToCard = (l) => ({
    id: l.lead_code,
    leadId: l.lead_code,
    metaLeadgenId: l.meta_leadgen_id,
    metaFormId: l.meta_form_id,
    createdTime: l.raw_payload?.created_time || l.created_at,
    rawPayload: l.raw_payload,
    projectId: null,
    entityType: "LEAD",
    client: l.client_name,
    phone: l.phone,
    email: l.email,
    district: l.district || "Salem",
    leadType: l.lead_type === "COM" ? "COM" : "DOM",
    source: l.source || "Meta Ads",
    stage: l.stage || "sales_new_enquiry",
    status: l.status || "New enquiry",
    advanceCleared: l.stage === "sales_advance_received" || l.stage === "sales_deal_confirmed",
    daysInStage: Math.max(0, Math.floor((Date.now() - new Date(l.created_at || Date.now()).getTime()) / 86400000))
  });

  // Auto-load persisted leads from Supabase backend on mount
  useEffect(() => {
    let active = true;
    fetch(`${apiBase}/api/leads`)
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((data) => {
        if (!active || !data?.leads?.length) return;
        const loaded = data.leads.map(mapBackendLeadToCard);
        setProjects((prev) => {
          const existingIds = new Set(prev.map((p) => p.metaLeadgenId || p.id));
          const fresh = loaded
            .filter((item) => !existingIds.has(item.metaLeadgenId || item.id))
            .sort((a, b) => new Date(b.createdTime || 0) - new Date(a.createdTime || 0));
          return [...fresh, ...prev];
        });
      })
      .catch(() => {
        // Offline / local mock fallback remains active
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSyncMetaLeads = async () => {
    setIsSyncingMeta(true);
    try {
      const resp = await fetch(`${apiBase}/api/leads/sync-meta`, { method: "POST" });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Meta sync failed");

      const incoming = (data.leads || []).map(mapBackendLeadToCard);

      let addedCount = 0;
      setProjects((prev) => {
        const existingIds = new Set(prev.map((p) => p.metaLeadgenId || p.id));
        const fresh = incoming
          .filter((item) => !existingIds.has(item.metaLeadgenId || item.id))
          .sort((a, b) => new Date(b.createdTime || 0) - new Date(a.createdTime || 0));
        addedCount = fresh.length;
        return [...fresh, ...prev];
      });

      showNotification(
        addedCount > 0
          ? `Synced ${addedCount} new Meta Ads lead(s) into New enquiry.`
          : `Meta Ads sync complete (${incoming.length} checked, no new leads).`
      );
    } catch (err) {
      showNotification(err.message || "Could not reach backend on port 5000.");
    } finally {
      setIsSyncingMeta(false);
    }
  };

  const isCardExpanded = (cardId) => {
    const isToggled = toggledCardIds.has(cardId);
    return isCompactView ? isToggled : !isToggled;
  };

  const toggleCardAccordion = (cardId) => {
    setToggledCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
      }
      return next;
    });
  };

  const toggleGlobalAccordion = () => {
    setIsCompactView((prev) => !prev);
    setToggledCardIds(new Set());
  };

  const toggleStageCards = (stageProjectIds) => {
    const allExpanded = stageProjectIds.every((id) => isCardExpanded(id));
    setToggledCardIds((prev) => {
      const next = new Set(prev);
      stageProjectIds.forEach((id) => {
        if (allExpanded) {
          if (isCompactView) next.delete(id);
          else next.add(id);
        } else {
          if (isCompactView) next.add(id);
          else next.delete(id);
        }
      });
      return next;
    });
  };

  const isMasterAdmin = isExecutive || isCoordinator || activeRole.id === "managing_director" || activeRole.id === "project_coordinator";
  const pipeline = PIPELINES[selectedPipelineKey] || PIPELINES.sales;
  const theme = PIPELINE_THEME[pipeline.id] || PIPELINE_THEME.sales;

  const showNotification = (message) => {
    setStatusNotification(message);
    window.setTimeout(() => setStatusNotification(null), 4500);
  };

  const goToPipeline = (key) => {
    const mapped = PIPELINE_ALIASES[String(key).toLowerCase()] || key;
    setSelectedPipelineKey(mapped);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("pipeline", mapped);
      next.delete("step");
      return next;
    });
  };

  useEffect(() => {
    const mapped = pipelineParam && PIPELINE_ALIASES[pipelineParam.toLowerCase()];
    if (mapped && mapped !== selectedPipelineKey) {
      setSelectedPipelineKey(mapped);
    }
  }, [pipelineParam]);

  useEffect(() => {
    if (!stepParam) return undefined;
    const stepNumber = parseInt(stepParam.replace(/^[^0-9]+/, ""), 10);
    if (!Number.isFinite(stepNumber)) return undefined;
    const targetStage = pipeline.stages.find((stage) => stage.checklist.includes(stepNumber));
    if (targetStage) {
      const element = document.getElementById(`stage-lane-${targetStage.id}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }
  }, [stepParam, pipeline]);

  // Project Stage Progression Logic (Strict Lead-to-Project Boundary)
  const updateProjectStage = (projectId, nextStage, extraData = {}) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== projectId) return project;
        const willBeAdvanceCleared =
          extraData.advanceCleared !== undefined
            ? extraData.advanceCleared
            : nextStage.id === "sales_advance_received" || nextStage.id === "exec_advance_received" || project.advanceCleared;

        // Conversion Gate: Stamped with official Project ID strictly when reaching Advance Received or Deal Confirmed
        const isConverting = (nextStage.id === "sales_advance_received" || nextStage.id === "sales_deal_confirmed") && !project.projectId;
        const rawNum = String(project.id).replace(/^LEAD-2610-|^LEAD-|^NIRT-2610-|^NIRT-PRJ-26-/, "");
        const newProjId = isConverting 
          ? `NIRT-PRJ-26-${rawNum.padStart(4, "0")}` 
          : (project.projectId || (project.entityType === "PROJECT" ? project.id : null));

        // Multi-Track Parallel Progression strictly for Execution (Liaison & EPC):
        let updatedLiaisonStage = project.liaisonStage;
        let updatedEpcStage = project.epcStage;

        // When deal is confirmed in Sales: handover to Execution
        if (nextStage.id === "sales_deal_confirmed") {
          updatedLiaisonStage = "exec_registration";
          updatedEpcStage = "exec_material_planning";
        }

        // When KYC Registration is cleared:
        if (nextStage.id === "exec_registration") {
          updatedLiaisonStage = "exec_registration";
          if (!updatedEpcStage) updatedEpcStage = "exec_material_planning";
        }

        // When Liaison advances EB Application or Inspection:
        if (nextStage.id === "exec_eb_application_submitted" || nextStage.id === "exec_eb_inspection_pending") {
          updatedLiaisonStage = nextStage.id;
          if (!updatedEpcStage) updatedEpcStage = "exec_material_planning";
        }

        // When EPC advances Material or Installation:
        if (["exec_material_planning", "exec_material_dispatched", "exec_installation_in_progress", "exec_installation_completed"].includes(nextStage.id)) {
          updatedEpcStage = nextStage.id;
          if (!updatedLiaisonStage) updatedLiaisonStage = "exec_eb_application_submitted";
        }

        // When System Activated is achieved (Convergence point):
        if (nextStage.id === "exec_system_activated") {
          updatedLiaisonStage = "exec_system_activated";
          updatedEpcStage = "exec_installation_completed";
        }

        // Persist lead stage transition / deal confirmation to Supabase backend
        const leadCode = project.leadId || project.id;
        if (String(leadCode).startsWith("LEAD-")) {
          const endpoint = isConverting
            ? `${apiBase}/api/leads/${encodeURIComponent(leadCode)}/confirm`
            : `${apiBase}/api/leads/${encodeURIComponent(leadCode)}/stage`;
          const method = isConverting ? "POST" : "PATCH";
          fetch(endpoint, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              stage: nextStage.id,
              status: extraData.status || nextStage.title,
              project_code: newProjId,
              stage_data: extraData,
              actor: activeRole.title.split("/")[0].trim()
            })
          }).catch(() => {});
        }

        return {
          ...project,
          ...extraData,
          id: isConverting ? newProjId : project.id,
          projectId: newProjId,
          entityType: newProjId ? "PROJECT" : "LEAD",
          stage: nextStage.id,
          stageName: nextStage.title,
          status: extraData.status || nextStage.title,
          advanceCleared: willBeAdvanceCleared,
          liaisonStage: updatedLiaisonStage,
          epcStage: updatedEpcStage,
          subsidyStage: null,
          daysInStage: 0
        };
      })
    );
  };

  const handleActionComplete = (payload) => {
    const current = actionTargetProject;
    const stage = selectedStage;
    if (!current || !stage) return;

    if (stage.nextStage) {
      const next = getStageById(stage.nextStage);
      if (next) {
        updateProjectStage(current.id, next, {
          ...(payload.advancePaymentUTR ? { advanceCleared: true } : {})
        });
        const hasParallel = Boolean(stage.parallelStages?.length);
        showNotification(
          `${current.client} advanced to ${next.title}.${hasParallel ? " Parallel execution tracks active in Liaison & EPC." : ""}`
        );
      }
    } else {
      showNotification(`${current.client} cleared stage requirements for ${stage.title}.`);
    }

    addAuditEntry({
      staffName: activeRole.title.split("/")[0].trim(),
      projectId: current.id,
      clientName: current.client,
      step: `${pipeline.titleLong} · ${stage.title}`,
      field: "Stage Clearance / Gate Approval",
      oldValue: stage.title,
      newValue: stage.nextStageLabel || "Completed",
      reason: payload.remarks || "Mandatory checklist cleared per SOP"
    });
  };

  const isStageAuthorized = (stage) => {
    if (isMasterAdmin) return true;
    if (activeRole.id === "liaison_officer" && (stage.department === "DISCOM Liaison" || stage.owner?.toLowerCase().includes("liaison"))) {
      return true;
    }
    if (activeRole.id === "epc_engineer" && (stage.department?.toLowerCase().includes("epc") || stage.owner?.toLowerCase().includes("epc"))) {
      return true;
    }
    if (activeRole.id === "stores_manager" && (stage.department?.toLowerCase().includes("stores") || stage.owner?.toLowerCase().includes("stores"))) {
      return true;
    }
    return Boolean(stage.checklist?.some((number) => activeRole.ownedSteps?.includes(number)));
  };

  const roleOwnedStages = pipeline.stages.filter((stage) => isStageAuthorized(stage));
  const isFilteringByRole = !isMasterAdmin && stageFilterMode === "role";
  const displayedStages = isFilteringByRole ? roleOwnedStages : pipeline.stages;
  const isAdaptiveGrid = displayedStages.length <= 4;

  const launchStage = (stage, project = null) => {
    setActionTargetProject(project);
    setSelectedStage(stageWithMeta(stage, pipeline));
    setIsActionSheetOpen(true);
  };

  const filteredProjects = projects.filter((project) => {
    const matchesDistrict = selectedDistrict === "All" || project.district === selectedDistrict;
    const projectTypeCode = (project.leadType === "COM" || project.category === "Commercial" || project.leadCategory === "Commercial") ? "COM" : "DOM";
    const matchesLeadType = selectedLeadType === "All" || projectTypeCode === selectedLeadType;
    const matchesSearch =
      !searchQuery.trim() ||
      project.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.district.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSla = (() => {
      if (selectedSlaFilter === "all") return true;
      const stageObj = getStageById(STAGE_ALIASES[project.stage] || project.stage);
      const slaDays = stageObj?.slaDays || 2;
      const days = project.daysInStage || 0;
      return selectedSlaFilter === "overdue" ? days > slaDays : days <= slaDays;
    })();

    const matchesDate = (() => {
      if (selectedDatePreset === "all") return true;
      const rawDate = project.createdTime || project.createdDate;
      const itemDate = rawDate
        ? new Date(rawDate)
        : new Date(Date.now() - (project.daysInStage || 0) * 86400000);
      if (Number.isNaN(itemDate.getTime())) return false;

      const itemDay = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate());
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      if (selectedDatePreset === "today") return itemDay.getTime() === today.getTime();
      if (selectedDatePreset === "yesterday") {
        const yest = new Date(today);
        yest.setDate(today.getDate() - 1);
        return itemDay.getTime() === yest.getTime();
      }
      if (selectedDatePreset === "7d") {
        const start = new Date(today);
        start.setDate(today.getDate() - 6);
        return itemDay >= start && itemDay <= today;
      }
      if (selectedDatePreset === "month") {
        return itemDate.getFullYear() === now.getFullYear() && itemDate.getMonth() === now.getMonth();
      }
      if (selectedDatePreset === "custom") {
        if (customFromDate) {
          const from = new Date(`${customFromDate}T00:00:00`);
          if (itemDay < from) return false;
        }
        if (customToDate) {
          const to = new Date(`${customToDate}T23:59:59`);
          if (itemDate > to) return false;
        }
        return true;
      }
      return true;
    })();

    return matchesDistrict && matchesLeadType && matchesSearch && matchesSla && matchesDate;
  });

  const pipelineValue = projects
    .filter((project) => {
      const canon = STAGE_ALIASES[project.stage] || project.stage;
      return pipeline.stages.some((stage) => stage.id === canon);
    })
    .reduce((sum, p) => sum + (p.valueNumeric || 0), 0);

  const openStageCount = pipeline.stages.length;
  const closedStageCount = pipeline.closedStages.length;

  const handleDropProject = (project, stage) => {
    const reason = window.prompt(
      `Mark ${project.client} as Dropped / Not Feasible?\n\nEnter mandatory reason for cancellation:`,
      "Commercial non-feasibility"
    );
    if (!reason || !reason.trim()) return;

    setProjects((prev) => prev.filter((p) => p.id !== project.id));
    setDroppedProjects((prev) => [
      {
        id: project.id,
        client: project.client,
        capacity: project.capacity,
        value: project.value,
        district: project.district,
        status: "Not Feasible",
        droppedAtStage: `${pipeline.titleLong} · ${stage.title}`,
        dropReason: reason.trim(),
        dropRemarks: "Manually marked by staff with formal justification.",
        droppedDate: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        droppedBy: activeRole.title.split("/")[0].trim()
      },
      ...prev
    ]);

    addAuditEntry({
      staffName: activeRole.title.split("/")[0].trim(),
      projectId: project.id,
      clientName: project.client,
      step: `${pipeline.titleLong} · ${stage.title}`,
      field: "Project Dropped",
      oldValue: stage.title,
      newValue: "Not Feasible (Archived)",
      reason: reason.trim()
    });

    const leadCode = project.leadId || project.id;
    if (String(leadCode).startsWith("LEAD-")) {
      fetch(`${apiBase}/api/leads/${encodeURIComponent(leadCode)}/stage`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: "sales_not_feasible",
          status: "Not Feasible",
          closure_reason: reason.trim(),
          actor: activeRole.title.split("/")[0].trim()
        })
      }).catch(() => {});
    }

    showNotification(`${project.client} moved to Loss Archive.`);
  };

  const handleReopenClosed = (project) => {
    setReasonDialog({
      mode: "restore",
      project,
      title: `Re-open Lead: ${project.client}`,
      placeholder: "Specify technical/commercial rationale to re-qualify this lead..."
    });
  };

  const handleHoldProject = (project) => {
    setReasonDialog({
      mode: "hold",
      project,
      title: `Place On Hold: ${project.client}`,
      placeholder: "Specify why this installation is temporarily paused (e.g. Roof repair, DISCOM delay)..."
    });
  };

  const handleResumeProject = (project) => {
    const resumeStage = getStageById(project.heldFromStage) || getStageById("exec_material_planning");
    updateProjectStage(project.id, resumeStage, { heldFromStage: null, status: resumeStage.title });
    showNotification(`${project.client} resumed at ${resumeStage.title}.`);
  };

  const closeReasonDialog = () => {
    setReasonDialog(null);
    setReasonText("");
    setReasonError("");
  };

  const submitReasonDialog = (event) => {
    event.preventDefault();
    if (!reasonDialog) return;
    if (reasonText.trim().length < 8) {
      setReasonError("Please provide a clear reason (minimum 8 characters).");
      return;
    }

    const { mode, project } = reasonDialog;
    const actor = activeRole.title.split("/")[0].trim();

    if (mode === "hold") {
      updateProjectStage(project.id, getStageById("exec_on_hold"), {
        heldFromStage: project.stage,
        status: "On Hold"
      });
      addAuditEntry({
        staffName: actor,
        projectId: project.id,
        clientName: project.client,
        step: "2. Project Execution Pipeline · On Hold",
        field: "Project stage",
        oldValue: project.status || project.stage,
        newValue: "On Hold",
        reason: reasonText.trim()
      });
      showNotification(`${project.client} placed on hold.`);
      closeReasonDialog();
      return;
    }

    if (mode === "restore") {
      setDroppedProjects((prev) => prev.filter((lead) => lead.id !== project.id));
      setProjects((prev) => [{
        id: project.id,
        client: project.client,
        capacity: project.capacity,
        district: project.district,
        stage: "sales_qualified",
        stageName: "Qualified",
        status: "Re-opened for re-qualification",
        advanceCleared: false,
        daysInStage: 0,
        value: project.value,
        valueNumeric: project.valueNumeric || 0
      }, ...prev]);
      addAuditEntry({
        staffName: actor,
        projectId: project.id,
        clientName: project.client,
        step: "1. Sales Pipeline · Loss Archive",
        field: "Re-opened lead",
        oldValue: project.dropReason || "Lost",
        newValue: "Re-opened at Qualified",
        reason: reasonText.trim()
      });
      showNotification(`${project.client} restored to 1. Sales Pipeline at Qualified.`);
      closeReasonDialog();
    }
  };

  // Open Stage Swimlane Column Renderer (High-Craft Linear/Attio Style with Depth & Status Accents)
  const renderStageLane = (stage, isAdaptive = false) => {
    const stageMeta = stageWithMeta(stage, pipeline);
    const matchedProjects = filteredProjects.filter((project) => {
      // 1. In Subsidy Flow Pipeline: match projects in subsidy flow (final step of lifecycle)
      if (pipeline.id === "subsidy") {
        const canon = STAGE_ALIASES[project.stage] || project.stage;
        return canon === stage.id;
      }

      // 2. In Project Execution Pipeline: multi-track parallel routing
      if (pipeline.id === "execution") {
        if (activeRole.id === "liaison_officer") {
          const lStage = project.liaisonStage || (["exec_registration", "exec_eb_application_submitted", "exec_eb_inspection_pending", "exec_system_activated"].includes(project.stage) ? project.stage : null);
          const canon = STAGE_ALIASES[lStage] || lStage;
          return canon === stage.id;
        }

        if (activeRole.id === "stores_manager" || activeRole.id === "epc_engineer") {
          const epcStage = project.epcStage || (["exec_material_planning", "exec_material_dispatched", "exec_installation_in_progress", "exec_installation_completed", "exec_system_activated"].includes(project.stage) ? project.stage : null);
          const canon = STAGE_ALIASES[epcStage] || epcStage;
          return canon === stage.id;
        }

        // Full Pipeline / Super Admin view
        const canon = STAGE_ALIASES[project.stage] || project.stage;
        return canon === stage.id || project.liaisonStage === stage.id || project.epcStage === stage.id;
      }

      // 3. Sales Pipeline (Standard)
      const canon = STAGE_ALIASES[project.stage] || project.stage;
      return canon === stage.id;
    });
    const stageTotalVal = matchedProjects.reduce((sum, p) => sum + (p.valueNumeric || 0), 0);
    const authorized = isStageAuthorized(stage);
    const isTargetStep = Boolean(stepParam) && stage.checklist.includes(parseInt(stepParam.replace(/^[^0-9]+/, ""), 10));
    const isInfoOpen = expandedInfoStageId === stage.id;

    // Read dynamic SLA from Settings config if configured by admin
    let dynamicSla = stage.slaDays;
    let dynamicSlaHours = 0;
    try {
      const savedConfig = localStorage.getItem("nirt_sales_stages_config");
      if (savedConfig) {
        const parsed = JSON.parse(savedConfig);
        const match = parsed.find(
          (s) => s.code?.toLowerCase() === stage.id?.replace("sales_", "").toLowerCase() ||
                 s.name?.toLowerCase() === stage.title?.toLowerCase()
        );
        if (match) {
          if (match.slaDays !== undefined && match.slaDays !== null) dynamicSla = match.slaDays;
          if (match.slaHours !== undefined && match.slaHours !== null) dynamicSlaHours = match.slaHours;
        }
      }
    } catch {}

    const stageSlaLabel = dynamicSlaHours > 0 ? `${dynamicSla}d ${dynamicSlaHours}h` : `${dynamicSla}d`;

    return (
      <section
        key={stage.id}
        id={`stage-lane-${stage.id}`}
        className={`${
          isAdaptive ? "w-full" : "w-[305px] sm:w-[320px] shrink-0"
        } bg-slate-50 border border-slate-300/50 rounded-2xl p-3.5 flex flex-col shadow-xs transition-all duration-200 ${
          isTargetStep ? "ring-2 ring-blue-500 border-blue-400 bg-blue-50/50" : ""
        }`}
      >
        {/* Compact Column Header */}
        <div className="pb-2.5 mb-2.5 border-b border-slate-200">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-5 h-5 rounded-md bg-zinc-900 text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                {String(stage.number).padStart(2, "0")}
              </span>
              <h3 className="text-xs font-bold text-zinc-900 tracking-tight leading-snug truncate" title={stage.title}>
                {stage.title}
              </h3>
            </div>
            
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-white text-zinc-700 border border-zinc-200 shadow-2xs">
                {matchedProjects.length}
              </span>
              {matchedProjects.length > 0 && (
                <button
                  type="button"
                  onClick={() => toggleStageCards(matchedProjects.map((p) => p.id))}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors"
                  title="Toggle collapse / expand for this stage's cards"
                >
                  <ChevronsUpDown className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setExpandedInfoStageId(isInfoOpen ? null : stage.id)}
                className={`p-1 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors ${
                  isInfoOpen ? "bg-zinc-200 text-zinc-900" : ""
                }`}
                title="Stage info, SLA & gate rule"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono mt-1 pt-0.5">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-zinc-400" />
              SLA {stageSlaLabel}
            </span>
            <span className="font-semibold text-zinc-700">
              {stageTotalVal > 0 ? formatINR(stageTotalVal) : "—"}
            </span>
          </div>

          {/* Expandable Stage Details Tray */}
          {isInfoOpen && (
            <div className="mt-2 p-2 rounded-xl bg-white border border-zinc-200 text-[11px] space-y-1.5 animate-in fade-in duration-150 shadow-xs">
              <p className="text-zinc-600 text-[10px] leading-relaxed">{stage.description}</p>
              <div className="flex items-center gap-1 flex-wrap pt-1 border-t border-zinc-100">
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-700">
                  {stage.responsibleRole}
                </span>
                {stage.isHardGate && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                    Hard Gate
                  </span>
                )}
              </div>
              <div className="pt-1 border-t border-zinc-100 text-[10px]">
                <strong className="text-zinc-700">Gate: </strong>
                <span className="text-zinc-600">{stage.gateRule}</span>
              </div>
            </div>
          )}
        </div>

        {/* Deals Container */}
        <div className="space-y-2.5 min-h-[140px] max-h-[calc(100vh-300px)] overflow-y-auto pr-1 flex-1 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]">
          {matchedProjects.map((project) => {
            const hardLocked = Boolean(stage.requiresAdvance) && !project.advanceCleared;
            const canAdvance = authorized && !hardLocked;
            const slaExceeded = (project.daysInStage || 0) > dynamicSla;
            const slaWarning = (project.daysInStage || 0) >= dynamicSla * 0.8;
            const slaBadgeStyle = slaExceeded
              ? "bg-rose-50 text-rose-700 font-bold"
              : slaWarning
              ? "bg-slate-100 text-slate-800 font-bold"
              : "bg-slate-100 text-slate-600";
            const cardAccent = slaExceeded
              ? "border-l-4 border-l-rose-500"
              : slaWarning
              ? "border-l-4 border-l-blue-400"
              : "border-l-4 border-l-slate-300";

            const expanded = isCardExpanded(project.id);
            const typeCode = (project.leadType === "COM" || project.category === "Commercial" || project.leadCategory === "Commercial") ? "COM" : "DOM";
            const isConfirmed = Boolean(
              project.entityType === "PROJECT" ||
              project.stage === "sales_deal_confirmed" ||
              project.stage === "sales_advance_received" ||
              pipeline.id !== "sales"
            );

            return (
              <article
                key={project.id}
                className={`rounded-xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-200 group ${cardAccent} ${
                  hardLocked 
                    ? "bg-rose-50/20 ring-1 ring-rose-200/50 hover:border-rose-300" 
                    : "hover:border-slate-300/90"
                }`}
              >
                {/* Card Header (Always Visible - Click to toggle accordion) */}
                <div
                  onClick={() => toggleCardAccordion(project.id)}
                  className="p-3 cursor-pointer select-none space-y-1.5 hover:bg-slate-50/60 rounded-xl transition-colors"
                >
                  {/* Top Row: Entity Badge, Lead Type (DOM/COM), ID, Capacity/Source & Chevron */}
                  <div className="flex items-center justify-between gap-1.5 text-[11px] text-slate-400 font-mono">
                    <div className="flex items-center gap-1 min-w-0">
                      {project.entityType === "PROJECT" ? (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          PROJECT
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                          LEAD
                        </span>
                      )}
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                          typeCode === "COM"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                        title={typeCode === "COM" ? "Commercial (COM)" : "Residential / Domestic (DOM)"}
                      >
                        {typeCode}
                      </span>
                      <span className="font-semibold text-slate-700 tracking-wide uppercase truncate max-w-[105px]" title={project.projectId || project.leadId || project.id}>
                        {project.projectId || project.leadId || project.id}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isConfirmed && (project.capacity || project.capacityKw) ? (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 whitespace-nowrap">
                          {project.capacity || `${project.capacityKw || 0} kW`}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 whitespace-nowrap">
                          {project.source || "Meta Ads"}
                        </span>
                      )}
                      <button
                        type="button"
                        className="p-0.5 rounded text-slate-400 hover:text-slate-700 transition-colors"
                        aria-label={expanded ? "Collapse details" : "Expand details"}
                      >
                        {expanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Client Name & SLA Pill */}
                  <div className="flex items-center justify-between gap-2">
                    <h4
                      onClick={(e) => {
                        e.stopPropagation();
                        setLeadDrawerTarget({ project, stage });
                      }}
                      className="text-sm font-semibold text-slate-900 truncate group-hover:text-blue-600 hover:underline transition-colors cursor-pointer"
                      title="Click to view full Lead Form details"
                    >
                      {project.client}
                    </h4>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 font-mono ${slaBadgeStyle}`}>
                      {project.daysInStage || 0}d
                    </span>
                  </div>

                  {/* Location & Quick Tariff (Only shown when confirmed) */}
                  <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                    <p className="truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{project.district || project.location || "Tamil Nadu"}</span>
                    </p>
                    {isConfirmed && project.tariff && (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
                        {project.tariff}
                      </span>
                    )}
                  </div>
                </div>

                {/* Expandable Accordion Body */}
                {expanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-slate-100 space-y-2.5 animate-in fade-in duration-150">
                    {/* Financial Value & SLA Meter */}
                    <div className="flex items-center justify-between pt-1 text-xs font-mono tabular-nums">
                      <span className="font-bold text-slate-900 text-sm">
                        {isConfirmed && (project.valueNumeric > 0 || project.value) ? (
                          typeof project.value === 'number' ? formatINR(project.value) : project.value
                        ) : (
                          <span className="text-slate-400 font-medium text-xs font-sans">Quotation Pending</span>
                        )}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${slaBadgeStyle}`}>
                        {project.daysInStage || 0}d / {stage.slaDays}d SLA
                      </span>
                    </div>

                    {hardLocked && (
                      <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[10px] flex items-center gap-1.5 font-semibold">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>Negotiated Advance Gate Lock</span>
                      </div>
                    )}

                    {(stage.id === "exec_registration" || stage.id === "step_08") && (
                      <div className="p-2 rounded-lg bg-blue-50/70 border border-blue-200/80 text-blue-900 text-[10px] flex items-center justify-between font-mono">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>KYC Sub-Pipeline</span>
                        </span>
                        <span className="font-bold px-1.5 py-0.5 rounded bg-white text-blue-700 border border-blue-200 shadow-2xs">
                          {project.documents?.filter(d => d.status === "Verified").length || 3}/5 Ready
                        </span>
                      </div>
                    )}

                    {stage.id === "exec_eb_application_submitted" && (
                      <div className="p-2 rounded-lg bg-blue-50/70 border border-blue-200/80 text-blue-900 text-[10px] flex items-center justify-between font-mono">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>EB App: {project.ebApplicationNumber || "TNEB-NM-4410"}</span>
                        </span>
                        <span className="font-bold px-1.5 py-0.5 rounded bg-white text-emerald-700 border border-emerald-200 shadow-2xs">
                          Docket Filed ✓
                        </span>
                      </div>
                    )}

                    {stage.id === "exec_eb_inspection_pending" && (
                      <div className="p-2 rounded-lg bg-blue-50/70 border border-blue-200/80 text-blue-900 text-[10px] flex items-center justify-between font-mono">
                        <span className="flex items-center gap-1.5 font-semibold truncate max-w-[155px]">
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{project.inspectorDetails ? project.inspectorDetails.split(",")[0] : "AE / O&M"}</span>
                        </span>
                        <span className="font-bold px-1.5 py-0.5 rounded bg-white text-blue-700 border border-blue-200 shadow-2xs shrink-0">
                          {project.pendingCorrections && !project.pendingCorrections.includes("None") ? "Pending Defect Fix" : "Inspection Cleared"}
                        </span>
                      </div>
                    )}

                    {stage.id === "exec_system_activated" && (
                      <div className="p-2 rounded-lg bg-emerald-50/80 border border-emerald-200 text-emerald-950 text-[10px] flex items-center justify-between font-mono">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <Zap className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Reading: {project.initialGenerationReading ? `${project.initialGenerationReading} kWh` : "14.5 kWh"}</span>
                        </span>
                        <span className="font-bold px-1.5 py-0.5 rounded bg-white text-emerald-700 border border-emerald-200 shadow-2xs">
                          Active ✓
                        </span>
                      </div>
                    )}

                    {/* Multi-Track Parallel Badges (Liaison & EPC) */}
                    {(project.liaisonStage || project.epcStage) && (
                      <div className="pt-1 flex flex-wrap items-center gap-1 font-mono text-[9px]">
                        {project.liaisonStage && (
                          <span
                            className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1 font-semibold"
                            title={`DISCOM Liaison: ${getStageById(project.liaisonStage)?.title || project.liaisonStage}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            EB: {getStageById(project.liaisonStage)?.shortTitle || getStageById(project.liaisonStage)?.title?.split(" ")[0] || "Liaison"}
                          </span>
                        )}
                        {project.epcStage && (
                          <span
                            className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1 font-semibold"
                            title={`EPC Site: ${getStageById(project.epcStage)?.title || project.epcStage}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                            EPC: {getStageById(project.epcStage)?.shortTitle || getStageById(project.epcStage)?.title?.split(" ")[0] || "Site"}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Card Action Buttons (Outline & Contextual) */}
                    <div className="pt-2 flex items-center justify-between gap-1.5 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditTargetProject(project);
                          setIsEditModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="Audit Stage Reassignment"
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center gap-1.5">
                        {stage.pipelineId === "sales" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const isCommercial = project.category === "Commercial" || project.leadCategory === "Commercial" || parseFloat(project.capacity || 0) >= 20;
                              if (isCommercial) {
                                setCommercialProposalTarget(project);
                              } else {
                                setOrderClosingTarget(project);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title={
                              (project.category === "Commercial" || project.leadCategory === "Commercial" || parseFloat(project.capacity || 0) >= 20)
                                ? "Generate Commercial Techno-Proposal & DPR"
                                : "Generate Order Closing Form (V1.26)"
                            }
                          >
                            {(project.category === "Commercial" || project.leadCategory === "Commercial" || parseFloat(project.capacity || 0) >= 20) ? (
                              <Building2 className="w-3.5 h-3.5 text-blue-600" />
                            ) : (
                              <FileText className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {stage.pipelineId === "sales" && stage.id !== "sales_deal_confirmed" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDropProject(project, stage);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Mark as Not Feasible / Lost"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {stage.pipelineId === "execution" && stage.id !== "exec_on_hold" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleHoldProject(project);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            title="Pause project on hold"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLeadDrawerTarget({ project, stage });
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                          title="View Lead Form Data"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          disabled={!canAdvance}
                          onClick={(e) => {
                            e.stopPropagation();
                            launchStage(stage, project);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                            canAdvance
                              ? "border border-slate-200 text-slate-700 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 group-hover:border-slate-300 shadow-2xs active:scale-95"
                              : "border border-slate-100 text-slate-300 bg-slate-50 cursor-not-allowed"
                          }`}
                        >
                          <span>{stage.actionLabel || "Advance"}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {matchedProjects.length === 0 && (
            <div className="h-28 rounded-xl border border-dashed border-zinc-200 flex flex-col items-center justify-center text-center p-3 text-zinc-400">
              <Clock className="w-5 h-5 mb-1 stroke-[1.5] text-zinc-300" />
              <span className="text-[11px] font-medium">No projects in stage</span>
            </div>
          )}
        </div>

        {/* Column Footer */}
        <div className="pt-2 border-t border-zinc-200/60 mt-2">
          {stage.id === "sales_new_enquiry" ? (
            <button
              type="button"
              onClick={() => launchStage(stage, null)}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-300 bg-white text-slate-800 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-2xs active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Enquiry</span>
            </button>
          ) : (
            <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 font-mono">
              <Waypoints className="w-3 h-3" />
              <span>Advance from prior stage</span>
            </div>
          )}
        </div>
      </section>
    );
  };

  // Closed Stage Swimlane Card Renderer
  const renderClosedLane = (stage) => {
    const matchedProjects = filteredProjects.filter((project) => {
      // 1. In Subsidy Flow Pipeline: match projects in subsidy flow (final step of lifecycle)
      if (pipeline.id === "subsidy") {
        const canon = STAGE_ALIASES[project.stage] || project.stage;
        return canon === stage.id;
      }

      // 2. In Project Execution Pipeline: multi-track parallel routing
      if (pipeline.id === "execution") {
        if (activeRole.id === "liaison_officer") {
          const lStage = project.liaisonStage || (["exec_registration", "exec_eb_application_submitted", "exec_eb_inspection_pending", "exec_system_activated"].includes(project.stage) ? project.stage : null);
          const canon = STAGE_ALIASES[lStage] || lStage;
          return canon === stage.id;
        }

        if (activeRole.id === "stores_manager" || activeRole.id === "epc_engineer") {
          const epcStage = project.epcStage || (["exec_material_planning", "exec_material_dispatched", "exec_installation_in_progress", "exec_installation_completed", "exec_system_activated"].includes(project.stage) ? project.stage : null);
          const canon = STAGE_ALIASES[epcStage] || epcStage;
          return canon === stage.id;
        }

        // Full Pipeline / Super Admin view
        const canon = STAGE_ALIASES[project.stage] || project.stage;
        return canon === stage.id || project.liaisonStage === stage.id || project.epcStage === stage.id;
      }

      // 3. Sales Pipeline (Standard)
      const canon = STAGE_ALIASES[project.stage] || project.stage;
      return canon === stage.id;
    });
    const isWon = stage.outcome === "won";
    const isPaused = stage.outcome === "paused";
    const isLost = stage.outcome === "lost";

    const badgeStyle = isWon
      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
      : isPaused
        ? "bg-rose-50 text-rose-800 border-rose-200"
        : "bg-rose-50 text-rose-700 border-rose-200";

    const dotStyle = isWon
      ? "bg-emerald-500"
      : isPaused
        ? "bg-rose-500"
        : "bg-rose-500";

    return (
      <section 
        key={stage.id} 
        className={`rounded-2xl border p-4 space-y-3 bg-white shadow-xs ${
          isWon ? "border-emerald-200/80" : "border-zinc-200/90"
        }`}
      >
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-zinc-100">
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${dotStyle}`} />
              <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-tight">
                {stage.title}
              </h3>
            </div>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">{stage.description}</p>
          </div>
          <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border ${badgeStyle}`}>
            {matchedProjects.length}
          </span>
        </div>

        <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]">
          {matchedProjects.map((project) => {
            const typeCode = (project.leadType === "COM" || project.category === "Commercial" || project.leadCategory === "Commercial") ? "COM" : "DOM";
            const isConfirmed = Boolean(
              isWon ||
              project.entityType === "PROJECT" ||
              project.stage === "sales_deal_confirmed" ||
              project.stage === "sales_advance_received" ||
              pipeline.id !== "sales"
            );

            return (
              <div key={project.id} className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-slate-300 transition-all space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-zinc-400">{project.id}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${
                        typeCode === "COM"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-blue-50 text-blue-700 border-blue-200"
                      }`} title={typeCode === "COM" ? "Commercial (COM)" : "Residential / Domestic (DOM)"}>
                        {typeCode}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-zinc-900 truncate mt-0.5">{project.client}</div>
                  </div>
                  <span className="text-xs font-bold text-zinc-900 font-mono">
                    {isConfirmed && project.value ? project.value : "—"}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                  <span>{isConfirmed && project.capacity ? `${project.capacity} · ` : ""}{project.district}</span>
                  <span className={`font-bold px-1.5 py-0.2 rounded border ${badgeStyle}`}>
                    {stage.title}
                  </span>
                </div>

                {/* Action Buttons for Closed Stages */}
              <div className="flex items-center justify-end gap-1.5 pt-1.5 border-t border-zinc-200/60">
                {isLost && (
                  <button
                    type="button"
                    onClick={() => handleReopenClosed(project)}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-900 hover:text-white transition-all shadow-2xs"
                  >
                    Re-open Lead
                  </button>
                )}

                {isPaused && (
                  <button
                    type="button"
                    onClick={() => handleResumeProject(project)}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-all flex items-center gap-1 shadow-2xs"
                  >
                    <PlayCircle className="w-3 h-3" />
                    <span>Resume</span>
                  </button>
                )}

                {isWon && (
                  <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Stage Cleared</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}

          {matchedProjects.length === 0 && (
            <div className="h-20 rounded-xl border border-dashed border-zinc-200 flex items-center justify-center text-xs text-zinc-400">
              No projects in {stage.title}
            </div>
          )}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Floating Notification */}
      {statusNotification && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-zinc-900 text-white text-xs font-semibold shadow-2xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2 border border-zinc-800 max-w-md">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
            <span>{statusNotification}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotification(null)}
            className="text-zinc-300 hover:text-white text-xs font-mono px-2 py-1 rounded-md hover:bg-zinc-800 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* BAR 1: Compact Top Header with Integrated 3-Pipeline Switcher & Active Role  */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 sm:p-4  ">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                Role: {activeRole.title}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-black text-zinc-900 tracking-tight mt-0.5">
              Operations Pipeline Board
            </h1>
          </div>

          {/* Sleek Segmented 3-Pipeline Switcher Tabs (Replaces 140px Giant Cards) */}
          
        </div>

        {/* Compact Metrics Strip */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 gap-1">
            {PIPELINE_LIST.map((item) => {
              const isSelected = selectedPipelineKey === item.id;
              const openCount = projects.filter((p) => {
                const canon = STAGE_ALIASES[p.stage] || p.stage;
                return item.stages.some((s) => s.id === canon);
              }).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToPipeline(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-white text-slate-900 shadow-xs border border-slate-200/80"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>{item.code}. {item.title.replace(" Pipeline", "")}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? "bg-blue-100 text-blue-700 font-bold" : "bg-slate-200/80 text-slate-600"
                  }`}>
                    {openCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* BAR 2: Unified Control Toolbar (Merges View Modes + Role Filter + Search + District) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 p-2 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
        <div className="flex items-center gap-2 flex-wrap">
          {/* 3 View Tabs */}
          <div className="flex items-center space-x-1 p-0.5 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode("active")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === "active" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              <span>Open ({pipeline.stages.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("closed")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === "closed" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Closed ({pipeline.closedStages.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("archive")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === "archive" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Archive className="w-3.5 h-3.5 text-slate-500" />
              <span>Archive ({droppedProjects.length})</span>
            </button>
          </div>

          {/* Integrated Role Filter Toggle (Eliminates the separate 4th bar) */}
          {!isMasterAdmin && (
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-xl border border-slate-200/70">
              <button
                type="button"
                onClick={() => setStageFilterMode("role")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  stageFilterMode === "role"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                My Stages ({roleOwnedStages.length})
              </button>
              <button
                type="button"
                onClick={() => setStageFilterMode("all")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  stageFilterMode === "all"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Full Pipeline ({pipeline.stages.length})
              </button>
            </div>
          )}

          {/* Global Density / Accordion Toggle */}
          <button
            type="button"
            onClick={toggleGlobalAccordion}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors shadow-2xs"
            title={isCompactView ? "Expand all cards to show full details" : "Collapse all cards for 30+ daily leads density"}
          >
            {isCompactView ? (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Expand All</span>
              </>
            ) : (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-slate-600" />
                <span>Compact Cards</span>
              </>
            )}
          </button>

          {/* Lead Type Segmented Filter (DOM / COM) */}
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-xl border border-slate-200/70 text-xs">
            <button
              type="button"
              onClick={() => setSelectedLeadType("All")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                selectedLeadType === "All"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All Types
            </button>
            <button
              type="button"
              onClick={() => setSelectedLeadType("DOM")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
                selectedLeadType === "DOM"
                  ? "bg-white text-blue-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Residential / Domestic Solar"
            >
              {/* <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> */}
              <span className="text-blue-700 font-bold">DOM</span>
              <span className="hidden xl:inline text-[9px] text-slate-400 font-normal">(Domestic)</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedLeadType("COM")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
                selectedLeadType === "COM"
                  ? "bg-white text-emerald-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Commercial / Industrial Solar"
            >
              {/* <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> */}
              <span className="text-emerald-700 font-bold">COM</span>
              <span className="hidden xl:inline text-[9px] text-slate-400 font-normal">(Commercial)</span>
            </button>
          </div>
        </div>

        {/* Search, District Filter & Excel Upload Button */}
        <div className="flex items-center gap-2 flex-1 sm:justify-end">
          {selectedPipelineKey === "sales" && (
            <button
              type="button"
              onClick={handleSyncMetaLeads}
              disabled={isSyncingMeta}
              className="rounded-lg border border-blue-600 bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer"
              title="Pull latest leads directly from Meta Ads"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingMeta ? "animate-spin" : ""}`} />
              <span>{isSyncingMeta ? "Syncing..." : "Sync Meta Leads"}</span>
            </button>
          )}
          {selectedPipelineKey === "sales" && can("sales", "create") && (
            <button
              type="button"
              onClick={() => setIsExcelImportModalOpen(true)}
              className="rounded-lg border border-slate-900 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
              title="Upload Excel/CSV lead sheets into Sales Pipeline"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Upload Leads</span>
            </button>
          )}

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client, ID, district..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 placeholder:text-slate-400 font-medium"
            />
          </div>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            {DISTRICTS.map((district) => (
              <option key={district} value={district}>{district === "All" ? "All circles" : district}</option>
            ))}
          </select>

          {/* SLA Status Filter */}
          <select
            value={selectedSlaFilter}
            onChange={(e) => setSelectedSlaFilter(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
            title="Filter cards by SLA status"
          >
            <option value="all">All SLA</option>
            <option value="on_time">On Time</option>
            <option value="overdue">Overdue</option>
          </select>

          {/* Date Preset Filter */}
          <select
            value={selectedDatePreset}
            onChange={(e) => setSelectedDatePreset(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
            title="Filter leads by date"
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="7d">Last 7 Days</option>
            <option value="month">This Month</option>
            <option value="custom">Custom Range</option>
          </select>

          {selectedDatePreset === "custom" && (
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1">
              <input
                type="date"
                value={customFromDate}
                onChange={(e) => setCustomFromDate(e.target.value)}
                className="text-[11px] bg-transparent text-slate-800 font-mono focus:outline-none cursor-pointer"
                title="From Date"
              />
              <span className="text-[10px] text-slate-400">to</span>
              <input
                type="date"
                value={customToDate}
                onChange={(e) => setCustomToDate(e.target.value)}
                className="text-[11px] bg-transparent text-slate-800 font-mono focus:outline-none cursor-pointer"
                title="To Date"
              />
              {(customFromDate || customToDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomFromDate("");
                    setCustomToDate("");
                    setSelectedDatePreset("all");
                  }}
                  className="p-0.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  title="Clear custom date range"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* VIEW 1: OPEN STAGES KANBAN BOARD */}
      {viewMode === "active" && (
        <div className="space-y-3">
          {displayedStages.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 space-y-3 shadow-xs">
              <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">
                No stages assigned to {activeRole.title} in {pipeline.titleLong}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Your role does not own steps in this pipeline. Switch to Full Pipeline view to inspect cross-functional progress.
              </p>
              <button
                type="button"
                onClick={() => setStageFilterMode("all")}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white shadow-xs hover:bg-black transition-colors"
              >
                View Full Pipeline Board
              </button>
            </div>
          ) : isAdaptiveGrid ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 w-full pb-6 pt-1">
              {displayedStages.map((stage) => renderStageLane(stage, true))}
            </div>
          ) : (
            <div className="flex items-start space-x-3.5 overflow-x-auto pb-6 pt-1 [-webkit-overflow-scrolling:touch]">
              {displayedStages.map((stage) => renderStageLane(stage, false))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: CLOSED STAGES (Won, Lost, Hold) */}
      {viewMode === "closed" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-zinc-900">
                  {pipeline.titleLong} · Closed Stages
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Milestone outcomes and terminal project states ({pipeline.closedStages.length} closed classifications).
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-xl bg-zinc-100 text-zinc-700">
                {pipeline.closedStages.length} Closed Categories
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pipeline.closedStages.map((stage) => renderClosedLane(stage))}
          </div>
        </div>
      )}

      {/* VIEW 3: LOSS ARCHIVE */}
      {viewMode === "archive" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl">
            <h3 className="text-sm font-bold text-zinc-900">
              Pipeline Loss & Cancellation Archive
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Historical ledger of dropped leads, non-feasible structures, and canceled orders with root cause analysis.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">Project ID</th>
                  <th className="p-3">Client</th>
                  <th className="p-3">Capacity</th>
                  <th className="p-3">Dropped At</th>
                  <th className="p-3">Root Cause</th>
                  <th className="p-3">Remarks</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y border-zinc-100">
                {droppedProjects.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-zinc-900">{item.id}</td>
                    <td className="p-3 font-semibold text-zinc-900">{item.client}</td>
                    <td className="p-3 font-mono text-zinc-600">{item.capacity}</td>
                    <td className="p-3 text-zinc-600">{item.droppedAtStage}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        {item.dropReason}
                      </span>
                    </td>
                    <td className="p-3 max-w-xs text-zinc-600 truncate" title={item.dropRemarks}>
                      {item.dropRemarks}
                    </td>
                    <td className="p-3 text-zinc-400 font-mono">{item.droppedDate}</td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleReopenClosed(item)}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
                      >
                        Re-open Lead
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Action Sheets & Modals */}
      {isActionSheetOpen && selectedStage && (
        <QuickActionSheet
          isOpen={isActionSheetOpen}
          onClose={() => setIsActionSheetOpen(false)}
          stage={selectedStage}
          project={actionTargetProject}
          onSuccess={handleActionComplete}
        />
      )}

      {isEditModalOpen && editTargetProject && (
        <EditWithReasonModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          project={editTargetProject}
          pipelineStages={pipeline.stages}
          onSave={({ nextStage, reason }) => {
            updateProjectStage(editTargetProject.id, nextStage, { status: nextStage.title });
            addAuditEntry({
              staffName: activeRole.title.split("/")[0].trim(),
              projectId: editTargetProject.id,
              clientName: editTargetProject.client,
              step: `${pipeline.titleLong} · Stage Reassignment`,
              field: "Stage Jump / Reassignment",
              oldValue: editTargetProject.status || editTargetProject.stage,
              newValue: nextStage.title,
              reason: reason.trim()
            });
            showNotification(`${editTargetProject.client} reassigned to ${nextStage.title}.`);
            setIsEditModalOpen(false);
          }}
        />
      )}

      {/* Reason Dialog Portal */}
      {reasonDialog &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-zinc-200 p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-zinc-900">{reasonDialog.title}</h3>
                <button
                  type="button"
                  onClick={closeReasonDialog}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={submitReasonDialog} className="space-y-3">
                <div>
                  <textarea
                    rows={3}
                    value={reasonText}
                    onChange={(e) => {
                      setReasonText(e.target.value);
                      if (reasonError) setReasonError("");
                    }}
                    placeholder={reasonDialog.placeholder}
                    className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 placeholder:text-zinc-400"
                  />
                  {reasonError && <p className="text-[11px] text-rose-600 mt-1">{reasonError}</p>}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
                  <button
                    type="button"
                    onClick={closeReasonDialog}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900 text-white hover:bg-black shadow-xs"
                  >
                    Confirm Action
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Excel Lead Import Modal */}
      <ExcelLeadImportModal
        isOpen={isExcelImportModalOpen}
        onClose={() => setIsExcelImportModalOpen(false)}
        onImportSuccess={(newProjects) => {
          setProjects((prev) => [...newProjects, ...prev]);
          showNotification(`Successfully batch-imported ${newProjects.length} leads into Sales Pipeline.`);
        }}
      />

      {/* Official V1.26 Order Closing Form Modal (Domestic) */}
      {orderClosingTarget && (
        <OrderClosingFormModal
          isOpen={!!orderClosingTarget}
          onClose={() => setOrderClosingTarget(null)}
          data={orderClosingTarget}
        />
      )}

      {/* Official Commercial Techno-Proposal & DPR Modal (Commercial 20kW - 100kW) */}
      {commercialProposalTarget && (
        <CommercialProposalModal
          isOpen={!!commercialProposalTarget}
          onClose={() => setCommercialProposalTarget(null)}
          data={commercialProposalTarget}
        />
      )}

      {/* Facebook Lead Ads Style Right Slide-Over Drawer */}
      {leadDrawerTarget && createPortal(
        <div
          className="fixed inset-0 z-[9999] bg-slate-900/40 backdrop-blur-[1px] flex justify-end animate-in fade-in duration-150"
          onClick={() => setLeadDrawerTarget(null)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200">
                    {leadDrawerTarget.project.leadId || leadDrawerTarget.project.id}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    leadDrawerTarget.project.leadType === "COM"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-blue-50 text-blue-700 border-blue-200"
                  }`}>
                    {leadDrawerTarget.project.leadType || "DOM"}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {leadDrawerTarget.project.source || "Meta Ads"}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1.5 truncate">
                  {leadDrawerTarget.project.client}
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  {leadDrawerTarget.project.district || "Tamil Nadu"} • Stage: {leadDrawerTarget.stage?.title || leadDrawerTarget.project.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLeadDrawerTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* Quick Contact Block */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Contact Information
                </div>
                <div className="grid grid-cols-1 gap-2 font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>Phone</span>
                    </span>
                    <span className="font-bold text-slate-900">
                      {leadDrawerTarget.project.phone || "Not provided"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>Email</span>
                    </span>
                    <span className="font-semibold text-slate-800 truncate max-w-[220px]">
                      {leadDrawerTarget.project.email || "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Submitted</span>
                    </span>
                    <span className="text-slate-700">
                      {leadDrawerTarget.project.createdTime
                        ? new Date(leadDrawerTarget.project.createdTime).toLocaleString("en-IN")
                        : "On file"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Meta Lead Form Questions & Answers */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                    Lead Form Responses
                  </span>
                  {leadDrawerTarget.project.metaLeadgenId && (
                    <span className="text-[10px] font-mono text-slate-400">
                      ID: {leadDrawerTarget.project.metaLeadgenId}
                    </span>
                  )}
                </div>

                {leadDrawerTarget.project.rawPayload?.field_data?.length > 0 ? (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                    {leadDrawerTarget.project.rawPayload.field_data.map((field, idx) => {
                      const labelMap = {
                        full_name: "Full Name",
                        phone_number: "Phone Number",
                        email: "Email Address",
                        choose_your_district: "District / Location",
                        conditional_question_1: "Solar Category",
                        conditional_question_2: "Monthly EB Bill Range",
                        "when_are_you_planning_to_proceed_with_the_installation?": "Installation Timeline"
                      };
                      const label =
                        labelMap[field.name] ||
                        String(field.name || "")
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (c) => c.toUpperCase());
                      const val = Array.isArray(field.values) ? field.values.join(", ") : "";
                      return (
                        <div key={idx} className="p-3 space-y-0.5 hover:bg-slate-50/60">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                            {label}
                          </div>
                          <div className="text-xs font-semibold text-slate-900 break-words">
                            {val || "—"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 font-mono">
                    Basic intake lead ({leadDrawerTarget.project.source || "CRM"}). Advance stage to capture site survey & BoM fields.
                  </div>
                )}
              </div>

              {/* Stage & Owner Reassignment (With Mandatory Audit Reason) */}
              <form onSubmit={handleDrawerReassign} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 font-mono">
                    Reassign Stage / Owner
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">Logged to Audit</span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <select
                    value={reassignStageId}
                    onChange={(e) => setReassignStageId(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-slate-900"
                  >
                    {[...pipeline.stages, ...pipeline.closedStages].map((st) => (
                      <option key={st.id} value={st.id}>
                        {String(st.number).padStart(2, "0")}. {st.title}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={reassignOwner}
                    onChange={(e) => setReassignOwner(e.target.value)}
                    placeholder="Assign Staff / Owner (e.g. Rajkumar S)"
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />

                  <input
                    type="text"
                    value={reassignReason}
                    onChange={(e) => setReassignReason(e.target.value)}
                    placeholder="Mandatory audit reason (min 5 chars)..."
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isReassigning}
                  className="w-full py-1.5 px-3 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-black disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isReassigning ? "Saving..." : "Apply Reassignment"}
                </button>
              </form>

              {/* Live Audit History from Backend */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                    Audit History (Supabase)
                  </span>
                  {loadingAudit && <span className="text-[10px] font-mono text-slate-400">Loading...</span>}
                </div>

                {drawerAuditLogs.length > 0 ? (
                  <div className="space-y-1.5">
                    {drawerAuditLogs.map((log) => (
                      <div key={log.id} className="p-2.5 rounded-lg bg-white border border-slate-200 text-[11px] space-y-0.5">
                        <div className="flex items-center justify-between font-mono">
                          <span className="font-bold text-slate-800">{log.action}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(log.created_at).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="text-slate-600">
                          By <strong>{log.actor}</strong>
                          {log.new_value?.stage ? ` → ${log.new_value.status || log.new_value.stage}` : ""}
                          {log.new_value?.assignedOwner ? ` • Owner: ${log.new_value.assignedOwner}` : ""}
                        </div>
                        {log.new_value?.reason && (
                          <div className="text-[10px] text-slate-500 italic">"{log.new_value.reason}"</div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-lg border border-dashed border-slate-200 text-center text-[11px] text-slate-400 font-mono">
                    No audit entries recorded yet for this lead.
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {leadDrawerTarget.project.phone && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        window.location.href = `tel:${leadDrawerTarget.project.phone}`;
                      }}
                      className="px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-600" />
                      <span>Call</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const clean = leadDrawerTarget.project.phone.replace(/[^0-9]/g, "");
                        const num = clean.length === 10 ? `91${clean}` : clean;
                        window.open(`https://wa.me/${num}`, "_blank");
                      }}
                      className="px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>WhatsApp</span>
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const target = leadDrawerTarget;
                  setLeadDrawerTarget(null);
                  if (target.stage) {
                    launchStage(target.stage, target.project);
                  }
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-black flex items-center gap-1.5 cursor-pointer"
              >
                <span>{leadDrawerTarget.stage?.actionLabel || "Advance"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
