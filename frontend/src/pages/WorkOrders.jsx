import { useState, useEffect, useMemo } from "react"
import {
  ClipboardList, Plus, Search, CheckCircle2, Clock, XCircle,
  User, Zap, Calendar, DollarSign, Edit3, Trash2, X, Save, RefreshCw
} from "lucide-react"
import { workOrdersAPI, generatorsAPI, usersAPI, sparePartsAPI } from "../services/api"
import RequireRole from "../components/auth/RequireRole"

const PRIORITY = {
  critical: { label: "Critical | حرج",    color: "var(--status-danger)", bg: "rgba(220,38,38,0.06)", border: "rgba(220,38,38,0.2)" },
  high:     { label: "High | عالي",       color: "var(--status-warning)", bg: "rgba(234,88,12,0.06)", border: "rgba(234,88,12,0.2)" },
  medium:   { label: "Medium | متوسط",    color: "var(--status-watch)",  bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.2)" },
  low:      { label: "Low | منخفض",       color: "var(--primary-action)", bg: "rgba(22,119,255,0.05)", border: "rgba(22,119,255,0.15)" },
}

const STATUS = {
  open:        { label: "Open | مفتوح",             color: "var(--primary-action)", icon: ClipboardList, badge: "badge-normal" },
  in_progress: { label: "In Progress | قيد التنفيذ", color: "var(--status-watch)",   icon: RefreshCw,     badge: "badge-watch" },
  done:        { label: "Completed | مكتمل",        color: "var(--status-normal)",  icon: CheckCircle2,  badge: "badge-stable" },
  cancelled:   { label: "Cancelled | ملغي",         color: "var(--text-muted)",     icon: XCircle,       badge: "badge-offline" },
}

const ORDER_TYPE = {
  corrective:  "Corrective | تصحيحية",
  preventive:  "Preventive | وقائية",
  inspection:  "Inspection | فحص دوري",
}

