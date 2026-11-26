<div align="center">
  <img src="frontend/public/logo-naba.jpg" alt="نَبَأ NABA Logo" width="240" style="border-radius: 50%; margin-bottom: 16px;" />

  # نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل
  ### NABA — Smart Predictive Maintenance System for Diesel Generators
  **منصة صناعية ذكية للمراقبة اللحظية والصيانة التنبؤية لمولدات الديزل بالذكاء الاصطناعي (`XGBoost` & `Random Forest`) وإنترنت الأشياء**

  <p>
    <a href="#screenshots">🖼️ واجهات النظام (Screenshots)</a> • <a href="#arabic">🇾🇪 الدليل العربي</a> • <a href="#english">🇬🇧 English Documentation</a>
  </p>

  [![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
  [![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
  [![XGBoost](https://img.shields.io/badge/XGBoost_%26_RF-00B8D9?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://xgboost.readthedocs.io/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![MQTT](https://img.shields.io/badge/MQTT_IoT-660066?style=for-the-badge&logo=eclipsemosquitto&logoColor=white)](https://mqtt.org/)
</div>

---

<a id="screenshots"></a>
## 🖼️ واجهات نظام نَبَأ (NABA) | System Showcase

### 🌟 الشاشات الأساسية والذكاء الاصطناعي (Core & AI Screens)

#### 1. بوابة الدخول والهوية البصرية | NABA Branded Login & Role Access
> واجهة دخول موحدة بهوية **نَبَأ (NABA)** مع دعم تعدد الأدوار والصلاحيات (`مدير النظام`، `مهندس الصيانة`، `فني الصيانة`).
<div align="center">
  <img src="screenshots/%D8%AA%D8%B3%D8%AC%D9%8A%D9%84%20%D8%A7%D9%84%D8%AF%D8%AE%D9%88%D9%84.jpg" alt="تسجيل الدخول - نَبَأ NABA" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>

<br/>

#### 2. الاختبار الحي والمحاكاة | Live AI Testing (Vertical Slice) & Auto Inventory Deduction
> إدخال قراءات الحساسات الخمسة وتشغيل التنبؤ الفوري عبر **XGBoost / Random Forest** مع التشخيص العربي وزر إصدار أمر العمل وخصم قطعة الغيار تلقائياً من المخزون.
<div align="center">
  <img src="screenshots/%D8%A7%D9%84%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1%20%D8%A7%D9%84%D8%AD%D9%8A%20%D9%88%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D9%83%D8%A7%D8%A9%20%E2%80%94%20Vertical%20Slice.jpg" alt="الاختبار الحي والمحاكاة - نَبَأ" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>

<br/>

#### 3. لوحة التحكم الرئيسية | Executive Overview Dashboard
> متابعة شاملة ولحظية لأسطول المولدات، مستوى الجاهزية التشغيلية، التنبيهات الفورية النشطة، ومؤشر صحة الأصول.
<div align="center">
  <img src="screenshots/%D9%84%D9%88%D8%AD%D8%A9%20%D8%A7%D9%84%D8%AA%D8%AD%D9%83%D9%85%20%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%B3%D9%8A%D8%A9.jpg" alt="لوحة التحكم الرئيسية - نَبَأ" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>

<br/>

#### 4. حاسبة العائد المالي وقصة الأثر | ROI & Financial Impact Calculator
> حساب الوفر السنوي الصافي، نسبة العائد على الاستثمار (`ROI`)، وفترة استرداد التكلفة مقارنة بخسائر التوقف المفاجئ لمولدات الديزل.
<div align="center">
  <img src="screenshots/%D8%AD%D8%A7%D8%B3%D8%A8%D8%A9%20%D8%A7%D9%84%D8%B9%D8%A7%D8%A6%D8%AF%20%D8%A7%D9%84%D9%85%D8%A7%D9%84%D9%8A%20%D9%88%D9%82%D8%B5%D8%A9%20%D8%A7%D9%84%D8%A3%D8%AB%D8%B1%20%E2%80%94%20ROI.jpg" alt="حاسبة العائد المالي ROI - نَبَأ" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>

<br/>

#### 5. التنبؤات الذكية والمراقبة اللحظية | AI Predictions & Live Telemetry
<div align="center">
  <img src="screenshots/%D8%A7%D9%84%D8%AA%D9%86%D8%A8%D8%A4%D8%A7%D8%AA%20%D8%A7%D9%84%D8%B0%D9%83%D9%8A%D8%A9.jpg" alt="التنبؤات الذكية - نَبَأ" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>
<br/>
<div align="center">
  <img src="screenshots/%D8%A7%D9%84%D9%85%D8%B1%D8%A7%D9%82%D8%A8%D8%A9%20%D8%A7%D9%84%D9%84%D8%AD%D8%B8%D9%8A%D8%A9.jpg" alt="المراقبة اللحظية - نَبَأ" width="100%" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
</div>

<br/>

---

### 📌 أبرز الوحدات التشغيلية والإدارية | Operational & Management Modules

<table>
  <tr>
    <td width="50%" align="center">
      <b>📊 مؤشرات الأداء الصناعية (KPIs & Reliability)</b><br/>
      <i>(حساب مؤشرات MTBF, MTTR, OEE وصحة المولدات)</i><br/><br/>
      <img src="screenshots/%D9%85%D8%A4%D8%B4%D8%B1%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A3%D8%AF%D8%A7%D8%A1%20KPIs.jpg" alt="مؤشرات الأداء KPIs" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>🛠️ إدارة أوامر العمل (Work Orders)</b><br/>
      <i>(توزيع مهام الصيانة على الفنيين وتتبع التنفيذ والتكاليف)</i><br/><br/>
      <img src="screenshots/%D8%A3%D9%88%D8%A7%D9%85%D8%B1%20%D8%A7%D9%84%D8%B9%D9%85%D9%84.jpg" alt="أوامر العمل" width="100%" style="border-radius: 6px;" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>📦 مخزون قطع الغيار (Spare Parts Inventory)</b><br/>
      <i>(خصم تلقائي مع أوامر العمل وتنبيهات الحد الأدنى)</i><br/><br/>
      <img src="screenshots/%D9%82%D8%B7%D8%B9%20%D8%A7%D9%84%D8%BA%D9%8A%D8%A7%D8%B1.jpg" alt="قطع الغيار" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>📅 جدولة الصيانة الوقائية (PM Schedule)</b><br/>
      <i>(تنظيم دورات الفحص والصيانة وفقاً لساعات التشغيل)</i><br/><br/>
      <img src="screenshots/%D8%AC%D8%AF%D9%88%D9%84%D8%A9%20%D8%A7%D9%84%D8%B5%D9%8A%D8%A7%D9%86%D8%A9%20%D8%A7%D9%84%D9%88%D9%82%D8%A7%D8%A6%D9%8A%D8%A9.jpg" alt="جدولة الصيانة الوقائية" width="100%" style="border-radius: 6px;" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>🚨 سجل التنبيهات والإنذارات (Alerts & Alarms)</b><br/>
      <i>(تنبيهات حرجة متعددة المستويات وتأكيد الاستلام)</i><br/><br/>
      <img src="screenshots/%D8%B3%D8%AC%D9%84%20%D8%A7%D9%84%D8%AA%D9%86%D8%A8%D9%8A%D9%87%D8%A7%D8%AA%20%D9%88%D8%A7%D9%84%D8%A5%D9%86%D8%B0%D8%A7%D8%B1%D8%A7%D8%AA.jpg" alt="التنبيهات والإنذارات" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>📑 التقارير الشهرية (Monthly Reports)</b><br/>
      <i>(تقارير تحليلية تفصيلية وتصدير CSV / Excel / PDF)</i><br/><br/>
      <img src="screenshots/%D8%A7%D9%84%D8%AA%D9%82%D8%A7%D8%B1%D9%8A%D8%B1%20%D8%A7%D9%84%D8%B4%D9%87%D8%B1%D9%8A%D8%A9.jpg" alt="التقارير الشهرية" width="100%" style="border-radius: 6px;" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>⚡ إدارة المولدات (Generators Fleet)</b><br/>
      <i>(بطاقات الأصول، السعة، الحالة الصحية، وساعات التشغيل)</i><br/><br/>
      <img src="screenshots/%D8%A7%D9%84%D9%85%D9%88%D9%84%D8%AF%D8%A7%D8%AA.jpg" alt="المولدات" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>🔧 سجل الصيانة (Maintenance Logs)</b><br/>
      <i>(توثيق عمليات الصيانة الدورية والتصحيحية والتكاليف)</i><br/><br/>
      <img src="screenshots/%D8%B3%D8%AC%D9%84%20%D8%A7%D9%84%D8%B5%D9%8A%D8%A7%D9%86%D8%A9.jpg" alt="سجل الصيانة" width="100%" style="border-radius: 6px;" />
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <b>⚙️ إعدادات النظام والربط الذكي (System Settings)</b><br/>
      <i>(ضبط عتبات الإنذار، حالة نموذج الذكاء الاصطناعي، وبوابات الإشعارات)</i><br/><br/>
      <img src="screenshots/%D8%A7%D9%84%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D8%A7%D8%AA.jpg" alt="الإعدادات" width="75%" style="border-radius: 6px;" />
    </td>
  </tr>
</table>

---

<a id="arabic"></a>
## 🇾🇪 دليل الاستخدام (العربية)

### 📌 عن المشروع
**نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل (`NABA`)** هو منصة صناعية وهندسية متكاملة لمراقبة مولدات الديزل والتنبؤ المبكر بالأعطال قبل وقوعها، مبنية باستخدام **React 18** و**FastAPI (Python)** و**PostgreSQL**، وتجمع بين التعلم الآلي (**XGBoost** و**Random Forest** بـ 109 خصائص هندسية مشتقة، مع محرك قواعد احتياطي `Rule-Based`) وإدارة أوامر الصيانة ومخزون قطع الغيار وحساب العائد المالي (`ROI`).

### 🌟 أبرز المميزات
- **🤖 التنبؤ الذكي بالأعطال:** نماذج `XGBoost` و`Random Forest` مدرّبة على بيانات محاكاة واقعية (6,000 عينة) مع تشخيص فوري بالعربية وتحديد السبب الجذري، مع خطة بديلة تلقائية عبر `Rule-Based`.
- **🧪 شاشة الاختبار الحي (`Vertical Slice`):** تجربة فورية لقراءات الحساسات الخمسة مع سيناريوهات جاهزة (`طبيعي / ارتفاع حرارة / هبوط زيت / حرج / خطأ تحقق`) وربط مباشر بأوامر العمل.
- **📦 خصم المخزون التلقائي:** عند إصدار أمر عمل تنبؤي، يتم خصم قطعة الغيار المناسبة تلقائياً من مخزون المستودع وتحديث الرصيد المتبقي.
- **💰 حاسبة العائد المالي (`ROI`):** احتساب الخسائر المتجنّبة والوفورات السنوية وفترة الاسترداد بمقارنة الصيانة التقليدية مع نظام «نَبَأ».
- **📡 مراقبة إنترنت الأشياء اللحظية:** استقبال بث الحساسات عبر **MQTT** و**WebSocket** ومتابعة الحرارة وضغط الزيت والوقود والاهتزاز والجهد والتيار.
- **📊 مؤشرات الاعتمادية الصناعية:** حساب مؤشرات `MTBF` و`MTTR` و`OEE` وتقارير أداء شهرية قابلة للتصدير (`PDF` / `Excel` / `CSV`).
- **👥 نظام الصلاحيات (`RBAC`):** واجهات وصلاحيات مخصصة لمدير النظام، المهندس المشرف، وفني الصيانة الميداني.

### ⚙️ خطوات التثبيت والتشغيل

1. **المتطلبات الأساسية:**
   - تثبيت **Python (v3.10+)** و**Node.js (v18+)** وتشغيل خادم **PostgreSQL**.
2. **تشغيل الخادم الخلفي (`Backend` على المنفذ `8002`):**
   ```bash
   cd backend
   pip install -r requirements.txt
   python -m app.ai.training.train_model
   uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload
   ```
3. **تشغيل الواجهة الأمامية (`Frontend`):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. **بيانات الدخول التجريبية:**
   - **مدير النظام (`Admin`):** `773157823` / `admin123`
   - **مهندس الصيانة (`Engineer`):** `773599055` / `admin123`
   - **فني الصيانة (`Technician`):** `775055370` / `admin123`

---

<a id="english"></a>
## 🇬🇧 English Documentation

### 📌 About the Project
**NABA — Smart Predictive Maintenance System for Diesel Generators** (**نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل**) is an industrial-grade Predictive Maintenance & IoT Monitoring platform built with **React 18**, **FastAPI (Python)**, and **PostgreSQL**. It leverages **XGBoost** and **Random Forest** models (109 engineered features, with automatic Rule-Based fallback) to detect early signs of generator degradation, issue Arabic root-cause diagnostics, automate work orders with spare-parts inventory deduction, and quantify financial impact via an interactive ROI calculator.

### 🌟 Key Features
- **🤖 Predictive AI Engine:** Trained `XGBoost` & `Random Forest` pipeline (`UnifiedPredictor`) with automatic `Rule-Based` fallback and Arabic root-cause diagnostics.
- **🧪 Live Vertical Slice Demo (`/ai-demo`):** Real-time 5-sensor validation & inference (`Normal`, `Overheating`, `Low Oil`, `Critical`, `Validation Error`) linked directly to work-order creation.
- **📦 Automated Inventory Deduction:** Creating a corrective work order automatically deducts the recommended spare part quantity from warehouse stock.
- **💰 ROI & Impact Calculator (`/roi`):** Interactive financial model comparing reactive breakdown losses vs. NABA predictive savings and payback period.
- **📡 Real-Time IoT Telemetry:** Live sensor streaming over **MQTT** and **WebSocket** (`coolant_temp`, `oil_pressure`, `fuel_level_pct`, `vibration_rms`, `rpm`, `current_amp`, `voltage_v`).
- **📊 Industrial KPIs:** Real-time calculation of `MTBF`, `MTTR`, `OEE`, and asset health scores.
- **👥 Role-Based Access Control:** Dedicated workflows for **Admin**, **Supervisor/Engineer**, and **Technician**.

### ⚙️ Installation & Setup

1. **Prerequisites:**
   - Install **Python (v3.10+)**, **Node.js (v18+)**, and ensure **PostgreSQL** is running.
2. **Backend Setup (`Port 8002`):**
   ```bash
   cd backend
   pip install -r requirements.txt
   python -m app.ai.training.train_model
   uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload
   ```
3. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

<div align="center">
  <p><b>نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل | NABA — Smart Predictive Maintenance System for Diesel Generators</b></p>
  <p>Built by <b>Eng. Waleed Mohsen Al-Ansi</b></p>
  <p><b>برمجة وتطوير م. وليد محسن العنسي</b></p>
  <p>📞 +967 773 157 823</p>
</div>
