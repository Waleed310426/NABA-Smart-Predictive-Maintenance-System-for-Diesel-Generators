"""
╔══════════════════════════════════════════════════════════════════════════╗
║          نَبَأ — NABA | تدريب وتقييم نماذج الذكاء الاصطناعي             ║
║  مقارنة Random Forest و XGBoost على بيانات محاكاة واقعية مع ضوضاء حساسات ║
║  الفئات: 0 (طبيعي/آمن) · 1 (تحذير مبكر) · 2 (حرج/خطر فوري)             ║
╚══════════════════════════════════════════════════════════════════════════╝
تشغيل من مجلد backend:
    python -m app.ai.training.train_model
"""
import sys
import json
import numpy as np
import random
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).parent.parent.parent.parent  # backend/
sys.path.insert(0, str(ROOT))

MODELS_DIR = Path(__file__).parent.parent / "saved_models"
MODELS_DIR.mkdir(exist_ok=True)

from app.ai.models.feature_engineering import feature_engineer

# بذور ثابتة لقابلية التكرار
random.seed(42)
np.random.seed(42)

# أنماط التشغيل الواقعية مع تداخل حدودي وقياس ضوضائي للوصول لدقة واقعية (94%-98%)
FAULT_PROFILES = [
    # الفئة 0: طبيعي / آمن
    ("normal", 0, {
        "coolant_temp": (80, 6.0), "oil_pressure": (4.0, 0.45),
        "fuel_level_pct": (65, 18.0), "vibration_rms": (1.05, 0.40),
        "current_amp": (250, 55.0), "voltage_v": (230, 6.0),
        "frequency_hz": (50.0, 0.18), "rpm": (1500, 18.0),
        "oil_temp": (78, 6.5), "running_hours": (1600, 900.0),
    }),
    # الفئة 1: تحذير مبكر — ارتفاع حرارة تدريجي
    ("warn_overheat", 1, {
        "coolant_temp": (96, 5.0), "oil_pressure": (3.2, 0.45),
        "fuel_level_pct": (52, 16.0), "vibration_rms": (2.1, 0.45),
        "current_amp": (365, 45.0), "voltage_v": (222, 6.5),
        "frequency_hz": (49.7, 0.25), "rpm": (1525, 22.0),
        "oil_temp": (95, 6.0), "running_hours": (3200, 1200.0),
    }),
    # الفئة 1: تحذير مبكر — هبوط ضغط زيت أو اهتزاز
    ("warn_low_oil", 1, {
        "coolant_temp": (87, 5.5), "oil_pressure": (1.85, 0.35),
        "fuel_level_pct": (55, 15.0), "vibration_rms": (2.65, 0.50),
        "current_amp": (275, 50.0), "voltage_v": (225, 6.0),
        "frequency_hz": (49.85, 0.22), "rpm": (1485, 22.0),
        "oil_temp": (92, 6.5), "running_hours": (3500, 1300.0),
    }),
    # الفئة 2: حرج — ارتفاع حرارة شديد / فشل تبريد
    ("crit_overheat", 2, {
        "coolant_temp": (111, 5.5), "oil_pressure": (2.4, 0.55),
        "fuel_level_pct": (38, 16.0), "vibration_rms": (3.2, 0.65),
        "current_amp": (435, 55.0), "voltage_v": (214, 7.0),
        "frequency_hz": (49.2, 0.35), "rpm": (1550, 30.0),
        "oil_temp": (112, 7.0), "running_hours": (5200, 1800.0),
    }),
    # الفئة 2: حرج — هبوط زيت شديد / أعطال متعددة
    ("crit_multi", 2, {
        "coolant_temp": (106, 7.5), "oil_pressure": (1.15, 0.35),
        "fuel_level_pct": (18, 9.0), "vibration_rms": (4.1, 0.70),
        "current_amp": (475, 60.0), "voltage_v": (208, 7.5),
        "frequency_hz": (48.9, 0.40), "rpm": (1425, 35.0),
        "oil_temp": (114, 8.0), "running_hours": (6500, 2200.0),
    }),
]


