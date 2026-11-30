import { useState, useEffect, useMemo } from "react"
import { generatorsAPI, workOrdersAPI, usersAPI } from "../services/api"

import {
  Calendar, Plus, X, Wrench, Clock, AlertTriangle,
  CheckCircle2, ChevronRight, ChevronLeft, CalendarDays,
  User
} from "lucide-react"

/* ── helpers ── */
const MONTHS_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]
const DAYS_AR   = ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"]

const TYPES = [
  { key: "oil_change",      label: "تغيير زيت",        color: "#F5A623", days: 90 },
  { key: "filter_replace",  label: "استبدال فلاتر",     color: "#7EB0F0", days: 60 },
  { key: "coolant_check",   label: "فحص سائل التبريد", color: "#22C97A", days: 30 },
  { key: "battery_test",    label: "اختبار البطارية",   color: "#A78BFA", days: 30 },
  { key: "load_test",       label: "اختبار الأحمال",    color: "#C9A84C", days: 180 },
  { key: "full_service",    label: "صيانة شاملة",       color: "#EF4444", days: 365 },
  { key: "visual_inspect",  label: "فحص بصري",         color: "#6B7280", days: 7 },
  { key: "custom",          label: "مهمة مخصصة",       color: "#C9A84C", days: 30 },
]

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}
function getFirstDay(year, month) {
  return new Date(year, month, 1).getDay()
}

