import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  Zap, Plus, Search, Filter, Eye, Edit2, Trash2,
  MapPin, Cpu, Activity, BarChart3, AlertTriangle,
  ChevronLeft, RefreshCw, X, Save
} from "lucide-react"
import { generatorsAPI } from "../services/api"
import RequireRole from "../components/auth/RequireRole"

const STATUS_MAP = {
  normal:  { label: "طبيعي",          class: "badge-normal" },
  stable:  { label: "مستقر",          class: "badge-stable" },
  watch:   { label: "يحتاج متابعة",   class: "badge-watch" },
  warning: { label: "خطر متوسط",      class: "badge-warning" },
  danger:  { label: "خطر مرتفع",      class: "badge-danger" },
  offline: { label: "غير متصل",       class: "badge-offline" },
}

function HealthBar({ score = 0 }) {
  const color =
    score >= 90 ? "var(--status-normal)" :
    score >= 75 ? "#22C55E" :
    score >= 60 ? "var(--status-watch)" :
    score >= 40 ? "var(--status-warning)" :
    "var(--status-danger)"
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <div style={{ flex: 1, height: 6, background: "var(--bg-elevated)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{ width: `${score}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.5s" }} />
      </div>
      <span style={{ fontSize: "0.75rem", fontWeight: 700, color, fontFamily: "'JetBrains Mono',monospace", minWidth: 32 }}>
        {score}%
      </span>
    </div>
  )
}