def _sample_reading(profile: dict, running_hours: float) -> dict:
    def g(key, lo, hi):
        mu, sd = profile[key]
        return round(float(np.clip(np.random.normal(mu, sd), lo, hi)), 2)

    vib = g("vibration_rms", 0.1, 8.0)
    return {
        "coolant_temp":   g("coolant_temp", 45, 130),
        "oil_pressure":   g("oil_pressure", 0.3, 6.5),
        "fuel_level_pct": g("fuel_level_pct", 2, 99),
        "vibration_rms":  vib,
        "current_amp":    g("current_amp", 50, 650),
        "voltage_v":      g("voltage_v", 170, 260),
        "frequency_hz":   g("frequency_hz", 46.0, 54.0),
        "rpm":            g("rpm", 1100, 1800),
        "oil_temp":       g("oil_temp", 45, 138),
        "running_hours":  max(10.0, round(running_hours, 1)),
        "vibration_x":    round(vib * random.uniform(0.45, 0.75), 2),
        "vibration_y":    round(vib * random.uniform(0.40, 0.65), 2),
        "vibration_z":    round(vib * random.uniform(0.30, 0.55), 2),
    }


def generate_dataset(samples_per_class: int = 2000) -> tuple:
    """توليد بيانات متوازنة للثلاث فئات (0: آمن, 1: تحذير, 2: خطر حرج)"""
    X, y = [], []
    feature_names = feature_engineer.get_feature_names()

    counts_by_profile = {
        0: samples_per_class,
        1: samples_per_class // 2,
        2: samples_per_class // 2,
    }

    for _, label, profile in FAULT_PROFILES:
        n = counts_by_profile[label]
        mu_rh, sd_rh = profile["running_hours"]
        for _ in range(n):
            rh = max(50.0, float(np.random.normal(mu_rh, sd_rh)))
            use_history = random.random() > 0.25  # 75% بسلسلة زمنية و25% قراءة منفردة لمطابقة /analyze
            main_r = _sample_reading(profile, rh)
            readings = [main_r]
            if use_history:
                for step in range(1, 10):
                    readings.append(_sample_reading(profile, max(10.0, rh - step * 0.01)))

            feat_dict = feature_engineer.extract(readings)
            vec = [float(feat_dict.get(fn, 0.0)) for fn in feature_names]
            X.append(vec)
            y.append(label)

    return np.array(X, dtype=np.float32), np.array(y, dtype=np.int32), feature_names


