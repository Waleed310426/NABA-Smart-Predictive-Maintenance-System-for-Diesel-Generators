import { useState } from "react"
import {
  Code2, ExternalLink, Mail, Phone, MapPin, Award, Briefcase,
  GraduationCap, Cpu, Database, Cloud, Globe, Terminal, Sparkles,
  Check, Copy, Rocket, Layers, ShieldCheck, MessageCircle
} from "lucide-react"

// ── أيقونات SVG نظيفة لمنصات التواصل ──
function GitHubIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  )
}

function LinkedInIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

function FacebookIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

const SOCIAL_LINKS = [
  {
    name: "السيرة الذاتية CV",
    href: "https://waleed-al-ansi-cv.netlify.app/",
    bg: "linear-gradient(135deg, #C9A84C, #A07020)",
    color: "#FFFFFF",
    icon: Globe,
    featured: true,
  },
  {
    name: "GitHub",
    href: "https://github.com/Waleed310426",
    bg: "#1F2937",
    color: "#FFFFFF",
    icon: GitHubIcon,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/waleed-al-ansi-4bb892289",
    bg: "#0A66C2",
    color: "#FFFFFF",
    icon: LinkedInIcon,
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/967773157823",
    bg: "#16A34A",
    color: "#FFFFFF",
    icon: MessageCircle,
  },
  {
    name: "البريد الإلكتروني",
    href: "mailto:Waleedalansi2023@gmail.com",
    bg: "#EA580C",
    color: "#FFFFFF",
    icon: Mail,
  },
  {
    name: "اتصال هاتفي",
    href: "tel:+967773157823",
    bg: "#00B8D9",
    color: "#0B1F3A",
    icon: Phone,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/waleed.mohsen.al.ansi",
    bg: "#1877F2",
    color: "#FFFFFF",
    icon: FacebookIcon,
  },
]

const SKILL_GROUPS = [
  {
    title: "لغات البرمجة",
    icon: Terminal,
    color: "#00B8D9",
    tags: ["Python", "JavaScript", "Dart (Flutter)", "HTML / CSS", "PHP", "Java", "C++", "OOP"],
  },
  {
    title: "تطوير الويب والتطبيقات",
    icon: Globe,
    color: "#1677FF",
    tags: ["React 18", "FastAPI", "Flutter", "Laravel Framework", "Oracle APEX", "Git / GitHub"],
  },
  {
    title: "الذكاء الاصطناعي وتحليل البيانات",
    icon: Cpu,
    color: "#C9A84C",
    tags: ["XGBoost", "Random Forest", "Scikit-Learn", "OpenCV", "Power BI", "Predictive AI"],
  },
  {
    title: "قواعد البيانات والسحابة (DevOps)",
    icon: Cloud,
    color: "#16A34A",
    tags: ["PostgreSQL", "SQL Server", "MySQL", "Docker", "CI/CD", "Linux & Cloud Hosting"],
  },
]

const PROJECTS = [
  {
    title: "نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل",
    badge: "هاكاثون شراع 2026",
    desc: "منصة صناعية متكاملة للتنبؤ بأعطال مولدات الديزل قبل حدوثها باستخدام XGBoost وRandom Forest بدقة 95% مع قاعدة التمييز والبديل الفوري (Fail-Safe)، ومراقبة IoT (محاكاة)، وأوامر عمل آلية، وخصم المخزون وحساب العائد المالي ROI.",
    tags: ["React 18", "FastAPI", "XGBoost", "PostgreSQL", "Docker"],
    accent: "#00B8D9",
  },
  {
    title: "تطبيق حجز القاعات الذكي (قاعات)",
    badge: "مشروع مميز · Flutter",
    desc: "منصة تطبيقات جوال متكاملة تدعم 4 أدوار للمستخدمين، تسجيل دخول بالبصمة، لوحة إدارة لحظية عبر Streams، وإشعارات فورية FCM بمبادئ Clean Code.",
    tags: ["Flutter", "Firebase", "Dart", "CI/CD"],
    accent: "#1677FF",
  },
  {
    title: "نظام TailorAI للقياس الذكي بالرؤية الحاسوبية",
    badge: "ذكاء اصطناعي",
    desc: "نظام ذكاء اصطناعي يعتمد على الرؤية الحاسوبية لأتمتة استخراج مقاسات الملابس بدقة تتجاوز 95%.",
    tags: ["Python", "OpenCV", "Computer Vision"],
    accent: "#C9A84C",
  },
  {
    title: "نظام إدارة المباني والمشاريع الهندسية",
    badge: "نظم إدارية",
    desc: "منظومة متكاملة لتنظيم العمليات التشغيلية والتقارير الإدارية والمالية للمنشآت.",
    tags: ["Full-Stack", "Databases", "Analytics"],
    accent: "#16A34A",
  },
]

