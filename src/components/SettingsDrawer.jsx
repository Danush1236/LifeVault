import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  UserRound,
  X
} from "lucide-react";
import { OWNER_AVATAR } from "../data/seedData";
import { formatShortDate, getTodayISO } from "../utils/dates";
import { downloadJsxCssCodebase } from "../utils/exportCodebase";
import { AppleSelect } from "./AppleSelect";
export function SettingsDrawer({
  open,
  settings,
  productCount,
  onClose,
  onUpdate
}) {
  const fileInputRef = useRef(null);
  const [activeSection, setActiveSection] = useState("none");
  const [editName, setEditName] = useState(settings.name);
  const [editEmail, setEditEmail] = useState(settings.email);
  const [editPhone, setEditPhone] = useState(settings.phone || "");
  const [profileError, setProfileError] = useState(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [photoError, setPhotoError] = useState(null);
  const [downloadedCount, setDownloadedCount] = useState(null);
  useEffect(() => {
    if (open) {
      setEditName(settings.name);
      setEditEmail(settings.email);
      setEditPhone(settings.phone || "");
      setProfileError(null);
      setProfileSaved(false);
      setPasswordError(null);
      setPasswordSaved(false);
      setPhotoError(null);
      setDownloadedCount(null);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      setActiveSection("none");
    }
  }, [open, settings.name, settings.email, settings.phone]);
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  useEffect(() => {
    if (!open) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [open]);
  if (!open) return null;
  function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setPhotoError("Image must be smaller than 4 MB.");
      return;
    }
    setPhotoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdate({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }
  function handleSaveProfile(e) {
    e.preventDefault();
    const cleanName = editName.trim();
    const cleanEmail = editEmail.trim();
    if (!cleanName) {
      setProfileError("Please enter your full name.");
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setProfileError("Please enter a valid email address.");
      return;
    }
    setProfileError(null);
    onUpdate({
      name: cleanName,
      email: cleanEmail,
      phone: editPhone.trim() || void 0
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2200);
  }
  function handleSavePassword(e) {
    e.preventDefault();
    if (!currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("New password must be different from your current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    setPasswordError(null);
    onUpdate({ passwordUpdatedAt: getTodayISO() });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordSaved(true);
    window.setTimeout(() => setPasswordSaved(false), 2600);
  }
  const isCustomAvatar = settings.avatarUrl !== OWNER_AVATAR;
  return <div
    className="lv-no-print fixed inset-0 z-50 flex justify-end bg-[#172033]/35 backdrop-blur-[2px] animate-lv-fade overscroll-contain"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-label="Account and settings"
  >
      <div
    className="w-full sm:w-[440px] max-w-full h-full bg-white border-l border-black/[0.08] shadow-2xl shadow-[#172033]/15 flex flex-col animate-lv-drawer"
    onClick={(e) => e.stopPropagation()}
  >
        <div className="px-6 h-16 border-b border-black/[0.06] flex items-center justify-between shrink-0">
          <h2 className="text-[18px] font-semibold text-[#172033] tracking-[-0.015em]">
            Profile & preferences
          </h2>
          <button
    onClick={onClose}
    className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[#697386] hover:text-[#172033] hover:bg-[#F5F5F7] transition-colors"
    aria-label="Close settings"
  >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain lv-scroll p-6 space-y-6">
          {
    /* Profile header & change photo */
  }
          <div className="flex items-center gap-4 pb-6 border-b border-black/[0.06]">
            <input
    ref={fileInputRef}
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={handleAvatarChange}
    className="hidden"
  />
            <div className="relative shrink-0">
              <img
    src={settings.avatarUrl}
    alt={settings.name}
    referrerPolicy="no-referrer"
    className="w-16 h-16 rounded-full object-cover border border-black/[0.08] bg-[#F5F5F7]"
  />
              <button
    type="button"
    onClick={() => fileInputRef.current?.click()}
    className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#2A7CED] hover:bg-[#1766CC] text-white flex items-center justify-center border-2 border-white shadow-sm transition-colors"
    aria-label="Change profile photo"
    title="Change profile photo"
  >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[16.5px] font-semibold text-[#172033] truncate">
                {settings.name}
              </p>
              <p className="text-[13px] text-[#697386] truncate">{settings.email}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1">
                <button
    type="button"
    onClick={() => fileInputRef.current?.click()}
    className="text-[12.5px] font-medium text-[#2A7CED] hover:text-[#1766CC]"
  >
                  Change photo
                </button>
                {isCustomAvatar && <button
    type="button"
    onClick={() => onUpdate({ avatarUrl: OWNER_AVATAR })}
    className="text-[12px] text-[#697386] hover:text-[#DC4545]"
  >
                    Reset
                  </button>}
                <span className="text-[12px] text-[#159B67] tabular-nums">
                  {productCount} {productCount === 1 ? "product" : "products"}
                </span>
              </div>
              {photoError && <p className="text-[12px] text-[#DC4545] mt-1">{photoError}</p>}
            </div>
          </div>

          {
    /* Account actions: Edit profile & Change password */
  }
          <div className="space-y-2.5">
            <h3 className="text-[12px] font-semibold text-[#697386] uppercase tracking-[0.04em] px-1">
              Account
            </h3>

            {
    /* Edit profile accordion */
  }
            <div className="rounded-[14px] border border-black/[0.08] bg-white overflow-hidden">
              <button
    type="button"
    onClick={() => setActiveSection((prev) => prev === "profile" ? "none" : "profile")}
    aria-expanded={activeSection === "profile"}
    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7]/70 transition-colors"
  >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-[9px] bg-[#EAF2FF] text-[#2A7CED] flex items-center justify-center shrink-0">
                    <UserRound className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[#172033]">Edit profile</p>
                    <p className="text-[12px] text-[#697386] truncate">
                      Update your name, email, and phone
                    </p>
                  </div>
                </div>
                <ChevronRight
    className={`w-4 h-4 text-[#8E98A8] shrink-0 transition-transform duration-150 ${activeSection === "profile" ? "rotate-90 text-[#2A7CED]" : ""}`}
  />
              </button>

              {activeSection === "profile" && <form
    onSubmit={handleSaveProfile}
    className="px-4 pb-4 pt-3 border-t border-black/[0.06] bg-[#FAFAFC] space-y-3"
  >
                  <div>
                    <label className="block text-[12px] font-medium text-[#172033] mb-1">
                      Full name
                    </label>
                    <input
    type="text"
    value={editName}
    onChange={(e) => setEditName(e.target.value)}
    placeholder="Your full name"
    className="w-full h-10 px-3 rounded-[10px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033]"
  />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#172033] mb-1">
                      Email address
                    </label>
                    <input
    type="email"
    value={editEmail}
    onChange={(e) => setEditEmail(e.target.value)}
    placeholder="you@example.com"
    className="w-full h-10 px-3 rounded-[10px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033]"
  />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#172033] mb-1">
                      Phone number <span className="text-[#8E98A8] font-normal">(optional)</span>
                    </label>
                    <input
    type="tel"
    value={editPhone}
    onChange={(e) => setEditPhone(e.target.value)}
    placeholder="+94 77 123 4567"
    className="w-full h-10 px-3 rounded-[10px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033]"
  />
                  </div>

                  {profileError && <p className="text-[12px] text-[#DC4545]">{profileError}</p>}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="text-[12.5px] text-[#159B67]">
                      {profileSaved && <span className="inline-flex items-center gap-1 font-medium">
                          <Check className="w-3.5 h-3.5" />
                          <span>Profile updated</span>
                        </span>}
                    </div>
                    <button
    type="submit"
    className="h-9 px-4 rounded-[10px] bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[13px] font-medium transition-colors"
  >
                      Save profile
                    </button>
                  </div>
                </form>}
            </div>

            {
    /* Change password accordion */
  }
            <div className="rounded-[14px] border border-black/[0.08] bg-white overflow-hidden">
              <button
    type="button"
    onClick={() => setActiveSection((prev) => prev === "password" ? "none" : "password")}
    aria-expanded={activeSection === "password"}
    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7]/70 transition-colors"
  >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-[9px] bg-[#F2F4F8] text-[#4E5A6E] flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[#172033]">Change password</p>
                    <p className="text-[12px] text-[#697386] truncate">
                      {settings.passwordUpdatedAt ? `Last updated ${formatShortDate(settings.passwordUpdatedAt)}` : "Set a strong password for your account"}
                    </p>
                  </div>
                </div>
                <ChevronRight
    className={`w-4 h-4 text-[#8E98A8] shrink-0 transition-transform duration-150 ${activeSection === "password" ? "rotate-90 text-[#2A7CED]" : ""}`}
  />
              </button>

              {activeSection === "password" && <form
    onSubmit={handleSavePassword}
    className="px-4 pb-4 pt-3 border-t border-black/[0.06] bg-[#FAFAFC] space-y-3"
  >
                  <div>
                    <label className="block text-[12px] font-medium text-[#172033] mb-1">
                      Current password
                    </label>
                    <div className="relative">
                      <input
    type={showCurrent ? "text" : "password"}
    value={currentPassword}
    onChange={(e) => setCurrentPassword(e.target.value)}
    autoComplete="current-password"
    placeholder="Enter current password"
    className="w-full h-10 pl-3 pr-10 rounded-[10px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033]"
  />
                      <button
    type="button"
    onClick={() => setShowCurrent((s) => !s)}
    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E98A8] hover:text-[#172033]"
    aria-label={showCurrent ? "Hide current password" : "Show current password"}
  >
                        {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#172033] mb-1">
                      New password
                    </label>
                    <div className="relative">
                      <input
    type={showNew ? "text" : "password"}
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    autoComplete="new-password"
    placeholder="At least 8 characters"
    className="w-full h-10 pl-3 pr-10 rounded-[10px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033]"
  />
                      <button
    type="button"
    onClick={() => setShowNew((s) => !s)}
    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E98A8] hover:text-[#172033]"
    aria-label={showNew ? "Hide new password" : "Show new password"}
  >
                        {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#172033] mb-1">
                      Confirm new password
                    </label>
                    <div className="relative">
                      <input
    type={showConfirm ? "text" : "password"}
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    autoComplete="new-password"
    placeholder="Re-enter new password"
    className="w-full h-10 pl-3 pr-10 rounded-[10px] bg-white border border-black/[0.09] hover:border-black/[0.18] text-[13.5px] text-[#172033]"
  />
                      <button
    type="button"
    onClick={() => setShowConfirm((s) => !s)}
    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E98A8] hover:text-[#172033]"
    aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
  >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {passwordError && <p className="text-[12px] text-[#DC4545]">{passwordError}</p>}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="text-[12.5px] text-[#159B67]">
                      {passwordSaved && <span className="inline-flex items-center gap-1 font-medium">
                          <Check className="w-3.5 h-3.5" />
                          <span>Password updated</span>
                        </span>}
                    </div>
                    <button
    type="submit"
    className="h-9 px-4 rounded-[10px] bg-[#2A7CED] hover:bg-[#1766CC] text-white text-[13px] font-medium transition-colors"
  >
                      Update password
                    </button>
                  </div>
                </form>}
            </div>
          </div>

          {
    /* Warranty defaults */
  }
          <div className="space-y-4 pt-5 border-t border-black/[0.06]">
            <h3 className="text-[12px] font-semibold text-[#697386] uppercase tracking-[0.04em] px-1">
              Warranty defaults
            </h3>

            <div>
              <label className="block text-[12.5px] text-[#697386] mb-1.5">Default currency</label>
              <AppleSelect
    value={settings.defaultCurrency}
    onChange={(val) => onUpdate({ defaultCurrency: val })}
    ariaLabel="Default currency"
    size="md"
    fullWidth
    options={[
      { value: "LKR", label: "LKR \u2014 Sri Lankan Rupee" },
      { value: "USD", label: "USD \u2014 US Dollar" },
      { value: "EUR", label: "EUR \u2014 Euro" },
      { value: "GBP", label: "GBP \u2014 British Pound" }
    ]}
  />
            </div>

            <div>
              <label className="flex items-center justify-between text-[12.5px] text-[#697386] mb-1.5">
                <span>“Expiring soon” warning period</span>
                <span className="font-mono text-[#172033] tabular-nums">
                  {settings.warningWindowDays} days
                </span>
              </label>
              <input
    type="range"
    min={7}
    max={90}
    step={1}
    value={settings.warningWindowDays}
    onChange={(e) => onUpdate({ warningWindowDays: Number(e.target.value) })}
    className="w-full accent-[#2A7CED]"
  />
            </div>

            <div className="pt-2 space-y-3">
              {[
    {
      key: "defaultInAppReminders",
      title: "In-app warranty reminders",
      desc: "Highlight expiring warranties in Warranty attention and alerts."
    },
    {
      key: "defaultEmailReminders",
      title: "Email notification preference",
      desc: "Saved default for future scheduled expiry reminders."
    }
  ].map((item) => {
    const checked = settings[item.key];
    return <div key={item.key} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[13.5px] font-medium text-[#172033]">{item.title}</p>
                      <p className="text-[12.5px] text-[#697386] mt-0.5">{item.desc}</p>
                    </div>
                    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onUpdate({ [item.key]: !checked })}
      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 mt-0.5 ${checked ? "bg-[#2A7CED]" : "bg-[#CFD6E2]"}`}
    >
                      <span
      className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`}
    />
                    </button>
                  </div>;
  })}
            </div>
          </div>

          {
    /* Codebase download */
  }
          <div className="space-y-2.5 pt-5 border-t border-black/[0.06]">
            <h3 className="text-[12px] font-semibold text-[#697386] uppercase tracking-[0.04em] px-1">
              Codebase
            </h3>
            <button
    type="button"
    onClick={() => {
      const count = downloadJsxCssCodebase();
      setDownloadedCount(count);
      window.setTimeout(() => setDownloadedCount(null), 3e3);
    }}
    className="w-full px-4 py-3.5 rounded-[14px] border border-black/[0.08] bg-white hover:bg-[#F5F5F7]/70 transition-colors flex items-center justify-between gap-3 text-left"
  >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-[9px] bg-[#EAF2FF] text-[#2A7CED] flex items-center justify-center shrink-0">
                  {downloadedCount !== null ? <Check className="w-4 h-4 text-[#159B67]" /> : <Download className="w-4 h-4" />}
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[#172033]">
                    {downloadedCount !== null ? "Codebase downloaded" : "Download codebase"}
                  </p>
                  <p className="text-[12px] text-[#697386] truncate">
                    {downloadedCount !== null ? `${downloadedCount} JSX, JS & CSS files saved (.zip)` : "JSX & CSS source (.zip \xB7 no TypeScript, no HTML)"}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8E98A8] shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>;
}
