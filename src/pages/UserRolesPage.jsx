import { useState, useEffect, useMemo, Fragment } from "react";
import { Link } from "react-router-dom";
import { useRole } from "@/context/RoleContext";
import { apiFetch } from "@/lib/api";
import { 
  RBAC_MODULE_GROUPS, 
  RBAC_MODULES, 
  RBAC_ACTIONS, 
  RBAC_ROLES, 
  BUCKET_LEVELS,
  DEFAULT_RBAC_MATRIX, 
  getRolePermissionsStats, 
  getBucketRoles,
  getBucketPermissionsStats,
  bulkUpdateBucketAction,
  bulkUpdateBucketPreset,
  isProtectedCell, 
  exportMatrixToCSV, 
  downloadFile 
} from "@/data/rbacData";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Search,
  Download,
  FileSpreadsheet,
  FileJson,
  RotateCcw,
  Check,
  CheckCircle2,
  Lock,
  Users,
  Building2,
  Layers,
  Eye,
  Plus,
  Edit,
  Trash2,
  CheckSquare,
  Square,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  UserCheck,
  UserPlus,
  Mail,
  Phone,
  Radio,
  ChevronDown,
  X
} from "lucide-react";

export default function UserRoleManagementPage() {
  const { activeRole, activeRbacRoleId, switchRole, addAuditEntry } = useRole();

  // Primary View Mode: "buckets" (3-Tier Access Hierarchy) | "matrix" (RBAC Permission Matrix) | "directory" (Staff & User Directory)
  const [viewMode, setViewMode] = useState("buckets");

  // Inspected Role in Master-Detail Pane (defaults to active session role or super_admin)
  const [selectedRoleId, setSelectedRoleId] = useState(() => {
    return activeRbacRoleId || "super_admin";
  });

  // Role Directory Search & Tier Filters
  const [roleSearchQuery, setRoleSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("all"); // "all" | "Administrator" | "Regular Department"

  // Live Permission Matrix State (persistent in localStorage)
  const [matrixState, setMatrixState] = useState(() => {
    try {
      const saved = localStorage.getItem("nirt_rbac_matrix_v2");
      if (saved) return JSON.parse(saved);
    } catch {
      // LocalStorage error fallback
    }
    return DEFAULT_RBAC_MATRIX;
  });

  // Last Saved & Audited Timestamp Indicator
  const [lastSavedTimestamp, setLastSavedTimestamp] = useState(() => {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata"
    }).format(new Date()) + " IST";
  });
  const [showSavedPulse, setShowSavedPulse] = useState(false);

  // Confirmation Modals & Dropdown States
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isUniversalModalOpen, setIsUniversalModalOpen] = useState(false);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [tierBucketFilter, setTierBucketFilter] = useState("all"); // "all" | "admin" | "team_lead" | "employee"
  const [statusNotice, setStatusNotice] = useState(null);

  // Staff Directory Search & Filter States
  const [staffSearchQuery, setStaffSearchQuery] = useState("");
  const [staffStatusFilter, setStaffStatusFilter] = useState("all"); // "all" | "ACTIVE" | "ON_LEAVE" | "SUSPENDED" | "RELIEVED"
  const [staffDeptFilter, setStaffDeptFilter] = useState("all");

  // Sync selected role when activeRbacRoleId changes externally
  useEffect(() => {
    if (activeRbacRoleId && !selectedRoleId) {
      setSelectedRoleId(activeRbacRoleId);
    }
  }, [activeRbacRoleId]);

  // Load persisted staff directory from backend API
  useEffect(() => {
    let active = true;
    apiFetch("/api/staff")
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((data) => {
        if (!active || !data?.staff?.length) return;
        const mapped = data.staff.map((s) => ({
          id: s.employee_code || s.id,
          name: s.full_name,
          email: s.email,
          phone: s.phone || "—",
          roleId: s.role_id,
          roleTitle: s.role_id.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          department: s.branch || "Salem (HQ)",
          branch: s.branch || "Salem (HQ)",
          employmentStatus: s.employment_status || "ACTIVE",
          is_active: Boolean(s.is_active),
          status: s.is_active ? "Active" : s.employment_status || "RELIEVED",
          lastLogin: "Synced from DB",
          sessionStatus: s.is_active ? "online" : "offline",
          fromBackend: true
        }));
        setUsersList((prev) => {
          const existing = new Set(prev.map((u) => u.email.toLowerCase()));
          return [...mapped.filter((u) => !existing.has(u.email.toLowerCase())), ...prev];
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const showNotification = (msg) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3500);
  };

  // Helper to persist matrix updates and trigger inline audit indicator
  const commitMatrixUpdate = (newMatrix, logDescription = "Permission updated", oldDescription = null) => {
    setMatrixState(newMatrix);
    try {
      localStorage.setItem("nirt_rbac_matrix_v2", JSON.stringify(newMatrix));
    } catch {
      // Storage fallback
    }

    const timestamp = new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata"
    }).format(new Date()) + " IST";

    setLastSavedTimestamp(timestamp);
    setShowSavedPulse(true);
    setTimeout(() => setShowSavedPulse(false), 2000);

    // Derive meaningful previous state if not explicitly passed
    let derivedOldValue = oldDescription;
    if (!derivedOldValue) {
      if (logDescription.includes("ENABLED") || logDescription.includes(" ON")) {
        derivedOldValue = logDescription.replace("ENABLED", "DISABLED").replace(" ON", " OFF").replace("to ENABLED", "was DISABLED");
      } else if (logDescription.includes("DISABLED") || logDescription.includes(" OFF")) {
        derivedOldValue = logDescription.replace("DISABLED", "ENABLED").replace(" OFF", " ON").replace("to DISABLED", "was ENABLED");
      } else if (logDescription.includes("GRANTED")) {
        derivedOldValue = logDescription.replace("GRANTED", "REVOKED");
      } else if (logDescription.includes("REVOKED")) {
        derivedOldValue = logDescription.replace("REVOKED", "GRANTED");
      } else {
        derivedOldValue = "Baseline Policy";
      }
    }

    // Append to forensic audit log
    if (addAuditEntry) {
      addAuditEntry({
        staffName: activeRole?.title || "Super Admin",
        projectId: "RBAC-GOVERNANCE",
        clientName: "System Security Policy",
        step: "RBAC Matrix",
        field: "Role Permissions",
        oldValue: derivedOldValue,
        newValue: logDescription,
        reason: "Role access governance adjustment"
      });
    }
  };

  // Filtered Roles for Left Pane
  const filteredRoles = useMemo(() => {
    return RBAC_ROLES.filter((role) => {
      const matchesTier = 
        tierFilter === "all" ? true : role.tier === tierFilter;
      const q = roleSearchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q ||
        role.name.toLowerCase().includes(q) ||
        role.department.toLowerCase().includes(q) ||
        role.defaultStaff.toLowerCase().includes(q) ||
        role.id.toLowerCase().includes(q);

      return matchesTier && matchesSearch;
    });
  }, [roleSearchQuery, tierFilter]);

  // Selected Role Object
  const inspectedRole = useMemo(() => {
    return RBAC_ROLES.find((r) => r.id === selectedRoleId) || RBAC_ROLES[0];
  }, [selectedRoleId]);

  // Selected Role Permissions Stats
  const inspectedStats = useMemo(() => {
    return getRolePermissionsStats(inspectedRole.id, matrixState);
  }, [inspectedRole.id, matrixState]);

  // Active Session Role Stats
  const activeSessionStats = useMemo(() => {
    const roleId = activeRbacRoleId || "super_admin";
    const roleObj = RBAC_ROLES.find((r) => r.id === roleId) || RBAC_ROLES[0];
    return {
      role: roleObj,
      stats: getRolePermissionsStats(roleObj.id, matrixState)
    };
  }, [activeRbacRoleId, matrixState]);

  // Toggle Single Action Cell
  const handleToggleAction = (moduleId, actionId) => {
    if (isProtectedCell(inspectedRole.id, moduleId, actionId)) {
      showNotification("Protected cell: Super Administrator RBAC permissions cannot be disabled.");
      return;
    }

    const currentVal = matrixState[inspectedRole.id]?.[moduleId]?.[actionId] || false;
    const nextVal = !currentVal;

    const updated = {
      ...matrixState,
      [inspectedRole.id]: {
        ...matrixState[inspectedRole.id],
        [moduleId]: {
          ...matrixState[inspectedRole.id]?.[moduleId],
          [actionId]: nextVal
        }
      }
    };

    const modName = RBAC_MODULES.find((m) => m.id === moduleId)?.name || moduleId;
    commitMatrixUpdate(
      updated,
      `${inspectedRole.name}: Set ${modName} [${actionId.toUpperCase()}] to ${nextVal ? "GRANTED" : "REVOKED"}`
    );
  };

  // Row-Level Quick Selector: "full" | "view-only" | "none"
  const handleRowQuickSelect = (moduleId, presetType) => {
    const roleId = inspectedRole.id;
    const currentActions = { ...(matrixState[roleId]?.[moduleId] || {}) };

    RBAC_ACTIONS.forEach((action) => {
      if (isProtectedCell(roleId, moduleId, action.id)) {
        // preserve protected cell value
        return;
      }
      if (presetType === "full") {
        currentActions[action.id] = true;
      } else if (presetType === "view-only") {
        currentActions[action.id] = action.id === "view";
      } else if (presetType === "none") {
        currentActions[action.id] = false;
      }
    });

    const updated = {
      ...matrixState,
      [roleId]: {
        ...matrixState[roleId],
        [moduleId]: currentActions
      }
    };

    const modName = RBAC_MODULES.find((m) => m.id === moduleId)?.name || moduleId;
    commitMatrixUpdate(
      updated,
      `${inspectedRole.name}: Applied [${presetType.toUpperCase()}] preset to ${modName}`
    );
  };

  // Bulk Control 1: Grant Read-Only to All Modules
  const handleGrantReadOnlyAll = () => {
    const roleId = inspectedRole.id;
    const updatedRoleMatrix = {};

    RBAC_MODULES.forEach((mod) => {
      updatedRoleMatrix[mod.id] = {};
      RBAC_ACTIONS.forEach((act) => {
        if (isProtectedCell(roleId, mod.id, act.id)) {
          updatedRoleMatrix[mod.id][act.id] = matrixState[roleId]?.[mod.id]?.[act.id] ?? true;
        } else {
          updatedRoleMatrix[mod.id][act.id] = act.id === "view";
        }
      });
    });

    const updated = {
      ...matrixState,
      [roleId]: updatedRoleMatrix
    };

    commitMatrixUpdate(updated, `${inspectedRole.name}: Set Read-Only access across all 10 modules`);
    showNotification(`Applied Read-Only preset to ${inspectedRole.name}`);
  };

  // Bulk Control 2: Clear Non-Core Permissions (Reset to SOP baseline for this role)
  const handleClearNonCore = () => {
    const roleId = inspectedRole.id;
    const defaultForRole = DEFAULT_RBAC_MATRIX[roleId] || {};

    const updated = {
      ...matrixState,
      [roleId]: JSON.parse(JSON.stringify(defaultForRole))
    };

    commitMatrixUpdate(updated, `${inspectedRole.name}: Restored baseline SOP permissions`);
    showNotification(`Restored ${inspectedRole.name} to standard SOP baseline`);
  };

  // Bulk Control 3: Column Header "Toggle All" across 10 modules
  const handleToggleColumnAll = (actionId) => {
    const roleId = inspectedRole.id;
    const currentActions = matrixState[roleId] || {};

    // Check if all unblocked modules currently have this action set to true
    let allEnabled = true;
    RBAC_MODULES.forEach((mod) => {
      if (!isProtectedCell(roleId, mod.id, actionId)) {
        if (!currentActions[mod.id]?.[actionId]) {
          allEnabled = false;
        }
      }
    });

    const targetVal = !allEnabled;
    const updatedRoleMatrix = { ...currentActions };

    RBAC_MODULES.forEach((mod) => {
      if (!isProtectedCell(roleId, mod.id, actionId)) {
        updatedRoleMatrix[mod.id] = {
          ...(updatedRoleMatrix[mod.id] || {}),
          [actionId]: targetVal
        };
      }
    });

    const updated = {
      ...matrixState,
      [roleId]: updatedRoleMatrix
    };

    commitMatrixUpdate(
      updated,
      `${inspectedRole.name}: Toggled all [${actionId.toUpperCase()}] permissions to ${targetVal ? "ENABLED" : "DISABLED"}`
    );
  };

  // 3-Level Access Bucket Handlers
  const handleBucketPreset = (bucketId, presetType) => {
    const updated = bulkUpdateBucketPreset(matrixState, bucketId, presetType);
    const bucketObj = BUCKET_LEVELS.find((b) => b.id === bucketId);
    const bucketName = bucketObj?.name || bucketId;
    commitMatrixUpdate(
      updated,
      `Bucket [${bucketName}]: Applied [${presetType.toUpperCase()}] access preset across all roles`
    );
    showNotification(`Applied ${presetType.toUpperCase()} preset to ${bucketName}`);
  };

  const handleBucketActionToggle = (bucketId, actionId, currentValue) => {
    const targetVal = !currentValue;
    const updated = bulkUpdateBucketAction(matrixState, bucketId, actionId, targetVal);
    const bucketObj = BUCKET_LEVELS.find((b) => b.id === bucketId);
    const bucketName = bucketObj?.name || bucketId;
    commitMatrixUpdate(
      updated,
      `Bucket [${bucketName}]: Toggled [${actionId.toUpperCase()}] to ${targetVal ? "ENABLED" : "REVOKED"}`
    );
    showNotification(`Toggled ${actionId.toUpperCase()} for ${bucketName}`);
  };

  const handleSwitchToMatrixForRole = (roleId) => {
    setSelectedRoleId(roleId);
    setViewMode("matrix");
  };

  // Reset Default Matrix to Standard SOP
  const handleResetToDefaults = () => {
    setMatrixState(DEFAULT_RBAC_MATRIX);
    try {
      localStorage.setItem("nirt_rbac_matrix_v2", JSON.stringify(DEFAULT_RBAC_MATRIX));
    } catch {
      // Storage fallback
    }

    commitMatrixUpdate(DEFAULT_RBAC_MATRIX, "Full RBAC Matrix reset to SOP defaults");
    setIsResetModalOpen(false);
    showNotification("All 14 roles restored to initial SOP permissions.");
  };

  // Export CSV
  const handleExportCSV = () => {
    const csvContent = exportMatrixToCSV(matrixState);
    downloadFile(csvContent, "NIRT_Solar_RBAC_Permission_Matrix.csv", "text/csv;charset=utf-8;");
    showNotification("Exported RBAC Permission Matrix as CSV");
  };

  // Export JSON
  const handleExportJSON = () => {
    const exportData = {
      meta: {
        organization: "NIRT Renewable Energy Private Limited",
        generatedAt: new Date().toISOString(),
        version: "2.4.0",
        totalRoles: RBAC_ROLES.length,
        totalModules: RBAC_MODULES.length,
        actions: RBAC_ACTIONS.map((a) => a.id)
      },
      roles: RBAC_ROLES,
      matrix: matrixState
    };
    const jsonStr = JSON.stringify(exportData, null, 2);
    downloadFile(jsonStr, "NIRT_Solar_RBAC_Matrix.json", "application/json");
    showNotification("Downloaded RBAC JSON configuration");
  };

  // Activate Test Session as Inspected Role
  const handleTestSession = (role) => {
    switchRole(role.id);
    showNotification(`Active session switched to ${role.name} (${role.tier})`);
  };

  // User / Staff Directory Mock Data (retaining staff management capabilities)
  const [usersList, setUsersList] = useState([
    {
      id: "NIRT-EMP-001",
      name: "Er. A. Syed",
      email: "admin@nirt.net",
      phone: "+91 96550 01122",
      roleId: "super_admin",
      roleTitle: "Super Administrator",
      department: "Executive Governance",
      status: "Active",
      lastLogin: "Today, 08:15 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-002",
      name: "Dr. G. Khaja Nazeemudin",
      email: "nazeemudin@nirt.net",
      phone: "+91 96550 46464",
      roleId: "management",
      roleTitle: "Executive Leadership / MD",
      department: "Executive Management",
      status: "Active",
      lastLogin: "Today, 08:45 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-003",
      name: "Er. R. Senthil Kumar",
      email: "senthil.kumar@nirt.net",
      phone: "+91 94432 18899",
      roleId: "project_manager",
      roleTitle: "Central PMO Coordinator",
      department: "Central PMO",
      status: "Active",
      lastLogin: "Today, 09:02 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-004",
      name: "S. Priya",
      email: "priya.sales@nirt.net",
      phone: "+91 98421 11201",
      roleId: "crm_executive",
      roleTitle: "Sales Intake Executive",
      department: "Sales & Inward Desk",
      status: "Active",
      lastLogin: "Today, 09:15 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-005",
      name: "M. Karthik",
      email: "karthik.sales@nirt.net",
      phone: "+91 98421 22302",
      roleId: "sales_team",
      roleTitle: "Field Sales Representative",
      department: "Technical Sales",
      status: "Active",
      lastLogin: "Today, 09:20 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-006",
      name: "K. Vignesh",
      email: "vignesh.survey@nirt.net",
      phone: "+91 98421 33403",
      roleId: "site_survey_team",
      roleTitle: "Site Survey Engineer",
      department: "Technical Feasibility",
      status: "Active",
      lastLogin: "Today, 09:30 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-007",
      name: "Er. B. Anitha",
      email: "anitha.cad@nirt.net",
      phone: "+91 98421 44504",
      roleId: "design_team",
      roleTitle: "Design / CAD DPR Engineer",
      department: "Design & Engineering",
      status: "Active",
      lastLogin: "Today, 09:40 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-008",
      name: "T. Rajan",
      email: "rajan.purchase@nirt.net",
      phone: "+91 98421 55605",
      roleId: "purchase_team",
      roleTitle: "Purchase & Procurement Lead",
      department: "Supply Chain & Purchase",
      status: "Active",
      lastLogin: "Today, 09:45 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-009",
      name: "V. Murugan",
      email: "murugan.store@nirt.net",
      phone: "+91 98421 66706",
      roleId: "store_team",
      roleTitle: "Store & Warehouse Manager",
      department: "Warehouse & Logistics",
      status: "Active",
      lastLogin: "Today, 09:50 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-010",
      name: "Er. M. Suresh",
      email: "suresh.epc@nirt.net",
      phone: "+91 98421 77807",
      roleId: "installation_team",
      roleTitle: "EPC Field Construction Lead",
      department: "EPC Field Operations",
      status: "Active",
      lastLogin: "Today, 10:00 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-011",
      name: "CA. R. Deepa",
      email: "deepa.accounts@nirt.net",
      phone: "+91 98421 88908",
      roleId: "accounts_team",
      roleTitle: "Commercial Accounts Officer",
      department: "Commercial Finance",
      status: "Active",
      lastLogin: "Today, 10:05 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-012",
      name: "P. Senthil",
      email: "senthil.liaison@nirt.net",
      phone: "+91 98421 99009",
      roleId: "liaison_team",
      roleTitle: "TANGEDCO Liaison Officer",
      department: "Regulatory & DISCOM",
      status: "Active",
      lastLogin: "Today, 10:10 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-013",
      name: "N. Lakshmi",
      email: "lakshmi.subsidy@nirt.net",
      phone: "+91 98421 00110",
      roleId: "subsidy_team",
      roleTitle: "Government Subsidy Coordinator",
      department: "Central Subsidy Desk",
      status: "Active",
      lastLogin: "Today, 10:15 AM",
      sessionStatus: "online"
    },
    {
      id: "NIRT-EMP-014",
      name: "Valued Client",
      email: "customer.portal@nirt.net",
      phone: "+91 98421 00000",
      roleId: "customer",
      roleTitle: "Customer Portal Desk",
      department: "Client & Handover",
      status: "Active",
      lastLogin: "Today, 10:20 AM",
      sessionStatus: "offline"
    }
  ]);

  // Provision New User Modal
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
  const [newStaffForm, setNewStaffForm] = useState({
    name: "",
    email: "",
    phone: "",
    roleId: "sales_team",
    department: "Technical Sales"
  });

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newStaffForm.name || !newStaffForm.email) return;

    const matchedRole = RBAC_ROLES.find((r) => r.id === newStaffForm.roleId) || RBAC_ROLES[4];
    const newId = `NIRT-EMP-0${usersList.length + 1}`;
    const newUser = {
      id: newId,
      name: newStaffForm.name,
      email: newStaffForm.email,
      phone: newStaffForm.phone || "+91 98421 00000",
      roleId: matchedRole.id,
      roleTitle: matchedRole.name,
      department: matchedRole.department,
      status: "Active",
      lastLogin: "Just now",
      sessionStatus: "online"
    };

    setUsersList([newUser, ...usersList]);
    setIsProvisionModalOpen(false);
    setNewStaffForm({ name: "", email: "", phone: "", roleId: "sales_team", department: "Technical Sales" });
    showNotification(`Provisioned credentials for ${newUser.name}`);
  };

  // Staff Edit & Lifecycle Management State (Client Relieving Requirement)
  const [editingUser, setEditingUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleOpenEditUser = (user) => {
    setEditingUser({
      ...user,
      employmentStatus: user.employmentStatus || (user.status === "Active" ? "ACTIVE" : "RELIEVED"),
      branch: user.branch || "Salem (HQ)",
      relievedAt: user.relievedAt || "",
      relievingNotes: user.relievingNotes || ""
    });
    setIsEditModalOpen(true);
  };

  const handleSaveUserEdit = (e) => {
    e.preventDefault();
    if (!editingUser) return;

    const matchedRole = RBAC_ROLES.find((r) => r.id === editingUser.roleId) || RBAC_ROLES[0];
    const isActive = editingUser.employmentStatus === "ACTIVE";

    setUsersList((prev) =>
      prev.map((u) =>
        u.id === editingUser.id
          ? {
              ...u,
              name: editingUser.name,
              email: editingUser.email,
              phone: editingUser.phone,
              roleId: editingUser.roleId,
              roleTitle: matchedRole.name,
              department: matchedRole.department,
              employmentStatus: editingUser.employmentStatus,
              branch: editingUser.branch,
              is_active: isActive,
              relievedAt:
                editingUser.employmentStatus === "RELIEVED"
                  ? editingUser.relievedAt || new Date().toISOString().split("T")[0]
                  : null,
              relievingNotes: editingUser.relievingNotes,
              status: isActive ? "Active" : editingUser.employmentStatus
            }
          : u
      )
    );

    if (editingUser.fromBackend) {
      apiFetch(`/api/staff/${encodeURIComponent(editingUser.id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          full_name: editingUser.name,
          phone: editingUser.phone,
          branch: editingUser.branch,
          employment_status: editingUser.employmentStatus,
          is_active: isActive,
          reason: editingUser.relievingNotes || "Staff profile updated"
        })
      }).catch(() => {});
    }

    // Immutable Audit Trail Logging
    if (typeof addAuditEntry === "function") {
      addAuditEntry({
        field: "Staff Employment Lifecycle",
        step: "User Access & Lifecycle",
        oldValue: `Status: Active`,
        newValue: `Status: ${editingUser.employmentStatus} | Role: ${matchedRole.name} | Branch: ${editingUser.branch}`,
        reason:
          editingUser.employmentStatus === "RELIEVED"
            ? `Employee relieved from service. Notes: ${editingUser.relievingNotes || "Standard exit handoff"}`
            : `Staff credentials & role assignment updated by administrator.`
      });
    }

    setIsEditModalOpen(false);
    setEditingUser(null);
    showNotification(`Updated profile for ${editingUser.name}`);
  };

  // Memoized Filtered Staff Directory List
  const filteredStaffList = useMemo(() => {
    return usersList.filter((user) => {
      const q = staffSearchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        user.name.toLowerCase().includes(q) ||
        user.id.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.roleTitle.toLowerCase().includes(q) ||
        (user.branch && user.branch.toLowerCase().includes(q));

      const userStatus = user.employmentStatus || (user.status === "Active" ? "ACTIVE" : "RELIEVED");
      const matchesStatus =
        staffStatusFilter === "all" ? true : userStatus === staffStatusFilter;

      const matchesDept =
        staffDeptFilter === "all" ? true : user.department === staffDeptFilter;

      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [usersList, staffSearchQuery, staffStatusFilter, staffDeptFilter]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      {/* Toast Notification */}
      {statusNotice && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-md shadow-lg border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Main Container with tightened top padding */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-3">
        {/* 1. Compact Header */}
        <header className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-xs mb-3.5">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
            {/* Title & Active Session Badge */}
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-md flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5 text-black" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                    Role-Based Access Control
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Viewing as: <strong>{activeSessionStats.role.name}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Right-Aligned Consolidated Toolbar */}
            <div className="flex flex-wrap items-center justify-end gap-2 xl:self-center">
              {/* Consolidated Export Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shadow-2xs"
                  title="Export RBAC configurations"
                >
                  <Download className="w-3.5 h-3.5 text-zinc-600" />
                  <span>Export</span>
                  <ChevronDown className="w-3 h-3 text-zinc-400" />
                </button>
                {isExportDropdownOpen && (
                  <div className="absolute right-0 mt-1 w-48 bg-white border border-slate-200 rounded-md shadow-lg py-1 z-30 animate-in fade-in zoom-in-95">
                    <button
                      onClick={() => {
                        setIsExportDropdownOpen(false);
                        handleExportCSV();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Export Matrix (CSV)</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsExportDropdownOpen(false);
                        handleExportJSON();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                    >
                      <FileJson className="w-3.5 h-3.5 text-blue-600" />
                      <span>Download Config (JSON)</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Single Consolidated Reset Button */}
              <button
                onClick={() => setIsResetModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shadow-2xs"
                title="Restore standard factory access policy across all 14 roles"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Restore SOP Defaults</span>
              </button>

              {/* Segmented View Tabs */}
              <div className="inline-flex items-center p-0.5 bg-zinc-100 border border-zinc-200 rounded-lg shadow-2xs ml-1">
                <button
                  onClick={() => setViewMode("buckets")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    viewMode === "buckets"
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-zinc-800" />
                  <span>3-Tier Hierarchy</span>
                </button>
                <button
                  onClick={() => setViewMode("matrix")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    viewMode === "matrix"
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-zinc-800" />
                  <span>Permission Matrix</span>
                </button>
                <button
                  onClick={() => setViewMode("directory")}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    viewMode === "directory"
                      ? "bg-white text-zinc-950 shadow-sm"
                      : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  <Users className="w-3.5 h-3.5 text-zinc-800" />
                  <span>Staff Directory ({usersList.length})</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* VIEW 1: 3-TIER ACCESS HIERARCHY (Admins, Team Leads, Employees) */}
        {viewMode === "buckets" && (
          <div className="space-y-3.5">
            {/* Interactive 3-Tier Overview Cards with Bottom Progress Bars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {BUCKET_LEVELS.map((bucket) => {
                const bRoles = getBucketRoles(bucket.id);
                const bStats = getBucketPermissionsStats(bucket.id, matrixState);
                const staffCount = usersList.filter((u) => bRoles.some((r) => r.id === u.roleId)).length;
                const isSelected = tierBucketFilter === bucket.id;

                return (
                  <div
                    key={bucket.id}
                    onClick={() => setTierBucketFilter(isSelected ? "all" : bucket.id)}
                    className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-white border-zinc-900 ring-2 ring-zinc-950 shadow-sm"
                        : "bg-white border-zinc-200/90 hover:border-zinc-300 hover:bg-zinc-50/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded bg-zinc-900 text-white">
                          L{bucket.level}
                        </span>
                        <span className="text-xs font-bold text-zinc-950">{bucket.name}</span>
                      </div>
                      <span className="text-xs font-bold font-mono text-zinc-950">{bStats.percentage}%</span>
                    </div>

                    <div className="flex items-center justify-between mt-2 text-[11px] text-zinc-500">
                      <span>{bRoles.length} Roles · {staffCount} Staff</span>
                      <span className="font-mono">{bStats.granted}/{bStats.total} grants</span>
                    </div>

                    {/* Bottom Progress Bar */}
                    <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden mt-2.5">
                      <div
                        className="h-full bg-zinc-900 rounded-full transition-all duration-300"
                        style={{ width: `${bStats.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Table Filter Toolbar with Search, Legend & Secondary Universal CTA */}
            <div className="bg-white border border-zinc-200/90 rounded-lg p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
              {/* Search Input & Tier Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-56">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search roles..."
                    value={roleSearchQuery}
                    onChange={(e) => setRoleSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-7 py-1.5 text-xs bg-zinc-50 border border-zinc-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  />
                  {roleSearchQuery && (
                    <button
                      onClick={() => setRoleSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Tier filter pill buttons */}
                <div className="flex items-center gap-1">
                  {[
                    { id: "all", label: "All Tiers" },
                    { id: "admin", label: "Admins" },
                    { id: "team_lead", label: "Team Leads" },
                    { id: "employee", label: "Employees" }
                  ].map((tf) => (
                    <button
                      key={tf.id}
                      onClick={() => setTierBucketFilter(tf.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                        tierBucketFilter === tf.id
                          ? "bg-zinc-900 text-white font-semibold shadow-2xs"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Legend & Outlined Universal CTA */}
              <div className="flex flex-wrap items-center gap-3">
                {/* 3-Item Scannable Legend */}
                <div className="flex items-center gap-2 text-[11px] text-zinc-600 bg-zinc-50 px-2.5 py-1 rounded border border-zinc-200">
                  <span className="font-semibold text-zinc-700">Legend:</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded bg-zinc-950 text-white text-[9px] font-mono font-bold">✓</span>
                    <span>Full (10/10)</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[9px] font-mono font-bold">~</span>
                    <span>Partial</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded bg-zinc-100 text-zinc-400 border border-zinc-200 text-[9px] font-mono">—</span>
                    <span>None</span>
                  </span>
                </div>

                {/* Outlined Secondary Action (Opens Confirmation Modal) */}
                <button
                  onClick={() => setIsUniversalModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 rounded-md transition-colors shadow-2xs"
                  title="Grant all 5 actions to all 14 roles (Requires confirmation)"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Grant Universal Access to All</span>
                </button>
              </div>
            </div>

            {/* The 3 Bucket Tables */}
            <div className="space-y-5">
              {BUCKET_LEVELS.filter((b) => tierBucketFilter === "all" || b.id === tierBucketFilter).map((bucket) => {
                const allRolesInBucket = getBucketRoles(bucket.id);
                const stats = getBucketPermissionsStats(bucket.id, matrixState);
                const staffInBucket = usersList.filter((u) => allRolesInBucket.some((r) => r.id === u.roleId));
                const rolesInBucket = allRolesInBucket.filter(
                  (r) =>
                    !roleSearchQuery ||
                    r.name.toLowerCase().includes(roleSearchQuery.toLowerCase()) ||
                    r.department.toLowerCase().includes(roleSearchQuery.toLowerCase())
                );

                // Check action coverage across this bucket
                const actionCoverage = {};
                RBAC_ACTIONS.forEach((act) => {
                  let grantedCount = 0;
                  let totalCount = 0;
                  allRolesInBucket.forEach((role) => {
                    RBAC_MODULES.forEach((mod) => {
                      totalCount += 1;
                      if (matrixState[role.id]?.[mod.id]?.[act.id]) grantedCount += 1;
                    });
                  });
                  actionCoverage[act.id] = {
                    grantedCount,
                    totalCount,
                    allEnabled: totalCount > 0 && grantedCount === totalCount,
                    someEnabled: grantedCount > 0
                  };
                });

                return (
                  <div key={bucket.id} className="bg-white border border-zinc-200/90 rounded-lg shadow-2xs overflow-hidden">
                    {/* Bucket Control Bar */}
                    <div className="p-4 border-b border-zinc-200 bg-zinc-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded bg-zinc-900 text-white">
                            LEVEL {bucket.level}
                          </span>
                          <span className="text-sm font-bold text-zinc-950">
                            {bucket.name}
                          </span>
                          <span className="text-xs text-zinc-500">
                            · {allRolesInBucket.length} Roles ({staffInBucket.length} Staff Assigned)
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 font-mono font-semibold border border-zinc-200">
                            {stats.percentage}% Active ({stats.granted}/{stats.total})
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">
                          {bucket.description}
                        </p>
                      </div>

                      {/* Bucket Action Controls */}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => handleBucketPreset(bucket.id, "all")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-black rounded-md transition-all shadow-xs"
                          title="Grant all 5 actions across all 10 modules for this bucket"
                        >
                          <CheckSquare className="w-3.5 h-3.5 text-zinc-300" />
                          <span>Grant All Access</span>
                        </button>
                        <button
                          onClick={() => handleBucketPreset(bucket.id, "lead")}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-100 transition-colors shadow-2xs"
                          title="Enable View, Create, Edit, Approve (Export disabled)"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-zinc-700" />
                          <span>Operational Preset</span>
                        </button>
                        <button
                          onClick={() => handleBucketPreset(bucket.id, "view")}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-100 transition-colors shadow-2xs"
                          title="Set read-only inspection access"
                        >
                          <Eye className="w-3.5 h-3.5 text-zinc-500" />
                          <span>View Only</span>
                        </button>
                        <button
                          onClick={() => handleBucketPreset(bucket.id, "revoke")}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-md hover:bg-rose-100 transition-colors shadow-2xs"
                          title="Revoke all permissions for roles in this bucket only"
                        >
                          <Lock className="w-3.5 h-3.5 text-rose-600" />
                          <span>Revoke Bucket Access</span>
                        </button>
                      </div>
                    </div>

                    {/* High-Density Enterprise Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-zinc-50 border-b border-zinc-200 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                            <th className="py-2.5 px-4 w-1/4">Role & Assigned Staff</th>
                            <th className="py-2.5 px-3 w-1/5">Department</th>
                            {RBAC_ACTIONS.map((action) => {
                              const cov = actionCoverage[action.id] || { allEnabled: false, someEnabled: false };
                              return (
                                <th key={action.id} className="py-2.5 px-2 text-center">
                                  <button
                                    onClick={() => handleBucketActionToggle(bucket.id, action.id, cov.allEnabled)}
                                    className="group inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 uppercase tracking-wider"
                                    title={`Click to toggle ${action.label} for all roles in ${bucket.name}`}
                                  >
                                    <span>{action.label}</span>
                                    {cov.allEnabled ? (
                                      <CheckSquare className="w-3 h-3 text-zinc-900" />
                                    ) : (
                                      <Square className="w-3 h-3 text-zinc-400 group-hover:text-zinc-600" />
                                    )}
                                  </button>
                                </th>
                              );
                            })}
                            <th className="py-2.5 px-3 text-right">Coverage</th>
                            <th className="py-2.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                          {rolesInBucket.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-6 text-center text-xs text-zinc-400">
                                No roles matching "{roleSearchQuery}" in {bucket.name}.
                              </td>
                            </tr>
                          ) : (
                            rolesInBucket.map((role) => {
                              const rStats = getRolePermissionsStats(role.id, matrixState);
                              const assignedStaff = usersList.filter((u) => u.roleId === role.id);
                              return (
                                <tr key={role.id} className="hover:bg-zinc-50/70 transition-colors">
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-2">
                                      <div className="font-semibold text-zinc-950">
                                        {role.name}
                                      </div>
                                      {role.isSuperAdmin && (
                                        <span className="px-1.5 py-0.2 bg-zinc-900 text-white text-[9px] font-mono font-bold rounded">
                                          ROOT
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-zinc-500 mt-0.5 flex items-center gap-1.5">
                                      <Users className="w-3 h-3 text-zinc-400" />
                                      <span>
                                        {assignedStaff.length > 0
                                          ? assignedStaff.map((s) => s.name).join(", ")
                                          : role.defaultStaff}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3 px-3 text-zinc-600">
                                    {role.department}
                                  </td>
                                  {RBAC_ACTIONS.map((act) => {
                                    const activeCount = RBAC_MODULES.filter((m) => matrixState[role.id]?.[m.id]?.[act.id]).length;
                                    const isAll = activeCount === RBAC_MODULES.length;
                                    const isSome = activeCount > 0;
                                    return (
                                      <td key={act.id} className="py-3 px-2 text-center">
                                        <button
                                          onClick={() => {
                                            const target = !isAll;
                                            const roleMatrix = { ...(matrixState[role.id] || {}) };
                                            RBAC_MODULES.forEach((m) => {
                                              if (!isProtectedCell(role.id, m.id, act.id)) {
                                                roleMatrix[m.id] = { ...(roleMatrix[m.id] || {}), [act.id]: target };
                                              }
                                            });
                                            commitMatrixUpdate(
                                              { ...matrixState, [role.id]: roleMatrix },
                                              `${role.name}: Set [${act.label.toUpperCase()}] across modules to ${target ? "ENABLED" : "DISABLED"}`
                                            );
                                            showNotification(`${role.name}: ${act.label} toggled`);
                                          }}
                                          className={`inline-flex items-center justify-center w-7 h-7 rounded border text-[11px] font-mono font-bold transition-all ${
                                            isAll
                                              ? "bg-zinc-950 text-white border-zinc-950 shadow-2xs"
                                              : isSome
                                              ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                                              : "bg-zinc-50 text-zinc-400 border-zinc-200 hover:border-zinc-300 hover:text-zinc-600"
                                          }`}
                                          title={`${act.label}: ${activeCount}/10 modules active. Click to toggle.`}
                                        >
                                          {isAll ? "✓" : isSome ? "~" : "—"}
                                        </button>
                                      </td>
                                    );
                                  })}
                                  <td className="py-3 px-3 text-right">
                                    <div className="font-mono text-zinc-950 font-semibold">{rStats.percentage}%</div>
                                    <div className="text-[10px] text-zinc-400 font-mono">{rStats.granted}/{rStats.total}</div>
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <div className="inline-flex items-center justify-end gap-1.5">
                                      <button
                                        onClick={() => handleSwitchToMatrixForRole(role.id)}
                                        className="px-2 py-1 text-[11px] font-semibold text-zinc-700 bg-white border border-zinc-200 rounded hover:bg-zinc-50 hover:text-zinc-950 hover:border-zinc-300 transition-colors shadow-2xs"
                                        title="Open detailed 10-module matrix for this role"
                                      >
                                        Matrix
                                      </button>
                                      <button
                                        onClick={() => handleTestSession(role)}
                                        className="px-2 py-1 text-[11px] font-semibold text-zinc-700 bg-zinc-50 border border-zinc-200 rounded hover:bg-zinc-100 hover:text-zinc-950 transition-colors shadow-2xs"
                                        title="Switch session to this role"
                                      >
                                        Simulate
                                      </button>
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
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 2: RBAC PERMISSION MATRIX (Two-Pane Master-Detail Layout) */}
        {viewMode === "matrix" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT PANE (4 Columns): Directory of Roles */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                {/* Pane Title & Tier Tabs */}
                <div className="space-y-3 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Roles Directory
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-400">
                      {filteredRoles.length} of 14 Roles
                    </span>
                  </div>

                  {/* Tier Tabs: All Roles, Administrators, Regular Users */}
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-md text-center text-xs">
                    <button
                      onClick={() => setTierFilter("all")}
                      className={`py-1.5 px-2 rounded font-medium transition-colors ${
                        tierFilter === "all"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      All (14)
                    </button>
                    <button
                      onClick={() => setTierFilter("Administrator")}
                      className={`py-1.5 px-2 rounded font-medium transition-colors ${
                        tierFilter === "Administrator"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Admins (3)
                    </button>
                    <button
                      onClick={() => setTierFilter("Regular Department")}
                      className={`py-1.5 px-2 rounded font-medium transition-colors ${
                        tierFilter === "Regular Department"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Regular (11)
                    </button>
                  </div>
                </div>

                {/* Grouped Directory Listing */}
                <div className="space-y-2 max-h-[720px] overflow-y-auto pr-1">
                  {filteredRoles.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No roles match the selected filter.
                    </div>
                  ) : (
                    filteredRoles.map((role) => {
                      const stats = getRolePermissionsStats(role.id, matrixState);
                      const isSelected = role.id === inspectedRole.id;
                      const isActiveSession = (activeRbacRoleId || "super_admin") === role.id;

                      return (
                        <div
                          key={role.id}
                          onClick={() => setSelectedRoleId(role.id)}
                          className={`w-full text-left p-3 rounded-md border transition-all cursor-pointer relative ${
                            isSelected
                              ? "bg-slate-50 border-slate-900 shadow-xs"
                              : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                          }`}
                        >
                          {/* Active Session Crisp Indicator */}
                          {isActiveSession && (
                            <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] font-medium tracking-tight">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              Active Session
                            </div>
                          )}

                          {/* Role Name & Tier Tag */}
                          <div className="flex items-center gap-2 pr-24">
                            <h3 className={`text-xs font-semibold leading-tight ${isSelected ? "text-slate-900" : "text-slate-800"}`}>
                              {role.name}
                            </h3>
                          </div>

                          {/* Department & Staff Member */}
                          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                            <span className="truncate max-w-[160px]">{role.department}</span>
                            <span className="truncate max-w-[120px] font-medium text-slate-600">{role.defaultStaff}</span>
                          </div>

                          {/* Numeric Granted-Permissions Count (Monospace Tabular) */}
                          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                            <span className="text-slate-400">
                              {role.tier === "Administrator" ? "Admin Tier" : "Department Tier"}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-mono tabular-nums font-semibold text-slate-800">
                                {stats.granted}/{stats.total}
                              </span>
                              <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${
                                    stats.percentage >= 80
                                      ? "bg-zinc-900"
                                      : stats.percentage >= 40
                                      ? "bg-zinc-600"
                                      : "bg-zinc-400"
                                  }`}
                                  style={{ width: `${stats.percentage}%` }}
                                ></div>
                              </div>
                              <span className="font-mono tabular-nums text-slate-400 text-[10px]">
                                {stats.percentage}%
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT PANE (8 Columns): Sticky Detail, Bulk Presets & Permission Matrix Table */}
            <div className="lg:col-span-8 space-y-4">
              {/* Sticky Role Header sticky top-4  */}
              

              {/* Quick Preset / Bulk Controls Bar */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-600 mr-1">Role Presets:</span>
                  <button
                    onClick={handleGrantReadOnlyAll}
                    className="px-2.5 py-1 bg-white border border-slate-200 rounded hover:bg-slate-100 text-slate-700 transition-colors whitespace-nowrap font-medium text-[11px]"
                  >
                    Grant Read-Only to All Modules
                  </button>
                  <button
                    onClick={handleClearNonCore}
                    className="px-2.5 py-1 bg-white border border-slate-200 rounded hover:bg-slate-100 text-slate-700 transition-colors whitespace-nowrap font-medium text-[11px]"
                  >
                    Clear Non-Core Permissions
                  </button>
                </div>

                {/* Column-Header "Toggle All" Checkboxes */}
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-slate-500">Toggle Column:</span>
                  <div className="flex items-center gap-1.5">
                    {RBAC_ACTIONS.map((act) => (
                      <button
                        key={act.id}
                        onClick={() => handleToggleColumnAll(act.id)}
                        className="px-1.5 py-0.5 bg-white border border-slate-200 rounded hover:border-slate-300 text-slate-700 font-medium text-[10px] uppercase tracking-wider"
                        title={`Toggle all ${act.label} permissions for this role`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Permission Matrix Table (10 CRM Modules × 6 Actions) */}
              <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[760px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                        {/* Sticky First Column */}
                        <th className="py-2.5 px-4 w-72 sticky left-0 bg-slate-50 z-10 border-r border-slate-200">
                          CRM Module & Scope
                        </th>
                        <th className="py-2.5 px-3 w-36 text-center border-r border-slate-200">
                          Row Preset
                        </th>
                        {RBAC_ACTIONS.map((action) => (
                          <th key={action.id} className="py-2.5 px-3 text-center w-20">
                            <div>{action.label}</div>
                            <div className="text-[9px] font-normal text-slate-400 capitalize">
                              {action.id}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {RBAC_MODULE_GROUPS.map((group) => {
                        const groupModules = RBAC_MODULES.filter((m) => group.moduleIds.includes(m.id));

                        return (
                          <Fragment key={group.id}>
                            {/* Group Header Row */}
                            <tr className="bg-slate-100/70 border-y border-slate-200 font-medium text-slate-700 text-[11px]">
                              <td colSpan={8} className="py-1.5 px-4 sticky left-0 z-10">
                                <span className="font-bold text-slate-900 uppercase tracking-wider mr-2">
                                  {group.title}
                                </span>
                                <span className="text-slate-500 font-normal">
                                  — {group.description}
                                </span>
                              </td>
                            </tr>

                            {/* Group Module Rows */}
                            {groupModules.map((module) => {
                              const moduleActions = matrixState[inspectedRole.id]?.[module.id] || {};
                              
                              // Check if row has full, view-only, or none
                              const isAllChecked = RBAC_ACTIONS.every((a) => moduleActions[a.id]);
                              const isViewOnly = moduleActions.view && RBAC_ACTIONS.filter((a) => a.id !== "view").every((a) => !moduleActions[a.id]);
                              const isNone = RBAC_ACTIONS.every((a) => !moduleActions[a.id]);

                              return (
                                <tr key={module.id} className="hover:bg-slate-50/60 transition-colors">
                                  {/* Sticky Module Info Column */}
                                  <td className="py-3 px-4 sticky left-0 bg-white z-10 border-r border-slate-200">
                                    <div className="font-semibold text-slate-900 leading-tight">
                                      {module.name}
                                    </div>
                                    <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                      {module.description}
                                    </div>
                                  </td>

                                  {/* Row-Level "Full / View-Only / None" Quick Selector */}
                                  <td className="py-2.5 px-2 text-center border-r border-slate-200">
                                    <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-[10px]">
                                      <button
                                        onClick={() => handleRowQuickSelect(module.id, "full")}
                                        className={`px-1.5 py-0.5 rounded font-medium transition-colors ${
                                          isAllChecked ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                                        }`}
                                        title="Grant all 6 actions for this module"
                                      >
                                        Full
                                      </button>
                                      <button
                                        onClick={() => handleRowQuickSelect(module.id, "view-only")}
                                        className={`px-1.5 py-0.5 rounded font-medium transition-colors ${
                                          isViewOnly ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                                        }`}
                                        title="View-only access for this module"
                                      >
                                        View
                                      </button>
                                      <button
                                        onClick={() => handleRowQuickSelect(module.id, "none")}
                                        className={`px-1.5 py-0.5 rounded font-medium transition-colors ${
                                          isNone ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                                        }`}
                                        title="Revoke all actions for this module"
                                      >
                                        None
                                      </button>
                                    </div>
                                  </td>

                                  {/* 6 Action Checkbox Cells */}
                                  {RBAC_ACTIONS.map((action) => {
                                    const isGranted = Boolean(moduleActions[action.id]);
                                    const locked = isProtectedCell(inspectedRole.id, module.id, action.id);

                                    return (
                                      <td key={action.id} className="py-2.5 px-3 text-center">
                                        <div className="flex items-center justify-center">
                                          {locked ? (
                                            <div
                                              className="relative group cursor-not-allowed"
                                              title="Protected: Root Administrator RBAC cannot be disabled to prevent accidental lockout"
                                            >
                                              <input
                                                type="checkbox"
                                                checked={true}
                                                disabled
                                                className="w-4 h-4 rounded text-slate-400 bg-slate-200 border-slate-300 cursor-not-allowed opacity-60"
                                              />
                                              <Lock className="w-2.5 h-2.5 text-zinc-500 absolute -top-1 -right-1 pointer-events-none" />
                                            </div>
                                          ) : (
                                            <input
                                              type="checkbox"
                                              checked={isGranted}
                                              onChange={() => handleToggleAction(module.id, action.id)}
                                              className="w-4 h-4 rounded text-zinc-950 border-zinc-300 focus:ring-zinc-900 focus:ring-offset-0 cursor-pointer accent-zinc-950 transition-colors"
                                            />
                                          )}
                                        </div>
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer Summary Bar */}
                <div className="bg-slate-50 border-t border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900">Current Role Coverage:</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-800">
                      {inspectedStats.granted} of {inspectedStats.total} Permissions Granted
                    </span>
                    <span className="text-slate-400">({inspectedStats.percentage}%)</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Lock className="w-3 h-3 text-zinc-600" />
                      Locked = Root Admin Protection
                    </span>
                    <span>•</span>
                    <span>All changes logged in immutable forensic audit trail</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: STAFF & USER DIRECTORY (Enterprise Roster Management) */}
        {viewMode === "directory" && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Staff Directory ({filteredStaffList.length} of {usersList.length} Staff)
                </h2>
                <p className="text-xs text-slate-500">
                  Operational user credentials, role assignments, contact numbers, and session status.
                </p>
              </div>

              {/* Search, Status & Department Filters + Provision CTA */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Search Input */}
                <div className="relative w-48 sm:w-56">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search name, ID, role..."
                    value={staffSearchQuery}
                    onChange={(e) => setStaffSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-7 py-1.5 text-xs bg-zinc-50 border border-zinc-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  />
                  {staffSearchQuery && (
                    <button
                      onClick={() => setStaffSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Status Filter Dropdown */}
                <select
                  value={staffStatusFilter}
                  onChange={(e) => setStaffStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-md text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-900 shadow-2xs"
                >
                  <option value="all">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="ON_LEAVE">On Leave</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="RELIEVED">Relieved</option>
                </select>

                {/* Department Filter Dropdown */}
                <select
                  value={staffDeptFilter}
                  onChange={(e) => setStaffDeptFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-md text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-900 shadow-2xs max-w-[150px]"
                >
                  <option value="all">All Departments</option>
                  {Array.from(new Set(usersList.map((u) => u.department))).map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>

                {/* Provision New User Button */}
                <button
                  onClick={() => setIsProvisionModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-black rounded-md transition-colors whitespace-nowrap shadow-2xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Provision New User</span>
                </button>
              </div>
            </div>

            {/* Roster Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    <th className="py-2.5 px-4">Staff Member</th>
                    <th className="py-2.5 px-3">Role & Permissions</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Contact</th>
                    <th className="py-2.5 px-3">Last Active</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStaffList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-xs text-zinc-400">
                        No staff members match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredStaffList.map((user) => {
                      const matchedRole = RBAC_ROLES.find((r) => r.id === user.roleId) || RBAC_ROLES[0];
                      const stats = getRolePermissionsStats(matchedRole.id, matrixState);
                      const isCurrentSession = (activeRbacRoleId || activeRole?.id) === user.roleId;

                      return (
                        <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900">{user.name}</span>
                              {user.employmentStatus === "RELIEVED" || user.status === "RELIEVED" ? (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-300">
                                  RELIEVED
                                </span>
                              ) : user.employmentStatus === "SUSPENDED" ? (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                  SUSPENDED
                                </span>
                              ) : user.employmentStatus === "ON_LEAVE" ? (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-zinc-100 text-zinc-800 border border-zinc-200">
                                  ON LEAVE
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  ACTIVE
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono flex items-center gap-2">
                              <span>{user.id}</span>
                              {user.branch && <span>• {user.branch}</span>}
                              {user.relievedAt && <span className="text-rose-600 font-semibold">• Exited {user.relievedAt}</span>}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-medium text-slate-800">{user.roleTitle}</div>
                            <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                              {stats.granted}/{stats.total} granted ({stats.percentage}%)
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-600">{user.department}</td>
                          <td className="py-3 px-3">
                            <div className="text-slate-700">{user.email}</div>
                            <div className="text-[11px] text-slate-400">{user.phone}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-1.5">
                              {isCurrentSession ? (
                                <>
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                                  <span className="text-emerald-700 font-medium font-mono text-[11px]">Online now</span>
                                </>
                              ) : user.employmentStatus === "RELIEVED" || user.employmentStatus === "SUSPENDED" ? (
                                <>
                                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 shrink-0"></span>
                                  <span className="text-zinc-400">Offline</span>
                                </>
                              ) : (
                                <>
                                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 shrink-0"></span>
                                  <span className="text-slate-600">{user.lastLogin}</span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                            <button
                              onClick={() => handleOpenEditUser(user)}
                              className="px-2.5 py-1 text-[11px] font-medium text-zinc-700 bg-white border border-zinc-200 rounded hover:bg-zinc-100 hover:text-zinc-900 transition-colors inline-flex items-center gap-1 shadow-2xs"
                            >
                              <Edit className="w-3 h-3 text-zinc-600" />
                              <span>Edit Staff</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedRoleId(user.roleId);
                                setViewMode("matrix");
                              }}
                              className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 hover:text-slate-900 transition-colors"
                            >
                              Inspect Matrix
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal: Reset Default Matrix */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  Reset RBAC Matrix to Standard SOP Defaults?
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  This action will restore all 14 roles across 10 modules to standard SOP default permissions. Any custom role overrides will be permanently replaced. This event will be logged in the immutable audit trail.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleResetToDefaults}
                className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md transition-colors shadow-xs"
              >
                Reset to SOP Defaults
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Grant Universal Access to All Roles (High-Risk Security Action) */}
      {isUniversalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center shrink-0 border border-zinc-200">
                <ShieldAlert className="w-5 h-5 text-zinc-800" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  Grant Universal Full Access to All 14 Roles?
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  This action will grant all 5 permissions (View, Create, Edit, Approve, Export) across all 10 modules to every role across Level 1 (Admins), Level 2 (Team Leads), and Level 3 (Employees). This will override tier boundaries and be logged in the audit trail.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsUniversalModalOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const allFull = {};
                  RBAC_ROLES.forEach((r) => {
                    allFull[r.id] = {};
                    RBAC_MODULES.forEach((m) => {
                      allFull[r.id][m.id] = {
                        view: true,
                        create: true,
                        edit: true,
                        approve: true,
                        export: true
                      };
                    });
                  });
                  commitMatrixUpdate(allFull, "Universal Access: Granted all permissions to all roles across all 3 buckets");
                  setIsUniversalModalOpen(false);
                  showNotification("Universal Access Granted: All roles in all 3 buckets now have full permissions.");
                }}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-zinc-950 hover:bg-black rounded-md transition-colors shadow-xs"
              >
                Confirm & Grant Universal Access
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Provision New User Modal */}
      {isProvisionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-slate-900" />
                <h3 className="text-sm font-bold text-slate-900">
                  Provision New Operational Staff User
                </h3>
              </div>
              <button
                onClick={() => setIsProvisionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Full Staff Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Er. K. Ramesh"
                  value={newStaffForm.name}
                  onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Corporate Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="ramesh@nirt.net"
                    value={newStaffForm.email}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, email: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Mobile Contact</label>
                  <input
                    type="tel"
                    placeholder="+91 98421 99999"
                    value={newStaffForm.phone}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, phone: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Assign Canonical Role</label>
                <select
                  value={newStaffForm.roleId}
                  onChange={(e) => {
                    const sel = RBAC_ROLES.find((r) => r.id === e.target.value);
                    setNewStaffForm({
                      ...newStaffForm,
                      roleId: e.target.value,
                      department: sel?.department || newStaffForm.department
                    });
                  }}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                >
                  {RBAC_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.tier} Tier — {r.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsProvisionModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-xs"
                >
                  Save & Provision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Staff & Lifecycle Management Modal (Client Relieving Policy) */}
      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-2xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Edit className="w-4 h-4 text-zinc-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  Manage Staff Profile & Access — {editingUser.name}
                </h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUserEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Staff Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editingUser.name}
                    onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Employee ID Code</label>
                  <input
                    type="text"
                    disabled
                    value={editingUser.id}
                    className="w-full px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-md font-mono text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    value={editingUser.phone}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Role Assignment</label>
                  <select
                    value={editingUser.roleId}
                    onChange={(e) => setEditingUser({ ...editingUser, roleId: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  >
                    {RBAC_ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.department})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Branch / Territory</label>
                  <select
                    value={editingUser.branch || "Salem (HQ)"}
                    onChange={(e) => setEditingUser({ ...editingUser, branch: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-900"
                  >
                    <option value="Salem (HQ)">Salem (HQ)</option>
                    <option value="Namakkal">Namakkal</option>
                    <option value="Erode">Erode</option>
                    <option value="Dharmapuri">Dharmapuri</option>
                    <option value="Coimbatore">Coimbatore</option>
                  </select>
                </div>
              </div>

              {/* 2x2 Grid of Selectable Status Cards */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-800">
                  Employment Status & Lifecycle
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      id: "ACTIVE",
                      label: "Active",
                      desc: "Full system access & operations",
                      dot: "bg-emerald-500"
                    },
                    {
                      id: "ON_LEAVE",
                      label: "On Leave",
                      desc: "Temporary hold / sabbatical",
                      dot: "bg-zinc-400"
                    },
                    {
                      id: "SUSPENDED",
                      label: "Suspended",
                      desc: "Login locked, access halted",
                      dot: "bg-rose-500"
                    },
                    {
                      id: "RELIEVED",
                      label: "Relieved",
                      desc: "Employee exited company",
                      dot: "bg-slate-400"
                    }
                  ].map((opt) => {
                    const isSel = editingUser.employmentStatus === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setEditingUser({ ...editingUser, employmentStatus: opt.id })}
                        className={`p-3 rounded-md border cursor-pointer transition-all ${
                          isSel
                            ? "bg-white border-zinc-900 ring-2 ring-zinc-900 shadow-2xs"
                            : "bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${opt.dot} shrink-0`} />
                          <span className="font-bold text-slate-900 text-xs">{opt.label}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 pl-4">
                          {opt.desc}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Destructive / High-Impact Status Warning Banner */}
              {(editingUser.employmentStatus === "SUSPENDED" || editingUser.employmentStatus === "RELIEVED") && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-md text-rose-800 flex items-start gap-2.5 animate-in fade-in">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-0.5">
                    <div className="font-semibold text-rose-900">
                      {editingUser.employmentStatus === "SUSPENDED"
                        ? "Account Suspension Notice"
                        : "Employee Relieving Policy Notice"}
                    </div>
                    <p className="text-[11px] text-rose-700 leading-relaxed">
                      Saving will immediately terminate active user sessions and revoke login access. All historical quotations, site survey dimensions, and closed projects will permanently preserve this staff member's signature for regulatory compliance.
                    </p>
                  </div>
                </div>
              )}

              {/* Relieving Exit Details */}
              {editingUser.employmentStatus === "RELIEVED" && (
                <div className="p-3 bg-zinc-100 border border-zinc-200 rounded text-zinc-900 space-y-2 animate-in fade-in">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-medium text-[11px] text-zinc-800 mb-0.5">Relieving Date</label>
                      <input
                        type="date"
                        value={editingUser.relievedAt || new Date().toISOString().split("T")[0]}
                        onChange={(e) => setEditingUser({ ...editingUser, relievedAt: e.target.value })}
                        className="w-full px-2.5 py-1 bg-white border border-zinc-300 rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-[11px] text-zinc-800 mb-0.5">Handoff / Exit Remarks</label>
                      <input
                        type="text"
                        placeholder="e.g. Handoff to Er. Ramesh"
                        value={editingUser.relievingNotes || ""}
                        onChange={(e) => setEditingUser({ ...editingUser, relievingNotes: e.target.value })}
                        className="w-full px-2.5 py-1 bg-white border border-zinc-300 rounded text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-xs"
                >
                  Save Profile & Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
