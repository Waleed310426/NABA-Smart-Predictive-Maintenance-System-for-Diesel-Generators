<div align="center">
  <img src="frontend/public/logo-naba.jpg" alt="نَبَأ NABA Logo" width="240" style="border-radius: 50%; margin-bottom: 16px;" />

  # نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل
  ### NABA — Smart Predictive Maintenance System for Diesel Generators
  **منصة صناعية ذكية للمراقبة اللحظية والصيانة التنبؤية لمولدات الديزل بالذكاء الاصطناعي (`XGBoost` & `Random Forest`) وإنترنت الأشياء (محاكاة / Simulated)**

  <p>
    <a href="https://naba-9g56.onrender.com">
      <img src="https://img.shields.io/badge/🚀_Live_Demo-naba--9g56.onrender.com-00B8D9?style=for-the-badge" alt="Live Demo - NABA" />
    </a>
  </p>

  <p>
    🔗 <b>رابط النظام الحي (Live Demo):</b> <a href="https://naba-9g56.onrender.com">https://naba-9g56.onrender.com</a>
  </p>

  <p>
    <a href="#ai-usage">🤖 أين وكيف استُخدم الذكاء الاصطناعي</a> • <a href="#screenshots">🖼️ واجهات النظام (Screenshots)</a> • <a href="#arabic">🇾🇪 الدليل العربي</a> • <a href="#english">🇬🇧 English Documentation</a>
  </p>

  [![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
  [![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
  [![XGBoost](https://img.shields.io/badge/XGBoost_%26_RF-00B8D9?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://xgboost.readthedocs.io/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![MQTT Simulated](https://img.shields.io/badge/MQTT_IoT_(Simulated)-660066?style=for-the-badge&logo=eclipsemosquitto&logoColor=white)](https://mqtt.org/)
</div>

---

<a id="ai-usage"></a>
## 🤖 أين وكيف استُخدم الذكاء الاصطناعي | Where & How AI is Used

يعتمد نظام **نَبَأ (NABA)** على معمارية تنبؤ هجينة تجمع بين التعلم الآلي وقواعد الخبرة الهندسية لتحقيق **دقة 95%+** مع استجابة فورية آمنة ضد الأعطال:

| المكوّن والملف الفعلي | الدور التقني وآلية العمل |
|---|---|
| **`backend/app/ai/models/random_forest.py`** | نموذج التعلم الآلي (`XGBoost` / `Random Forest`) المدرّب على **109 ميزة هندسية مشتقة** عبر 6,000 عينة تشغيل واقعية (`train_model.py`)، مع **قاعدة تمييز واضحة (Disambiguation Rule)** لمنع الخلط بين «ارتفاع الحرارة» و«نقص ضغط الزيت» عند تزامن الحمل العالي (`> 92%`) مع ارتفاع درجة الحرارة، إضافة إلى مساعد تشخيص وتفسير عربي للأسباب والتوصيات. |
| **`backend/app/ai/inference/predictor.py`** | المحرك الموحد (`UnifiedPredictor`) الذي يدير التنبؤ الحي بآلية **البديل الفوري (Fail-Safe)**: يفرض مهلة قصوى قدرها **3 ثوانٍ** لاستجابة نموذج الذكاء الاصطناعي، وإذا تأخر النموذج أو تعذّر الوصول إليه يتحول تلقائياً إلى قواعد العتبات الثابتة مع إرجاع تنبيه واضح وخيار إعادة المحاولة (`Retry`). |
| **`backend/app/ai/models/rule_based.py`** | محرك قواعد العتبات الثابتة (`RuleBasedPredictor`) الذي يشكّل خط الدفاع الأول والبديل الفوري (`< 5ms`) مع تطبيق نفس قاعدة التمييز الحراري للحمل المرتفع (`> 92%`) وإصدار التشخيص العربي وقطعة الغيار المطلوبة. |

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
> إدخال قراءات الحساسات الخمسة مع تلميحات النطاق الطبيعي، وتشغيل التنبؤ الفوري عبر **XGBoost / Random Forest** (مع البديل الفوري `Fail-Safe` خلال 3 ثوانٍ)، وعرض التشخيص العربي مع زر بارز لإصدار أمر العمل، وتنبيهات نقص/نفاد المخزون، وخصم قطعة الغيار تلقائياً.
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

#### 5. التنبؤات الذكية والمراقبة اللحظية (محاكاة / Simulated) | AI Predictions & Simulated Telemetry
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
      <b>📊 مؤشرات الأداء الصناعية (KPIs &amp; Reliability)</b><br/>
      <i>(تحديث تلقائي لمؤشرات MTBF, MTTR, OEE عند إغلاق أوامر العمل)</i><br/><br/>
      <img src="screenshots/%D9%85%D8%A4%D8%B4%D8%B1%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A3%D8%AF%D8%A7%D8%A1%20KPIs.jpg" alt="مؤشرات الأداء KPIs" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>🛠️ إدارة أوامر العمل (Work Orders)</b><br/>
      <i>(إصدار وإغلاق أوامر الصيانة مع خصم القطع وتحديث الموثوقية)</i><br/><br/>
      <img src="screenshots/%D8%A3%D9%88%D8%A7%D9%85%D8%B1%20%D8%A7%D9%84%D8%B9%D9%85%D9%84.jpg" alt="أوامر العمل" width="100%" style="border-radius: 6px;" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>📦 مخزون قطع الغيار (Spare Parts Inventory)</b><br/>
      <i>(خصم تلقائي عند الإصدار/الإغلاق وتنبيهات نقص أو نفاد المخزون)</i><br/><br/>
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
      <b>🚨 سجل التنبيهات والإنذارات (Alerts &amp; Alarms)</b><br/>
      <i>(تنبيهات حرجة متعددة المستويات وتأكيد الاستلام)</i><br/><br/>
      <img src="screenshots/%D8%B3%D8%AC%D9%84%20%D8%A7%D9%84%D8%AA%D9%86%D8%A8%D9%8A%D9%87%D8%A7%D8%AA%20%D9%88%D8%A7%D9%84%D8%A5%D9%86%D8%B0%D8%A7%D8%B1%D8%A7%D8%AA.jpg" alt="التنبيهات والإنذارات" width="100%" style="border-radius: 6px;" />
    </td>
    <td width="50%" align="center">
      <b>📑 التقارير الشهرية (Monthly Reports)</b><br/>
      <i>(تقارير تحليلية وتصدير CSV / Excel / PDF باللغة العربية RTL)</i><br/><br/>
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
**نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل (`NABA`)** هو منصة صناعية وهندسية متكاملة لمراقبة مولدات الديزل عبر قراءات المحاكاة وإنترنت الأشياء **(محاكاة / Simulated)** والتنبؤ المبكر بالأعطال قبل وقوعها، مبنية باستخدام **React 18** و**FastAPI (Python)** و**PostgreSQL**، وتجمع بين التعلم الآلي (**XGBoost** و**Random Forest** بـ 109 خصائص هندسية مشتقة بدقة 95%+، مع محرك بديل فوري `Fail-Safe` خلال 3 ثوانٍ) وإدارة أوامر الصيانة ومخزون قطع الغيار وحساب العائد المالي (`ROI`).

### 🌟 أبرز المميزات
- **🤖 التنبؤ الذكي وقاعدة التمييز (`Disambiguation` + `Fail-Safe`):** نماذج `XGBoost` و`Random Forest` في `random_forest.py` و`predictor.py` بدقة **95%+** مع قاعدة التمييز عند الحمل العالي (`> 92%`) لمنع الخلط بين ارتفاع الحرارة ونقص ضغط الزيت، وبديل فوري خلال **3 ثوانٍ** عبر `rule_based.py` مع تنبيه واضح وزر إعادة المحاولة (`Retry`).
- **🧪 شاشة الاختبار الحي (`Vertical Slice`):** تجربة فورية لقراءات الحساسات الخمسة مع تلميحات النطاق الطبيعي، سيناريوهات جاهزة (`طبيعي / ارتفاع حرارة وحمل / هبوط زيت / حرج / خطأ تحقق`)، زر بارز لإصدار أمر العمل، ورسالة انتظار واضحة لاستيقاظ خادم Render.
- **📦 خصم المخزون التلقائي وتنبيهات النقص:** عند إصدار أو إغلاق أمر العمل يتم خصم الكمية المستخدمة تلقائياً من قاعدة البيانات مع عرض تنبيه بصري واضح عند نقص أو نفاد القطعة.
- **📊 مؤشرات الموثوقية (`MTBF` و`MTTR`):** حساب وتحديث فوري لمؤشرات `MTBF` و`MTTR` و`OEE` فور إغلاق أوامر العمل، مع دعم تصدير تقارير عربية (`PDF` / `Excel` / `CSV`).
- **💰 حاسبة العائد المالي (`ROI`):** احتساب الخسائر المتجنّبة والوفورات السنوية وفترة الاسترداد بمقارنة الصيانة التقليدية مع نظام «نَبَأ».
- **📡 مراقبة إنترنت الأشياء اللحظية (محاكاة / Simulated):** استقبال وبث قراءات المحاكاة عبر **MQTT (محاكاة / Simulated)** و**WebSocket** لمتابعة الحرارة وضغط الزيت والوقود وسرعة الدوران ونسبة الحمل.
- **👥 نظام الصلاحيات (`RBAC`) وبوابة المطور:** واجهات مخصصة لمدير النظام والمهندس والفني، بالإضافة إلى صفحة **«نبذة عن المبرمج»** (`/developer`).

### ⚙️ خطوات التثبيت والتشغيل

1. **التجربة السحابية المباشرة:** افتح [https://naba-9g56.onrender.com](https://naba-9g56.onrender.com).
2. **التشغيل المحلي — المتطلبات الأساسية:**
   - تثبيت **Python (v3.10+)** و**Node.js (v18+)** وتشغيل خادم **PostgreSQL**.
3. **تشغيل الخادم الخلفي (`Backend` على المنفذ `8002`):**
   ```bash
   cd backend
   pip install -r requirements.txt
   python -m app.ai.training.train_model
   uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload
   ```
4. **تشغيل الواجهة الأمامية (`Frontend`):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. **بيانات الدخول التجريبية:**
   - **مدير النظام (`Admin`):** `773157823` / `admin123`
   - **مهندس الصيانة (`Engineer`):** `773599055` / `admin123`
   - **فني الصيانة (`Technician`):** `775055370` / `admin123`

---

<a id="english"></a>
## 🇬🇧 English Documentation

### 📌 About the Project
**NABA — Smart Predictive Maintenance System for Diesel Generators** (**نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل**) is an industrial-grade Predictive Maintenance & IoT Monitoring **(Simulated)** platform built with **React 18**, **FastAPI (Python)**, and **PostgreSQL**. It combines **XGBoost** and **Random Forest** models (`random_forest.py`, 109 engineered features, 95%+ accuracy) with a high-load thermal disambiguation rule (`> 92%` load), a 3-second fail-safe rule engine (`predictor.py` & `rule_based.py`), Arabic diagnostics, automated spare-parts inventory deduction on work-order creation/closure, real-time `MTBF`/`MTTR` updates, Arabic PDF reporting, and an interactive ROI calculator.

### 🌟 Key Features
- **🤖 Hybrid AI Engine & Fail-Safe:** `XGBoost` & `Random Forest` (`95%+` accuracy) with high-load (`> 92%`) overheating vs. low-oil disambiguation and automatic 3-second `Rule-Based` fail-safe with Retry support.
- **🧪 Live Vertical Slice Demo (`/ai-demo`):** Real-time 5-sensor validation with normal-range hints, preset fault/validation scenarios, prominent Work Order button, stock shortage/out-of-stock visual banners, and Render cold-start loading indicator.
- **📦 Automated Inventory Deduction & KPIs:** Automatic spare-part deduction on work-order creation and completion, triggering immediate `MTBF` and `MTTR` updates.
- **📑 Arabic PDF & Data Reports (`/reports`):** RTL Arabic print-ready PDF export alongside `CSV` and `Excel`.
- **💰 ROI & Impact Calculator (`/roi`):** Interactive financial model comparing reactive breakdown losses vs. NABA predictive savings and payback period.
- **📡 Real-Time IoT Telemetry (Simulated / MQTT):** Simulated sensor streaming over **MQTT (Simulated)** and **WebSocket** (`coolant_temp`, `oil_pressure`, `fuel_level_pct`, `rpm`, `load_pct`, `vibration_rms`).
- **👥 Role-Based Access Control:** Dedicated workflows for **Admin**, **Supervisor/Engineer**, and **Technician**.

### ⚙️ Installation & Setup

1. **Live Cloud Demo:** [https://naba-9g56.onrender.com](https://naba-9g56.onrender.com)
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
  <p>🏆 مشروع مشارك في <b>هاكاثون شراع 2026 (SHIRAA 2026)</b></p>
  <p>🚀 تنفيذ <b>فريق بيان (Team Byan)</b>: <b>وليد، محمد، سالم، ماهر، عبدالواسع</b></p>
  <p>🌐 <a href="https://naba-9g56.onrender.com">Live Demo</a> • 💼 <a href="https://waleed-al-ansi-cv.netlify.app/">Developer CV</a> • 📞 +967 773 157 823</p>
</div>