export default function Developer() {
  const [copied, setCopied] = useState(false)

  const copyContact = () => {
    navigator.clipboard?.writeText("م. وليد محسن العنسي | +967773157823 | Waleedalansi2023@gmail.com | https://waleed-al-ansi-cv.netlify.app/")
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div dir="rtl" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

      {/* ══════════════════════════════════════════════════
          HERO CARD — بطاقة التعريف الاحترافية
      ══════════════════════════════════════════════════ */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "var(--radius-xl)",
          background: "linear-gradient(135deg, #071426 0%, #0B1F3A 55%, #163A63 100%)",
          border: "1px solid rgba(0,184,217,0.3)",
          boxShadow: "0 18px 45px rgba(11,31,58,0.22)",
          padding: "2rem",
          color: "#FFFFFF",
        }}
      >
        {/* خلفية شبكية خفيفة */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(0,184,217,0.12) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            opacity: 0.55,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -80,
            left: -80,
            width: 280,
            height: 280,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,184,217,0.22), transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -90,
            right: -60,
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(201,168,76,0.18), transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexWrap: "wrap",
            gap: "2rem",
            alignItems: "center",
          }}
        >
          {/* الصورة الشخصية بإطار ذهبي/سيان */}
          <div style={{ position: "relative", flexShrink: 0, margin: "0 auto" }}>
            <div
              style={{
                padding: 5,
                borderRadius: "24px",
                background: "linear-gradient(135deg, #00B8D9, #C9A84C, #1677FF)",
                boxShadow: "0 0 32px rgba(0,184,217,0.35)",
              }}
            >
              <img
                src="/waleed-al-ansi.jpg"
                alt="م. وليد محسن يحيى العنسي"
                style={{
                  width: 190,
                  height: 215,
                  objectFit: "cover",
                  objectPosition: "top center",
                  borderRadius: "20px",
                  display: "block",
                  background: "#FFFFFF",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                bottom: -10,
                left: "50%",
                transform: "translateX(-50%)",
                whiteSpace: "nowrap",
                padding: "0.3rem 0.85rem",
                borderRadius: 99,
                background: "linear-gradient(135deg, #C9A84C, #9A7420)",
                color: "#FFFFFF",
                fontSize: "0.73rem",
                fontWeight: 800,
                boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
                display: "flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              <ShieldCheck size={13} />
              مؤسس ومطور «نَبَأ»
            </div>
          </div>

          {/* المعلومات الأساسية والألقاب والروابط */}
          <div style={{ flex: 1, minWidth: 280 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
              <span
                style={{
                  padding: "0.25rem 0.75rem",
                  borderRadius: 99,
                  background: "rgba(0,184,217,0.15)",
                  border: "1px solid rgba(0,184,217,0.4)",
                  color: "#67E8F9",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                }}
              >
                <Sparkles size={13} /> نبذة عن المبرمج ومبتكر النظام
              </span>
              <span
                style={{
                  padding: "0.25rem 0.75rem",
                  borderRadius: 99,
                  background: "rgba(201,168,76,0.16)",
                  border: "1px solid rgba(201,168,76,0.4)",
                  color: "#FDE68A",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                }}
              >
                SHIRAA 2026 · Team Byan
              </span>
            </div>

            <h1 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: 900, color: "#FFFFFF", marginBottom: "0.25rem" }}>
              م. وليد محسن يحيى العنسي
            </h1>
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.9rem", color: "#67E8F9", fontWeight: 600, marginBottom: "0.85rem" }}>
              Eng. Waleed Mohsen Yahya Al-Ansi
            </p>

            {/* التخصصات */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "1rem" }}>
              {["مهندس تقنية معلومات", "مصمم ومطور أنظمة", "مطور ويب وتطبيقات", "محلل بيانات وذكاء اصطناعي"].map((role) => (
                <span
                  key={role}
                  style={{
                    padding: "0.3rem 0.75rem",
                    borderRadius: "var(--radius-sm)",
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: "#E2E8F0",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                  }}
                >
                  {role}
                </span>
              ))}
            </div>

            {/* معلومات الاتصال المباشرة */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", fontSize: "0.82rem", color: "rgba(255,255,255,0.8)", marginBottom: "1.2rem" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <MapPin size={14} style={{ color: "#00B8D9" }} /> صنعاء، اليمن
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontFamily: "'JetBrains Mono', monospace" }} dir="ltr">
                <Phone size={14} style={{ color: "#22C55E" }} /> +967 773 157 823
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontFamily: "'JetBrains Mono', monospace" }}>
                <Mail size={14} style={{ color: "#F59E0B" }} /> Waleedalansi2023@gmail.com
              </span>
            </div>

            {/* أزرار الروابط والأيقونات */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center" }}>
              {SOCIAL_LINKS.map((item) => {
                const IconComp = item.icon
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    title={item.name}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.45rem",
                      padding: item.featured ? "0.6rem 1.15rem" : "0.55rem 0.9rem",
                      borderRadius: "var(--radius-md)",
                      background: item.bg,
                      color: item.color,
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      boxShadow: item.featured ? "0 6px 20px rgba(201,168,76,0.35)" : "0 4px 12px rgba(0,0,0,0.22)",
                      transition: "transform 0.18s ease, opacity 0.18s ease",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)" }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)" }}
                  >
                    <IconComp size={16} />
                    <span>{item.name}</span>
                    {item.featured && <ExternalLink size={14} />}
                  </a>
                )
              })}

              <button
                type="button"
                onClick={copyContact}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  padding: "0.55rem 0.9rem",
                  borderRadius: "var(--radius-md)",
                  background: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  color: "#FFFFFF",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {copied ? <Check size={15} color="#4ADE80" /> : <Copy size={15} />}
                <span>{copied ? "تم نسخ البطاقة ✓" : "نسخ بيانات التواصل"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          بطاقات الإنجاز السريعة
      ══════════════════════════════════════════════════ */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.875rem" }}>
        {[
          { label: "دور المشروع", value: "قائد ومطوّر نَبَأ", sub: "Full-Stack + AI + IoT", color: "#00B8D9", icon: Rocket },
          { label: "التعليم الأكاديمي", value: "تقنية المعلومات", sub: "المستوى الرابع · تخرج 2027", color: "#1677FF", icon: GraduationCap },
          { label: "الخبرة التطبيقية", value: "تقدير امتياز", sub: "PixelMind · تطوير Flutter", color: "#16A34A", icon: Briefcase },
          { label: "الاعتماد المهني", value: "AI & CCNA", sub: "الذكاء الاصطناعي والشبكات", color: "#C9A84C", icon: Award },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="card" style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
              <div style={{
                width: 44, height: 44, borderRadius: "var(--radius-md)",
                background: `${stat.color}18`, color: stat.color,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <Icon size={21} />
              </div>
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600 }}>{stat.label}</div>
                <div style={{ fontSize: "0.98rem", fontWeight: 800, color: "var(--text-primary)" }}>{stat.value}</div>
                <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>{stat.sub}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ══════════════════════════════════════════════════
          النبذة المهنية + الخبرة والتعليم
      ══════════════════════════════════════════════════ */}
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "1rem" }}>
        <div className="card">
          <div style={sectionHeaderStyle}>
            <Code2 size={18} style={{ color: "var(--ai-accent)" }} />
            <span>الرؤية والنبذة المهنية</span>
          </div>
          <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)", lineHeight: 1.9, marginBottom: "1rem" }}>
            مهندس تقنية معلومات ومطور برمجيات شغوف، أسعى لتوظيف مهاراتي في <strong>تحليل البيانات</strong>، وتطوير
            <strong> تطبيقات الويب والهواتف الذكية</strong>، وتصميم الأنظمة في بيئة عمل احترافية وديناميكية.
            أتطلع للمساهمة بفاعلية في تحقيق الأهداف الاستراتيجية عبر تقديم حلول تقنية مبتكرة وعالية الجودة تجمع بين
            الذكاء الاصطناعي وواقعية التشغيل الصناعي.
          </p>
          <div className="ai-card" style={{ padding: "0.875rem 1rem" }}>
            <div style={{ fontWeight: 800, fontSize: "0.84rem", color: "var(--ai-text)", marginBottom: "0.3rem" }}>
              لماذا ابتكرنا نظام «نَبَأ»؟
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.75 }}>
              لتحويل صيانة مولدات الديزل من ردة الفعل بعد العطل وتكبد خسائر التوقف المفاجئ، إلى منظومة تنبؤية عربية
              تستبق العطل قبل حدوثه وتربط الذكاء الاصطناعي مباشرةً بأوامر العمل ومخزون قطع الغيار والعائد المالي.
            </p>
          </div>
        </div>

        <div className="card">
          <div style={sectionHeaderStyle}>
            <GraduationCap size={18} style={{ color: "var(--accent-gold)" }} />
            <span>المؤهل العلمي والخبرة والدورات</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div style={timelineItemStyle}>
              <div style={{ fontWeight: 800, fontSize: "0.86rem", color: "var(--text-primary)" }}>
                بكالوريوس تقنية المعلومات — المستوى الرابع
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>التخرج المتوقع: يناير 2027</div>
            </div>
            <div style={timelineItemStyle}>
              <div style={{ fontWeight: 800, fontSize: "0.86rem", color: "var(--text-primary)" }}>
                مطور تطبيقات Flutter — شركة PixelMind للبرمجيات
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                أبريل – مايو 2026 (تقدير امتياز) · مشروع «قاعات» · Clean Code &amp; CI/CD
              </div>
            </div>
            <div style={timelineItemStyle}>
              <div style={{ fontWeight: 800, fontSize: "0.86rem", color: "var(--text-primary)" }}>
                مهارات استخدام الذكاء الاصطناعي (AI) &amp; شبكات Cisco CCNA
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                مركز الحاسوب — جامعة العلوم والتكنولوجيا (2026) · CCNA (2024–2025)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          المهارات التقنية
      ══════════════════════════════════════════════════ */}
      <div className="card">
        <div style={sectionHeaderStyle}>
          <Layers size={18} style={{ color: "var(--primary-action)" }} />
          <span>المهارات التقنية المتخصصة</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.875rem" }}>
          {SKILL_GROUPS.map((group) => {
            const Icon = group.icon
            return (
              <div
                key={group.title}
                style={{
                  padding: "0.95rem",
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-primary)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.65rem", color: group.color, fontWeight: 800, fontSize: "0.85rem" }}>
                  <Icon size={16} />
                  <span>{group.title}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                  {group.tags.map((t) => (
                    <span
                      key={t}
                      style={{
                        padding: "0.22rem 0.6rem",
                        borderRadius: 99,
                        background: "var(--bg-card)",
                        border: "1px solid var(--border-subtle)",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        color: "var(--text-secondary)",
                        fontFamily: "'JetBrains Mono', 'Cairo', sans-serif",
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          أبرز المشاريع التقنية المنفذة
      ══════════════════════════════════════════════════ */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.9rem" }}>
          <div style={{ ...sectionHeaderStyle, marginBottom: 0 }}>
            <Database size={18} style={{ color: "var(--accent-gold)" }} />
            <span>أبرز المشاريع التقنية المنفذة</span>
          </div>
          <a
            href="https://waleed-al-ansi-cv.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            <Globe size={14} />
            عرض الملف الشخصي والـ CV الكامل
            <ExternalLink size={13} />
          </a>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: "0.875rem" }}>
          {PROJECTS.map((proj) => (
            <div
              key={proj.title}
              style={{
                padding: "1rem",
                borderRadius: "var(--radius-md)",
                background: "var(--bg-primary)",
                border: "1px solid var(--border-subtle)",
                borderTop: `3px solid ${proj.accent}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "0.6rem",
              }}
            >
              <div>
                <span
                  style={{
                    display: "inline-block",
                    padding: "0.18rem 0.55rem",
                    borderRadius: 99,
                    background: `${proj.accent}18`,
                    color: proj.accent,
                    fontSize: "0.7rem",
                    fontWeight: 800,
                    marginBottom: "0.45rem",
                  }}
                >
                  {proj.badge}
                </span>
                <h3 style={{ fontSize: "0.94rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.35rem" }}>
                  {proj.title}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: 1.65 }}>
                  {proj.desc}
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                {proj.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: "0.18rem 0.5rem",
                      borderRadius: "var(--radius-xs)",
                      background: "var(--bg-card)",
                      border: "1px solid var(--border-subtle)",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      color: "var(--text-muted)",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

const sectionHeaderStyle = {
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  fontSize: "0.98rem",
  fontWeight: 800,
  color: "var(--text-primary)",
  marginBottom: "0.875rem",
  paddingBottom: "0.55rem",
  borderBottom: "1px solid var(--border-subtle)",
}

const timelineItemStyle = {
  padding: "0.7rem 0.875rem",
  borderRadius: "var(--radius-sm)",
  background: "var(--bg-primary)",
  borderRight: "3px solid var(--ai-accent)",
}