/* ── Add Task Modal ── */
function AddTaskModal({ generators, users, onClose, onAdd, selectedDate }) {
  const [form, setForm] = useState({
    generator_id: generators[0]?.generator_id || "",
    title:        "",
    type:         "oil_change",
    date:         selectedDate || new Date().toISOString().split("T")[0],
    assigned_to:  "",
  })
  const [loading, setLoading] = useState(false)
  const [formErr, setFormErr] = useState("")

  const handleAdd = async () => {
    if (!form.generator_id) {
      setFormErr("الرجاء اختيار مولد أولاً")
      return
    }
    setFormErr("")
    
    setLoading(true)
    try {
      const typeObj = TYPES.find(t => t.key === form.type)
      const gen = generators.find(g => g.generator_id === form.generator_id)
      const u = users.find(x => x.user_id === form.assigned_to)
      
      const payload = {
        title: form.title || typeObj?.label || "مهمة صيانة وقائية",
        description: `نوع المهمة: ${typeObj?.label}`,
        generator_id: form.generator_id,
        generator_name: gen?.name,
        assigned_to_id: u?.user_id,
        assigned_to_name: u?.name,
        priority: "medium",
        order_type: "preventive",
        scheduled_date: form.date,
        due_date: form.date,
      }
      
      await workOrdersAPI.create(payload)
      onAdd()
      onClose()
    } catch (e) {
      setFormErr(e.response?.data?.detail || "حدث خطأ أثناء إضافة المهمة")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Calendar size={18} style={{ color: "var(--primary-action)" }} />
            <h2>إضافة مهمة صيانة وقائية</h2>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal-body">
          {formErr && (
            <div className="p-2.5 rounded-lg text-xs font-semibold" style={{ background: "rgba(220,38,38,0.1)", color: "var(--status-danger)" }}>
              {formErr}
            </div>
          )}
          <div>
            <label className="form-label">المولد</label>
            <select className="select" value={form.generator_id}
              onChange={e => setForm(f => ({ ...f, generator_id: e.target.value }))}>
              {generators.map(g => <option key={g.generator_id} value={g.generator_id}>{g.name}</option>)}
            </select>
          </div>

          <div>
            <label className="label">نوع المهمة</label>
            <div className="grid grid-cols-2 gap-2">
              {TYPES.map(t => (
                <button
                  key={t.key}
                  onClick={() => setForm(f => ({ ...f, type: t.key, title: t.label }))}
                  className="flex items-center gap-2 p-2 rounded-lg"
                  style={{
                    background: form.type === t.key ? `${t.color}20` : "var(--bg-secondary)",
                    border: `1px solid ${form.type === t.key ? t.color : "transparent"}`,
                    color: form.type === t.key ? t.color : "var(--text-secondary)",
                    fontSize: "0.78rem",
                    transition: "all 0.2s"
                  }}
                >
                  <span style={{ width: 9, height: 9, borderRadius: "50%", background: t.color, flexShrink: 0 }} />
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          
          {form.type === "custom" && (
            <div>
              <label className="form-label">عنوان المهمة</label>
              <input type="text" className="input" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} placeholder="عنوان المهمة..." />
            </div>
          )}

          <div className="form-grid-2">
            <div>
              <label className="form-label">تاريخ التنفيذ</label>
              <input type="date" className="input" value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">الفني المعيّن</label>
              <select className="select" value={form.assigned_to} onChange={e => setForm(f => ({...f, assigned_to: e.target.value}))}>
                <option value="">— غير معيّن —</option>
                {users.filter(u => u.is_active).map(u => (
                  <option key={u.user_id} value={u.user_id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-secondary">إلغاء</button>
          <button onClick={handleAdd} disabled={loading} className="btn btn-primary">
            إضافة للجدول
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Calendar Grid ── */
function CalendarGrid({ year, month, tasks, today, onDayClick }) {
  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDay(year, month)
  
  const cells = []
  for (let i = 0; i < firstDay; i++) {
    cells.push(<div key={`empty-${i}`} className="p-2 opacity-50" />)
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const isToday = dateStr === today
    
    // Find tasks for this day (we consider scheduled_date or due_date)
    const dayTasks = tasks.filter(t => (t.scheduled_date === dateStr || t.due_date === dateStr))

    cells.push(
      <div
        key={d}
        onClick={() => onDayClick(dateStr)}
        className="p-2 border border-transparent rounded-lg cursor-pointer hover:bg-white/5 transition-colors relative"
        style={{
          minHeight: 80,
          background: isToday ? "rgba(201,168,76,0.1)" : "var(--bg-secondary)",
          borderColor: isToday ? "var(--accent-gold)" : "var(--border-subtle)",
        }}
      >
        <div className="flex justify-between items-start mb-1">
          <span style={{
            fontSize: "0.85rem",
            fontWeight: isToday ? 800 : 600,
            color: isToday ? "var(--accent-gold)" : "var(--text-primary)",
            width: 24, height: 24,
            display: "flex", alignItems: "center", justifyContent: "center",
            borderRadius: "50%",
            background: isToday ? "var(--bg-elevated)" : "transparent"
          }}>
            {d}
          </span>
          {dayTasks.length > 0 && (
            <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", background: "var(--bg-elevated)", padding: "1px 6px", borderRadius: 99 }}>
              {dayTasks.length}
            </span>
          )}
        </div>

        <div className="space-y-1 mt-2">
          {dayTasks.slice(0, 3).map(t => {
            const isDone = t.status === "done"
            // match type color if it's preventive
            let color = "#7EB0F0"
            const typeMatch = TYPES.find(type => t.description?.includes(type.label))
            if (typeMatch) color = typeMatch.color
            if (t.priority === "critical") color = "#EF4444"
            
            return (
              <div key={t.order_id} className="text-xs truncate px-1.5 py-0.5 rounded"
                style={{
                  background: isDone ? "rgba(34,201,122,0.15)" : `${color}15`,
                  color: isDone ? "#22C97A" : color,
                  borderLeft: `2px solid ${isDone ? "#22C97A" : color}`,
                  textDecoration: isDone ? "line-through" : "none"
                }}
                title={`${t.title} - ${t.generator_name}`}
              >
                {t.title}
              </div>
            )
          })}
          {dayTasks.length > 3 && (
            <div className="text-xs text-center mt-1" style={{ color: "var(--text-muted)" }}>
              +{dayTasks.length - 3}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-7 gap-2 mb-2 text-center">
        {DAYS_AR.map(d => (
          <div key={d} style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {cells}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   Main Page
══════════════════════════════════════════════ */
export default function PMSchedulePage() {
  const [generators, setGenerators] = useState([])
  const [users, setUsers] = useState([])
  const [tasks, setTasks] = useState([])
  
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedDay, setSelectedDay] = useState(null)
  
  const today = new Date().toISOString().split("T")[0]
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth())
  const [filterGen, setFilterGen] = useState("all")

  const load = async () => {
    setLoading(true)
    try {
      const [genRes, woRes, userRes] = await Promise.all([
        generatorsAPI.getAll(),
        workOrdersAPI.getAll({ limit: 500 }),
        usersAPI.getAll().catch(()=>({data:[]}))
      ])
      setGenerators(genRes.data || [])
      setUsers(userRes.data || [])
      
      // Filter only preventive maintenance tasks
      const pmTasks = (woRes.data || []).filter(wo => wo.order_type === "preventive")
      setTasks(pmTasks)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filteredTasks = useMemo(() => {
    if (filterGen === "all") return tasks
    return tasks.filter(t => t.generator_id === filterGen)
  }, [tasks, filterGen])

  const overdue = filteredTasks.filter(t => t.due_date && t.due_date < today && t.status !== "done" && t.status !== "cancelled")
  const upcoming = filteredTasks.filter(t => t.due_date && t.due_date >= today && t.status !== "done" && t.status !== "cancelled").sort((a,b) => new Date(a.due_date) - new Date(b.due_date))
  const dayTasks = selectedDay ? filteredTasks.filter(t => t.due_date === selectedDay || t.scheduled_date === selectedDay) : []

  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1) } else { setMonth(m => m + 1) } }
  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1) } else { setMonth(m => m - 1) } }

  const handleToggleDone = async (task) => {
    const newStatus = task.status === "done" ? "open" : "done"
    await workOrdersAPI.update(task.order_id, { status: newStatus })
    load()
  }

  const handleDelete = async (id) => {
    if (!confirm("هل تريد حذف هذه المهمة؟")) return
    await workOrdersAPI.delete(id)
    load()
  }

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 p-6 space-y-5">
        {/* ── Page Header ── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
          <div>
            <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)" }}>جدولة الصيانة الوقائية</h1>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 2 }}>تخطيط وتتبع مواعيد الصيانة الدورية</p>
          </div>
          <button onClick={load} style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.5rem 1rem", borderRadius: "var(--radius-md)", background: "var(--bg-secondary)", border: "1px solid var(--border-subtle)", cursor: "pointer", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
            تحديث
          </button>
        </div>
        
        {/* ── Toolbar ── */}
        <div className="card p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={prevMonth} className="btn btn-secondary px-2">
              <ChevronRight size={18} />
            </button>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--text-primary)", minWidth: 140, textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <CalendarDays size={16} style={{ color: "var(--accent-gold)" }} />
              {MONTHS_AR[month]} {year}
            </h2>
            <button onClick={nextMonth} className="btn btn-secondary px-2">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => { setMonth(new Date().getMonth()); setYear(new Date().getFullYear()) }} className="btn btn-secondary text-xs px-3">
              اليوم
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select className="input" style={{ width: "auto", padding: "0.4rem 0.75rem", fontSize: "0.82rem" }}
              value={filterGen} onChange={e => setFilterGen(e.target.value)}>
              <option value="all">كل المولدات</option>
              {generators.map(g => <option key={g.generator_id} value={g.generator_id}>{g.name}</option>)}
            </select>
            <button onClick={() => { setSelectedDay(today); setShowModal(true) }} className="btn btn-primary">
              <Plus size={15} /> إضافة مهمة
            </button>
          </div>
        </div>

        {/* ── Overdue Alert ── */}
        {overdue.length > 0 && (
          <div className="alert-banner critical flex items-center gap-3">
            <AlertTriangle size={18} style={{ color: "var(--status-danger)", flexShrink: 0 }} />
            <div>
              <p style={{ fontWeight: 700, color: "var(--status-danger)", fontSize: "0.875rem" }}>
                {overdue.length} مهمة متأخرة!
              </p>
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                {overdue.slice(0, 3).map(t => `${t.title} (${t.generator_name})`).join(" · ")}
                {overdue.length > 3 && ` ... والمزيد`}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* ── Calendar ── */}
          <div className="lg:col-span-2 card p-5">
            <CalendarGrid
              year={year} month={month}
              tasks={filteredTasks}
              today={today}
              onDayClick={(d) => setSelectedDay(d === selectedDay ? null : d)}
            />
          </div>

          {/* ── Side Panel ── */}
          <div className="space-y-4">

            {/* Selected Day Tasks */}
            {selectedDay && (
              <div className="card p-4 animate-scale-in">
                <div className="flex items-center justify-between mb-3">
                  <h3 style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)" }}>
                    {new Date(selectedDay + "T12:00:00").toLocaleDateString("ar-SA", { weekday: "long", day: "numeric", month: "long" })}
                  </h3>
                  <button onClick={() => setShowModal(true)} className="btn btn-secondary" style={{ padding: "0.3rem 0.6rem", fontSize: "0.75rem" }}>
                    <Plus size={12} /> إضافة
                  </button>
                </div>
                {dayTasks.length === 0 ? (
                  <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", textAlign: "center", padding: "1rem" }}>
                    لا توجد مهام في هذا اليوم
                  </p>
                ) : (
                  <div className="space-y-2">
                    {dayTasks.map(t => {
                      const isDone = t.status === "done"
                      let color = "#7EB0F0"
                      const typeMatch = TYPES.find(type => t.description?.includes(type.label))
                      if (typeMatch) color = typeMatch.color

                      return (
                        <div key={t.order_id} className="flex items-center gap-2 p-2.5 rounded-xl"
                          style={{ background: "var(--bg-secondary)", border: `1px solid ${color}20` }}>
                          <span style={{ width: 10, height: 10, borderRadius: "50%", background: color, flexShrink: 0 }} />
                          <div className="flex-1 min-w-0">
                            <p style={{ fontSize: "0.82rem", fontWeight: 600, color: isDone ? "var(--text-muted)" : "var(--text-primary)", textDecoration: isDone ? "line-through" : "none" }}>{t.title}</p>
                            <p style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{t.generator_name}</p>
                          </div>
                          <button onClick={() => handleToggleDone(t)} style={{ background: "none", border: "none", cursor: "pointer", color: isDone ? "#22C97A" : "var(--text-muted)" }}>
                            <CheckCircle2 size={16} />
                          </button>
                          <button onClick={() => handleDelete(t.order_id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#EF4444" }}>
                            <X size={14} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Upcoming Tasks */}
            <div className="card p-4">
              <h3 style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)", marginBottom: "0.75rem" }}>
                📅 المهام القادمة
              </h3>
              {upcoming.length === 0 ? (
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", textAlign: "center", padding: "1rem" }}>
                  لا توجد مهام مجدولة
                </p>
              ) : (
                <div className="space-y-2">
                  {upcoming.slice(0,5).map(t => {
                    const daysLeft = Math.ceil((new Date(t.due_date || t.scheduled_date) - new Date(today)) / 86400000)
                    const typeMatch = TYPES.find(type => t.description?.includes(type.label))
                    return (
                      <div key={t.order_id} className="flex items-center gap-2.5 p-2 rounded-lg"
                        style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-subtle)" }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: typeMatch?.color || "#7EB0F0", flexShrink: 0 }} />
                        <div className="flex-1 min-w-0">
                          <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)" }} className="truncate">{t.title}</p>
                          <p style={{ fontSize: "0.68rem", color: "var(--text-muted)" }} className="truncate">{t.generator_name} • {t.assigned_to_name || "غير معين"}</p>
                        </div>
                        <span style={{
                          fontSize: "0.68rem", fontWeight: 700, padding: "0.2rem 0.5rem", borderRadius: "99px",
                          background: daysLeft <= 3 ? "rgba(239,68,68,0.1)" : daysLeft <= 7 ? "rgba(245,166,35,0.1)" : "rgba(201,168,76,0.1)",
                          color: daysLeft <= 3 ? "#EF4444" : daysLeft <= 7 ? "#F5A623" : "var(--accent-gold)",
                          flexShrink: 0
                        }}>
                          {daysLeft === 0 ? "اليوم" : `${daysLeft}ي`}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "الكل",     val: tasks.length, color: "var(--accent-gold)" },
                { label: "مكتمل",   val: tasks.filter(t => t.status === "done").length, color: "#22C97A" },
                { label: "متأخر",   val: overdue.length, color: "#EF4444" },
              ].map(({ label, val, color }) => (
                <div key={label} className="card p-3 text-center">
                  <p style={{ fontSize: "1.4rem", fontWeight: 900, color, fontFamily: "monospace", lineHeight: 1 }}>{val}</p>
                  <p style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: 2 }}>{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Maintenance Types Legend ── */}
        <div className="card p-4">
          <h3 style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
            أنواع الصيانة الوقائية — دليل الترميز
          </h3>
          <div className="flex flex-wrap gap-3">
            {TYPES.map(t => (
              <div key={t.key} className="flex items-center gap-1.5">
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: t.color, display: "inline-block", flexShrink: 0 }} />
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{t.label} ({t.days} يوم)</span>
              </div>
            ))}
          </div>
        </div>

      </main>

      {showModal && (
        <AddTaskModal
          generators={generators}
          users={users}
          selectedDate={selectedDay}
          onClose={() => setShowModal(false)}
          onAdd={load}
        />
      )}
    </div>
  )
}