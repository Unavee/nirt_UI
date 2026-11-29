import React, { useState } from "react";
import { 
  X, Download, Calendar, User, FileText, 
  CheckCircle2, ShieldCheck, Upload, Copy, Check 
} from "lucide-react";
import Portal from "@/components/Portal";

export default function DocumentVersionModal({ isOpen, onClose, document, onUploadNewVersion }) {
  const [copiedSha, setCopiedSha] = useState(false);

  if (!isOpen || !document) return null;

  const versions = document.versions || [
    {
      version: document.version || "v1.0",
      date: document.date || "Just now",
      author: document.uploadedBy || "System Admin",
      reason: "Initial version",
      size: document.fileSize || "1.0 MB"
    }
  ];

  const handleCopyHash = (hash) => {
    if (!hash) return;
    navigator.clipboard.writeText(hash);
    setCopiedSha(true);
    setTimeout(() => setCopiedSha(false), 2000);
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[9999] w-screen h-screen flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col relative z-10">
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/90 flex items-center justify-center text-slate-700 shrink-0">
                <FileText className="w-5 h-5 text-slate-800" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80">
                    {document.categoryLabel || "Project Document"}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    ID: {document.id}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {document.name}
                </h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {/* Active File Verification Strip */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <FileText className="w-4 h-4 text-slate-600 shrink-0" />
                  <span className="font-semibold text-slate-900 truncate">
                    {document.fileName}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {document.status || "Verified"}
                  </span>
                </div>

                {document.sha256 && (
                  <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
                    {/* <span>SHA-256:</span>
                    <span className="text-slate-700 truncate max-w-xs sm:max-w-sm" title={document.sha256}>
                      {document.sha256.substring(0, 18)}...
                    </span> */}
                    {/* <button
                      type="button"
                      onClick={() => handleCopyHash(document.sha256)}
                      className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors shrink-0 cursor-pointer"
                      title={copiedSha ? "Copied!" : "Copy SHA-256 Hash"}
                    >
                      {copiedSha ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button> */}
                    {copiedSha && <span className="text-[10px] text-emerald-600 font-sans font-semibold">Copied!</span>}
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  alert(`Simulating download for active version ${document.version} (${document.fileName})`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-lg shadow-2xs transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Download Latest</span>
              </button>
            </div>

            {/* Version History Timeline */}
            <div>
              <div className="flex items-center justify-between mb-2.5 text-xs">
                <h4 className="font-bold uppercase tracking-wider text-slate-500 font-mono text-[11px]">
                  Revision History ({versions.length} Version{versions.length > 1 ? "s" : ""})
                </h4>
                <span className="text-slate-400 font-mono text-[11px]">Section 30 Version Control</span>
              </div>

              <div className="relative pl-6 space-y-3.5">
                {versions.map((ver, idx) => {
                  const isCurrent = idx === 0;
                  const isLast = idx === versions.length - 1;

                  return (
                    <div key={idx} className="relative">
                      {/* Connecting line to next version dot - stops at last item */}
                      {!isLast && (
                        <div className="absolute -left-[19px] top-7 bottom-0 w-0.5 bg-slate-200 -mb-3.5" />
                      )}

                      {/* Timeline Node Dot - perfectly aligned with badge */}
                      <div
                        className={`absolute -left-[27px] top-3.5 w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center ${
                          isCurrent
                            ? "border-emerald-600 ring-3 ring-emerald-100"
                            : "border-slate-300"
                        }`}
                      >
                        {isCurrent && <div className="w-1.5 h-1.5 rounded-full bg-emerald-600" />}
                      </div>

                      {/* Version Card */}
                      <div
                        className={`p-3.5 rounded-xl border transition-all ${
                          isCurrent
                            ? "bg-white border-emerald-200 shadow-2xs ring-1 ring-emerald-100/60"
                            : "bg-slate-50/60 border-slate-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${
                                  isCurrent
                                    ? "bg-emerald-100 text-emerald-900 border border-emerald-200/80"
                                    : "bg-slate-200 text-slate-700"
                                }`}
                              >
                                {ver.version}
                              </span>
                              {isCurrent && (
                                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1 font-sans">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Current Production Copy
                                </span>
                              )}
                            </div>

                            {/* Regular unbolded revision notes */}
                            <p className="text-xs font-normal text-slate-700 mt-1.5 leading-relaxed">
                              {ver.reason || "Updated documentation details"}
                            </p>
                          </div>

                          {/* Ghost Download Button */}
                          <button
                            onClick={() => {
                              alert(`Simulating archival download for ${ver.version} (${document.fileName})`);
                            }}
                            className="p-1.5 text-slate-500 hover:text-slate-900 border border-slate-200/80 hover:border-slate-300 bg-white hover:bg-slate-50 rounded-lg shadow-2xs transition-all shrink-0 cursor-pointer"
                            title={`Download ${ver.version}`}
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Version Meta - tightened spacing */}
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span className="text-slate-700 font-medium">{ver.author}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{ver.date}</span>
                          </span>
                          <span>Size: <strong className="text-slate-700 font-mono">{ver.size || document.fileSize}</strong></span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>SHA-256 Verified</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onClose();
                  if (onUploadNewVersion) {
                    onUploadNewVersion(document);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-black rounded-lg shadow-2xs transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Revision</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}
