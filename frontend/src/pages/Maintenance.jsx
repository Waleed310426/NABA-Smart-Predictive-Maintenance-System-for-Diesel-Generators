import { useState, useEffect } from "react"
import { maintenanceAPI, generatorsAPI } from "../services/api"
import {
  Wrench, Plus, CheckCircle2, XCircle, Calendar, DollarSign,
  User, ChevronDown, X
} from "lucide-react"

function AddLogModal({ generators, onClose, onSave }) {
  const [form, setForm] = useState({
    generator_id:          generators[0]?.generator_id || "",
    visit_date:            new Date().toISOString().split("T")[0],
    technician_name:       "",
    issue_found:           "",
    action_taken:          "",
    parts_replaced:        "",
    total_cost_usd:        "",
    prediction_was_correct:"",
    next_service_date:     "",
    next_service_note:     "",
  })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave({
        ...form,
        total_cost_usd: form.total_cost_usd ? Number(form.total_cost_usd) : null,
        prediction_was_correct:
          form.prediction_was_correct === "true"  ? true  :
          form.prediction_was_correct === "false" ? false : null,
        parts_replaced: form.parts_replaced
          ? form.parts_replaced.split(",").map(s => s.trim()).filter(Boolean)
          : null,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "1rem", background: "rgba(8,12,24,0.6)", backdropFilter: "blur(4px)",
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="card animate-scale-in"
        style={{ width: "100%", maxWidth: 600, maxHeight: "90vh", overflowY: "auto", padding: 0 }}
      >
        <div style={{ padding: "1.25rem", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Wrench size={18} style={{ color: "var(--primary-action)" }} />
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)" }}>تسجيل صيانة جديدة</h3>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label className="label">المولد</label>
            <select className="select" value={form.generator_id} onChange={e => set("generator_id", e.target.value)}>
              {generators.map(g => <option key={g.generator_id || g.id} value={g.generator_id || g.id}>{g.name}</option>)}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label className="label">تاريخ الزيارة</label>
              <input type="date" className="input" value={form.visit_date} onChange={e => set("visit_date", e.target.value)} required />
            </div>
            <div>
              <label className="label">اسم الفني</label>
              <input type="text" className="input" placeholder="أحمد محمد" value={form.technician_name} onChange={e => set("technician_name", e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">المشكلة المكتشفة *</label>
            <textarea required className="input resize-none" style={{ height: 80 }} value={form.issue_found} onChange={e => set("issue_found", e.target.value)} />
          </div>

          <div>
            <label className="label">الإجراء المتخذ *</label>
            <textarea required className="input resize-none" style={{ height: 80 }} value={form.action_taken} onChange={e => set("action_taken", e.target.value)} />
          </div>

          <div>
            <label className="label">قطع الغيار المستبدلة</label>
            <input type="text" className="input" placeholder="مثال: فلتر زيت، سير المحرك" value={form.parts_replaced} onChange={e => set("parts_replaced", e.target.value)} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label className="label">التكلفة الإجمالية ($)</label>
              <input type="number" className="input" placeholder="0" value={form.total_cost_usd} onChange={e => set("total_cost_usd", e.target.value)} />
            </div>
            <div>
              <label className="label">موعد الصيانة القادمة</label>
              <input type="date" className="input" value={form.next_service_date} onChange={e => set("next_service_date", e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">هل كان تنبؤ النظام الذكي صحيحاً؟</label>
            <select className="select" value={form.prediction_was_correct} onChange={e => set("prediction_was_correct", e.target.value)}>
              <option value="">— اختر —</option>
              <option value="true">نعم، التنبؤ دقيق</option>
              <option value="false">لا، التنبؤ غير دقيق</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
              {saving ? "جار الحفظ..." : "حفظ السجل"}
            </button>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function LogCard({ log }) {
  const [expanded, setExpanded] = useState(false)
  const date = log.visit_date ? new Date(log.visit_date).toLocaleDateString("ar-SA") : "—"

  return (
    <div className="card animate-slide-down" style={{ padding: 0, overflow: "hidden" }}>
      <div
        style={{ padding: "1rem 1.25rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ width: 40, height: 40, borderRadius: "var(--radius-md)", background: "rgba(22,119,255,0.08)", color: "var(--primary-action)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Wrench size={18} />
          </div>
          <div>
            <p style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.9375rem" }}>
              {log.issue_found?.substring(0, 60)}{log.issue_found?.length > 60 ? "..." : ""}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "0.25rem" }}>
              <div style={{ display: "flex", gap: "0.25rem", color: "var(--text-muted)", fontSize: "0.75rem" }}>
                <Calendar size={12} /> {date}
              </div>
              {log.technician_name && (
                <div style={{ display: "flex", gap: "0.25rem", color: "var(--text-muted)", fontSize: "0.75rem" }}>
                  <User size={12} /> {log.technician_name}
                </div>
              )}
              {log.total_cost_usd && (
                <div style={{ display: "flex", gap: "0.25rem", color: "var(--status-danger)", fontWeight: 700, fontSize: "0.75rem", fontFamily: "'JetBrains Mono',monospace" }}>
                  <DollarSign size={12} /> {log.total_cost_usd}$
                </div>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {log.prediction_was_correct != null && (
            log.prediction_was_correct
              ? <span className="badge badge-normal"><CheckCircle2 size={12} /> تنبؤ صحيح</span>
              : <span className="badge badge-danger"><XCircle size={12} /> تنبؤ خاطئ</span>
          )}
          <ChevronDown size={18} style={{ color: "var(--text-muted)", transition: "transform 0.2s", transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }} />
        </div>
      </div>

      {expanded && (
        <div className="animate-slide-down" style={{ borderTop: "1px solid var(--border-subtle)", padding: "1.25rem", background: "var(--bg-secondary)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div style={{ background: "#fff", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700, marginBottom: "0.5rem" }}>المشكلة المكتشفة</p>
              <p style={{ fontSize: "0.8125rem", color: "var(--text-primary)" }}>{log.issue_found}</p>
            </div>
            <div style={{ background: "#fff", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700, marginBottom: "0.5rem" }}>الإجراء المتخذ</p>
              <p style={{ fontSize: "0.8125rem", color: "var(--text-primary)" }}>{log.action_taken}</p>
            </div>
          </div>
          {log.parts_replaced && (
            <div style={{ marginTop: "1rem" }}>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700, marginBottom: "0.5rem" }}>قطع الغيار المستبدلة</p>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {(Array.isArray(log.parts_replaced) ? log.parts_replaced : [log.parts_replaced]).map((p, i) => (
                  <span key={i} className="badge badge-stable" style={{ fontSize: "0.75rem" }}>{p}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function Maintenance() {
  const [generators,  setGenerators]  = useState([])
  const [selectedGen, setSelectedGen] = useState("")
  const [logs,        setLogs]        = useState([])
  const [showForm,    setShowForm]    = useState(false)
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    generatorsAPI.getAll().then(res => {
      const gens = res.data || []
      setGenerators(gens)
      if (gens.length > 0) setSelectedGen(gens[0].generator_id || gens[0].id)
    }).catch(() => {
      setGenerators([{ id: 1, name: "مولد C3 (بيانات تجريبية)" }])
      setSelectedGen(1)
    })
  }, [])

  useEffect(() => {
    if (!selectedGen) return
    setLoading(true)
    maintenanceAPI.getLogs(selectedGen)
      .then(res => setLogs(res.data || []))
      .catch(() => {
        setLogs([
          { log_id: 1, issue_found: "تغيير فلاتر الزيت والهواء", action_taken: "تم تغيير جميع الفلاتر وعمل صيانة دورية", visit_date: new Date().toISOString(), technician_name: "أحمد صالح", total_cost_usd: 120, prediction_was_correct: true, parts_replaced: ["فلتر زيت", "فلتر هواء"] }
        ])
      })
      .finally(() => setLoading(false))
  }, [selectedGen])

  const handleSave = async (data) => {
    try {
      await maintenanceAPI.addLog(data)
    } catch {}
    setShowForm(false)
    maintenanceAPI.getLogs(selectedGen).then(res => setLogs(res.data || []))
  }

  const totalCost = logs.reduce((s, l) => s + (l.total_cost_usd || 0), 0)

  return (
    <div style={{ padding: "1.5rem" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">سجل الصيانة</h1>
          <p className="page-subtitle">توثيق ومتابعة جميع أعمال الصيانة للمولدات</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          <Plus size={16} /> إضافة سجل صيانة
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
        <div className="kpi-card">
          <p className="kpi-label">إجمالي الزيارات للمولد المحدد</p>
          <p className="kpi-value">{logs.length}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">إجمالي التكاليف للمولد المحدد</p>
          <p className="kpi-value" style={{ color: "var(--status-danger)" }}>${totalCost.toLocaleString()}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">المولد الحالي</p>
          <select
            className="select"
            value={selectedGen}
            onChange={e => setSelectedGen(e.target.value)}
            style={{ marginTop: "0.25rem", width: "100%", background: "transparent", border: "1px solid var(--border-normal)", padding: "0.25rem 0.5rem" }}
          >
            {generators.map(g => <option key={g.generator_id || g.id} value={g.generator_id || g.id}>{g.name}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {loading ? (
          [1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 80 }} />)
        ) : logs.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon"><Wrench size={32} /></div>
            <h3>لا توجد سجلات صيانة</h3>
            <p>لم يتم تسجيل أي عمليات صيانة لهذا المولد حتى الآن.</p>
          </div>
        ) : (
          logs.map(log => <LogCard key={log.log_id || log.id} log={log} />)
        )}
      </div>

      {showForm && <AddLogModal generators={generators} onClose={() => setShowForm(false)} onSave={handleSave} />}
    </div>
  )
}
