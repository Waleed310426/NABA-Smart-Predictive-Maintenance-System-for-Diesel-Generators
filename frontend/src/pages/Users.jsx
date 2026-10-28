import { useState, useEffect, useMemo } from "react"
import {
  Users as UsersIcon, Plus, Search, Shield, Wrench,
  UserCheck, UserX, Edit3, Trash2, X, Save, RefreshCw,
  Phone, Mail, MessageCircle, Clock, Calendar, Eye, EyeOff,
  Crown, ChevronDown, Users
} from "lucide-react"
import { usersAPI } from "../services/api"
import { useAuthStore } from "../store/authStore"

/* ─── ثوابت ─── */
const ROLES = {
  admin:      { label: <>Admin <span style={{display:"block",fontSize:"0.6rem",fontWeight:"normal"}}>مدير النظام</span></>, color: "#C9A84C", icon: Crown,      bg: "rgba(201,168,76,0.12)"  },
  owner:      { label: <>Owner <span style={{display:"block",fontSize:"0.6rem",fontWeight:"normal"}}>مالك</span></>,         color: "#A78BFA", icon: Shield,     bg: "rgba(167,139,250,0.12)" },
  supervisor: { label: <>Supervisor <span style={{display:"block",fontSize:"0.6rem",fontWeight:"normal"}}>مشرف</span></>,         color: "#7EB0F0", icon: UserCheck,  bg: "rgba(126,176,240,0.12)" },
  technician: { label: <>Technician <span style={{display:"block",fontSize:"0.6rem",fontWeight:"normal"}}>فني صيانة</span></>,     color: "#22C97A", icon: Wrench,     bg: "rgba(34,201,122,0.12)"  },
}

