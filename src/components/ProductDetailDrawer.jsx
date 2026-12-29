import { useEffect, useRef, useState } from "react";
import {
  Archive,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X
} from "lucide-react";
import {
  DOCUMENT_KIND_LABELS,
  STATUS_BG_COLORS,
  WARRANTY_TYPE_LABELS,
  addMonthsISO,
  evaluateProductWarranty,
  evaluateWarranty,
  formatCurrency,
  formatDurationLabel,
  formatExpiryCountdown,
  formatFileSize,
  formatShortDate,
  getTodayISO
} from "../utils/dates";
import { CategoryIcon } from "./StatusText";
import { AppleSelect } from "./AppleSelect";
import { AppleDatePicker } from "./AppleDatePicker";
const TABS = [
  { id: "overview", label: "Overview" },
  { id: "warranty", label: "Warranty" },
  { id: "documents", label: "Documents" },
  { id: "service", label: "Service" },
  { id: "activity", label: "Activity" }
];
export function ProductDetailDrawer({
  product,
  initialTab,
  warningWindowDays,
  onClose,
  onEditProduct,
  onOpenWarrantyPass,
  onPreviewDocument,
  onUpdateProduct,
  onDeleteProduct
}) {
  const [tab, setTab] = useState(initialTab);
  const [copiedSerial, setCopiedSerial] = useState(false);
  const [showAddWarranty, setShowAddWarranty] = useState(false);
  const [newWarType, setNewWarType] = useState("extended");
  const [newWarProvider, setNewWarProvider] = useState("");
  const [newWarStart, setNewWarStart] = useState("");
  const [newWarMonths, setNewWarMonths] = useState(12);
  const [newWarExpiry, setNewWarExpiry] = useState("");
  const [newWarNotes, setNewWarNotes] = useState("");
  const [docKind, setDocKind] = useState("receipt");
  const [renamingDocId, setRenamingDocId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [replacingDocId, setReplacingDocId] = useState(null);
  const uploadInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [srvDate, setSrvDate] = useState("");
  const [srvCenter, setSrvCenter] = useState("");
  const [srvIssue, setSrvIssue] = useState("");
  const [srvOutcome, setSrvOutcome] = useState("");
  const [srvCost, setSrvCost] = useState("");
  useEffect(() => {
    if (product) {
      setTab(initialTab);
      setShowAddWarranty(false);
      setShowServiceForm(false);
      setRenamingDocId(null);
      setNewWarStart("");
      setNewWarExpiry("");
    }
  }, [product, initialTab]);
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && product) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);
  if (!product) return null;
  const ev = evaluateProductWarranty(product, warningWindowDays);
  function copySerial() {
    if (!product?.serialNumber) return;
    navigator.clipboard?.writeText(product.serialNumber).catch(() => {
    });
    setCopiedSerial(true);
    window.setTimeout(() => setCopiedSerial(false), 1600);
  }
  function handleUploadDoc(e) {
    const file = e.target.files?.[0];
    if (!file || !product) return;
    const pushDoc = (previewUrl) => {
      const next = {
        id: `doc-${Date.now()}`,
        kind: docKind,
        name: file.name,
        mimeType: file.type || "application/pdf",
        sizeBytes: file.size,
        uploadedAt: getTodayISO(),
        previewUrl
      };
      onUpdateProduct(
        product.id,
        { documents: [...product.documents, next] },
        `Uploaded ${DOCUMENT_KIND_LABELS[docKind].toLowerCase()} (${file.name})`
      );
    };
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => pushDoc(typeof reader.result === "string" ? reader.result : void 0);
      reader.readAsDataURL(file);
    } else {
      pushDoc();
    }
    e.target.value = "";
  }
  function handleReplaceDoc(e) {
    const file = e.target.files?.[0];
    if (!file || !product || !replacingDocId) return;
    const updateDoc = (previewUrl) => {
      onUpdateProduct(
        product.id,
        {
          documents: product.documents.map(
            (d) => d.id === replacingDocId ? {
              ...d,
              name: file.name,
              mimeType: file.type || "application/pdf",
              sizeBytes: file.size,
              uploadedAt: getTodayISO(),
              previewUrl
            } : d
          )
        },
        `Replaced document with ${file.name}`
      );
      setReplacingDocId(null);
    };
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => updateDoc(typeof reader.result === "string" ? reader.result : void 0);
      reader.readAsDataURL(file);
    } else {
      updateDoc();
    }
    e.target.value = "";
  }
  function handleDownload(doc) {
    if (!product) return;
    const url = doc.previewUrl || URL.createObjectURL(
      new Blob(
        [
          `LifeVault Record
Product: ${product.name}
File: ${doc.name}
Type: ${DOCUMENT_KIND_LABELS[doc.kind]}
`
        ],
        { type: "text/plain;charset=utf-8" }
      )
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.previewUrl ? doc.name : `${doc.name}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (!doc.previewUrl) URL.revokeObjectURL(url);
  }
  function handleAddWarranty(e) {
    e.preventDefault();
    if (!product) return;
    const newW = {
      id: `war-${Date.now()}`,
      warrantyType: newWarType,
      provider: newWarProvider.trim() || void 0,
      startDate: newWarStart || void 0,
      durationMonths: newWarMonths,
      expiryDate: newWarExpiry || void 0,
      coverageNotes: newWarNotes.trim() || void 0,
      confirmed: Boolean(newWarExpiry)
    };
    onUpdateProduct(
      product.id,
      {
        warrantyAvailability: "yes",
        warranties: [...product.warranties, newW]
      },
      `Added ${WARRANTY_TYPE_LABELS[newWarType].toLowerCase()}`
    );
    setNewWarProvider("");
    setNewWarNotes("");
    setShowAddWarranty(false);
  }
  function handleAddService(e) {
    e.preventDefault();
    if (!product || !srvIssue.trim()) return;
    const parsedCost = srvCost.trim() ? Number(srvCost) : void 0;
    onUpdateProduct(
      product.id,
      {
        serviceHistory: [
          {
            id: `srv-${Date.now()}`,
            serviceDate: srvDate,
            serviceCenter: srvCenter.trim() || product.sellerName || "Service centre",
            issueDescription: srvIssue.trim(),
            outcome: srvOutcome.trim() || void 0,
            repairCost: parsedCost !== void 0 && !Number.isNaN(parsedCost) ? parsedCost : void 0
          },
          ...product.serviceHistory
        ]
      },
      `Logged service visit (${srvIssue.trim()})`
    );
    setSrvCenter("");
    setSrvDate("");
    setSrvIssue("");
    setSrvOutcome("");
    setSrvCost("");
    setShowServiceForm(false);
  }
  return <div
    className="lv-no-print fixed inset-0 z-50 flex justify-end bg-[#172033]/35 backdrop-blur-[2px] animate-lv-fade"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-label={`${product.name} details`}
  >
      <div
    className="w-full sm:w-[540px] max-w-full h-full bg-white border-l border-[#E6EAF0] shadow-2xl shadow-[#172033]/15 flex flex-col animate-lv-drawer"
    onClick={(e) => e.stopPropagation()}
  >
        {
    /* Top bar */
  }
        <div className="px-5 sm:px-6 h-16 border-b border-[#EEF1F5] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-[13px] text-[#697386] min-w-0">
            <CategoryIcon category={product.category} className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {product.category}
              {product.brand ? ` \xB7 ${product.brand}` : ""}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
    onClick={() => onEditProduct(product)}
    className="h-9 px-3 rounded-lg inline-flex items-center gap-1.5 text-[13px] font-medium text-[#172033] hover:bg-[#F3F5F8] transition-colors"
  >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
    onClick={onClose}
    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#697386] hover:text-[#172033] hover:bg-[#F3F5F8] transition-colors"
    aria-label="Close drawer"
  >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {
    /* 5 Tabs inside drawer */
  }
        <div className="px-5 sm:px-6 border-b border-[#EEF1F5] flex items-center gap-5 overflow-x-auto no-scrollbar shrink-0">
          {TABS.map((t) => {
    const active = tab === t.id;
    return <button
      key={t.id}
      onClick={() => setTab(t.id)}
      className={`py-3 text-[13.5px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${active ? "border-[#2A7CED] text-[#2A7CED]" : "border-transparent text-[#697386] hover:text-[#172033]"}`}
    >
                {t.label}
                {t.id === "documents" && product.documents.length > 0 ? <span className="ml-1.5 text-[11.5px] text-[#8690A2] tabular-nums">
                    {product.documents.length}
                  </span> : null}
              </button>;
  })}
        </div>

        {
    /* Scrollable Content */
  }
        <div className="flex-1 overflow-y-auto lv-scroll">
          {tab === "overview" && <div>
              {product.imageUrl && <div className="aspect-[16/9] w-full bg-[#EEF1F5] border-b border-[#EEF1F5]">
                  <img
    src={product.imageUrl}
    alt={product.name}
    referrerPolicy="no-referrer"
    className="w-full h-full object-cover"
  />
                </div>}

              <div className="p-5 sm:p-6 space-y-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
    className={`px-2.5 py-1 rounded-full text-[12px] font-medium tabular-nums ${STATUS_BG_COLORS[ev.status]}`}
  >
                      {formatExpiryCountdown(ev.status, ev.expiryDate, ev.daysRemaining)}
                    </span>
                    {product.ownershipStatus !== "active" && <span className="text-[12px] font-medium text-[#697386] capitalize">
                        {product.ownershipStatus}
                      </span>}
                  </div>
                  <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[#172033] mt-2">
                    {product.name}
                  </h2>
                  <p className="text-[14px] text-[#697386] mt-0.5">
                    {[product.brand, product.model].filter(Boolean).join(" \xB7 ") || product.category}
                  </p>

                  <button
    onClick={() => onOpenWarrantyPass(product)}
    className="mt-4 w-full h-11 px-4 rounded-xl bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Open Warranty Pass</span>
                  </button>
                </div>

                {
    /* Purchase facts */
  }
                <div className="grid grid-cols-2 gap-y-4 gap-x-6 py-5 border-y border-[#EEF1F5] tabular-nums">
                  <div>
                    <p className="text-[12px] text-[#697386]">Purchase price</p>
                    <p className="text-[16px] font-semibold font-mono text-[#172033] mt-0.5">
                      {formatCurrency(product.purchasePrice, product.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#697386]">Purchase date</p>
                    <p className="text-[15px] font-semibold text-[#172033] mt-0.5">
                      {formatShortDate(product.purchaseDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#697386]">Warranty expires</p>
                    <p className="text-[15px] font-semibold text-[#172033] mt-0.5">
                      {ev.expiryDate ? formatShortDate(ev.expiryDate) : ev.shortLabel}
                    </p>
                    <p className="text-[12px] text-[#697386]">{ev.detailText}</p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#697386]">Serial number</p>
                    {product.serialNumber ? <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[13.5px] font-mono text-[#172033] truncate">
                          {product.serialNumber}
                        </span>
                        <button
    onClick={copySerial}
    className="text-[#8690A2] hover:text-[#2A7CED] shrink-0"
    aria-label="Copy serial"
  >
                          {copiedSerial ? <Check className="w-3.5 h-3.5 text-[#159B67]" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div> : <p className="text-[14px] text-[#697386] mt-0.5">—</p>}
                  </div>
                </div>

                {
    /* Seller details */
  }
                <div className="space-y-1.5">
                  <h3 className="text-[14px] font-semibold text-[#172033]">Shop / purchased from</h3>
                  <p className="text-[14.5px] font-medium text-[#172033]">
                    {product.sellerName || "Seller not specified"}
                  </p>
                  {product.sellerLocation && <p className="text-[13px] text-[#697386]">{product.sellerLocation}</p>}
                  {product.sellerContact && <p className="text-[13px] text-[#2A7CED]">{product.sellerContact}</p>}
                </div>

                {
    /* Inline documents & upload right inside Overview */
  }
                <div className="space-y-3 pt-4 border-t border-[#EEF1F5]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-[#172033]">
                      Documents ({product.documents.length})
                    </h3>
                    <div className="flex items-center gap-3">
                      <button
    onClick={() => uploadInputRef.current?.click()}
    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#2A7CED] hover:text-[#1766CC]"
  >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Upload document</span>
                      </button>
                      {product.documents.length > 0 && <button
    onClick={() => setTab("documents")}
    className="text-[12.5px] text-[#697386] hover:text-[#172033]"
  >
                          Manage
                        </button>}
                    </div>
                  </div>
                  <input
    ref={uploadInputRef}
    type="file"
    accept=".pdf,.jpg,.jpeg,.png,.webp"
    onChange={handleUploadDoc}
    className="hidden"
  />

                  {product.documents.length === 0 ? <button
    onClick={() => uploadInputRef.current?.click()}
    className="w-full py-5 px-4 rounded-xl border border-dashed border-[#CFD6E2] bg-[#F7F8FA] hover:border-[#2A7CED] text-[13px] text-[#697386] hover:text-[#2A7CED] transition-colors text-center"
  >
                      No receipt or warranty card yet — click to upload
                    </button> : <div className="space-y-2">
                      {product.documents.map((doc) => <button
    key={doc.id}
    onClick={() => onPreviewDocument(doc, product)}
    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6EAF0] hover:border-[#2A7CED] flex items-center justify-between gap-2 text-left transition-colors"
  >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-[#2A7CED] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-medium text-[#172033] truncate">
                                {doc.name}
                              </p>
                              <p className="text-[12px] text-[#697386]">
                                {DOCUMENT_KIND_LABELS[doc.kind]} · {formatFileSize(doc.sizeBytes)}
                              </p>
                            </div>
                          </div>
                          <Eye className="w-4 h-4 text-[#8690A2] shrink-0" />
                        </button>)}
                    </div>}
                </div>

                {product.notes && <div className="pt-4 border-t border-[#EEF1F5]">
                    <h3 className="text-[14px] font-semibold text-[#172033] mb-1">Notes</h3>
                    <p className="text-[13.5px] text-[#4E5A6E] leading-[1.6]">{product.notes}</p>
                  </div>}
              </div>
            </div>}

          {tab === "warranty" && <div className="p-5 sm:p-6 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-[16px] font-semibold text-[#172033]">Warranty coverage</h3>
                  <p className="text-[13px] text-[#697386]">
                    Track manufacturer, seller, or extended coverage periods separately.
                  </p>
                </div>
                <button
    onClick={() => setShowAddWarranty((p) => !p)}
    className="h-9 px-3 rounded-xl bg-[#EAF2FF] text-[#1766CC] hover:bg-[#DCEBFE] text-[12.5px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
  >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add coverage</span>
                </button>
              </div>

              {showAddWarranty && <form
    onSubmit={handleAddWarranty}
    className="p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6EAF0] space-y-3"
  >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#172033] mb-1">
                        Type
                      </label>
                      <AppleSelect
    value={newWarType}
    onChange={(val) => setNewWarType(val)}
    ariaLabel="Warranty type"
    size="sm"
    fullWidth
    options={[
      { value: "manufacturer", label: "Manufacturer" },
      { value: "seller", label: "Seller" },
      { value: "extended", label: "Extended" }
    ]}
  />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#172033] mb-1">
                        Duration (months)
                      </label>
                      <input
    type="number"
    min={1}
    value={newWarMonths}
    onChange={(e) => {
      const m = Number(e.target.value) || 12;
      setNewWarMonths(m);
      if (newWarStart) setNewWarExpiry(addMonthsISO(newWarStart, m));
    }}
    className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#E6EAF0] text-[13px] tabular-nums"
  />
                    </div>
                  </div>
                  <input
    placeholder="Provider name (e.g. Extended Care Plan)"
    value={newWarProvider}
    onChange={(e) => setNewWarProvider(e.target.value)}
    className="w-full h-9 px-3 rounded-lg bg-white border border-[#E6EAF0] text-[13px]"
  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#172033] mb-1">
                        Start date
                      </label>
                      <AppleDatePicker
    value={newWarStart}
    onChange={(val) => {
      setNewWarStart(val);
      if (val) {
        setNewWarExpiry(addMonthsISO(val, newWarMonths));
      }
    }}
    ariaLabel="Warranty start date"
    size="sm"
    placeholder="Start date"
  />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#172033] mb-1">
                        Expiry date
                      </label>
                      <AppleDatePicker
    value={newWarExpiry}
    onChange={setNewWarExpiry}
    ariaLabel="Warranty expiry date"
    size="sm"
    align="right"
    placeholder="No expiry"
    minDate={newWarStart}
    showPresets
    presetBaseDate={newWarStart}
    allowClear
  />
                    </div>
                  </div>
                  <textarea
    rows={2}
    placeholder="Coverage terms or exclusions…"
    value={newWarNotes}
    onChange={(e) => setNewWarNotes(e.target.value)}
    className="w-full px-3 py-2 rounded-lg bg-white border border-[#E6EAF0] text-[13px] resize-none"
  />
                  <div className="flex justify-end gap-2">
                    <button
    type="button"
    onClick={() => setShowAddWarranty(false)}
    className="h-8 px-3 text-[12.5px] text-[#697386]"
  >
                      Cancel
                    </button>
                    <button
    type="submit"
    className="h-8 px-3.5 rounded-lg bg-[#2A7CED] text-white text-[12.5px] font-medium"
  >
                      Save coverage
                    </button>
                  </div>
                </form>}

              {product.warranties.length === 0 ? <div className="p-5 rounded-2xl bg-[#F7F8FA] border border-[#EEF1F5] text-[13.5px] text-[#697386]">
                  {product.warrantyAvailability === "no" ? "Marked as having no warranty. Only the purchase record and proof are stored." : "Warranty information is currently unconfirmed. Add coverage once you verify the warranty card."}
                </div> : <div className="space-y-4">
                  {product.warranties.map((w) => {
    const we = evaluateWarranty(w, warningWindowDays);
    return <div
      key={w.id}
      className="p-4 rounded-2xl border border-[#E6EAF0] bg-white space-y-3"
    >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[14.5px] font-semibold text-[#172033]">
                              {WARRANTY_TYPE_LABELS[w.warrantyType]}
                            </p>
                            <p className="text-[12.5px] text-[#697386]">
                              {w.provider || "Provider not specified"} ·{" "}
                              {formatDurationLabel(w.durationMonths)}
                            </p>
                          </div>
                          <span
      className={`px-2 py-0.5 rounded-full text-[11.5px] font-medium whitespace-nowrap ${STATUS_BG_COLORS[we.status]}`}
    >
                            {we.status === "active" ? "Active" : we.status === "expiring" ? "Expiring soon" : we.status === "expired" ? "Expired" : "Unconfirmed"}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#EEF1F5] text-[13px] tabular-nums">
                          <div>
                            <span className="text-[12px] text-[#697386] block">Coverage start</span>
                            <span className="font-medium text-[#172033]">
                              {formatShortDate(w.startDate)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[12px] text-[#697386] block">Coverage end</span>
                            <span className="font-medium text-[#172033]">
                              {formatShortDate(we.expiryDate)}
                            </span>
                          </div>
                        </div>
                        {w.coverageNotes && <p className="text-[12.5px] text-[#4E5A6E] leading-[1.5]">
                            {w.coverageNotes}
                          </p>}
                        <div className="flex justify-end">
                          <button
      onClick={() => onUpdateProduct(
        product.id,
        {
          warranties: product.warranties.filter((item) => item.id !== w.id)
        },
        `Removed ${WARRANTY_TYPE_LABELS[w.warrantyType].toLowerCase()}`
      )}
      className="text-[12px] text-[#8690A2] hover:text-[#DC4545]"
    >
                            Remove coverage
                          </button>
                        </div>
                      </div>;
  })}
                </div>}

              {
    /* Reminder toggles (only active when confirmed expiry date exists) */
  }
              <div className="pt-5 border-t border-[#EEF1F5] space-y-3">
                <div>
                  <h4 className="text-[14px] font-semibold text-[#172033]">Expiry reminders</h4>
                  <p className="text-[12.5px] text-[#697386]">
                    {ev.expiryDate ? "Choose when LifeVault should alert you before coverage ends." : "Reminders require a confirmed warranty expiry date."}
                  </p>
                </div>
                <div className={`space-y-2.5 ${!ev.expiryDate ? "opacity-50 pointer-events-none" : ""}`}>
                  {[
    { key: "days30", label: "30 days before expiry" },
    { key: "days7", label: "7 days before expiry" },
    { key: "onExpiry", label: "On expiry date" }
  ].map((rule) => <label
    key={rule.key}
    className="flex items-center justify-between py-2 px-3 rounded-xl bg-[#F7F8FA] cursor-pointer text-[13.5px] text-[#172033]"
  >
                      <span>{rule.label}</span>
                      <input
    type="checkbox"
    checked={product.reminders[rule.key]}
    onChange={(e) => onUpdateProduct(
      product.id,
      {
        reminders: {
          ...product.reminders,
          [rule.key]: e.target.checked
        }
      },
      `Updated reminder preference (${rule.label})`
    )}
    className="accent-[#2A7CED] w-4 h-4 rounded"
  />
                    </label>)}
                </div>
              </div>
            </div>}

          {tab === "documents" && <div className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[16px] font-semibold text-[#172033]">
                  Attached documents ({product.documents.length})
                </h3>
                <div className="flex items-center gap-2">
                  <AppleSelect
    value={docKind}
    onChange={(val) => setDocKind(val)}
    ariaLabel="Document category"
    size="sm"
    align="right"
    options={[
      { value: "receipt", label: "Receipt" },
      { value: "invoice", label: "Tax invoice" },
      { value: "warranty_card", label: "Warranty card" },
      { value: "warranty_certificate", label: "Certificate" },
      { value: "service_document", label: "Service doc" },
      { value: "other", label: "Other" }
    ]}
    buttonClassName="min-w-[134px]"
  />
                  <input
    ref={uploadInputRef}
    type="file"
    accept=".pdf,.jpg,.jpeg,.png,.webp"
    onChange={handleUploadDoc}
    className="hidden"
  />
                  <input
    ref={replaceInputRef}
    type="file"
    accept=".pdf,.jpg,.jpeg,.png,.webp"
    onChange={handleReplaceDoc}
    className="hidden"
  />
                  <button
    onClick={() => uploadInputRef.current?.click()}
    className="h-9 px-3 rounded-lg bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[12.5px] font-medium inline-flex items-center gap-1"
  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Upload</span>
                  </button>
                </div>
              </div>

              {product.documents.length === 0 ? <div className="py-10 px-5 rounded-2xl bg-[#F7F8FA] border border-[#EEF1F5] text-center">
                  <FileText className="w-6 h-6 text-[#9AA4B4] mx-auto mb-2" />
                  <p className="text-[14px] font-medium text-[#172033]">No documents yet</p>
                  <p className="text-[12.5px] text-[#697386] mt-1">
                    Upload the receipt or warranty card so proof is ready when you need service.
                  </p>
                </div> : <ul className="divide-y divide-[#EEF1F5] border border-[#E6EAF0] rounded-2xl overflow-hidden">
                  {product.documents.map((doc) => <li key={doc.id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFBFD]">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {doc.previewUrl ? <img
    src={doc.previewUrl}
    alt={doc.name}
    className="w-10 h-10 rounded-lg object-cover border border-[#E6EAF0] shrink-0"
  /> : <span className="w-10 h-10 rounded-lg bg-[#F3F5F8] text-[#4E5A6E] flex items-center justify-center shrink-0">
                            <FileText className="w-4.5 h-4.5" />
                          </span>}
                        <div className="min-w-0 flex-1">
                          {renamingDocId === doc.id ? <form
    onSubmit={(e) => {
      e.preventDefault();
      if (!renameValue.trim()) return;
      onUpdateProduct(
        product.id,
        {
          documents: product.documents.map(
            (d) => d.id === doc.id ? { ...d, name: renameValue.trim() } : d
          )
        },
        `Renamed document to ${renameValue.trim()}`
      );
      setRenamingDocId(null);
    }}
    className="flex items-center gap-1.5"
  >
                              <input
    autoFocus
    value={renameValue}
    onChange={(e) => setRenameValue(e.target.value)}
    className="h-7 px-2 rounded-md border border-[#2A7CED] text-[13px] w-full"
  />
                              <button type="submit" className="text-[12px] text-[#2A7CED] font-medium">
                                Save
                              </button>
                            </form> : <>
                              <button
    onClick={() => onPreviewDocument(doc, product)}
    onDoubleClick={() => {
      setRenamingDocId(doc.id);
      setRenameValue(doc.name);
    }}
    className="text-[13.5px] font-medium text-[#172033] hover:text-[#2A7CED] truncate block max-w-full text-left"
    title="Click to preview, double-click to rename"
  >
                                {doc.name}
                              </button>
                              <p className="text-[12px] text-[#697386] tabular-nums">
                                {DOCUMENT_KIND_LABELS[doc.kind]} · {formatFileSize(doc.sizeBytes)}
                              </p>
                            </>}
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
    onClick={() => onPreviewDocument(doc, product)}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#697386] hover:text-[#2A7CED] hover:bg-[#EAF2FF]"
    title="Preview"
  >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
    onClick={() => {
      setReplacingDocId(doc.id);
      replaceInputRef.current?.click();
    }}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#697386] hover:text-[#172033] hover:bg-[#F3F5F8]"
    title="Replace file"
  >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
    onClick={() => handleDownload(doc)}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#697386] hover:text-[#172033] hover:bg-[#F3F5F8]"
    title="Download"
  >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
    onClick={() => onUpdateProduct(
      product.id,
      { documents: product.documents.filter((d) => d.id !== doc.id) },
      `Deleted document (${doc.name})`
    )}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#697386] hover:text-[#DC4545] hover:bg-[#FDF2F2]"
    title="Delete"
  >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>)}
                </ul>}
              <p className="text-[12px] text-[#8690A2]">
                Tip: Double-click any file name to rename it.
              </p>
            </div>}

          {tab === "service" && <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[16px] font-semibold text-[#172033]">Service history</h3>
                  <p className="text-[13px] text-[#697386]">
                    Log warranty claims, repairs, and inspections.
                  </p>
                </div>
                <button
    onClick={() => setShowServiceForm((p) => !p)}
    className="h-9 px-3 rounded-xl bg-[#EAF2FF] text-[#1766CC] hover:bg-[#DCEBFE] text-[12.5px] font-medium inline-flex items-center gap-1 whitespace-nowrap"
  >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add record</span>
                </button>
              </div>

              {showServiceForm && <form
    onSubmit={handleAddService}
    className="p-4 rounded-2xl bg-[#F7F8FA] border border-[#E6EAF0] space-y-3"
  >
                  <input
    required
    placeholder="Issue description (e.g. Battery swelling / display flicker)"
    value={srvIssue}
    onChange={(e) => setSrvIssue(e.target.value)}
    className="w-full h-9 px-3 rounded-lg bg-white border border-[#E6EAF0] text-[13px]"
  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <AppleDatePicker
    value={srvDate}
    onChange={setSrvDate}
    ariaLabel="Service date"
    size="sm"
    placeholder="Service date"
  />
                    <input
    type="number"
    step="0.01"
    placeholder={`Cost (${product.currency})`}
    value={srvCost}
    onChange={(e) => setSrvCost(e.target.value)}
    className="h-9 px-2.5 rounded-lg bg-white border border-[#E6EAF0] text-[13px] font-mono tabular-nums"
  />
                  </div>
                  <input
    placeholder="Service centre"
    value={srvCenter}
    onChange={(e) => setSrvCenter(e.target.value)}
    className="w-full h-9 px-3 rounded-lg bg-white border border-[#E6EAF0] text-[13px]"
  />
                  <input
    placeholder="Service outcome (e.g. Replaced under warranty)"
    value={srvOutcome}
    onChange={(e) => setSrvOutcome(e.target.value)}
    className="w-full h-9 px-3 rounded-lg bg-white border border-[#E6EAF0] text-[13px]"
  />
                  <div className="flex justify-end gap-2">
                    <button
    type="button"
    onClick={() => setShowServiceForm(false)}
    className="h-8 px-3 text-[12.5px] text-[#697386]"
  >
                      Cancel
                    </button>
                    <button
    type="submit"
    className="h-8 px-3.5 rounded-lg bg-[#2A7CED] text-white text-[12.5px] font-medium"
  >
                      Save record
                    </button>
                  </div>
                </form>}

              {product.serviceHistory.length === 0 ? <div className="py-10 px-5 rounded-2xl bg-[#F7F8FA] border border-[#EEF1F5] text-center">
                  <p className="text-[14px] font-medium text-[#172033]">No service visits logged</p>
                  <p className="text-[12.5px] text-[#697386] mt-1">
                    Keep repairs and claim outcomes attached to this product for future reference.
                  </p>
                </div> : <ul className="divide-y divide-[#EEF1F5]">
                  {product.serviceHistory.map((srv) => <li key={srv.id} className="py-3.5 first:pt-0 space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-[14px] font-semibold text-[#172033]">
                          {srv.issueDescription}
                        </p>
                        {srv.repairCost !== void 0 && <span className="text-[12.5px] font-mono text-[#172033] tabular-nums shrink-0">
                            {srv.repairCost === 0 ? "Covered" : formatCurrency(srv.repairCost, product.currency)}
                          </span>}
                      </div>
                      <p className="text-[12.5px] text-[#697386] tabular-nums">
                        {formatShortDate(srv.serviceDate)} · {srv.serviceCenter}
                      </p>
                      {srv.outcome && <p className="text-[13px] text-[#4E5A6E] pt-0.5">{srv.outcome}</p>}
                    </li>)}
                </ul>}
            </div>}

          {tab === "activity" && <div className="p-5 sm:p-6">
              <h3 className="text-[16px] font-semibold text-[#172033] mb-4">Activity history</h3>
              <ul className="space-y-3">
                {product.activity.map((entry) => <li key={entry.id} className="flex items-baseline gap-3 text-[13.5px] tabular-nums">
                    <span className="text-[#697386] whitespace-nowrap shrink-0 w-24 text-[12.5px]">
                      {formatShortDate(entry.date)}
                    </span>
                    <span className="text-[#172033]">{entry.message}</span>
                  </li>)}
              </ul>
            </div>}
        </div>

        {
    /* Footer actions */
  }
        <div className="px-5 sm:px-6 py-4 border-t border-[#EEF1F5] bg-[#FAFBFD] flex items-center justify-between gap-3 shrink-0">
          <button
    onClick={() => {
      const next = product.ownershipStatus === "active" ? "archived" : "active";
      onUpdateProduct(
        product.id,
        { ownershipStatus: next },
        next === "archived" ? "Marked as archived" : "Restored to active collection"
      );
    }}
    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-[13px] font-medium text-[#4E5A6E] hover:text-[#172033] hover:bg-[#ECEFF4] transition-colors"
  >
            {product.ownershipStatus === "active" ? <>
                <Archive className="w-3.5 h-3.5" />
                <span>Archive / Sold</span>
              </> : <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore active</span>
              </>}
          </button>

          <button
    onClick={() => {
      onDeleteProduct(product.id);
      onClose();
    }}
    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-[13px] font-medium text-[#DC4545] hover:bg-[#FDF2F2] transition-colors"
  >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Move to trash</span>
          </button>
        </div>
      </div>
    </div>;
}
