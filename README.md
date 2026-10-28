<div align="center">
  <img src="شعار%20النظام%20.png" alt="SPMSDG Logo" width="220" style="border-radius: 12px; margin-bottom: 15px;" />

  # ⚙️ Smart Predictive Maintenance System for Diesel Generators (SPMSDG)
  ### منصة صناعية ذكية للمراقبة اللحظية والصيانة التنبؤية لمولدات الديزل بالذكاء الاصطناعي وإنترنت الأشياء

  <p>
    <a href="#english">🇬🇧 English Documentation</a> • <a href="#arabic">🇾🇪 دليل الاستخدام بالعربية</a> • <a href="#screenshots">🖼️ واجهات النظام (Screenshots)</a>
  </p>

  [![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
  [![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![MQTT](https://img.shields.io/badge/MQTT_IoT-660066?style=for-the-badge&logo=eclipsemosquitto&logoColor=white)](https://mqtt.org/)
</div>

---

<a id="screenshots"></a>
## 🖼️ واجهات النظام الرئيسية | System Showcase

### 🌟 الواجهات الثلاث الرئيسية (The 3 Core Dashboards)

#### 1. لوحة التحكم الرئيسية | Executive Overview Dashboard
> متابعة شاملة ولحظية لأسطول المولدات، مستوى الجاهزية التشغيلية، التنبيهات الفورية النشطة، ومعدل صحة الأصول.
<div align="center">
  <img src="screenshots/لوحة%20التحكم%20الرئيسية.jpg" alt="لوحة التحكم الرئيسية - Executive Dashboard" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>

<br/>

#### 2. المراقبة اللحظية لإنترنت الأشياء | Live Real-Time IoT Telemetry
> بث حي ومستمر لقراءات الحساسات الدقيقة (درجة حرارة سائل التبريد، ضغط الزيت، مستوى الوقود، الجهد والتردد، وسرعة الدوران RPM).
<div align="center">
  <img src="screenshots/المراقبة%20اللحظية.jpg" alt="المراقبة اللحظية الحية - Live IoT Monitoring" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>

<br/>

#### 3. التنبؤات الذكية بالذكاء الاصطناعي | AI Predictive Maintenance & Analytics
> خوارزميات التعلم الآلي (Random Forest & Rule Engine) للتنبؤ بالأعطال المستقبلية قبل وقوعها، وتحديد نسبة الخطورة، وتوقع العمر المتبقي للمكونات (RUL).
<div align="center">
  <img src="screenshots/التنبؤات%20الذكية.jpg" alt="التنبؤات الذكية - AI Predictions" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>

<br/>

---

### 📌 أبرز الواجهات والعمليات الإضافية | Key Operational Modules

<table>
  <tr>
    <td width="50%" align="center">
      <b>📊 مؤشرات الأداء الصناعية (KPIs & Reliability)</b><br/>
      <i>(حساب مؤشرات MTBF, MTTR, معدل التوافرية وصحة المولدات)</i><br/><br/>
      <img src="screenshots/مؤشرات%20الأداء%20KPIs.jpg" alt="مؤشرات الأداء KPIs" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>🛠️ إدارة وتكليف أوامر العمل (Work Orders)</b><br/>
      <i>(توزيع مهام الصيانة على الفنيين وتتبع مراحل التنفيذ والتكاليف)</i><br/><br/>
      <img src="screenshots/Work%20Orders%20أوامر%20العمل.jpg" alt="أوامر العمل" width="100%" style="border-radius: 6px;" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>📅 جدولة الصيانة الوقائية (PM Schedule)</b><br/>
      <i>(تقويم ذكي لجدولة دورات الفحص والصيانة وفقاً لساعات التشغيل)</i><br/><br/>
      <img src="screenshots/جدولة%20الصيانة%20الوقائية.jpg" alt="جدولة الصيانة" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>📦 مخزون قطع الغيار (Spare Parts Inventory)</b><br/>
      <i>(تتبع القطع المستهلكة، تنبيهات الحد الأدنى، ومطابقة التكلفة)</i><br/><br/>
      <img src="screenshots/Spare%20Parts%20قطع%20الغيار.jpg" alt="قطع الغيار" width="100%" style="border-radius: 6px;" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>🚨 سجل التنبيهات والإنذارات (Alerts & Alarms)</b><br/>
      <i>(سجل تدقيق كامل للإنذارات الحرجة وتأكيد استلامها وإشعار المسؤولين)</i><br/><br/>
      <img src="screenshots/سجل%20التنبيهات%20والإنذارات.jpg" alt="التنبيهات والإنذارات" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>📑 التقارير وسجل الصيانة (Reports & Logs)</b><br/>
      <i>(تقارير شهرية وإحصائيات تفصيلية للأداء وسجل الأعطال السابقة)</i><br/><br/>
      <img src="screenshots/التقارير%20الشهرية.jpg" alt="التقارير الشهرية" width="100%" style="border-radius: 6px;" />
    </td>
  </tr>
</table>

---

<a id="english"></a>
## 🇬🇧 English Documentation

### 📌 About the Project
**Smart Predictive Maintenance System for Diesel Generators (SPMSDG)** is an advanced, industrial-grade Predictive Maintenance and IoT Monitoring Web Application built using **React 18**, **FastAPI (Python)**, and **PostgreSQL**. Designed to protect critical industrial assets and ensure operational continuity, the platform leverages machine learning to anticipate hardware failures, monitor real-time sensor metrics (temperature, oil pressure, fuel level, and load), and streamline maintenance operations. It provides tailored portals for three key roles: **Admin, Supervisor/Engineer, and Technician**.

### 🌟 Features
- **🤖 Predictive AI Analytics:** Machine learning models (XGBoost & Random Forest) to predict diesel generator failures and component degradation before downtime occurs.
- **📡 Real-Time IoT Telemetry:** Live streaming and monitoring of critical sensor readings (coolant temperature, oil pressure, fuel level, RPM, and load).
- **📊 Industrial KPI Dashboards:** Real-time visual tracking of key reliability indicators including MTBF, MTTR, availability rate, and overall generator health score.
- **🚨 Smart Alert Management:** Automated multi-level alarm detection (critical, warning, normal) with instant incident acknowledgment.
- **🛠️ Work Orders & Maintenance:** Streamlined task assignment, maintenance tracking, and maintenance cost auditing.
- **📅 Preventive Schedule:** Scheduled maintenance calendar based on operating hours to ensure zero unexpected downtime.
- **📦 Spare Parts Inventory:** Efficient warehouse management to track component usage, costs, and minimum threshold alerts.
- **👥 Multi-Role Access:** Dedicated portals and permissions tailored for Admins, Supervisors/Engineers, and Field Technicians.

### ⚙️ Installation & Setup

1. **Prerequisites:**
   - Install **Python (v3.10+)**, **Node.js (v18+)**, and ensure **PostgreSQL Server** is running.
2. **Setup Backend:**
   - Open terminal in the backend directory and install dependencies:
     ```bash
     cd backend
     pip install -r requirements.txt
     uvicorn app.main:app --reload
     ```
3. **Setup Frontend:**
   - Open terminal in the frontend directory and launch the web app:
     ```bash
     cd frontend
     npm install
     npm run dev
     ```

<br>

---

<a id="arabic"></a>
## 🇾🇪 دليل الاستخدام (العربية)

### 📌 عن المشروع
**نظام ذكي للصيانة التنبؤية لمولدات الديزل (SPMSDG)** هو منصة صناعية وهندسية ذكية ومتقدمة لإدارة ومراقبة أساطيل المولدات الكهربائية والتنبؤ الاستباقي بالأعطال قبل حدوثها، تم تصميمها وتطويرها باستخدام **React 18** و **FastAPI (Python)** وقاعدة بيانات **PostgreSQL**. صُمم النظام لحماية الأصول الصناعية وضمان استمرارية التشغيل عبر مراقبة القراءات اللحظية للحساسات (درجة الحرارة، ضغط الزيت، مستوى الوقود، والأحمال الكهربائية) وتحليلها بنماذج تعلم الآلة للتنبؤ بالأعطال، مع توفير دورة عمل متكاملة لأوامر الصيانة وجدولة الفحوصات ومخزون قطع الغيار من خلال واجهات مخصصة تخدم ثلاثة أدوار رئيسية: **المدير، المهندس المشرف، والفني الميداني**.

### 🌟 المميزات
- **🤖 تحليلات التنبؤ بالذكاء الاصطناعي:** نماذج تعلم آلة متقدمة (XGBoost و Random Forest) للتنبؤ بأعطال مولدات الديزل قبل وقوعها.
- **📡 مراقبة إنترنت الأشياء اللحظية:** متابعة حية لقراءات الحساسات (الحرارة، ضغط الزيت، مستوى الوقود، سرعة الدوران، والأحمال الكهربائية).
- **📊 لوحة مؤشرات الأداء الصناعي:** إحصائيات ورسوم بيانية حية لحساب مؤشرات الموثوقية مثل (MTBF و MTTR) ومعدل صحة المولدات.
- **🚨 إدارة التنبيهات الذكية:** نظام إنذار فوري متعدد المستويات (حرج، تحذيري، طبيعي) مع إمكانية تأكيد الاستلام من الفنيين.
- **🛠️ أوامر العمل والصيانة:** متابعة شاملة لتكليف الفنيين بمهام الإصلاح، تتبع مراحل التنفيذ، وحساب تكاليف الصيانة.
- **📅 جدولة الصيانة الوقائية:** تقويم زمني لتنظيم دورات الصيانة الدورية المعتمدة على ساعات التشغيل الفعلية.
- **📦 مخزون قطع الغيار:** إدارة دقيقة لمخزون القطع، معدلات الاستهلاك، وتنبيهات فورية عند وصول الكميات للحد الأدنى.
- **👥 نظام الأدوار والصلاحيات:** واجهات وصلاحيات مخصصة لكل من مدير النظام، المهندس المشرف، وفني الصيانة الميداني.

### ⚙️ خطوات التثبيت والتشغيل

1. **المتطلبات الأساسية:**
   - تثبيت بيئة عمل **Python (v3.10+)** و **Node.js (v18+)** والتأكد من تشغيل خادم **PostgreSQL**.
2. **تجهيز خادم الباك إند (Backend):**
   - افتح موجه الأوامر في مجلد الباك إند وثبت الحزم وشغل الخادم:
     ```bash
     cd backend
     pip install -r requirements.txt
     uvicorn app.main:app --reload
     ```
3. **تشغيل الواجهة الأمامية (Frontend):**
   - افتح موجه الأوامر في مجلد الواجهة وشغل التطبيق:
     ```bash
     cd frontend
     npm install
     npm run dev
     ```

<br>

---

<div align="center">
  <p>Built by <b>Eng. Waleed Mohsen Al-Ansi</b></p>
  <p><b>برمجة وتطوير م. وليد محسن الآنسي</b></p>
  <p>📞 +967 773 157 823</p>
</div>
