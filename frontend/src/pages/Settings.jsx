import { useState, useEffect, useRef } from "react"
import { Send, MessageSquare,
  Settings, Bell, Shield, Globe, Palette, Database,
  Save, RotateCcw, User, Mail, Phone, Lock,
  Moon, Sun, Monitor, Wifi, WifiOff, CheckCircle,
  AlertTriangle, Zap, RefreshCw, Download, Trash2
} from "lucide-react"
import { useAuthStore } from "../store/authStore"

const LANGS = [
  { code: "ar", label: "العربية", flag: "🇸🇦" },
  { code: "en", label: "English", flag: "🇺🇸" },
]

function Toggle({ checked, onChange }) {
  return (
    <label className="toggle-switch">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="toggle-track" />
    </label>
  )
}

function SectionHeader({ icon: Icon, title, desc }) {
  return (
    <div className="settings-section-header">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: "rgba(201,168,76,0.12)", border: "1px solid rgba(201,168,76,0.2)" }}
      >
        <Icon size={15} style={{ color: "var(--accent-gold)" }} />
      </div>
      <div>
        <h3>{title}</h3>
        {desc && <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 1 }}>{desc}</p>}
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore()
  const fileInputRef = useRef(null)

  const [profile, setProfile] = useState({
    name:  user?.name  || "",
    email: user?.email || "",
    phone: user?.phone || "",
    avatar: user?.avatar || null,
  })

  const [notif, setNotif] = useState({
    alertEmail:   true,
    alertSMS:     false,
    alertWhatsApp:false,
    dailyReport:  true,
    weeklyReport: false,
    systemStatus: true,
  })

  const [system, setSystem] = useState({
    lang:           "ar",
    autoRefresh:    true,
    refreshInterval: 30,
    darkMode:       true,
    soundAlerts:    false,
    compactMode:    false,
  })

  const [security, setSecurity] = useState({
    twoFactor:    false,
    sessionTimeout: 60,
    logActivity:  true,
  })

  const [thresholds, setThresholds] = useState({
    tempWarning:  85,
    tempDanger:   100,
    oilWarning:   2.0,
    oilDanger:    1.5,
    voltWarning:  210,
    voltDanger:   200,
    rpmWarning:   1600,
    rpmDanger:    1800,
  })

  const [saved, setSaved]   = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState("profile")
  const [sysInfo, setSysInfo] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const showFeedback = (type, text) => {
    setFeedback({ type, text })
    setTimeout(() => setFeedback(null), 5000)
  }

  useEffect(() => {
    const stored = localStorage.getItem("spmsdg_settings")
    if (stored) {
      try {
        const s = JSON.parse(stored)
        if (s.notif)      setNotif(n  => ({ ...n, ...s.notif }))
        if (s.system)     setSystem(sys => ({ ...sys, ...s.system }))
        if (s.security)   setSecurity(sec => ({ ...sec, ...s.security }))
        if (s.thresholds) setThresholds(t => ({ ...t, ...s.thresholds }))
      } catch {}
    }
    fetch("/api/v1/predictions/model-status", {
      headers: { Authorization: `Bearer ${localStorage.getItem("spmsdg_token")}` },
    })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d) setSysInfo(d) })
      .catch(() => {})
  }, [])

  const handleSave = async () => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 900))
    // Note: To persist the avatar across reloads, we would ideally save it to the backend.
    // For now, we save it to localStorage along with other settings.
    localStorage.setItem("spmsdg_settings", JSON.stringify({ notif, system, security, thresholds, profile_avatar: profile.avatar }))
    
    updateUser({
      name: profile.name,
      phone: profile.phone,
      email: profile.email,
      avatar: profile.avatar
    })

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showFeedback("warning", "حجم الصورة يجب أن لا يتجاوز 2 ميجابايت")
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfile({ ...profile, avatar: reader.result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleReset = () => {
    if (!confirm("هل تريد استعادة الإعدادات الافتراضية؟")) return
    localStorage.removeItem("spmsdg_settings")
    location.reload()
  }

  const ALL_TABS = [
    { id: "profile",       icon: User,          label: "الملف الشخصي",          roles: null },  // الكل
    { id: "notifications", icon: Bell,           label: "الإشعارات والتنبيهات",  roles: null },  // الكل
    { id: "system",        icon: Monitor,        label: "النظام والمظهر",         roles: ["admin", "owner", "supervisor"] },
    { id: "thresholds",    icon: AlertTriangle,  label: "الحدود الحرجة",          roles: ["admin"] },
    { id: "security",      icon: Shield,         label: "الأمان والخصوصية",       roles: null },  // الكل
    { id: "notif_test",    icon: Send,           label: "تجربة الإشعارات",         roles: ["admin", "owner", "supervisor"] },
  ]

  const tabs = ALL_TABS.filter(t => !t.roles || t.roles.includes(user?.role))

  return (
    <div className="flex flex-col min-h-[calc(100vh-60px)]" style={{ background: "var(--bg-primary)" }}>

      {/* Header */}
      <header
        className="sticky top-0 z-20 px-6 py-4 flex items-center justify-between"
        style={{
          background: "var(--bg-card)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.2)" }}
          >
            <Settings size={18} style={{ color: "var(--accent-gold)" }} />
          </div>
          <div>
            <h1 className="text-base font-black" style={{ color: "var(--text-primary)" }}>الإعدادات</h1>
            <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>تكوين تفضيلات النظام وإعدادات الحساب</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {saved && (
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg animate-slide-down"
              style={{ background: "rgba(34,201,122,0.1)", border: "1px solid rgba(34,201,122,0.2)", color: "var(--status-safe)", fontSize: "0.8rem", fontWeight: 600 }}
            >
              <CheckCircle size={14} />
              تم الحفظ بنجاح
            </div>
          )}
          <button onClick={handleReset} className="btn btn-ghost" style={{ fontSize: "0.8rem", padding: "0.5rem 0.875rem" }}>
            <RotateCcw size={14} />
            استعادة الافتراضي
          </button>
          <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ fontSize: "0.8rem", padding: "0.5rem 1rem" }}>
            {saving
              ? <><RefreshCw size={14} className="animate-spin-slow" /> جاري الحفظ...</>
              : <><Save size={14} /> حفظ الإعدادات</>
            }
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Tabs */}
        <nav
          className="w-52 flex-shrink-0 p-3 space-y-1 overflow-y-auto"
          style={{ borderLeft: "1px solid var(--border-subtle)", background: "var(--bg-secondary)" }}
        >
          {tabs.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-right transition-all"
              style={{
                fontSize: "0.85rem",
                fontWeight: 600,
                fontFamily: "inherit",
                cursor: "pointer",
                background: activeTab === id ? "var(--primary-light)" : "transparent",
                color: activeTab === id ? "var(--primary-action)" : "var(--text-secondary)",
                border: activeTab === id ? "1px solid var(--border-active)" : "1px solid transparent",
              }}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        {/* Content Area */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {feedback && (
            <div className={`alert-banner ${feedback.type === "success" ? "info" : feedback.type === "warning" ? "high" : "danger"} mb-4 max-w-2xl`} style={{ justifyContent: "space-between" }}>
              <span style={{ fontSize: "0.84rem", fontWeight: 600 }}>{feedback.text}</span>
              <button onClick={() => setFeedback(null)} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>✕</button>
            </div>
          )}

          {/* PROFILE */}
          {activeTab === "profile" && (
            <div className="max-w-2xl animate-fade-in">
              <h2 className="text-lg font-black mb-5" style={{ color: "var(--text-primary)" }}>الملف الشخصي</h2>
              
              <div className="settings-section">
                <SectionHeader icon={User} title="المعلومات الشخصية" desc="البيانات الأساسية لحسابك" />
                <div className="p-4 space-y-4">
                  <div className="flex items-center gap-4 mb-2">
                    <div 
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black overflow-hidden" 
                      style={{ background: "rgba(201,168,76,0.15)", color: "var(--accent-gold)", border: "1px solid rgba(201,168,76,0.3)" }}
                    >
                      {profile.avatar ? (
                        <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        profile.name?.charAt(0)?.toUpperCase() || "م"
                      )}
                    </div>
                    <div>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageChange} 
                        accept="image/png, image/jpeg" 
                        style={{ display: "none" }} 
                      />
                      <button 
                        className="btn btn-secondary mb-1" 
                        onClick={() => fileInputRef.current.click()}
                      >
                        تغيير الصورة
                      </button>
                      <p style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>JPG, PNG (الحد الأقصى 2MB)</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">الاسم الكامل</label>
                      <input className="input" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
                    </div>
                    <div>
                      <label className="label">رقم الهاتف</label>
                      <input className="input" dir="ltr" style={{ textAlign: "right" }} value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label className="label">البريد الإلكتروني</label>
                    <input className="input" type="email" dir="ltr" style={{ textAlign: "right" }} value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="settings-section mt-5">
                <SectionHeader icon={Lock} title="تغيير كلمة المرور" />
                <div className="p-4 space-y-4">
                  <div>
                    <label className="label">كلمة المرور الحالية</label>
                    <input className="input" type="password" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">كلمة المرور الجديدة</label>
                      <input className="input" type="password" />
                    </div>
                    <div>
                      <label className="label">تأكيد كلمة المرور</label>
                      <input className="input" type="password" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="max-w-2xl animate-fade-in">
              <h2 className="text-lg font-black mb-5" style={{ color: "var(--text-primary)" }}>الإشعارات والتنبيهات</h2>
              
              <div className="settings-section">
                <SectionHeader icon={Bell} title="قنوات التنبيه" desc="كيف تفضل استلام التنبيهات الحرجة؟" />
                {[
                  { key: "alertEmail",   label: "البريد الإلكتروني", desc: "استلام التنبيهات عبر البريد" },
                  { key: "alertSMS",     label: "رسائل نصية SMS", desc: "استلام رسائل نصية قصيرة (للحالات الطارئة)" },
                  { key: "alertWhatsApp",label: "رسائل واتساب",  desc: "استلام الإشعارات على الواتساب المربوط" },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="settings-row">
                    <div className="settings-row-info"><h4>{label}</h4><p>{desc}</p></div>
                    <Toggle checked={notif[key]} onChange={v => setNotif(n => ({ ...n, [key]: v }))} />
                  </div>
                ))}
              </div>

              <div className="settings-section mt-5">
                <SectionHeader icon={MessageSquare} title="التقارير الدورية" desc="استلام تقارير دورية عن حالة المولدات" />
                {[
                  { key: "dailyReport",  label: "ملخص يومي", desc: "يُرسل في الـ 8 صباحاً" },
                  { key: "weeklyReport", label: "ملخص أسبوعي", desc: "يُرسل كل يوم جمعة" },
                  { key: "systemStatus", label: "تنبيهات حالة النظام", desc: "مثل انقطاع الاتصال بالخادم" },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="settings-row">
                    <div className="settings-row-info"><h4>{label}</h4><p>{desc}</p></div>
                    <Toggle checked={notif[key]} onChange={v => setNotif(n => ({ ...n, [key]: v }))} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SYSTEM */}
          {activeTab === "system" && (
            <div className="max-w-2xl animate-fade-in">
              <h2 className="text-lg font-black mb-5" style={{ color: "var(--text-primary)" }}>النظام والمظهر</h2>
              
              <div className="settings-section">
                <SectionHeader icon={Globe} title="تفضيلات اللغة" />
                <div className="settings-row">
                  <div className="settings-row-info"><h4>لغة العرض</h4><p>تغيير لغة النظام</p></div>
                  <div className="flex bg-slate-800/50 p-1 rounded-lg border border-slate-700">
                    {LANGS.map(l => (
                      <button
                        key={l.code}
                        onClick={() => setSystem(s => ({ ...s, lang: l.code }))}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${system.lang === l.code ? 'bg-primary-action text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        {l.flag} {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="settings-section mt-5">
                <SectionHeader icon={Palette} title="المظهر والعرض" />
                <div className="settings-row">
                  <div className="settings-row-info"><h4>الوضع الداكن</h4><p>استخدام ألوان داكنة مريحة للعين</p></div>
                  <Toggle checked={system.darkMode} onChange={v => setSystem(s => ({ ...s, darkMode: v }))} />
                </div>
                <div className="settings-row">
                  <div className="settings-row-info"><h4>تحديث تلقائي (Auto-refresh)</h4><p>جلب البيانات الجديدة تلقائياً بدون تحديث الصفحة</p></div>
                  <Toggle checked={system.autoRefresh} onChange={v => setSystem(s => ({ ...s, autoRefresh: v }))} />
                </div>
                <div className="settings-row">
                  <div className="settings-row-info"><h4>أصوات التنبيهات</h4><p>تشغيل صوت تنبيه عند ظهور عطل أو تحذير جديد</p></div>
                  <Toggle checked={system.soundAlerts} onChange={v => setSystem(s => ({ ...s, soundAlerts: v }))} />
                </div>
              </div>
            </div>
          )}

          {/* THRESHOLDS */}
          {activeTab === "thresholds" && (
            <div className="max-w-2xl animate-fade-in">
              <h2 className="text-lg font-black mb-5" style={{ color: "var(--text-primary)" }}>الحدود الحرجة للمستشعرات</h2>
              
              {[
                { label: "درجة الحرارة", unit: "°C", wKey: "tempWarning", dKey: "tempDanger", wDefault: 85, dDefault: 100 },
                { label: "ضغط الزيت",   unit: "bar", wKey: "oilWarning",  dKey: "oilDanger",  wDefault: 2.0, dDefault: 1.5 },
                { label: "الجهد (الفولتية)",   unit: "V",   wKey: "voltWarning",  dKey: "voltDanger",  wDefault: 210, dDefault: 200 },
                { label: "سرعة الدوران",        unit: "RPM", wKey: "rpmWarning",   dKey: "rpmDanger",   wDefault: 1600, dDefault: 1800 },
              ].map(({ label, unit, wKey, dKey }) => (
                <div key={wKey} className="settings-section mb-3">
                  <SectionHeader icon={Zap} title={label} desc={`وحدة القياس: ${unit}`} />
                  <div className="p-4 grid grid-cols-2 gap-4">
                    <div>
                      <label className="label" style={{ color: "var(--status-warning)" }}>حد التحذير الأولي ({unit})</label>
                      <input
                        className="input"
                        type="number"
                        value={thresholds[wKey]}
                        onChange={e => setThresholds(t => ({ ...t, [wKey]: Number(e.target.value) }))}
                        style={{ borderColor: "rgba(245,166,35,0.3)" }}
                      />
                    </div>
                    <div>
                      <label className="label" style={{ color: "var(--status-danger)" }}>حد الخطر ({unit})</label>
                      <input
                        className="input"
                        type="number"
                        value={thresholds[dKey]}
                        onChange={e => setThresholds(t => ({ ...t, [dKey]: Number(e.target.value) }))}
                        style={{ borderColor: "rgba(239,68,68,0.3)" }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <div className="max-w-2xl animate-fade-in">
              <h2 className="text-lg font-black mb-5" style={{ color: "var(--text-primary)" }}>الأمان والخصوصية</h2>
              
              <div className="settings-section">
                <SectionHeader icon={Shield} title="إعدادات الأمان" />
                {[
                  { key: "twoFactor",   label: "المصادقة الثنائية (2FA)",  desc: "إضافة طبقة أمان إضافية لحسابك" },
                  { key: "logActivity", label: "تسجيل الأنشطة",     desc: "حفظ سجل بعمليات الدخول والتعديلات" },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="settings-row">
                    <div className="settings-row-info"><h4>{label}</h4><p>{desc}</p></div>
                    <Toggle checked={security[key]} onChange={v => setSecurity(s => ({ ...s, [key]: v }))} />
                  </div>
                ))}
                <div className="settings-row">
                  <div className="settings-row-info">
                    <h4>الخروج التلقائي</h4>
                    <p>مدة الخمول قبل تسجيل الخروج تلقائياً</p>
                  </div>
                  <select
                    className="input"
                    style={{ width: "140px", padding: "0.375rem 0.75rem" }}
                    value={security.sessionTimeout}
                    onChange={e => setSecurity(s => ({ ...s, sessionTimeout: Number(e.target.value) }))}
                  >
                    {[15, 30, 60, 120, 480].map(v => (
                      <option key={v} value={v}>{v >= 60 ? `${v/60} ساعة` : `${v} دقيقة`}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* System Info */}
              <div className="settings-section mt-5">
                <SectionHeader icon={Database} title="معلومات النظام" />
                <div className="p-4">
                  {[
                    { label: "اسم النظام",     value: "نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل (NABA)" },
                    { label: "إصدار النظام",   value: "NABA v2.0.0" },
                    { label: "نموذج الذكاء الاصطناعي", value: sysInfo?.active_model ? `${sysInfo.active_model} (${sysInfo.version}) · دقة ${((sysInfo.test_accuracy || sysInfo.f1_score || 0.95) * 100).toFixed(1)}%` : "Random Forest / XGBoost" },
                    { label: "محرك الخادم Backend",     value: "FastAPI / Python 3.12" },
                    { label: "واجهة المستخدم Frontend",    value: "React 18 + Vite 5" },
                    { label: "قاعدة البيانات", value: "PostgreSQL / SQLite Cloud" },
                    { label: "بروتوكول IoT",   value: "MQTT (محاكاة) / WebSocket" },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                      <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{label}</span>
                      <span style={{ fontSize: "0.82rem", color: "var(--text-primary)", fontFamily: "monospace" }}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TEST */}
          {activeTab === "notif_test" && (
            <div className="max-w-2xl animate-fade-in">
              <h2 className="text-lg font-black mb-5" style={{ color: "var(--text-primary)" }}>اختبار بوابات الإشعارات</h2>
              
              <div className="settings-section">
                <SectionHeader icon={MessageSquare} title="اختبار بوابات الإشعارات" desc="تأكد من عمل تنبيهات SMS والواتساب" />
                
                {/* WhatsApp Test */}
                <div className="settings-row flex-col items-start gap-3">
                  <div className="flex items-center justify-between w-full">
                    <div className="settings-row-info">
                      <h4>رسالة اختبارية (WhatsApp)</h4>
                      <p>إرسال رسالة اختبار عبر بوابة Meta WhatsApp API</p>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full">
                    <input className="input flex-1" placeholder="رقم الهاتف (مثال: 77XXXXXXX)" id="wa_phone" />
                    <button className="btn btn-primary" onClick={async () => {
                      const phone = document.getElementById("wa_phone").value
                      if (!phone) { showFeedback("warning", "الرجاء إدخال رقم الهاتف أولاً"); return }
                      try {
                        const res = await fetch("/api/v1/notifications/test-whatsapp", {
                          method: "POST",
                          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${localStorage.getItem("spmsdg_token")}` },
                          body: JSON.stringify({ phone, message: "نَبَأ (NABA): رسالة اختبار لربط بوابة تنبيهات الصيانة التنبؤية لمولدات الديزل." })
                        })
                        const data = await res.json()
                        showFeedback(data.success ? "success" : "error", data.success ? "تم تنفيذ اختبار رسالة WhatsApp بنجاح (وضع المحاكاة عند عدم توفر مفاتيح Meta)" : (data.detail || "فشل الاتصال ببوابة WhatsApp"))
                      } catch { showFeedback("error", "حدث خطأ في الاتصال بالخادم") }
                    }}>
                      <Send size={14} /> إرسال رسالة
                    </button>
                  </div>
                </div>

                {/* SMS Test */}
                <div className="settings-row flex-col items-start gap-3">
                  <div className="flex items-center justify-between w-full">
                    <div className="settings-row-info">
                      <h4>رسالة نصية SMS (Twilio)</h4>
                      <p>تجربة إرسال تنبيه حرج عبر بوابة Twilio</p>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full">
                    <input className="input flex-1" placeholder="رقم الهاتف (مثال: 77XXXXXXX)" id="sms_phone" />
                    <button className="btn btn-secondary" onClick={async () => {
                      const phone = document.getElementById("sms_phone").value
                      if (!phone) { showFeedback("warning", "الرجاء إدخال رقم الهاتف أولاً"); return }
                      try {
                        const res = await fetch("/api/v1/notifications/test-sms", {
                          method: "POST",
                          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${localStorage.getItem("spmsdg_token")}` },
                          body: JSON.stringify({ phone, message: "نَبَأ (NABA): تم إرسال رسالة الاختبار بنجاح." })
                        })
                        const data = await res.json()
                        showFeedback(data.success ? "success" : "error", data.success ? "تم تنفيذ اختبار رسالة SMS بنجاح (وضع المحاكاة عند عدم توفر مفاتيح Twilio)" : (data.detail || "فشل الاتصال ببوابة Twilio"))
                      } catch { showFeedback("error", "حدث خطأ في الاتصال بالخادم") }
                    }}>
                      <Send size={14} /> إرسال SMS
                    </button>
                  </div>
                </div>

                {/* Email Test */}
                <div className="settings-row flex-col items-start gap-3">
                  <div className="flex items-center justify-between w-full">
                    <div className="settings-row-info">
                      <h4>تنبيه بالبريد الإلكتروني</h4>
                      <p>إرسال رسالة تنبيه طارئة لبريدك</p>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full">
                    <input className="input flex-1" placeholder="البريد الإلكتروني" id="email_test" defaultValue={user?.email || ""} />
                    <button className="btn btn-ghost" onClick={() => showFeedback("warning", "بوابة SMTP غير مفعّلة في البيئة الحالية؛ التنبيهات تعمل عبر لوحة التحكم وبوابات الرسائل.")}>
                      <Send size={14} /> إرسال
                    </button>
                  </div>
                </div>
              </div>

              {/* Config Status */}
              <div className="settings-section mt-5">
                <SectionHeader icon={Shield} title="حالة الربط للخدمات الخارجية" />
                <div className="p-4 space-y-2">
                  {[
                    { name: "WhatsApp Gateway", key: "WHATSAPP_TOKEN", status: "وضع المحاكاة جاهز", ok: true },
                    { name: "Twilio SMS Gateway", key: "TWILIO_SID", status: "وضع المحاكاة جاهز", ok: true },
                    { name: "MQTT Broker", key: "MQTT_HOST", status: "وضع المحاكاة / WebSocket", ok: true },
                  ].map(({ name, key, status, ok }) => (
                    <div key={key} className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                      <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)", fontWeight: 600 }}>{name}</span>
                      <span style={{ fontSize: "0.78rem", color: ok ? "var(--status-safe)" : "var(--status-warning)", fontWeight: 600 }}>{status}</span>
                    </div>
                  ))}
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
                    ملاحظة: يمكن تفعيل الإرسال الفعلي للرسائل بضبط متغيرات البيئة في الخادم دون تعديل الكود.
                  </p>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  )
}