/* ─── بطاقة مستخدم ─── */
function UserCard({ user, currentUserId, onEdit, onDelete, onToggleActive }) {
  const role = ROLES[user.role] || ROLES.technician
  const RoleIcon = role.icon
  const isMe = user.user_id === currentUserId
  const initial = user.name?.charAt(0)?.toUpperCase() || "؟"

  return (
    <div className="card p-5 animate-fade-in" style={{ borderRight: `3px solid ${role.color}`, opacity: user.is_active ? 1 : 0.6 }}>
      {/* الرأس */}
      <div className="flex items-start gap-3 mb-4">
        {/* الأفاتار */}
        <div style={{ width: 48, height: 48, borderRadius: "50%", background: `linear-gradient(135deg, ${role.color}25, ${role.color}10)`, border: `2px solid ${role.color}40`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ fontSize: "1.2rem", fontWeight: 900, color: role.color }}>{initial}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.95rem" }}>{user.name}</h3>
            {isMe && <span style={{ fontSize: "0.65rem", color: "var(--accent-gold)", background: "rgba(201,168,76,0.1)", padding: "1px 6px", borderRadius: 99, fontWeight: 700 }}>أنت</span>}
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <RoleIcon size={12} style={{ color: role.color }} />
            <span style={{ fontSize: "0.75rem", color: role.color, fontWeight: 600 }}>{role.label}</span>
          </div>
        </div>
        {/* حالة النشاط */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <span style={{ fontSize: "0.68rem", padding: "2px 8px", borderRadius: 99, background: user.is_active ? "rgba(34,201,122,0.12)" : "rgba(107,114,128,0.12)", color: user.is_active ? "#22C97A" : "#6B7280", fontWeight: 700 }}>
            {user.is_active ? "نشط" : "معطّل"}
          </span>
        </div>
      </div>

      {/* التفاصيل */}
      <div className="space-y-1.5 mb-4" style={{ fontSize: "0.76rem" }}>
        {user.phone && (
          <div className="flex items-center gap-2" style={{ color: "var(--text-secondary)" }}>
            <Phone size={12} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            <span dir="ltr">{user.phone}</span>
          </div>
        )}
        {user.email && (
          <div className="flex items-center gap-2" style={{ color: "var(--text-secondary)" }}>
            <Mail size={12} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            <span className="truncate">{user.email}</span>
          </div>
        )}
        {user.whatsapp_number && (
          <div className="flex items-center gap-2" style={{ color: "var(--text-secondary)" }}>
            <MessageCircle size={12} style={{ color: "#22C97A", flexShrink: 0 }} />
            <span dir="ltr">{user.whatsapp_number}</span>
          </div>
        )}
        <div className="flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
          <Clock size={12} style={{ flexShrink: 0 }} />
          <span>آخر دخول: {user.last_login ? new Date(user.last_login).toLocaleDateString("ar-SA") : "لم يدخل بعد"}</span>
        </div>
        <div className="flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
          <Calendar size={12} style={{ flexShrink: 0 }} />
          <span>أُنشئ: {user.created_at ? new Date(user.created_at).toLocaleDateString("ar-SA") : "—"}</span>
        </div>
      </div>

      {/* الأزرار */}
      <div className="flex items-center gap-2 pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
        <button onClick={() => onEdit(user)} className="btn btn-secondary" style={{ flex: 1, fontSize: "0.75rem", padding: "0.35rem 0" }}>
          <Edit3 size={13} /> تعديل
        </button>
        {!isMe && (
          <button
            onClick={() => onToggleActive(user)}
            style={{ flex: 1, fontSize: "0.75rem", padding: "0.35rem 0", borderRadius: "0.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, background: user.is_active ? "rgba(245,158,11,0.1)" : "rgba(34,201,122,0.1)", border: `1px solid ${user.is_active ? "rgba(245,158,11,0.25)" : "rgba(34,201,122,0.25)"}`, color: user.is_active ? "#F59E0B" : "#22C97A" }}
          >
            {user.is_active ? <UserX size={13} /> : <UserCheck size={13} />}
            {user.is_active ? "تعطيل" : "تفعيل"}
          </button>
        )}
        {!isMe && (
          <button onClick={() => onDelete(user)} style={{ padding: "0.35rem 0.6rem", borderRadius: "0.5rem", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#EF4444", cursor: "pointer" }}>
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </div>
  )
}

/* ─── مودال إضافة/تعديل مستخدم ─── */
function UserModal({ user, onClose, onSave }) {
  const isEdit = !!user?.user_id
  const [form, setForm] = useState({
    name:             user?.name             || "",
    phone:            user?.phone            || "",
    email:            user?.email            || "",
    whatsapp_number:  user?.whatsapp_number  || "",
    role:             user?.role             || "technician",
    password:         "",
    is_active:        user?.is_active ?? true,
  })
  const [showPass, setShowPass] = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState("")

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.name.trim()) { setError("الاسم مطلوب"); return }
    if (!form.phone.trim()) { setError("رقم الهاتف مطلوب"); return }
    if (!isEdit && !form.password) { setError("كلمة المرور مطلوبة"); return }
    setSaving(true); setError("")
    try {
      const payload = { ...form }
      if (!payload.password) delete payload.password
      if (isEdit) {
        await usersAPI.update(user.user_id, payload)
      } else {
        await usersAPI.create(payload)
      }
      onSave()
    } catch (e) {
      setError(e.response?.data?.detail || "حدث خطأ")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h2>{isEdit ? "تعديل مستخدم" : "إضافة مستخدم جديد"}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "0.75rem 1rem", color: "#EF4444", fontSize: "0.82rem" }}>
              {error}
            </div>
          )}
          <div>
            <label className="form-label">الاسم الكامل *</label>
            <input className="input" value={form.name} onChange={e => set("name", e.target.value)} placeholder="مثال: محمد علي" />
          </div>
          <div className="form-grid-2">
            <div>
              <label className="form-label">رقم الهاتف *</label>
              <input className="input" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="مثال: 0501234567" dir="ltr" />
            </div>
            <div>
              <label className="form-label">الدور</label>
              <select className="select" value={form.role} onChange={e => set("role", e.target.value)}>
                {Object.entries(ROLES).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-grid-2">
            <div>
              <label className="form-label">البريد الإلكتروني</label>
              <input type="email" className="input" value={form.email} onChange={e => set("email", e.target.value)} placeholder="user@example.com" dir="ltr" />
            </div>
            <div>
              <label className="form-label">رقم واتساب</label>
              <input className="input" value={form.whatsapp_number} onChange={e => set("whatsapp_number", e.target.value)} placeholder="مثال: 9665012345678+" dir="ltr" />
            </div>
          </div>
          <div>
            <label className="form-label">{isEdit ? "كلمة مرور جديدة (اتركها فارغة للإبقاء)" : "كلمة المرور *"}</label>
            <div style={{ position: "relative" }}>
              <input type={showPass ? "text" : "password"} className="input" value={form.password} onChange={e => set("password", e.target.value)} placeholder="أدخل كلمة مرور قوية" dir="ltr" style={{ paddingLeft: 40 }} />
              <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          {isEdit && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>حالة الحساب:</label>
              <label className="toggle-switch">
                <input type="checkbox" checked={form.is_active} onChange={e => set("is_active", e.target.checked)} />
                <span className="toggle-track" />
              </label>
              <span style={{ fontSize: "0.8rem", color: form.is_active ? "#22C97A" : "var(--text-muted)" }}>
                {form.is_active ? "نشط" : "معطّل"}
              </span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-secondary">إلغاء</button>
          <button onClick={handleSubmit} disabled={saving} className="btn btn-primary">
            {saving ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
            {isEdit ? "حفظ التعديلات" : "إضافة المستخدم"}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   الصفحة الرئيسية
═══════════════════════════════════════════════ */
export default function UsersPage() {
  const { user: me } = useAuthStore()
  const [users,     setUsers]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [search,    setSearch]    = useState("")
  const [filterRole,setFilterRole]= useState("all")
  const [showModal, setShowModal] = useState(false)
  const [editUser,  setEditUser]  = useState(null)
  const [error,     setError]     = useState("")

  const load = async () => {
    setLoading(true)
    try {
      const res = await usersAPI.getAll()
      setUsers(res.data || [])
    } catch (e) {
      console.error(e)
      setError(`تعذّر تحميل قائمة المستخدمين: ${e.response?.data?.detail || e.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let list = [...users]
    if (filterRole !== "all") list = list.filter(u => u.role === filterRole)
    if (search.trim()) {
      const s = search.toLowerCase()
      list = list.filter(u =>
        u.name?.toLowerCase().includes(s) ||
        u.phone?.includes(s) ||
        u.email?.toLowerCase().includes(s)
      )
    }
    return list
  }, [users, filterRole, search])

  const handleDelete = async (user) => {
    if (!confirm(`هل تريد حذف المستخدم "${user.name}"؟ هذا الإجراء لا يمكن التراجع عنه.`)) return
    try {
      await usersAPI.delete(user.user_id)
      load()
    } catch (e) {
      alert(e.response?.data?.detail || "تعذّر الحذف")
    }
  }

  const handleToggleActive = async (user) => {
    await usersAPI.update(user.user_id, { is_active: !user.is_active })
    load()
  }

  // إحصائيات
  const roleStats = Object.entries(ROLES).map(([key, meta]) => ({
    key, meta, count: users.filter(u => u.role === key).length
  }))
  const activeCount = users.filter(u => u.is_active).length

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management <span style={{fontSize: "0.8rem", color: "var(--text-muted)", marginLeft: "8px"}}>إدارة المستخدمين</span></h1>
          <p className="page-subtitle">Add, edit and manage team members and roles <span style={{display: "block", fontSize: "0.7rem", marginTop: "2px"}}>إضافة وتعديل وإدارة فريق العمل والأدوار</span></p>
        </div>
        <div style={{ display: "flex", gap: "0.625rem" }}>
          <button onClick={load} className="btn btn-secondary btn-sm" disabled={loading}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> تحديث
          </button>
        </div>
      </div>

      <main className="flex-1 p-6 space-y-5">

        {/* ── إحصائيات ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
          <div className="card p-4 text-center">
            <p style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--accent-gold)", fontFamily: "monospace" }}>{users.length}</p>
            <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: "bold" }}>Total Users <span style={{ display: "block", fontSize: "0.6rem", fontWeight: "normal", marginTop: "2px" }}>إجمالي المستخدمين</span></p>
          </div>
          <div className="card p-4 text-center">
            <p style={{ fontSize: "1.8rem", fontWeight: 900, color: "#22C97A", fontFamily: "monospace" }}>{activeCount}</p>
            <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: "bold" }}>Active <span style={{ display: "block", fontSize: "0.6rem", fontWeight: "normal", marginTop: "2px" }}>نشط</span></p>
          </div>
          {roleStats.map(({ key, meta, count }) => {
            const Icon = meta.icon
            return (
              <div key={key} className="card p-4 flex items-center gap-2">
                <Icon size={16} style={{ color: meta.color, flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: "1.4rem", fontWeight: 900, color: meta.color, fontFamily: "monospace", lineHeight: 1 }}>{count}</p>
                  <p style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{meta.label}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* ── شريط التحكم ── */}
        <div className="card p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-1" style={{ minWidth: 200, background: "var(--bg-secondary)", border: "1px solid var(--border-subtle)", borderRadius: "0.625rem", padding: "0.45rem 0.875rem" }}>
            <Search size={14} style={{ color: "var(--text-muted)" }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث باسم أو هاتف..." style={{ background: "none", border: "none", outline: "none", width: "100%", color: "var(--text-primary)", fontSize: "0.82rem" }} />
          </div>
          <select className="input" style={{ width: "auto", padding: "0.45rem 0.75rem", fontSize: "0.8rem" }} value={filterRole} onChange={e => setFilterRole(e.target.value)}>
            <option value="all">كل الأدوار</option>
            {Object.entries(ROLES).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button onClick={() => { setEditUser(null); setShowModal(true) }} className="btn btn-primary">
            <Plus size={15} /> إضافة مستخدم
          </button>
        </div>

        {/* خطأ في التحميل */}
        {error && (
          <div className="alert-banner warning">
            <p style={{ color: "#F59E0B", fontSize: "0.85rem" }}>{error}</p>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 4 }}>
              تأكد من أن لديك صلاحية المدير للوصول لهذه الصفحة
            </p>
          </div>
        )}

        {/* ── القائمة ── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton h-52 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <UsersIcon size={48} style={{ color: "var(--text-muted)", margin: "0 auto 1rem" }} />
            <p style={{ color: "var(--text-muted)" }}>لا يوجد مستخدمون يطابقون البحث</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(user => (
              <UserCard
                key={user.user_id}
                user={user}
                currentUserId={me?.user_id}
                onEdit={u => { setEditUser(u); setShowModal(true) }}
                onDelete={handleDelete}
                onToggleActive={handleToggleActive}
              />
            ))}
          </div>
        )}

        {/* عداد */}
        {!loading && filtered.length > 0 && (
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center" }}>
            عرض {filtered.length} من {users.length} مستخدم
          </p>
        )}
      </main>

      {showModal && (
        <UserModal
          user={editUser}
          onClose={() => { setShowModal(false); setEditUser(null) }}
          onSave={() => { setShowModal(false); setEditUser(null); load() }}
        />
      )}
    </div>
  )
}