def train_and_save(samples_per_class: int = 2000):
    print("\n" + "=" * 64)
    print("  نَبَأ NABA — تدريب ومقارنة نماذج الذكاء الاصطناعي")
    print("=" * 64)

    from sklearn.model_selection import train_test_split, cross_val_score
    from sklearn.preprocessing import StandardScaler
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.metrics import classification_report, accuracy_score, f1_score, confusion_matrix
    import joblib

    print(f"\n[1/5] توليد {samples_per_class * 3} عينة واقعية (مع ضوضاء حساسات وتداخل حدودي)...")
    X, y, feature_names = generate_dataset(samples_per_class)
    print(f"      المصفوفة: X={X.shape}, y={y.shape}")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"[2/5] التقسيم: تدريب={len(X_train)} | اختبار={len(X_test)}")

    scaler = StandardScaler()
    X_train_sc = scaler.fit_transform(X_train)
    X_test_sc = scaler.transform(X_test)

    # ── تدريب Random Forest ──
    print("\n[3/5] تدريب Random Forest وتقييمه...")
    rf_model = RandomForestClassifier(
        n_estimators=250,
        max_depth=14,
        min_samples_split=6,
        min_samples_leaf=3,
        max_features="sqrt",
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )
    rf_model.fit(X_train_sc, y_train)
    rf_pred = rf_model.predict(X_test_sc)
    rf_acc = float(accuracy_score(y_test, rf_pred))
    rf_f1 = float(f1_score(y_test, rf_pred, average="weighted"))
    rf_cv = cross_val_score(rf_model, X_train_sc, y_train, cv=5, scoring="f1_weighted", n_jobs=-1)

    comparison = {
        "random_forest": {
            "test_accuracy": round(rf_acc, 4),
            "test_f1": round(rf_f1, 4),
            "cv_f1_mean": round(float(rf_cv.mean()), 4),
            "cv_f1_std": round(float(rf_cv.std()), 4),
        }
    }
    print(f"      Random Forest -> Accuracy: {rf_acc:.2%} | CV F1: {rf_cv.mean():.4f} ± {rf_cv.std():.4f}")

    best_name = "random_forest"
    best_model = rf_model
    best_acc = rf_acc
    best_cv = rf_cv
    best_pred = rf_pred

    # ── تدريب XGBoost للمقارنة ──
    try:
        from xgboost import XGBClassifier
        print("\n      تدريب XGBoost للمقارنة...")
        xgb_model = XGBClassifier(
            n_estimators=220,
            max_depth=6,
            learning_rate=0.08,
            subsample=0.85,
            colsample_bytree=0.85,
            eval_metric="mlogloss",
            random_state=42,
            n_jobs=-1,
        )
        xgb_model.fit(X_train_sc, y_train)
        xgb_pred = xgb_model.predict(X_test_sc)
        xgb_acc = float(accuracy_score(y_test, xgb_pred))
        xgb_f1 = float(f1_score(y_test, xgb_pred, average="weighted"))
        xgb_cv = cross_val_score(xgb_model, X_train_sc, y_train, cv=5, scoring="f1_weighted", n_jobs=-1)
        comparison["xgboost"] = {
            "test_accuracy": round(xgb_acc, 4),
            "test_f1": round(xgb_f1, 4),
            "cv_f1_mean": round(float(xgb_cv.mean()), 4),
            "cv_f1_std": round(float(xgb_cv.std()), 4),
        }
        print(f"      XGBoost       -> Accuracy: {xgb_acc:.2%} | CV F1: {xgb_cv.mean():.4f} ± {xgb_cv.std():.4f}")

        if xgb_cv.mean() >= rf_cv.mean():
            best_name = "xgboost"
            best_model = xgb_model
            best_acc = xgb_acc
            best_cv = xgb_cv
            best_pred = xgb_pred
    except ImportError:
        print("      ⚠ XGBoost غير مثبّت — اعتماد Random Forest")

    print(f"\n[4/5] النموذج المختار للأداء الأعلى: {best_name.upper()}")
    print(f"      Test Accuracy: {best_acc:.2%} | CV F1: {best_cv.mean():.4f} ± {best_cv.std():.4f}")
    print("\n" + classification_report(y_test, best_pred, target_names=["آمن (0)", "تحذير (1)", "حرج (2)"]))
    print("مصفوفة الارتباك (Confusion Matrix):")
    print(confusion_matrix(y_test, best_pred))

    if best_acc < 0.90:
        raise RuntimeError(f"Model accuracy {best_acc:.2%} is below the required 90% threshold!")

    print("\n[5/5] حفظ النموذج وملف التعريف...")
    joblib.dump(best_model, MODELS_DIR / "random_forest.pkl")
    joblib.dump(scaler, MODELS_DIR / "scaler.pkl")

    meta = {
        "version":        "naba_ml_v2.0",
        "model_type":     best_name,
        "feature_names":  feature_names,
        "n_features":     len(feature_names),
        "n_samples":      int(len(X)),
        "n_classes":      3,
        "class_names":    ["normal", "warning", "critical"],
        "test_accuracy":  round(best_acc, 4),
        "cv_f1_mean":     round(float(best_cv.mean()), 4),
        "cv_f1_std":      round(float(best_cv.std()), 4),
        "comparison":     comparison,
        "trained_at":     datetime.now().isoformat(),
        "trained_by":     "NABA Training Script v2.0",
    }
    (MODELS_DIR / "rf_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n  ✅ تم الحفظ بنجاح — النموذج النشط: {best_name} ({best_acc:.2%})")
    print("=" * 64 + "\n")
    return meta


if __name__ == "__main__":
    train_and_save()