export default function Generators() {
  const navigate = useNavigate()
  const [generators, setGenerators] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [showModal, setShowModal] = useState(false)
  const [editGen, setEditGen] = useState(null)

  useEffect(() => {
    loadGenerators()
  }, [])

  const loadGenerators = async () => {
    setLoading(true)
    try {
      const res = await generatorsAPI.getAll()
      setGenerators(res.data || [])
    } catch {
      // بيانات تجريبية إذا فشل الاتصال
      setGenerators([
        { id: 1, name: "مولد A1 — المبنى الرئيسي", manufacturer: "Perkins", model: "1104A-44G", serial_number: "PK-2019-001", location: "المستودع الرئيسي", status: "normal",  health_score: 92, failure_risk: 8,  running_hours: 1245 },
        { id: 2, name: "مولد B2 — الطارئ",         manufacturer: "Perkins", model: "1106A-70G", serial_number: "PK-2020-002", location: "غرفة المولدات",  status: "watch",   health_score: 67, failure_risk: 38, running_hours: 3890 },
        { id: 3, name: "مولد C3 — احتياطي",         manufacturer: "Perkins", model: "2206C-E13", serial_number: "PK-2018-003", location: "السطح",          status: "danger",  health_score: 41, failure_risk: 72, running_hours: 6120 },
        { id: 4, name: "مولد D4 — الفرع الغربي",   manufacturer: "Perkins", model: "1104C-44G", serial_number: "PK-2021-004", location: "الفرع الغربي",  status: "normal",  health_score: 88, failure_risk: 15, running_hours: 890  },
        { id: 5, name: "مولد E5 — الطوارئ",         manufacturer: "Perkins", model: "1106C-E60", serial_number: "PK-2017-005", location: "المبنى الثانوي", status: "offline", health_score: 0,  failure_risk: 0,  running_hours: 9450 },
      ])
    } finally {
      setLoading(false)
    }
  }

  const filtered = generators.filter(g => {
    const matchSearch = !search || [g.name, g.model, g.serial_number, g.location]
      .some(v => v?.toLowerCase().includes(search.toLowerCase()))
    const matchStatus = filterStatus === "all" || g.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div style={{ padding: "1.5rem" }}>
      {/* رأس الصفحة */}
      <div className="page-header">
        <div>
          <h1 className="page-title">المولدات</h1>
          <p className="page-subtitle">{generators.length} مولد في النظام</p>
        </div>
        <div style={{ display: "flex", gap: "0.625rem" }}>
          <button onClick={loadGenerators} className="btn btn-secondary btn-icon">
            <RefreshCw size={16} />
          </button>
          <RequireRole allowedRoles={["supervisor"]}>
            <button className="btn btn-primary" onClick={() => { setEditGen(null); setShowModal(true) }}>
              <Plus size={16} />
              إضافة مولد
            </button>
          </RequireRole>
        </div>
      </div>

      {/* شريط البحث والفلاتر */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
        <div className="search-input" style={{ flex: 1, minWidth: 200 }}>
          <input
            placeholder="بحث بالاسم أو الموديل أو السيريال..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <Search size={15} />
        </div>
        <select
          className="select"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          style={{ width: "auto", minWidth: 160 }}
        >
          <option value="all">جميع الحالات</option>
          <option value="normal">طبيعي</option>
          <option value="watch">يحتاج متابعة</option>
          <option value="warning">خطر متوسط</option>
          <option value="danger">خطر مرتفع</option>
          <option value="offline">غير متصل</option>
        </select>
      </div>

      {/* جدول المولدات */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {[1,2,3,4,5].map(i => (
            <div key={i} className="skeleton" style={{ height: 60 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon"><Zap size={28} /></div>
          <h3>لا توجد مولدات</h3>
          <p>لم يتم العثور على مولدات مطابقة للبحث</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>المولد</th>
                <th>الموديل</th>
                <th>الموقع</th>
                <th>الحالة</th>
                <th>
                  Health Score
                  <small style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-light)', fontWeight: 'normal', marginTop: '2px' }}>الحالة الصحية</small>
                </th>
                <th>
                  Failure Risk
                  <small style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-light)', fontWeight: 'normal', marginTop: '2px' }}>خطر الفشل</small>
                </th>
                <th>ساعات التشغيل</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(gen => {
                const statusInfo = STATUS_MAP[gen.status] || STATUS_MAP.normal
                const riskColor =
                  gen.failure_risk <= 20  ? "var(--status-normal)" :
                  gen.failure_risk <= 40  ? "#3B82F6" :
                  gen.failure_risk <= 60  ? "var(--status-watch)" :
                  gen.failure_risk <= 80  ? "var(--status-warning)" :
                  "var(--status-danger)"
                return (
                  <tr key={gen.id}>
                    <td>
                      <div>
                        <p style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.875rem" }}>
                          {gen.name}
                        </p>
                        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontFamily: "'JetBrains Mono',monospace" }}>
                          {gen.serial_number}
                        </p>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: "0.8125rem", color: "var(--primary-action)", fontWeight: 600 }}>
                        {gen.manufacturer}
                      </span>
                      <br />
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{gen.model}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                        <MapPin size={13} style={{ color: "var(--text-light)" }} />
                        <span style={{ fontSize: "0.8125rem" }}>{gen.location}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${statusInfo.class}`}>
                        {statusInfo.label}
                      </span>
                    </td>
                    <td style={{ minWidth: 140 }}>
                      {gen.status === "offline" ? (
                        <span style={{ fontSize: "0.75rem", color: "var(--text-light)" }}>—</span>
                      ) : (
                        <HealthBar score={gen.health_score || 0} />
                      )}
                    </td>
                    <td>
                      {gen.status !== "offline" ? (
                        <span
                          style={{
                            fontSize: "0.875rem",
                            fontWeight: 800,
                            color: riskColor,
                            fontFamily: "'JetBrains Mono',monospace",
                          }}
                        >
                          {gen.failure_risk}%
                        </span>
                      ) : (
                        <span style={{ fontSize: "0.75rem", color: "var(--text-light)" }}>—</span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: "0.8125rem", fontFamily: "'JetBrains Mono',monospace", color: "var(--text-secondary)" }}>
                        {gen.running_hours?.toLocaleString()} ساعة
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.375rem" }}>
                        <button
                          className="btn btn-secondary btn-icon btn-sm"
                          onClick={() => navigate(`/generators/${gen.id}`)}
                          title="عرض التفاصيل"
                        >
                          <Eye size={14} />
                        </button>
                        <RequireRole allowedRoles={["supervisor"]}>
                          <button
                            className="btn btn-ghost btn-icon btn-sm"
                            title="تعديل"
                            onClick={() => { setEditGen(gen); setShowModal(true) }}
                          >
                            <Edit2 size={14} />
                          </button>
                        </RequireRole>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h2>{editGen ? "تعديل مولد" : "إضافة مولد جديد"}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div>
                <label className="form-label">اسم المولد</label>
                <input type="text" className="input" defaultValue={editGen?.name} placeholder="مثال: مولد المبنى الرئيسي" />
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="form-label">الشركة المصنعة</label>
                  <input type="text" className="input" defaultValue={editGen?.manufacturer || "Perkins"} />
                </div>
                <div>
                  <label className="form-label">الموديل</label>
                  <input type="text" className="input" defaultValue={editGen?.model} />
                </div>
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="form-label">الرقم التسلسلي</label>
                  <input type="text" className="input" defaultValue={editGen?.serial_number} />
                </div>
                <div>
                  <label className="form-label">الموقع</label>
                  <input type="text" className="input" defaultValue={editGen?.location} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>إلغاء</button>
              <button className="btn btn-primary" onClick={() => { setShowModal(false); loadGenerators() }}>
                <Save size={16} /> {editGen ? "حفظ التعديلات" : "إضافة المولد"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
