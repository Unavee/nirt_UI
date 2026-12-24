import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MOCK_PROJECTS } from "@/data/mockProjects";
import { apiFetch } from "@/lib/api";
import { 
  Search, Phone, MessageSquare, ExternalLink, Filter, Building2, Clock, CheckCircle2, AlertCircle, XCircle 
} from "lucide-react";

// Dropped Leads: Strictly NO Project ID assigned (Lead ID only)
const DROPPED_CUSTOMER_LEADS = [
  {
    id: "LEAD-2610-0035",
    leadId: "LEAD-2610-0035",
    projectId: null, // Strictly NO project ID
    customerCode: "LEAD-DHM-0035",
    customerName: "P. Karunakaran",
    phone: "9842109845",
    email: "karunakaran.p@gmail.com",
    address: "Pennagaram Main Road, Collectorate Post",
    district: "Dharmapuri",
    branch: "Dharmapuri",
    consumerNumber: "07-104-003-1249",
    sanctionedLoad: "3 kW",
    category: "Residential (PM Surya Ghar)",
    leadType: "DOM",
    capacityKw: 3.0,
    status: "Not Feasible",
    statusType: "not_feasible",
    closureReason: "Structural roof weakness & heavy tree shading",
    entityType: "LEAD"
  },
  {
    id: "LEAD-2610-0034",
    leadId: "LEAD-2610-0034",
    projectId: null, // Strictly NO project ID
    customerCode: "LEAD-CBE-0034",
    customerName: "V. Mohanraj",
    phone: "9789123456",
    email: "mohanraj.v@gmail.com",
    address: "Trichy Road, Singanallur Industrial Estate",
    district: "Coimbatore",
    branch: "Coimbatore",
    consumerNumber: "02-045-002-8810",
    sanctionedLoad: "25 kW",
    category: "Commercial (LT/HT)",
    leadType: "COM",
    capacityKw: 20.0,
    status: "Lost",
    statusType: "lost",
    closureReason: "Lost to competitor on pricing terms",
    entityType: "LEAD"
  }
];

// Unified Customer Master List
const ALL_CUSTOMERS = [
  ...MOCK_PROJECTS.map((p) => ({
    ...p,
    leadId: p.leadId || p.id,
    projectId: p.id, // Confirmed project has Project ID
    status: p.isClosed || p.stage === "exec_project_completed" || p.stage === "subsidy_received" 
      ? "Closed" 
      : "Active Project",
    statusType: p.isClosed || p.stage === "exec_project_completed" || p.stage === "subsidy_received" 
      ? "closed" 
      : "active",
    leadType: (p.capacityKw >= 20 || (p.category || "").toLowerCase().includes("commercial")) 
      ? "COM" 
      : "DOM",
    entityType: "PROJECT"
  })),
  ...DROPPED_CUSTOMER_LEADS
];

