import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Trash2,
  UploadCloud,
  X
} from "lucide-react";
import {
  DOCUMENT_KIND_LABELS,
  PRODUCT_CATEGORIES,
  addMonthsISO,
  formatCurrency,
  formatFileSize,
  formatShortDate,
  getTodayISO
} from "../utils/dates";
import { AppleSelect } from "./AppleSelect";
import { AppleDatePicker } from "./AppleDatePicker";
const DURATION_OPTIONS = [
  { label: "6 months", months: 6 },
  { label: "1 year", months: 12 },
  { label: "2 years", months: 24 },
  { label: "3 years", months: 36 },
  { label: "5 years", months: 60 }
];
export function ProductRegistrationModal({
  open,
  editingProduct,
  defaultCurrency,
  defaultInAppReminders,
  defaultEmailReminders,
  onClose,
  onSaveProduct
}) {
  const [step, setStep] = useState(1);
  const [error, setError] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Computers");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [currency, setCurrency] = useState(defaultCurrency);
  const [sellerName, setSellerName] = useState("");
  const [sellerLocation, setSellerLocation] = useState("");
  const [sellerContact, setSellerContact] = useState("");
  const [warrantyAvailability, setWarrantyAvailability] = useState("yes");
  const [warrantyType, setWarrantyType] = useState("manufacturer");
  const [warrantyProvider, setWarrantyProvider] = useState("");
  const [warrantyStartDate, setWarrantyStartDate] = useState("");
  const [warrantyStartSynced, setWarrantyStartSynced] = useState(true);
  const [durationMonths, setDurationMonths] = useState(12);
  const [expiryDate, setExpiryDate] = useState("");
  const [coverageNotes, setCoverageNotes] = useState("");
  const [remind30, setRemind30] = useState(true);
  const [remind7, setRemind7] = useState(true);
  const [remind0, setRemind0] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [docKindToUpload, setDocKindToUpload] = useState("receipt");
  const docInputRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    setError(null);
    setStep(1);
    if (editingProduct) {
      setName(editingProduct.name);
      setCategory(editingProduct.category);
      setBrand(editingProduct.brand || "");
      setModel(editingProduct.model || "");
      setSerialNumber(editingProduct.serialNumber || "");
      setNotes(editingProduct.notes || "");
      setPurchaseDate(editingProduct.purchaseDate);
      setPurchasePrice(
        editingProduct.purchasePrice !== void 0 ? String(editingProduct.purchasePrice) : ""
      );
      setCurrency(editingProduct.currency);
      setSellerName(editingProduct.sellerName || "");
      setSellerLocation(editingProduct.sellerLocation || "");
      setSellerContact(editingProduct.sellerContact || "");
      setWarrantyAvailability(editingProduct.warrantyAvailability);
      const primary = editingProduct.warranties[0];
      if (primary) {
        setWarrantyType(primary.warrantyType);
        setWarrantyProvider(primary.provider || "");
        setWarrantyStartDate(primary.startDate || "");
        setWarrantyStartSynced(Boolean(primary.startDate && primary.startDate === editingProduct.purchaseDate));
        setDurationMonths(primary.durationMonths || 12);
        setExpiryDate(primary.expiryDate || "");
        setCoverageNotes(primary.coverageNotes || "");
      } else {
        setWarrantyType("manufacturer");
        setWarrantyProvider("");
        setWarrantyStartDate("");
        setWarrantyStartSynced(false);
        setDurationMonths(12);
        setExpiryDate("");
        setCoverageNotes("");
      }
      setRemind30(editingProduct.reminders.days30);
      setRemind7(editingProduct.reminders.days7);
      setRemind0(editingProduct.reminders.onExpiry);
      setDocuments(editingProduct.documents);
    } else {
      setName("");
      setCategory("Computers");
      setBrand("");
      setModel("");
      setSerialNumber("");
      setNotes("");
      setPurchaseDate("");
      setPurchasePrice("");
      setCurrency(defaultCurrency);
      setSellerName("");
      setSellerLocation("");
      setSellerContact("");
      setWarrantyAvailability("yes");
      setWarrantyType("manufacturer");
      setWarrantyProvider("");
      setWarrantyStartDate("");
      setWarrantyStartSynced(true);
      setDurationMonths(12);
      setExpiryDate("");
      setCoverageNotes("");
      setRemind30(true);
      setRemind7(true);
      setRemind0(true);
      setDocuments([]);
    }
  }, [open, editingProduct, defaultCurrency]);
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  function handleDocUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const extOk = /\.(pdf|jpe?g|png|webp)$/i.test(file.name);
    if (!extOk) {
      setError("Supported formats: PDF, JPG, JPEG, PNG, and WebP.");
      return;
    }
    setError(null);
    const pushDoc = (previewUrl) => {
      const next = {
        id: `doc-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
        kind: docKindToUpload,
        name: file.name,
        mimeType: file.type || "application/pdf",
        sizeBytes: file.size,
        uploadedAt: getTodayISO(),
        previewUrl
      };
      setDocuments((prev) => [...prev, next]);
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
  function goNext() {
    setError(null);
    if (step === 1) {
      if (!name.trim()) {
        setError("Please enter a product name.");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!purchaseDate) {
        setError("Please enter the purchase date.");
        return;
      }
      if (warrantyAvailability === "yes" && expiryDate && warrantyStartDate && expiryDate < warrantyStartDate) {
        setError("Warranty expiry date cannot be earlier than the warranty start date.");
        return;
      }
      setStep(3);
    }
  }
  function handleSave() {
    if (!name.trim()) {
      setError("Please enter a product name.");
      setStep(1);
      return;
    }
    const today = getTodayISO();
    const parsedPrice = purchasePrice.trim() ? Number(purchasePrice) : void 0;
    const confirmedExpiry = warrantyAvailability === "yes" && Boolean(expiryDate);
    const primaryWarranty = warrantyAvailability === "yes" ? {
      id: editingProduct?.warranties[0]?.id || `war-${Date.now()}`,
      warrantyType,
      provider: warrantyProvider.trim() || void 0,
      startDate: warrantyStartDate || void 0,
      durationMonths,
      expiryDate: expiryDate || void 0,
      coverageNotes: coverageNotes.trim() || void 0,
      confirmed: Boolean(expiryDate)
    } : null;
    const existingExtras = editingProduct ? editingProduct.warranties.slice(1) : [];
    const warranties = primaryWarranty ? [primaryWarranty, ...existingExtras] : [];
    onSaveProduct(
      {
        name: name.trim(),
        category,
        brand: brand.trim() || void 0,
        model: model.trim() || void 0,
        serialNumber: serialNumber.trim() || void 0,
        imageUrl: editingProduct?.imageUrl,
        purchasePrice: parsedPrice !== void 0 && !Number.isNaN(parsedPrice) ? parsedPrice : void 0,
        currency,
        purchaseDate,
        sellerName: sellerName.trim() || void 0,
        sellerLocation: sellerLocation.trim() || void 0,
        sellerContact: sellerContact.trim() || void 0,
        notes: notes.trim() || void 0,
        ownershipStatus: editingProduct?.ownershipStatus || "active",
        warrantyAvailability,
        warranties,
        documents,
        serviceHistory: editingProduct?.serviceHistory || [],
        reminders: {
          days30: confirmedExpiry ? remind30 : false,
          days7: confirmedExpiry ? remind7 : false,
          onExpiry: confirmedExpiry ? remind0 : false,
          inApp: editingProduct?.reminders.inApp ?? defaultInAppReminders,
          email: editingProduct?.reminders.email ?? defaultEmailReminders
        },
        activity: editingProduct ? [
          { id: `act-${Date.now()}`, date: today, message: "Updated product and warranty details" },
          ...editingProduct.activity
        ] : [
          { id: `act-${Date.now()}`, date: today, message: "Product registered in LifeVault" },
          ...documents.length > 0 ? [{ id: `act-${Date.now() + 1}`, date: today, message: `Attached ${documents.length} proof document${documents.length === 1 ? "" : "s"}` }] : []
        ]
      },
      editingProduct?.id
    );
    onClose();
  }
  const stepsMeta = [
    { num: 1, label: "Product details" },
    { num: 2, label: "Purchase & warranty" },
    { num: 3, label: "Documents & review" }
  ];
  return <div
    className="lv-no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#172033]/40 backdrop-blur-[2px] p-0 sm:p-4 animate-lv-fade"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-label={editingProduct ? "Edit product" : "Register product"}
  >
      <div
    className="w-full sm:max-w-[660px] max-h-[92vh] bg-white rounded-t-[20px] sm:rounded-[20px] border border-[#E6EAF0] shadow-2xl shadow-[#172033]/15 flex flex-col overflow-hidden animate-lv-modal"
    onClick={(e) => e.stopPropagation()}
  >
        {
    /* Header */
  }
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#EEF1F5] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[19px] font-semibold text-[#172033] tracking-[-0.015em]">
              {editingProduct ? `Edit ${editingProduct.name}` : "Register a product"}
            </h2>
            <p className="text-[13px] text-[#697386] mt-0.5">
              One complete record with purchase proof and warranty dates.
            </p>
          </div>
          <button
    onClick={onClose}
    className="w-9 h-9 rounded-xl flex items-center justify-center text-[#697386] hover:text-[#172033] hover:bg-[#F3F5F8] transition-colors"
    aria-label="Close registration modal"
  >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {
    /* 3-Step progress indicator */
  }
        <div className="px-5 sm:px-6 py-3 border-b border-[#EEF1F5] bg-[#FAFBFD] flex items-center gap-2 sm:gap-5 overflow-x-auto no-scrollbar">
          {stepsMeta.map((s) => {
    const active = step === s.num;
    const done = step > s.num;
    return <button
      key={s.num}
      type="button"
      onClick={() => {
        if (s.num <= step || s.num === 2 && name.trim()) setStep(s.num);
      }}
      className={`inline-flex items-center gap-2 text-[13px] whitespace-nowrap shrink-0 transition-colors ${active ? "font-semibold text-[#2A7CED]" : done ? "font-medium text-[#159B67]" : "text-[#8690A2]"}`}
    >
                <span
      className={`w-6 h-6 rounded-full text-[12px] font-semibold flex items-center justify-center tabular-nums ${active ? "bg-[#2A7CED] text-white" : done ? "bg-[#ECF8F3] text-[#159B67]" : "bg-[#ECEFF4] text-[#697386]"}`}
    >
                  {done ? <Check className="w-3.5 h-3.5" /> : s.num}
                </span>
                <span>{s.label}</span>
              </button>;
  })}
        </div>

        {
    /* Body */
  }
        <div className="flex-1 overflow-y-auto lv-scroll px-5 sm:px-6 py-5">
          {error && <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#FDF2F2] border border-[#F5D0D0] text-[13px] text-[#B91C1C] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>}

          {step === 1 && <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                    Product name <span className="text-[#DC4545]">*</span>
                  </label>
                  <input
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="e.g. Dell XPS 15, LG Washing Machine"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] text-[#172033]"
  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                    Category <span className="text-[#DC4545]">*</span>
                  </label>
                  <AppleSelect
    value={category}
    onChange={(val) => setCategory(val)}
    ariaLabel="Product category"
    size="lg"
    fullWidth
    options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))}
  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                    Brand
                  </label>
                  <input
    type="text"
    value={brand}
    onChange={(e) => setBrand(e.target.value)}
    placeholder="e.g. Dell, Samsung, LG"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] text-[#172033]"
  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                    Model
                  </label>
                  <input
    type="text"
    value={model}
    onChange={(e) => setModel(e.target.value)}
    placeholder="e.g. XPS 15 9530"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] text-[#172033]"
  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                    Serial number / IMEI
                  </label>
                  <input
    type="text"
    value={serialNumber}
    onChange={(e) => setSerialNumber(e.target.value)}
    placeholder="Manufacturer serial ID"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] font-mono text-[#172033]"
  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                    Notes
                  </label>
                  <textarea
    rows={2}
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder="Accessories included, box location, or helpful notes…"
    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6EAF0] text-[13.5px] text-[#172033] resize-none"
  />
                </div>
              </div>
            </div>}

          {step === 2 && <div className="space-y-6">
              {
    /* Purchase section */
  }
              <div>
                <h3 className="text-[14px] font-semibold text-[#172033] mb-3">
                  Purchase details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                      Purchase date <span className="text-[#DC4545]">*</span>
                    </label>
                    <AppleDatePicker
    value={purchaseDate}
    onChange={(val) => {
      setPurchaseDate(val);
      if (warrantyStartSynced && val) {
        setWarrantyStartDate(val);
        setExpiryDate(addMonthsISO(val, durationMonths));
      }
    }}
    ariaLabel="Purchase date"
    size="lg"
    placeholder="Select date"
  />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                        Purchase price
                      </label>
                      <input
    type="number"
    step="0.01"
    min="0"
    value={purchasePrice}
    onChange={(e) => setPurchasePrice(e.target.value)}
    placeholder="450000"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] font-mono text-[#172033] tabular-nums"
  />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                        Currency
                      </label>
                      <AppleSelect
    value={currency}
    onChange={setCurrency}
    ariaLabel="Currency"
    size="lg"
    align="right"
    fullWidth
    buttonClassName="font-mono"
    options={[
      { value: "LKR", label: "LKR" },
      { value: "USD", label: "USD" },
      { value: "EUR", label: "EUR" },
      { value: "GBP", label: "GBP" }
    ]}
  />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                      Seller / shop name
                    </label>
                    <input
    type="text"
    value={sellerName}
    onChange={(e) => setSellerName(e.target.value)}
    placeholder="e.g. ABC Computers"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] text-[#172033]"
  />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                      Branch / location
                    </label>
                    <input
    type="text"
    value={sellerLocation}
    onChange={(e) => setSellerLocation(e.target.value)}
    placeholder="e.g. Colombo 04"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] text-[#172033]"
  />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                      Seller phone / email / website
                    </label>
                    <input
    type="text"
    value={sellerContact}
    onChange={(e) => setSellerContact(e.target.value)}
    placeholder="e.g. +94 11 258 4410 · support@shop.lk"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] text-[#172033]"
  />
                  </div>
                </div>
              </div>

              {
    /* Warranty section */
  }
              <div className="pt-5 border-t border-[#EEF1F5] space-y-4">
                <div>
                  <h3 className="text-[14px] font-semibold text-[#172033]">
                    Warranty coverage
                  </h3>
                  <p className="text-[12.5px] text-[#697386] mt-0.5">
                    Coverage start date is tracked separately in case delivery or installation happened later.
                  </p>
                </div>

                {
    /* Availability segmented choice */
  }
                <div className="grid grid-cols-3 gap-2">
                  {[
    { id: "yes", label: "Has warranty" },
    { id: "no", label: "No warranty" },
    { id: "unknown", label: "Unknown" }
  ].map((opt) => <button
    key={opt.id}
    type="button"
    onClick={() => setWarrantyAvailability(opt.id)}
    className={`h-10 rounded-xl text-[13px] font-medium border transition-colors ${warrantyAvailability === opt.id ? "bg-[#EAF2FF] border-[#2A7CED] text-[#1766CC]" : "bg-white border-[#E6EAF0] text-[#697386] hover:text-[#172033]"}`}
  >
                      {opt.label}
                    </button>)}
                </div>

                {warrantyAvailability === "yes" && <div className="space-y-4 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                          Warranty type
                        </label>
                        <AppleSelect
    value={warrantyType}
    onChange={(val) => setWarrantyType(val)}
    ariaLabel="Warranty type"
    size="lg"
    fullWidth
    options={[
      { value: "manufacturer", label: "Manufacturer warranty" },
      { value: "seller", label: "Seller warranty" },
      { value: "extended", label: "Extended warranty" }
    ]}
  />
                      </div>
                      <div>
                        <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                          Warranty provider
                        </label>
                        <input
    type="text"
    value={warrantyProvider}
    onChange={(e) => setWarrantyProvider(e.target.value)}
    placeholder="e.g. Dell Authorised Service"
    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6EAF0] text-[14px] text-[#172033]"
  />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                        Coverage duration
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {DURATION_OPTIONS.map((opt) => <button
    key={opt.months}
    type="button"
    onClick={() => {
      setDurationMonths(opt.months);
      if (warrantyStartDate) {
        setExpiryDate(addMonthsISO(warrantyStartDate, opt.months));
      }
    }}
    className={`px-3 h-9 rounded-lg text-[12.5px] font-medium border transition-colors ${durationMonths === opt.months ? "bg-[#172033] border-[#172033] text-white" : "bg-white border-[#E6EAF0] text-[#4E5A6E] hover:border-[#CFD6E2]"}`}
  >
                            {opt.label}
                          </button>)}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                          Warranty start date
                        </label>
                        <AppleDatePicker
    value={warrantyStartDate}
    onChange={(val) => {
      setWarrantyStartDate(val);
      setWarrantyStartSynced(val === purchaseDate);
      if (val && durationMonths) {
        setExpiryDate(addMonthsISO(val, durationMonths));
      }
    }}
    ariaLabel="Warranty start date"
    size="lg"
    placeholder="Select start date"
  />
                      </div>
                      <div>
                        <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                          Expiry date (actual end overrides duration)
                        </label>
                        <AppleDatePicker
    value={expiryDate}
    onChange={setExpiryDate}
    ariaLabel="Warranty expiry date"
    size="lg"
    align="right"
    placeholder="No expiry set"
    minDate={warrantyStartDate}
    showPresets
    presetBaseDate={warrantyStartDate}
    allowClear
  />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-medium text-[#172033] mb-1.5">
                        Coverage notes / exclusions
                      </label>
                      <textarea
    rows={2}
    value={coverageNotes}
    onChange={(e) => setCoverageNotes(e.target.value)}
    placeholder="e.g. Covers internal hardware defects. Excludes liquid damage."
    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6EAF0] text-[13.5px] text-[#172033] resize-none"
  />
                    </div>

                    {
    /* Reminders */
  }
                    {expiryDate && <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E6EAF0] space-y-2.5">
                        <p className="text-[13px] font-semibold text-[#172033]">
                          Expiry reminders
                        </p>
                        <div className="flex flex-wrap gap-4 text-[13px] text-[#172033]">
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
    type="checkbox"
    checked={remind30}
    onChange={(e) => setRemind30(e.target.checked)}
    className="rounded accent-[#2A7CED]"
  />
                            <span>30 days before</span>
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
    type="checkbox"
    checked={remind7}
    onChange={(e) => setRemind7(e.target.checked)}
    className="rounded accent-[#2A7CED]"
  />
                            <span>7 days before</span>
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
    type="checkbox"
    checked={remind0}
    onChange={(e) => setRemind0(e.target.checked)}
    className="rounded accent-[#2A7CED]"
  />
                            <span>On expiry date</span>
                          </label>
                        </div>
                      </div>}
                  </div>}

                {warrantyAvailability === "unknown" && <p className="text-[13px] text-[#697386] p-3.5 rounded-xl bg-[#F7F8FA] border border-[#EEF1F5]">
                    This product will be saved as <strong className="text-[#172033]">Unknown</strong> so we never mark unconfirmed coverage as active. You can confirm the dates later.
                  </p>}
              </div>
            </div>}

          {step === 3 && <div className="space-y-6">
              {
    /* Document uploader */
  }
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#172033]">
                      Proof of purchase & warranty documents
                    </h3>
                    <p className="text-[12.5px] text-[#697386]">
                      Attach receipts, tax invoices, or warranty cards (PDF, JPG, PNG, WebP).
                    </p>
                  </div>
                  <AppleSelect
    value={docKindToUpload}
    onChange={(val) => setDocKindToUpload(val)}
    ariaLabel="Document type"
    size="sm"
    align="right"
    options={[
      { value: "receipt", label: "Purchase receipt" },
      { value: "invoice", label: "Tax invoice" },
      { value: "warranty_card", label: "Warranty card" },
      { value: "warranty_certificate", label: "Warranty certificate" },
      { value: "confirmation", label: "Order confirmation" },
      { value: "service_document", label: "Service document" },
      { value: "other", label: "Other" }
    ]}
    buttonClassName="min-w-[164px]"
  />
                </div>

                <input
    ref={docInputRef}
    type="file"
    accept=".pdf,.jpg,.jpeg,.png,.webp"
    onChange={handleDocUpload}
    className="hidden"
  />
                <button
    type="button"
    onClick={() => docInputRef.current?.click()}
    className="w-full rounded-[14px] border border-dashed border-[#CFD6E2] bg-[#F7F8FA] hover:border-[#2A7CED] hover:bg-[#F3F7FD] py-7 px-4 text-center transition-colors"
  >
                  <UploadCloud className="w-6 h-6 text-[#2A7CED] mx-auto mb-2" />
                  <p className="text-[14px] font-medium text-[#172033]">
                    Click to attach {DOCUMENT_KIND_LABELS[docKindToUpload].toLowerCase()}
                  </p>
                  <p className="text-[12px] text-[#697386] mt-0.5">
                    Files stay private inside your browser preview
                  </p>
                </button>

                {documents.length > 0 && <ul className="mt-3 divide-y divide-[#EEF1F5] border border-[#E6EAF0] rounded-xl overflow-hidden">
                    {documents.map((doc) => <li key={doc.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-[#2A7CED] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-medium text-[#172033] truncate">{doc.name}</p>
                            <p className="text-[12px] text-[#697386] tabular-nums">
                              {DOCUMENT_KIND_LABELS[doc.kind]} · {formatFileSize(doc.sizeBytes)}
                            </p>
                          </div>
                        </div>
                        <button
    type="button"
    onClick={() => setDocuments((prev) => prev.filter((d) => d.id !== doc.id))}
    className="p-1.5 text-[#8690A2] hover:text-[#DC4545]"
    aria-label={`Remove ${doc.name}`}
  >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>)}
                  </ul>}
              </div>

              {
    /* Clean review summary */
  }
              <div className="p-5 rounded-2xl bg-[#F7F8FA] border border-[#E6EAF0] space-y-3">
                <p className="text-[12px] font-semibold text-[#697386]">Summary review</p>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[18px] font-semibold text-[#172033]">{name || "Untitled product"}</p>
                  <span className="text-[13px] font-mono text-[#172033] tabular-nums">
                    {purchasePrice ? formatCurrency(Number(purchasePrice), currency) : "Price not set"}
                  </span>
                </div>
                <p className="text-[13px] text-[#697386]">
                  {category}
                  {brand ? ` \xB7 ${brand}` : ""}
                  {model ? ` \xB7 ${model}` : ""}
                  {serialNumber ? ` \xB7 SN: ${serialNumber}` : ""}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-[#E6EAF0] text-[12.5px] tabular-nums">
                  <div>
                    <span className="text-[#697386] block">Purchased</span>
                    <span className="text-[#172033] font-medium">{formatShortDate(purchaseDate)}</span>
                  </div>
                  <div>
                    <span className="text-[#697386] block">Seller</span>
                    <span className="text-[#172033] font-medium truncate block">
                      {sellerName || "Not specified"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#697386] block">Warranty</span>
                    <span className="text-[#172033] font-medium">
                      {warrantyAvailability === "yes" ? expiryDate ? `Until ${formatShortDate(expiryDate)}` : "Unconfirmed" : warrantyAvailability === "no" ? "No warranty" : "Unknown"}
                    </span>
                  </div>
                </div>
              </div>
            </div>}
        </div>

        {
    /* Footer */
  }
        <div className="px-5 sm:px-6 py-4 border-t border-[#EEF1F5] bg-[#FAFBFD] flex items-center justify-between gap-3">
          <div>
            {step > 1 ? <button
    type="button"
    onClick={() => setStep((prev) => prev - 1)}
    className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl text-[13.5px] font-medium text-[#4E5A6E] hover:text-[#172033] hover:bg-[#ECEFF4] transition-colors"
  >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button> : <button
    type="button"
    onClick={onClose}
    className="h-10 px-3.5 rounded-xl text-[13.5px] font-medium text-[#697386] hover:text-[#172033]"
  >
                Cancel
              </button>}
          </div>

          <div className="flex items-center gap-2">
            {step < 3 ? <button
    type="button"
    onClick={goNext}
    className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[13.5px] font-medium transition-colors"
  >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button> : <button
    type="button"
    onClick={handleSave}
    className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[13.5px] font-medium transition-colors"
  >
                <Check className="w-4 h-4" />
                <span>{editingProduct ? "Save changes" : "Save product"}</span>
              </button>}
          </div>
        </div>
      </div>
    </div>;
}
