import { useState, useRef, useEffect } from "react"
import { Search, Filter, Zap, ClipboardList, FileText, X, ArrowLeft, Compass } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { generatorsAPI, workOrdersAPI } from "../../services/api"

const SEARCH_CATEGORIES = [
  { id: "all", label: "الكل", icon: null },
  { id: "generators", label: "المولدات", icon: Zap },
  { id: "work-orders", label: "أوامر العمل", icon: ClipboardList },
  { id: "pages", label: "الأقسام", icon: Compass },
]

const QUICK_PAGES = [
  { id: "pg-ai-demo", title: "المختبر الحي للتشخيص والمحاكاة", type: "pages", meta: "تشغيل نموذج الذكاء الاصطناعي وإصدار أوامر العمل", url: "/ai-demo" },
  { id: "pg-predictions", title: "التنبؤات الذكية", type: "pages", meta: "تحليل مخاطر الأعطال والموثوقية", url: "/predictions" },
  { id: "pg-kpis", title: "مؤشرات الأداء KPIs", type: "pages", meta: "MTBF · MTTR · التوفر التشغيلي", url: "/kpis" },
  { id: "pg-roi", title: "حاسبة العائد المالي ROI", type: "pages", meta: "العائد على الاستثمار والوفورات السنوية", url: "/roi" },
  { id: "pg-reports", title: "التقارير الشهرية والتصدير", type: "pages", meta: "PDF · CSV · Excel", url: "/reports" },
  { id: "pg-parts", title: "مستودع قطع الغيار", type: "pages", meta: "المخزون والخصم التلقائي", url: "/spare-parts" },
]

const STATUS_LABELS = {
  normal: "سليم",
  watch: "تحت المراقبة",
  warning: "تحذير",
  danger: "خطر",
  offline: "غير متصل",
}

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [items, setItems] = useState(QUICK_PAGES)
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  const loadLiveSearchIndex = async () => {
    try {
      const [gensRes, woRes] = await Promise.all([
        generatorsAPI.getAll().catch(() => ({ data: [] })),
        workOrdersAPI.getAll().catch(() => ({ data: [] })),
      ])

      const genItems = (gensRes.data || []).map((g) => ({
        id: `gen-${g.generator_id || g.id}`,
        title: g.name,
        type: "generators",
        meta: `${g.model || "مولد ديزل"} · ${STATUS_LABELS[g.status] || "متصل"}`,
        url: `/generators/${g.generator_id || g.id}`,
      }))

      const woItems = (woRes.data || []).slice(0, 15).map((w) => ({
        id: `wo-${w.order_id}`,
        title: w.title,
        type: "work-orders",
        meta: `${w.generator_name || "أمر عمل"} · ${w.status === "done" ? "مكتمل" : w.status === "in_progress" ? "قيد التنفيذ" : "مفتوح"}`,
        url: "/work-orders",
      }))

      setItems([...genItems, ...woItems, ...QUICK_PAGES])
    } catch {
      setItems(QUICK_PAGES)
    }
  }

  useEffect(() => {
    loadLiveSearchIndex()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const q = query.trim().toLowerCase()
  const filteredResults = items.filter((item) => {
    const matchesQuery = !q || item.title.toLowerCase().includes(q) || (item.meta || "").toLowerCase().includes(q)
    const matchesCategory = activeCategory === "all" || item.type === activeCategory
    return matchesQuery && matchesCategory
  }).slice(0, 12)

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%", maxWidth: 500 }}>
      {/* حقل البحث */}
      <div
        onClick={() => {
          setIsOpen(true)
          loadLiveSearchIndex()
          setTimeout(() => inputRef.current?.focus(), 10)
        }}
        style={{
          display: "flex",
          alignItems: "center",
          background: isOpen ? "var(--bg-card)" : "var(--bg-secondary)",
          border: `1px solid ${isOpen ? "var(--primary-action)" : "transparent"}`,
          borderRadius: "var(--radius-lg)",
          padding: "0 1rem",
          height: "40px",
          cursor: "text",
          transition: "all 0.2s",
          boxShadow: isOpen ? "0 0 0 3px rgba(22,119,255,0.1)" : "none",
        }}
      >
        <Search size={16} style={{ color: isOpen ? "var(--primary-action)" : "var(--text-muted)", marginLeft: "0.75rem" }} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
          }}
          placeholder="ابحث عن مولد، أمر عمل، أو قسم..."
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            fontSize: "0.85rem",
            color: "var(--text-primary)",
            fontFamily: "inherit",
          }}
        />
        {query && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setQuery("")
              inputRef.current?.focus()
            }}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* قائمة النتائج المنسدلة */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            background: "var(--bg-card)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border-subtle)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            overflow: "hidden",
            zIndex: 200,
            animation: "slideDown 0.2s ease-out",
          }}
        >
          {/* تصنيفات البحث */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1rem", borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-secondary)", overflowX: "auto" }}>
            <Filter size={14} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
            {SEARCH_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.375rem",
                  padding: "0.375rem 0.75rem",
                  borderRadius: 99,
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  background: activeCategory === cat.id ? "var(--primary-light)" : "transparent",
                  color: activeCategory === cat.id ? "var(--primary-action)" : "var(--text-secondary)",
                  border: `1px solid ${activeCategory === cat.id ? "rgba(22,119,255,0.2)" : "var(--border-normal)"}`,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {cat.icon && <cat.icon size={12} />}
                {cat.label}
              </button>
            ))}
          </div>

          <div style={{ maxHeight: "340px", overflowY: "auto", padding: "0.5rem" }}>
            {filteredResults.length === 0 ? (
              <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
                <Search size={28} style={{ opacity: 0.25, margin: "0 auto 0.75rem" }} />
                <p style={{ fontSize: "0.85rem" }}>لا توجد نتائج مطابقة لبحثك</p>
                <p style={{ fontSize: "0.7rem", marginTop: "0.25rem" }}>جرّب البحث باسم المولد أو رقم أمر العمل</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                {filteredResults.map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setIsOpen(false)
                      navigate(item.url)
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.65rem 0.9rem",
                      borderRadius: "var(--radius-md)",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "right",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(22,119,255,0.04)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
                      <div
                        style={{
                          width: 32, height: 32, borderRadius: "8px", flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          background: item.type === "generators" ? "rgba(22,163,74,0.1)" : item.type === "work-orders" ? "rgba(245,166,35,0.1)" : "rgba(22,119,255,0.1)",
                          color: item.type === "generators" ? "var(--status-safe)" : item.type === "work-orders" ? "var(--status-warning)" : "var(--primary-action)",
                        }}
                      >
                        {item.type === "generators" && <Zap size={16} />}
                        {item.type === "work-orders" && <ClipboardList size={16} />}
                        {item.type === "pages" && <FileText size={16} />}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.125rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {item.title}
                        </p>
                        <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {item.meta}
                        </p>
                      </div>
                    </div>
                    <ArrowLeft size={14} style={{ color: "var(--text-muted)", opacity: 0.5, flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ padding: "0.5rem 1rem", borderTop: "1px solid var(--border-subtle)", background: "var(--bg-secondary)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontWeight: 600 }}>
              عرض {filteredResults.length} نتيجة حية
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