export default function CustomerBasicDataTable() {
  const [customers, setCustomers] = useState(ALL_CUSTOMERS);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let active = true;
    apiFetch("/api/customers")
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((data) => {
        if (!active || !data?.customers?.length) return;
        setCustomers((prev) => {
          const existing = new Set(prev.map((x) => x.id));
          const fresh = data.customers.filter((x) => !existing.has(x.id));
          return [...fresh, ...prev];
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const availableLocations = Array.from(
    new Set(customers.map((p) => p.district).filter(Boolean))
  );

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      (c.customerName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.customerCode || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone || "").includes(searchTerm) ||
      (c.consumerNumber || "").includes(searchTerm) ||
      (c.district || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.leadId || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.projectId || "").toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === "all" || (c.category || "").toLowerCase().includes(categoryFilter.toLowerCase());

    const matchesLocation =
      locationFilter === "all" || (c.district || "").toLowerCase() === locationFilter.toLowerCase();

    const matchesStatus =
      statusFilter === "all" || c.statusType === statusFilter;

    return matchesSearch && matchesCategory && matchesLocation && matchesStatus;
  });

  return (
    <div className="space-y-4 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Customer Data Table
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Master repository of project consumers and qualified sales leads (including lost and non-feasible records)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700">
            Total Records: {filteredCustomers.length}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-2xs flex flex-col lg:flex-row gap-3 items-center justify-between text-xs">
        {/* Search */}
        <div className="relative w-full lg:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search customer, phone, EB, Lead/Project ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Projects</option>
            <option value="closed">Closed & Commissioned</option>
            <option value="not_feasible">Not Feasible Leads</option>
            <option value="lost">Lost Leads</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
          </select>

          {/* Location / District Filter */}
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none cursor-pointer"
          >
            <option value="all">All Locations</option>
            {availableLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Basic Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[1050px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4 border-r border-slate-100">Customer Code</th>
                <th className="py-3 px-4 border-r border-slate-100">Customer Name</th>
                <th className="py-3 px-4 border-r border-slate-100">Contact Details</th>
                <th className="py-3 px-4 border-r border-slate-100">Location & Branch</th>
                <th className="py-3 px-4 border-r border-slate-100">TANGEDCO EB Number</th>
                <th className="py-3 px-4 border-r border-slate-100">Category & Type</th>
                <th className="py-3 px-4 border-r border-slate-100">Capacity</th>
                <th className="py-3 px-4 border-r border-slate-100">Status</th>
                <th className="py-3 px-4 border-r border-slate-100">Linked Project / Lead ID</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                  {/* Customer / Lead Code */}
                  <td className="py-3 px-4 border-r border-slate-100 font-mono font-bold text-slate-900">
                    {c.customerCode || c.id}
                  </td>

                  {/* Customer Name */}
                  <td className="py-3 px-4 border-r border-slate-100 font-bold text-slate-900">
                    <div>{c.customerName}</div>
                    {c.closureReason && (
                      <div className="text-[10px] text-slate-400 font-normal font-sans mt-0.5">
                        Note: {c.closureReason}
                      </div>
                    )}
                  </td>

                  {/* Contact Details */}
                  <td className="py-3 px-4 border-r border-slate-100 font-mono text-[11px] text-slate-600">
                    <div>{c.phone}</div>
                    <div className="text-[10px] text-slate-400">{c.email}</div>
                  </td>

                  {/* Location & Branch */}
                  <td className="py-3 px-4 border-r border-slate-100 text-slate-600">
                    <div>{c.address}</div>
                    <div className="text-[10px] font-mono text-slate-400">{c.district} • {c.branch}</div>
                  </td>

                  {/* EB Number */}
                  <td className="py-3 px-4 border-r border-slate-100 font-mono">
                    <div className="font-bold text-slate-900">{c.consumerNumber || "Pending"}</div>
                    <div className="text-[10px] text-slate-500">Load: {c.sanctionedLoad || "—"}</div>
                  </td>

                  {/* Category & Lead Type */}
                  <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                        c.leadType === "COM"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-blue-50 text-blue-700 border-blue-200"
                      }`}>
                        {c.leadType}
                      </span>
                      <span className="text-[11px] font-medium text-slate-700">
                        {c.category?.split(" (")[0] || c.category}
                      </span>
                    </div>
                  </td>

                  {/* Capacity */}
                  <td className="py-3 px-4 border-r border-slate-100 font-bold font-mono text-slate-900 whitespace-nowrap">
                    {c.capacityKw} kW
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap">
                    {c.statusType === "not_feasible" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                        Not Feasible
                      </span>
                    ) : c.statusType === "lost" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
                        <XCircle className="w-2.5 h-2.5 text-rose-600" />
                        Lost
                      </span>
                    ) : c.statusType === "closed" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                        Closed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                        <Clock className="w-2.5 h-2.5 text-blue-600" />
                        Active Project
                      </span>
                    )}
                  </td>

                  {/* Linked Project / Lead ID (Lead ID only for lost/not feasible, NO project ID) */}
                  <td className="py-3 px-4 border-r border-slate-100 font-mono whitespace-nowrap">
                    {c.projectId ? (
                      <Link to={`/projects/${c.projectId}`} className="font-bold text-blue-700 hover:underline flex items-center gap-1" title="View Project Details">
                        <span>{c.projectId}</span>
                        <ExternalLink className="w-3 h-3 text-blue-500" />
                      </Link>
                    ) : (
                      <div>
                        <span className="font-bold text-slate-800 block">{c.leadId}</span>
                        <span className="text-[9px] text-slate-400 font-sans block font-medium">No Project (Lead Only)</span>
                      </div>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => window.open(`https://wa.me/91${c.phone.replace(/[^0-9]/g, "")}`, "_blank")}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded border border-slate-200 cursor-pointer"
                        title="WhatsApp Customer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => window.location.href = `tel:${c.phone}`}
                        className="p-1.5 text-slate-600 hover:bg-slate-100 rounded border border-slate-200 cursor-pointer"
                        title="Call Customer"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredCustomers.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-400 font-mono">
            No customer or lead records found matching the filter criteria.
          </div>
        )}
      </div>
    </div>
  );
}
