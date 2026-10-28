import { useState, useRef, useEffect } from "react"
import { Search, Filter, Zap, ClipboardList, FileText, Settings, X, Activity, AlertTriangle, ArrowLeft } from "lucide-react"
import { useNavigate } from "react-router-dom"

const SEARCH_CATEGORIES = [
  { id: "all", label: "الكل", icon: null },
  { id: "generators", label: "المولدات", icon: Zap },
  { id: "work-orders", label: "أوامر العمل", icon: ClipboardList },
  { id: "reports", label: "التقارير", icon: FileText },
]

// Mock data for search
const MOCK_DATA = [
  { id: 1, title: "المولد الرئيسي C3", type: "generators", status: "تحذير", url: "/generators/1" },
  { id: 2, title: "صيانة وقائية 1000 ساعة", type: "work-orders", date: "2026-09-10", url: "/work-orders" },
  { id: 3, title: "تقرير الأداء لشهر أغسطس", type: "reports", author: "المهندس أحمد", url: "/reports" },
  { id: 4, title: "المولد الاحتياطي A1", type: "generators", status: "سليم", url: "/generators/2" },
  { id: 5, title: "عطل في نظام التبريد", type: "work-orders", date: "2026-09-05", url: "/failures" },
]

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const filteredResults = MOCK_DATA.filter(item => {
    const matchesQuery = item.title.includes(query)
    const matchesCategory = activeCategory === "all" || item.type === activeCategory
    return matchesQuery && matchesCategory
  })

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%", maxWidth: 500 }}>
      {/* Search Input */}
      <div
        onClick={() => {
          setIsOpen(true)
          setTimeout(() => inputRef.current?.focus(), 10)
        }}
        style={{
          display: "flex",
          alignItems: "center",
          background: isOpen ? "#fff" : "var(--bg-secondary)",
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
          placeholder="بحث احترافي في النظام..."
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

      {/* Advanced Search Dropdown */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            background: "#fff",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border-subtle)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            overflow: "hidden",
            zIndex: 200,
            animation: "slideDown 0.2s ease-out",
          }}
        >
          {/* Categories / Filters */}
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

          {/* Results Area */}
          {query.trim().length > 0 && (
            <div style={{ maxHeight: "360px", overflowY: "auto", padding: "0.5rem" }}>
              {filteredResults.length === 0 ? (
                <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
                  <Search size={32} style={{ opacity: 0.2, margin: "0 auto 1rem" }} />
                  <p style={{ fontSize: "0.85rem" }}>لا توجد نتائج مطابقة لبحثك</p>
                  <p style={{ fontSize: "0.7rem", marginTop: "0.25rem" }}>جرب استخدام كلمات مفتاحية أخرى</p>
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
                        padding: "0.75rem 1rem",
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
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div
                          style={{
                            width: 32, height: 32, borderRadius: "8px",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            background: item.type === "generators" ? "rgba(22,163,74,0.1)" : item.type === "work-orders" ? "rgba(245,166,35,0.1)" : "rgba(22,119,255,0.1)",
                            color: item.type === "generators" ? "var(--status-safe)" : item.type === "work-orders" ? "var(--status-warning)" : "var(--primary-action)",
                          }}
                        >
                          {item.type === "generators" && <Zap size={16} />}
                          {item.type === "work-orders" && <ClipboardList size={16} />}
                          {item.type === "reports" && <FileText size={16} />}
                        </div>
                        <div>
                          <p style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.125rem" }}>{item.title}</p>
                          <p style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                            {item.type === "generators" && `الحالة: ${item.status}`}
                            {item.type === "work-orders" && `التاريخ: ${item.date}`}
                            {item.type === "reports" && `بواسطة: ${item.author}`}
                          </p>
                        </div>
                      </div>
                      <ArrowLeft size={14} style={{ color: "var(--text-muted)", opacity: 0.5 }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer of Search */}
          {query.trim().length > 0 && (
            <div style={{ padding: "0.625rem 1rem", borderTop: "1px solid var(--border-subtle)", background: "var(--bg-secondary)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontWeight: 600 }}>يتم عرض {filteredResults.length} نتيجة</span>
              <button style={{ fontSize: "0.7rem", color: "var(--primary-action)", background: "none", border: "none", fontWeight: 600, cursor: "pointer" }}>
                بحث متقدم...
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
