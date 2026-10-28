import { useState, useEffect } from "react"
import { Package, Plus, Search, AlertCircle, ArrowDown, X, Save, RefreshCw, Edit2 } from "lucide-react"
import { sparePartsAPI } from "../services/api"

const SAMPLE_PARTS = [
  { id: 1, part_number: "PK-F-1104-001", name: "فلتر زيت Perkins 1104", manufacturer: "Perkins", compatible: "1104A-44G / 1104C-44G", quantity: 8, min_stock: 5, location: "رف A1", cost: 85, supplier: "وكيل بيركنز" },
  { id: 2, part_number: "PK-F-OIL-002",  name: "فلتر هواء 1106A",      manufacturer: "Perkins", compatible: "1106A-70G",               quantity: 3, min_stock: 5, location: "رف A2", cost: 120, supplier: "وكيل بيركنز" },
  { id: 3, part_number: "PK-BAT-24V",    name: "بطارية 24V 120Ah",     manufacturer: "Yuasa",   compatible: "جميع الموديلات",           quantity: 2, min_stock: 2, location: "رف B1", cost: 380, supplier: "موردون المحلي" },
  { id: 4, part_number: "PK-COOL-HOSE",  name: "خرطوم سائل تبريد",     manufacturer: "Gates",   compatible: "1104A / 1106A",            quantity: 6, min_stock: 3, location: "رف C1", cost: 65,  supplier: "موردون المحلي" },
  { id: 5, part_number: "PK-BLT-ALT",    name: "سير المولد الكهربائي",  manufacturer: "Optibelt", compatible: "2206C-E13",              quantity: 1, min_stock: 2, location: "رف C2", cost: 95,  supplier: "وكيل بيركنز" },
]

