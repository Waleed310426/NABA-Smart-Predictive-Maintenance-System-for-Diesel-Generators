import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { authAPI } from "../services/api"
import { useAuthStore } from "../store/authStore"
import { Eye, EyeOff, Loader2, Lock, User, AlertCircle, ChevronLeft, Wifi, BrainCircuit, Activity, Zap, Wrench, Server } from "lucide-react"

export default function Login() {
  const navigate    = useNavigate()
  const { login: setAuth } = useAuthStore()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPwd,  setShowPwd]  = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState("")
  const [serverOnline, setServerOnline] = useState(null)

  useEffect(() => {
    fetch("/health")
      .then(r => setServerOnline(r.ok))
      .catch(() => setServerOnline(false))
  }, [])

  const DEMO_USERS = [
    { username: "773157823", password: "admin123", user: { name: "مدير النظام",    role: "admin",      phone: "773157823" } },
    { username: "773599055", password: "admin123", user: { name: "مهندس الصيانة", role: "engineer",   phone: "773599055" } },
    { username: "775055370", password: "admin123", user: { name: "فني الصيانة",   role: "technician", phone: "775055370" } },
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      // محاولة تسجيل الدخول عبر API
      const res  = await authAPI.login(username, password)
      const data = res.data
      // user data comes directly from server (not nested under 'user')
      const userObj = { name: data.name, role: data.role, phone: username, user_id: data.user_id }
      setAuth(data.access_token, userObj)
      navigate("/")
    } catch (err) {
      // Offline/demo fallback: match the entered username and password
      const demoMatch = DEMO_USERS.find(d => d.username === username.trim() && d.password === password)
      if (demoMatch) {
        // simulate a token for offline mode
        const fakeToken = `demo_${demoMatch.user.role}_${Date.now()}`
        setAuth(fakeToken, demoMatch.user)
        navigate("/")
        return
      }
      const msg = err.response?.data?.detail
      setError(
        typeof msg === "string" ? msg :
        Array.isArray(msg)      ? msg[0]?.msg :
        "اسم المستخدم أو كلمة المرور غير صحيحة"
      )
    } finally {
      setLoading(false)
    }
  }

  const demoAccounts = [
    { username: "773157823", pwd: "admin123", role: "مدير النظام",    roleEn: "Admin" },
    { username: "773599055", pwd: "admin123", role: "مهندس الصيانة", roleEn: "Engineer" },
    { username: "775055370", pwd: "admin123", role: "فني الصيانة",   roleEn: "Technician" },
  ]

  return (
    <div
      className="min-h-screen flex"
      style={{
        background: "var(--primary)",
        backgroundImage: `
          radial-gradient(ellipse 60% 50% at 15% 50%, rgba(22,119,255,0.12), transparent),
          radial-gradient(ellipse 50% 70% at 85% 20%, rgba(0,184,217,0.08), transparent),
          radial-gradient(ellipse 40% 60% at 50% 90%, rgba(11,31,58,0.8), transparent)
        `,
      }}
    >
      {/* لوحة يمين — تعريفية */}
      <div
        className="hidden lg:flex flex-col justify-between p-8 lg:px-10 lg:py-6"
        style={{
          width: "45%",
          background: "rgba(0,0,0,0.15)",
          borderLeft: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Logo */}
        <div>
          {/* Full logo image centered */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
            <img
              src="/logo-naba.jpg?v=4"
              alt="شعار نَبَأ — NABA"
              style={{
                width: 300,
                height: 300,
                objectFit: "cover",
                borderRadius: "50%",
                border: "2px solid rgba(0,184,217,0.42)",
                boxShadow: "0 0 45px rgba(0,184,217,0.22), 0 0 85px rgba(0,184,217,0.08)",
              }}
            />
          </div>

          <h1 style={{ fontSize: "1.875rem", fontWeight: 800, color: "#FFFFFF", lineHeight: 1.35, marginBottom: "0.75rem" }}>
            <span style={{ color: "var(--ai-accent)" }}>نَبَأ</span> — نظام الصيانة التنبؤية الذكي لمولدات الديزل
          </h1>
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.9rem", lineHeight: 1.7, marginBottom: "1.5rem" }}>
            NABA — Smart Predictive Maintenance System for Diesel Generators — منصة صناعية ذكية لمراقبة وتحليل وصيانة مولدات الديزل باستخدام الذكاء الاصطناعي
          </p>

          {/* الميزات الاحترافية */}
          <div className="mt-5 flex flex-col gap-2.5">
            {[
              { icon: BrainCircuit, text: "تنبؤ مبكر بالأعطال باستخدام خوارزميات الذكاء الاصطناعي", color: "#00B8D9", bg: "rgba(0,184,217,0.12)" },
              { icon: Activity,     text: "تحليل دقيق لـ Health Score ومؤشرات الخطورة لكل معدة", color: "#C9A84C", bg: "rgba(201,168,76,0.12)" },
              { icon: Zap,          text: "مراقبة لحظية متقدمة عبر بروتوكولات IoT (محاكاة / MQTT)", color: "#38BDF8", bg: "rgba(56,189,248,0.12)" },
              { icon: Wrench,       text: "إدارة متكاملة لأوامر العمل وبرامج الصيانة الوقائية", color: "#A78BFA", bg: "rgba(167,139,250,0.12)" },
              { icon: Server,       text: "توافق شامل مع مختلف المولدات الصناعية وقابلية تامة للتوسع", color: "#34D399", bg: "rgba(52,211,153,0.12)" },
            ].map((f, i) => (
              <div 
                key={i} 
                className="flex items-center gap-4 p-3 rounded-xl border transition-all duration-300"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  borderColor: "rgba(255,255,255,0.06)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.06)"
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"
                  e.currentTarget.style.transform = "translateX(-4px)"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.03)"
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"
                  e.currentTarget.style.transform = "translateX(0)"
                }}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                  style={{ background: f.bg, color: f.color, border: `1px solid ${f.color}20` }}
                >
                  <f.icon size={20} />
                </div>
                <span style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.875rem", fontWeight: 500, lineHeight: 1.5 }}>
                  {f.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* حالة النظام */}
        <div
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12,
            padding: "0.875rem 1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.625rem",
          }}
        >
          <div className="pulse-dot normal" />
          <Wifi size={14} style={{ color: "var(--ai-accent)" }} />
          <span style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.5)" }}>
            {serverOnline === false
              ? "جارٍ إيقاظ الخادم — يرجى المحاولة بعد لحظات"
              : "الخادم متصل وجاهز للتشغيل · بوابة نَبَأ الآمنة"}
          </span>
        </div>
      </div>

      {/* لوحة يسار — نموذج الدخول */}
      <div className="flex-1 flex items-start justify-center p-6 lg:px-12 lg:pt-16 lg:pb-6">
        <div
          className="w-full animate-scale-in"
          style={{ maxWidth: 420 }}
        >
          {/* شعار للشاشات الصغيرة */}
          <div className="flex items-center gap-3 mb-6 lg:hidden">
            <img
              src="/logo-naba-icon.png?v=3"
              alt="نَبَأ"
              style={{
                width: 48, height: 48, borderRadius: "50%",
                objectFit: "cover",
              }}
            />
            <div>
              <div style={{ fontWeight: 900, color: "#fff", fontSize: "1.2rem", lineHeight: 1.2 }}>
                نَبَأ{" "}
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "0.82rem", color: "var(--ai-accent)", fontWeight: 700, marginRight: 4 }}>
                  NABA
                </span>
              </div>
              <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.55)" }}>
                نظام الصيانة التنبؤية الذكي لمولدات الديزل
              </div>
            </div>
          </div>

          {/* عنوان النموذج */}
          <div style={{ marginBottom: "1.35rem" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.375rem" }}>
              تسجيل الدخول
            </h2>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.875rem" }}>
              أدخل بياناتك للوصول إلى لوحة التحكم
            </p>
          </div>

          {/* رسالة الخطأ */}
          {error && (
            <div
              className="flex items-center gap-3 mb-5 p-3.5 rounded-xl animate-slide-down"
              style={{
                background: "rgba(220,38,38,0.1)",
                border: "1px solid rgba(220,38,38,0.25)",
              }}
            >
              <AlertCircle size={16} style={{ color: "#FCA5A5", flexShrink: 0 }} />
              <p style={{ fontSize: "0.8375rem", color: "#FCA5A5" }}>{error}</p>
            </div>
          )}

          {/* النموذج */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* رقم الهاتف / اسم المستخدم */}
            <div>
              <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "rgba(255,255,255,0.7)", marginBottom: "0.375rem" }}>
                رقم الهاتف أو اسم المستخدم
              </label>
              <div style={{ position: "relative" }}>
                <User
                  size={15}
                  style={{
                    position: "absolute", right: "0.875rem", top: "50%",
                    transform: "translateY(-50%)",
                    color: "rgba(255,255,255,0.6)", pointerEvents: "none", zIndex: 10,
                  }}
                />
                <input
                  type="text"
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 10,
                    color: "#fff",
                    padding: "0.625rem 2.5rem 0.625rem 1rem",
                    fontSize: "0.875rem",
                    fontFamily: "inherit",
                    outline: "none",
                    transition: "border-color 0.15s, box-shadow 0.15s",
                  }}
                  placeholder="77XXXXXXX"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  onFocus={e => {
                    e.target.style.borderColor = "rgba(22,119,255,0.5)"
                    e.target.style.boxShadow = "0 0 0 3px rgba(22,119,255,0.12)"
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = "rgba(255,255,255,0.1)"
                    e.target.style.boxShadow = "none"
                  }}
                />
              </div>
            </div>

            {/* كلمة المرور */}
            <div>
              <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "rgba(255,255,255,0.7)", marginBottom: "0.375rem" }}>
                كلمة المرور
              </label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={15}
                  style={{
                    position: "absolute", right: "0.875rem", top: "50%",
                    transform: "translateY(-50%)",
                    color: "rgba(255,255,255,0.6)", pointerEvents: "none", zIndex: 10,
                  }}
                />
                <input
                  type={showPwd ? "text" : "password"}
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 10,
                    color: "#fff",
                    padding: "0.625rem 2.5rem",
                    fontSize: "0.875rem",
                    fontFamily: "inherit",
                    outline: "none",
                    transition: "border-color 0.15s, box-shadow 0.15s",
                  }}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  onFocus={e => {
                    e.target.style.borderColor = "rgba(22,119,255,0.5)"
                    e.target.style.boxShadow = "0 0 0 3px rgba(22,119,255,0.12)"
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = "rgba(255,255,255,0.1)"
                    e.target.style.boxShadow = "none"
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  style={{
                    position: "absolute", left: "0.875rem", top: "50%",
                    transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer",
                    color: "rgba(255,255,255,0.6)", padding: 0, lineHeight: 0, zIndex: 10,
                  }}
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* زر الدخول */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                width: "100%",
                justifyContent: "center",
                fontSize: "0.9375rem",
                padding: "0.75rem",
                marginTop: "0.5rem",
                borderRadius: 10,
                gap: "0.625rem",
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  جار التحقق...
                </>
              ) : (
                <>
                  دخول النظام
                  <ChevronLeft size={18} />
                </>
              )}
            </button>
          </form>

          {/* حسابات تجريبية */}
          <div
            style={{
              marginTop: "1.125rem",
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 12,
              padding: "0.875rem",
            }}
          >
            <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.45)", fontWeight: 700, marginBottom: "0.5rem", letterSpacing: "0.04em" }}>
              حسابات الوصول السريع للعرض التقييمي — انقر للملء التلقائي
            </p>
            {demoAccounts.map(({ username: u, pwd, role, roleEn }) => (
              <button
                key={u}
                type="button"
                onClick={() => { setUsername(u); setPassword(pwd) }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  padding: "0.42rem 0.625rem",
                  borderRadius: 8,
                  marginBottom: "0.2rem",
                  transition: "background 0.15s",
                  textAlign: "right",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)", fontFamily: "'JetBrains Mono',monospace" }}>
                  {u}
                </span>
                <div style={{ textAlign: "left" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--ai-accent)", fontWeight: 700 }}>{role}</span>
                  <span style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.25)", display: "block" }}>{roleEn}</span>
                </div>
              </button>
            ))}
          </div>

          {/* تذييل */}
          <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.72rem", color: "rgba(255,255,255,0.3)" }}>
            نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل | NABA — Smart Predictive Maintenance System for Diesel Generators
          </p>
        </div>
      </div>
    </div>
  )
}
