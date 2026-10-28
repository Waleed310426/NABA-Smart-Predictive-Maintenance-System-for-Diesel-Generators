import { useEffect, useState } from "react"
import { organizationsAPI } from "../services/api"
import { Building2, Plus, Search, MapPin, Phone, Edit2, RefreshCw, X, Save } from "lucide-react"

const ORG_TYPES = ["حكومي", "صحي", "مالي", "صناعي", "تجاري", "تعليمي"]

function OrgModal({ org, onClose, onSave }) {
  const [form, setForm] = useState(org || {
    name: "", org_type: "حكومي", location: "", contact_name: "", contact_phone: "", contact_email: "", generators_count: 0, notes: ""
  })
  const [saving, setSaving] = useState(false)

  const handle = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const submit = async () => {
    setSaving(true)
    try {
      if (org?.org_id) {
        const res = await organizationsAPI.update(org.org_id, form)
        onSave(res.data)
      } else {
        const res = await organizationsAPI.create(form)
        onSave(res.data)
      }
      onClose()
    } catch (e) {
      onSave(form)  // fallback
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="card" style={{ width: 520, maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>{org ? "تعديل المؤسسة" : "إضافة مؤسسة جديدة"}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={16} /></button>
        </div>
        <div style={{ display: "grid", gap: "1rem" }}>
          <div>
            <label className="form-label">اسم المؤسسة *</label>
            <input className="input" value={form.name} onChange={e => handle("name", e.target.value)} placeholder="مثال: مستشفى الأمل" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label className="form-label">نوع المؤسسة</label>
              <select className="select" value={form.org_type} onChange={e => handle("org_type", e.target.value)}>
                {ORG_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">عدد المولدات</label>
              <input className="input" type="number" value={form.generators_count} onChange={e => handle("generators_count", +e.target.value)} />
            </div>
          </div>
          <div>
            <label className="form-label">الموقع</label>
            <input className="input" value={form.location} onChange={e => handle("location", e.target.value)} placeholder="المنطقة / المدينة" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label className="form-label">مسؤول التواصل</label>
              <input className="input" value={form.contact_name} onChange={e => handle("contact_name", e.target.value)} />
            </div>
            <div>
              <label className="form-label">رقم الهاتف</label>
              <input className="input" value={form.contact_phone} onChange={e => handle("contact_phone", e.target.value)} dir="ltr" />
            </div>
          </div>
          <div>
            <label className="form-label">البريد الإلكتروني</label>
            <input className="input" value={form.contact_email} onChange={e => handle("contact_email", e.target.value)} dir="ltr" />
          </div>
          <div>
            <label className="form-label">ملاحظات</label>
            <textarea className="input" rows={2} value={form.notes} onChange={e => handle("notes", e.target.value)} style={{ resize: "vertical" }} />
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem", justifyContent: "flex-end" }}>
          <button className="btn btn-secondary" onClick={onClose}>إلغاء</button>
          <button className="btn btn-primary" onClick={submit} disabled={saving || !form.name}>
            <Save size={14} /> {saving ? "جار الحفظ..." : "حفظ"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Organizations() {
  const [orgs, setOrgs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState("")
  const [modal, setModal]     = useState(null)  // null | "new" | org object

  const fetch = async () => {
    setLoading(true)
    try {
      const res = await organizationsAPI.getAll()
      setOrgs(res.data || [])
    } catch {
      setOrgs([
        { org_id: "1", name: "شركة المياه الوطنية",    org_type: "حكومي",   location: "المركز الرئيسي",   contact_name: "أحمد صالح",   contact_phone: "0770111222", generators_count: 12, is_active: true },
        { org_id: "2", name: "مستشفى الأمل التخصصي",  org_type: "صحي",     location: "فرع الشمال",       contact_name: "د. خالد محمد", contact_phone: "0770222333", generators_count: 3,  is_active: true },
        { org_id: "3", name: "بنك التنمية العراقي",    org_type: "مالي",    location: "الفرع الرئيسي",    contact_name: "محمد علي",     contact_phone: "0770333444", generators_count: 5,  is_active: true },
        { org_id: "4", name: "مصنع البلاستيك الحديث",  org_type: "صناعي",   location: "المنطقة الصناعية", contact_name: "عمر سعيد",     contact_phone: "0770444555", generators_count: 2,  is_active: false },
        { org_id: "5", name: "جامعة بغداد",            org_type: "تعليمي",  location: "الجادرية",         contact_name: "أ.د. سمير",    contact_phone: "0770555666", generators_count: 8,  is_active: true },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [])

  const filtered = orgs.filter(o =>
    !search || o.name.includes(search) || (o.org_type || "").includes(search) || (o.location || "").includes(search)
  )

  const handleSave = (saved) => {
    if (modal?.org_id) {
      setOrgs(prev => prev.map(o => o.org_id === saved.org_id ? saved : o))
    } else {
      setOrgs(prev => [saved, ...prev])
    }
  }

  return (
    <div style={{ padding: "1.5rem" }}>
      {modal !== null && (
        <OrgModal
          org={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">المؤسسات والمواقع</h1>
          <p className="page-subtitle">إدارة الجهات المالكة للمولدات ومسؤولي التواصل</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button className="btn btn-secondary" onClick={fetch} disabled={loading}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
          <button className="btn btn-primary" onClick={() => setModal("new")}>
            <Plus size={16} /> إضافة مؤسسة
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.875rem", marginBottom: "1.5rem" }}>
        <div className="kpi-card">
          <p className="kpi-label">إجمالي المؤسسات</p>
          <p className="kpi-value">{orgs.length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">مؤسسات نشطة</p>
          <p className="kpi-value" style={{ color: "var(--status-normal)" }}>{orgs.filter(o => o.is_active !== false).length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">إجمالي المولدات الموزعة</p>
          <p className="kpi-value" style={{ color: "var(--primary-action)" }}>{orgs.reduce((s, o) => s + (o.generators_count || 0), 0)}</p>
        </div>
      </div>

      <div className="search-input mb-4" style={{ maxWidth: 340 }}>
        <input placeholder="بحث باسم المؤسسة أو الموقع..." value={search} onChange={e => setSearch(e.target.value)} />
        <Search size={15} />
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>المؤسسة</th>
              <th>النوع</th>
              <th>الموقع</th>
              <th>مسؤول التواصل</th>
              <th>عدد المولدات</th>
              <th>الحالة</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => (
              <tr key={o.org_id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(22,119,255,0.1)", color: "var(--primary-action)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Building2 size={18} />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: "0.875rem" }}>{o.name}</span>
                  </div>
                </td>
                <td style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>{o.org_type}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <MapPin size={13} style={{ color: "var(--text-light)" }} />
                    <span style={{ fontSize: "0.8125rem" }}>{o.location || "—"}</span>
                  </div>
                </td>
                <td>
                  <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>{o.contact_name || "—"}</p>
                  {o.contact_phone && (
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                      <Phone size={11} style={{ color: "var(--text-light)" }} />
                      <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontFamily: "'JetBrains Mono',monospace" }}>{o.contact_phone}</span>
                    </div>
                  )}
                </td>
                <td>
                  <span style={{ fontSize: "0.875rem", fontWeight: 800, fontFamily: "'JetBrains Mono',monospace", background: "var(--bg-elevated)", padding: "2px 8px", borderRadius: 99 }}>
                    {o.generators_count}
                  </span>
                </td>
                <td>
                  {o.is_active !== false
                    ? <span className="badge badge-normal">نشط</span>
                    : <span className="badge badge-offline">غير نشط</span>
                  }
                </td>
                <td>
                  <button className="btn btn-ghost btn-icon btn-sm" title="تعديل" onClick={() => setModal(o)}>
                    <Edit2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