export default function SpareParts() {
  const [parts, setParts]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState("")
  const [showAddModal, setShowAddModal] = useState(false)
  const [editPart, setEditPart]   = useState(null)
  const [form, setForm]           = useState({ part_number: "", name: "", category: "فلاتر", quantity: 0, min_quantity: 2, unit_price: 0, supplier: "", location: "" })

  const FALLBACK = [
    { part_id: "1", part_number: "PK-F-001", name: "فلتر الزيت بيركنز",    category: "فلاتر",   quantity: 12, min_quantity: 4, unit_price: 45000,  supplier: "مكينة العراق",  is_active: true },
    { part_id: "2", part_number: "PK-F-002", name: "فلتر الهواء",          category: "فلاتر",   quantity: 8,  min_quantity: 3, unit_price: 32000,  supplier: "مكينة العراق",  is_active: true },
    { part_id: "3", part_number: "PK-F-004", name: "فلتر المياه",          category: "فلاتر",   quantity: 2,  min_quantity: 3, unit_price: 35000,  supplier: "مكينة العراق",  is_active: true },
    { part_id: "4", part_number: "PK-O-001", name: "زيت محرك 15W40 (20L)", category: "زيوت",    quantity: 25, min_quantity: 6, unit_price: 95000,  supplier: "شل العراق",     is_active: true },
    { part_id: "5", part_number: "PK-O-002", name: "زيت ناقل حركة",        category: "زيوت",    quantity: 4,  min_quantity: 5, unit_price: 75000,  supplier: "شل العراق",     is_active: true },
    { part_id: "6", part_number: "PK-B-001", name: "بطارية 12V 150Ah",     category: "بطاريات", quantity: 3,  min_quantity: 2, unit_price: 180000, supplier: "باور العراق",   is_active: true },
    { part_id: "7", part_number: "PK-B-002", name: "بطارية 24V 200Ah",     category: "بطاريات", quantity: 1,  min_quantity: 2, unit_price: 250000, supplier: "باور العراق",   is_active: true },
    { part_id: "8", part_number: "PK-C-001", name: "سير توزيع",            category: "أحزمة",   quantity: 5,  min_quantity: 2, unit_price: 55000,  supplier: "أوتو العراق",   is_active: true },
    { part_id: "9", part_number: "PK-P-001", name: "بلاتين إشعال",         category: "إشعال",   quantity: 20, min_quantity: 6, unit_price: 15000,  supplier: "أوتو العراق",   is_active: true },
  ]

  const fetchParts = async () => {
    setLoading(true)
    try {
      const res = await sparePartsAPI.getAll()
      setParts(res.data || [])
    } catch {
      setParts(FALLBACK)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchParts() }, [])

  const handleSubmit = async () => {
    try {
      if (editPart) {
        const res = await sparePartsAPI.update(editPart.part_id, form)
        setParts(prev => prev.map(p => p.part_id === editPart.part_id ? res.data : p))
      } else {
        const res = await sparePartsAPI.create(form)
        setParts(prev => [res.data, ...prev])
      }
    } catch {
      // fallback: update state locally
      if (!editPart) setParts(prev => [{ ...form, part_id: Date.now().toString(), is_active: true }, ...prev])
    }
    setShowAddModal(false)
    setEditPart(null)
    setForm({ part_number: "", name: "", category: "فلاتر", quantity: 0, min_quantity: 2, unit_price: 0, supplier: "", location: "" })
  }

  const openEdit = (p) => {
    setEditPart(p)
    setForm({ part_number: p.part_number, name: p.name, category: p.category, quantity: p.quantity, min_quantity: p.min_quantity, unit_price: p.unit_price, supplier: p.supplier || "", location: p.location || "" })
    setShowAddModal(true)
  }

  const CATEGORIES = ["فلاتر", "زيوت", "بطاريات", "أحزمة", "إشعال", "أخرى"]

  const filtered = parts.filter(p => 
    !search || 
    (p.part_number && p.part_number.toLowerCase().includes(search.toLowerCase())) ||
    (p.name && p.name.toLowerCase().includes(search.toLowerCase()))
  )

  const lowStockCount = parts.filter(p => p.quantity < (p.min_quantity || p.min_stock || 0)).length
  const totalValue = parts.reduce((sum, p) => sum + (p.quantity * (p.unit_price || p.cost || 0)), 0)

  return (
    <div style={{ padding: "1.5rem" }}>
      {/* نافذة إضافة/تعديل */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h2>{editPart ? "تعديل قطعة" : "إضافة قطعة غيار"}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => { setShowAddModal(false); setEditPart(null) }}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid-2">
                <div><label className="form-label">رقم القطعة *</label><input className="input" value={form.part_number} onChange={e => setForm(p=>({...p,part_number:e.target.value}))} dir="ltr" /></div>
                <div><label className="form-label">الفئة</label>
                  <select className="select" value={form.category} onChange={e => setForm(p=>({...p,category:e.target.value}))}>
                    {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div><label className="form-label">اسم القطعة *</label><input className="input" value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} /></div>
              <div className="form-grid-3">
                <div><label className="form-label">الكمية</label><input className="input" type="number" value={form.quantity} onChange={e => setForm(p=>({...p,quantity:+e.target.value}))} /></div>
                <div><label className="form-label">الحد الأدنى</label><input className="input" type="number" value={form.min_quantity} onChange={e => setForm(p=>({...p,min_quantity:+e.target.value}))} /></div>
                <div><label className="form-label">السعر (IQD)</label><input className="input" type="number" value={form.unit_price} onChange={e => setForm(p=>({...p,unit_price:+e.target.value}))} dir="ltr" /></div>
              </div>
              <div className="form-grid-2">
                <div><label className="form-label">المورد</label><input className="input" value={form.supplier} onChange={e => setForm(p=>({...p,supplier:e.target.value}))} /></div>
                <div><label className="form-label">الموقع بالمستودع</label><input className="input" value={form.location} onChange={e => setForm(p=>({...p,location:e.target.value}))} /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setShowAddModal(false); setEditPart(null) }}>إلغاء</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={!form.part_number || !form.name}><Save size={14} /> حفظ</button>
            </div>
          </div>
        </div>
      )}
      <div className="page-header">
        <div>
          <h1 className="page-title">Spare Parts <span style={{fontSize: "0.8rem", color: "var(--text-muted)", marginLeft: "8px"}}>قطع الغيار</span></h1>
          <p className="page-subtitle">Manage spare parts and consumables inventory <span style={{display: "block", fontSize: "0.7rem", marginTop: "2px"}}>إدارة مخزون قطع الغيار والمواد المستهلكة</span></p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button className="btn btn-secondary" onClick={fetchParts} disabled={loading}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} /> إضافة قطعة
          </button>
        </div>
      </div>

      {/* تنبيه المخزون المنخفض */}
      {lowStockCount > 0 && (
        <div className="alert-banner high mb-4">
          <AlertCircle size={16} style={{ color: "var(--status-warning)", flexShrink: 0 }} />
          <div>
            <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--status-warning)" }}>
              تنبيه: {lowStockCount} قطع بمخزون منخفض
            </p>
            <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
              يجب إعادة طلب هذه القطع قريباً لتجنب التأخر في الصيانة
            </p>
          </div>
        </div>
      )}

      {/* إحصائيات */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.875rem", marginBottom: "1.5rem" }}>
        <div className="kpi-card">
          <p className="kpi-label">Total Items <span style={{display: "block", fontSize: "0.6rem", marginTop: "2px"}}>إجمالي الأصناف</span></p>
          <p className="kpi-value">{parts.length}</p>
        </div>
        <div className="kpi-card" style={{ borderColor: lowStockCount > 0 ? "rgba(234,88,12,0.2)" : undefined }}>
          <p className="kpi-label">Low Stock <span style={{display: "block", fontSize: "0.6rem", marginTop: "2px"}}>مخزون منخفض</span></p>
          <p className="kpi-value" style={{ color: lowStockCount > 0 ? "var(--status-warning)" : "var(--status-normal)" }}>
            {lowStockCount}
          </p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Total Value <span style={{display: "block", fontSize: "0.6rem", marginTop: "2px"}}>إجمالي قيمة المخزون</span></p>
          <p className="kpi-value" style={{ fontSize: "1rem" }}>{totalValue.toLocaleString()} ر.ي</p>
        </div>
      </div>

      {/* بحث */}
      <div className="search-input mb-4" style={{ maxWidth: 340 }}>
        <input placeholder="بحث برقم القطعة أو الاسم..." value={search} onChange={e => setSearch(e.target.value)} />
        <Search size={15} />
      </div>

      {/* الجدول */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>رقم القطعة</th>
              <th>اسم القطعة</th>
              <th>الفئة</th>
              <th>الكمية</th>
              <th>الحد الأدنى</th>
              <th>الموقع</th>
              <th>السعر (IQD)</th>
              <th>الحالة</th>
              <th>إجراء</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => {
              const isLow = p.quantity < p.min_quantity
              return (
                <tr key={p.part_id || p.id}>
                  <td>
                    <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.78rem", color: "var(--primary-action)" }}>
                      {p.part_number}
                    </span>
                  </td>
                  <td>
                    <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--text-primary)" }}>{p.name}</p>
                    <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{p.supplier || "—"}</p>
                  </td>
                  <td style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>{p.category}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                      <span style={{
                        fontSize: "1rem", fontWeight: 800,
                        fontFamily: "'JetBrains Mono',monospace",
                        color: isLow ? "var(--status-danger)" : "var(--text-primary)",
                      }}>
                        {p.quantity}
                      </span>
                      {isLow && <ArrowDown size={14} style={{ color: "var(--status-danger)" }} />}
                    </div>
                  </td>
                  <td style={{ fontSize: "0.8125rem", fontFamily: "'JetBrains Mono',monospace" }}>{p.min_quantity}</td>
                  <td style={{ fontSize: "0.8125rem" }}>{p.location || "—"}</td>
                  <td style={{ fontSize: "0.875rem", fontFamily: "'JetBrains Mono',monospace", fontWeight: 700 }}>
                    {(p.unit_price || 0).toLocaleString()}
                  </td>
                  <td>
                    {isLow
                      ? <span className="badge badge-danger">مخزون منخفض</span>
                      : <span className="badge badge-normal">متوفر</span>
                    }
                  </td>
                  <td>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(p)} title="تعديل">
                      <Edit2 size={13} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