function WorkOrderCard({ wo, onView, onEdit, onDelete, onStatusChange }) {
  const pri  = PRIORITY[wo.priority] || PRIORITY.medium
  const stat = STATUS[wo.status]     || STATUS.open
  const StatIcon = stat.icon
  const isOverdue = wo.due_date && new Date(wo.due_date) < new Date() && !["done","cancelled"].includes(wo.status)

  return (
    <div className="card animate-fade-in" style={{ padding: 0, overflow: "hidden", borderRight: `4px solid ${pri.color}` }}>
      <div style={{ padding: "1.25rem" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", marginBottom: "0.25rem" }}>
              <span style={{ fontSize: "0.7rem", fontFamily: "'JetBrains Mono',monospace", color: "var(--text-muted)" }}>
                #{wo.order_id?.slice(0, 8) || wo.id}
              </span>
              <span className={`badge`} style={{ background: pri.bg, color: pri.color, borderColor: pri.border }}>
                {pri.label}
              </span>
              <span className={`badge ${stat.badge}`}>
                <StatIcon size={10} style={{ marginRight: 2 }} /> {stat.label}
              </span>
              {isOverdue && <span className="badge badge-danger">متأخر</span>}
            </div>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "var(--text-primary)" }}>{wo.title}</h3>
          </div>
        </div>

        <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "1rem", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {wo.description}
        </p>

        {/* Details Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
            <Zap size={13} style={{ color: "var(--ai-accent)" }} />
            <span className="truncate">{wo.generator_name || "—"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
            <User size={13} style={{ color: "var(--primary-action)" }} />
            <span className="truncate">{wo.assigned_to_name || "غير معيّن"}</span>
          </div>
          {wo.due_date && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", color: isOverdue ? "var(--status-danger)" : "inherit" }}>
              <Calendar size={13} />
              <span>{new Date(wo.due_date).toLocaleDateString("ar-SA")}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ padding: "0.75rem 1.25rem", borderTop: "1px solid var(--border-subtle)", background: "var(--bg-secondary)", display: "flex", gap: "0.5rem" }}>
        <RequireRole allowedRoles={["supervisor", "engineer"]}>
          <button onClick={() => onEdit(wo)} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
            <Edit3 size={13} /> تعديل
          </button>
        </RequireRole>
        {wo.status === "open" && (
          <button onClick={() => onStatusChange(wo.order_id || wo.id, "in_progress")} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
            <RefreshCw size={13} /> ابدأ
          </button>
        )}
        {wo.status === "in_progress" && (
          <button onClick={() => onStatusChange(wo.order_id || wo.id, "done")} className="btn btn-sm" style={{ flex: 1, background: "rgba(22,163,74,0.1)", color: "var(--status-normal)" }}>
            <CheckCircle2 size={13} /> أكمل
          </button>
        )}
        <RequireRole allowedRoles={["supervisor", "engineer"]}>
          <button onClick={() => onDelete(wo.order_id || wo.id)} className="btn btn-ghost btn-icon btn-sm" style={{ color: "var(--status-danger)" }}>
            <Trash2 size={13} />
          </button>
        </RequireRole>
      </div>
    </div>
  )
}

function WorkOrderModal({ wo, generators, users, spareParts, onClose, onSave }) {
  const isEdit = !!(wo?.order_id || wo?.id)
  const [form, setForm] = useState({
    title:           wo?.title           || "",
    description:     wo?.description     || "",
    generator_id:    wo?.generator_id    || "",
    assigned_to_id:  wo?.assigned_to_id  || "",
    priority:        wo?.priority        || "medium",
    order_type:      wo?.order_type      || "corrective",
    status:          wo?.status          || "open",
    due_date:        wo?.due_date        || "",
    spare_part_code: "",
    deduct_quantity: 1,
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        spare_part_code: form.spare_part_code || undefined,
        deduct_quantity: Number(form.deduct_quantity) || 1,
      }
      let res
      if (isEdit) {
        res = await workOrdersAPI.update(wo.order_id || wo.id, payload)
      } else {
        res = await workOrdersAPI.create(payload)
      }
      onSave(res?.data?.deducted_part)
    } catch {}
    setSaving(false)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <h2>{isEdit ? "تعديل أمر العمل" : "إنشاء أمر عمل جديد"}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
        <div className="modal-body">
          <div>
            <label className="form-label">عنوان أمر العمل *</label>
            <input required className="input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
          </div>

          <div className="form-grid-2">
            <div>
              <label className="form-label">المولد *</label>
              <select required className="select" value={form.generator_id} onChange={e => setForm({...form, generator_id: e.target.value})}>
                <option value="">— اختر مولداً —</option>
                {generators.map(g => <option key={g.generator_id || g.id} value={g.generator_id || g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">تعيين إلى فني</label>
              <select className="select" value={form.assigned_to_id} onChange={e => setForm({...form, assigned_to_id: e.target.value})}>
                <option value="">— غير معيّن —</option>
                {users.map(u => <option key={u.user_id || u.id} value={u.user_id || u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>

          <div className="form-grid-3">
            <div>
              <label className="form-label">الأولوية</label>
              <select className="select" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                {Object.entries(PRIORITY).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">النوع</label>
              <select className="select" value={form.order_type} onChange={e => setForm({...form, order_type: e.target.value})}>
                {Object.entries(ORDER_TYPE).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            {isEdit && (
              <div>
                <label className="form-label">الحالة</label>
                <select className="select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  {Object.entries(STATUS).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="form-label">تاريخ الاستحقاق</label>
            <input type="date" className="input" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} />
          </div>

          <div className="form-grid-2">
            <div>
              <label className="form-label">قطعة غيار مستخدمة (خصم تلقائي من المخزون)</label>
              <select className="select" value={form.spare_part_code} onChange={e => setForm({...form, spare_part_code: e.target.value})}>
                <option value="">— بدون خصم قطعة —</option>
                {(spareParts || []).map(sp => (
                  <option key={sp.part_id} value={sp.part_number}>
                    {sp.name} ({sp.part_number}) — المتاح: {sp.quantity}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">الكمية المخصومة</label>
              <input
                type="number" min={1} max={50} className="input"
                disabled={!form.spare_part_code}
                value={form.deduct_quantity}
                onChange={e => setForm({...form, deduct_quantity: Number(e.target.value) || 1})}
              />
            </div>
          </div>

          <div>
            <label className="form-label">الوصف</label>
            <textarea className="input resize-none" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </div>
        </div>
        <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-secondary">إلغاء</button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "جار الحفظ..." : "حفظ أمر العمل"}
            </button>
        </div>
        </form>
      </div>
    </div>
  )
}

export default function WorkOrders() {
  const [orders,     setOrders]     = useState([])
  const [generators, setGenerators] = useState([])
  const [users,      setUsers]      = useState([])
  const [spareParts, setSpareParts] = useState([])
  const [notice,     setNotice]     = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState("")
  const [filterStatus,   setFilterStatus]   = useState("all")
  const [showModal,  setShowModal]  = useState(false)
  const [editWO,     setEditWO]     = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [ordRes, genRes, userRes, spRes] = await Promise.all([
        workOrdersAPI.getAll(),
        generatorsAPI.getAll(),
        usersAPI.getAll().catch(() => ({ data: [{ id: 1, name: "أحمد الفني" }] })),
        sparePartsAPI.getAll().catch(() => ({ data: [] })),
      ])
      setOrders(ordRes.data || [])
      setGenerators(genRes.data || [])
      setUsers(userRes.data || [])
      setSpareParts(spRes.data || [])
    } catch (e) {
      setOrders([
        { id: 1, title: "صيانة وقائية دورية", generator_name: "مولد C3", priority: "medium", status: "open", order_type: "preventive", due_date: "2026-09-10", description: "فحص الفلاتر والزيت" }
      ])
      setGenerators([{ id: 1, name: "مولد C3" }])
      setUsers([{ id: 1, name: "أحمد الفني" }])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const showPartNotice = (deducted) => {
    if (!deducted) return
    setNotice(`تم خصم (${deducted.deducted_qty}) من «${deducted.name}» تلقائياً — المتبقي في المخزون: ${deducted.remaining_quantity}`)
    setTimeout(() => setNotice(null), 6000)
  }

  const filtered = useMemo(() => {
    let list = [...orders]
    if (filterStatus !== "all") list = list.filter(w => w.status === filterStatus)
    if (search.trim()) {
      const s = search.toLowerCase()
      list = list.filter(w => w.title?.toLowerCase().includes(s) || w.generator_name?.toLowerCase().includes(s))
    }
    return list
  }, [orders, filterStatus, search])

  const stats = {
    total: orders.length,
    open: orders.filter(o => o.status === "open").length,
    inProgress: orders.filter(o => o.status === "in_progress").length,
    completed: orders.filter(o => o.status === "done").length,
  }

  const handleDelete = async (id) => {
    try { await workOrdersAPI.delete(id); load() } catch {}
  }
  const handleStatusChange = async (id, status) => {
    try {
      const res = await workOrdersAPI.update(id, { status })
      showPartNotice(res?.data?.deducted_part)
      if (status === "done") {
        setNotice(prev => prev || "تم إغلاق أمر العمل وتحديث مؤشرات الموثوقية (MTBF / MTTR) بنجاح")
        setTimeout(() => setNotice(null), 5000)
      }
      load()
    } catch {}
  }

  return (
    <div style={{ padding: "1.5rem" }}>
      {notice && (
        <div className="card flex items-center gap-2" style={{ marginBottom: "1rem", background: "rgba(22,163,74,0.08)", borderColor: "var(--status-normal)", color: "#15803D", fontWeight: 700, fontSize: "0.85rem" }}>
          <CheckCircle2 size={16} />
          <span>{notice}</span>
        </div>
      )}
      <div className="page-header">
        <div>
          <h1 className="page-title">أوامر العمل</h1>
          <p className="page-subtitle">إدارة وتتبع مهام الصيانة الوقائية والتصحيحية</p>
        </div>
        <RequireRole allowedRoles={["supervisor", "engineer"]}>
          <button onClick={() => { setEditWO(null); setShowModal(true) }} className="btn btn-primary">
            <Plus size={16} /> إنشاء أمر عمل
          </button>
        </RequireRole>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <div className="kpi-card">
          <p className="kpi-label">إجمالي الأوامر</p>
          <p className="kpi-value">{stats.total}</p>
        </div>
        <div className="kpi-card" style={{ borderColor: "rgba(22,119,255,0.2)" }}>
          <p className="kpi-label">مفتوح</p>
          <p className="kpi-value" style={{ color: "var(--primary-action)" }}>{stats.open}</p>
        </div>
        <div className="kpi-card" style={{ borderColor: "rgba(245,158,11,0.2)" }}>
          <p className="kpi-label">قيد التنفيذ</p>
          <p className="kpi-value" style={{ color: "var(--status-watch)" }}>{stats.inProgress}</p>
        </div>
        <div className="kpi-card" style={{ borderColor: "rgba(22,163,74,0.2)" }}>
          <p className="kpi-label">مكتمل</p>
          <p className="kpi-value" style={{ color: "var(--status-normal)" }}>{stats.completed}</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <div className="search-input" style={{ flex: 1, maxWidth: 400 }}>
          <input placeholder="بحث برقم الأمر، العنوان، اسم المولد..." value={search} onChange={e => setSearch(e.target.value)} />
          <Search size={15} />
        </div>
        <select className="select" style={{ width: "auto" }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">جميع الحالات</option>
          {Object.entries(STATUS).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 200 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon"><ClipboardList size={32} /></div>
          <h3>لا توجد أوامر عمل</h3>
          <p>لم يتم العثور على أي أوامر عمل تطابق بحثك.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
          {filtered.map(wo => (
            <WorkOrderCard
              key={wo.order_id || wo.id}
              wo={wo}
              onEdit={w => { setEditWO(w); setShowModal(true) }}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {showModal && (
        <WorkOrderModal
          wo={editWO} generators={generators} users={users} spareParts={spareParts}
          onClose={() => setShowModal(false)}
          onSave={(deducted) => {
            setShowModal(false)
            showPartNotice(deducted)
            load()
          }}
        />
      )}
    </div>
  )
}