<div align="center">
  <h1>⚙️ Smart Predictive Maintenance System for Diesel Generators (SPMSDG) | نظام ذكي للصيانة التنبؤية لمولدات الديزل (SPMSDG)</h1>
  <p>Advanced Industrial IoT & AI-Powered Predictive Maintenance Platform | منصة صناعية ذكية متقدمة للمراقبة اللحظية والصيانة التنبؤية لمولدات الديزل بالذكاء الاصطناعي وإنترنت الأشياء</p>
  
  <p>
    <a href="#english">🇬🇧 English</a> • <a href="#arabic">🇾🇪 العربية</a>
  </p>

  ![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
  ![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
  ![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
  ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
</div>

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
