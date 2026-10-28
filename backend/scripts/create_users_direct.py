"""إنشاء المستخدمين مباشرة عبر SQLite + bcrypt"""
import sqlite3
import bcrypt
import uuid
import os
import sys
import glob

# البحث عن ملف قاعدة البيانات
search_paths = [
    os.path.join(os.path.dirname(__file__), "..", "*.db"),
    os.path.join(os.path.dirname(__file__), "..", "app", "*.db"),
    os.path.join(os.path.dirname(__file__), "..", "data", "*.db"),
]

db_path = None
for pattern in search_paths:
    matches = glob.glob(pattern)
    if matches:
        db_path = matches[0]
        break

if not db_path:
    # حاول مسارات ثابتة
    for p in [
        os.path.join(os.path.dirname(__file__), "..", "spmsdg.db"),
        os.path.join(os.path.dirname(__file__), "..", "app.db"),
        os.path.join(os.path.dirname(__file__), "..", "database.db"),
    ]:
        if os.path.exists(p):
            db_path = p
            break

if not db_path:
    print("ERROR: لم يتم العثور على ملف قاعدة البيانات!")
    print("الملفات .db الموجودة:")
    for root, dirs, files in os.walk(os.path.join(os.path.dirname(__file__), "..")):
        for f in files:
            if f.endswith(".db"):
                print(" ", os.path.join(root, f))
    sys.exit(1)

print(f"[DB] {db_path}")

USERS = [
    {
        "name":     "مدير النظام",
        "phone":    "773157823",
        "password": "lwma773157823",
        "role":     "admin",
        "whatsapp": "773157823",
    },
    {
        "name":     "مهندس الصيانة",
        "phone":    "773599055",
        "password": "lwma773157823",
        "role":     "supervisor",
        "whatsapp": "773599055",
    },
]

conn = sqlite3.connect(db_path)
cur = conn.cursor()

for u in USERS:
    hashed = bcrypt.hashpw(u["password"].encode(), bcrypt.gensalt()).decode()
    user_id = str(uuid.uuid4())

    # حذف المستخدم القديم إن وجد
    cur.execute("DELETE FROM users WHERE phone = ?", (u["phone"],))
    deleted = cur.rowcount
    if deleted:
        print(f"[DELETE] removed old user {u['phone']}")

    # إدراج المستخدم الجديد
    cur.execute("""
        INSERT INTO users
            (user_id, name, phone, email, password_hash, role, whatsapp_number,
             subscription_plan, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'premium', 1, datetime('now'))
    """, (
        user_id,
        u["name"],
        u["phone"],
        f"{u['phone']}@spmsdg.local",
        hashed,
        u["role"],
        u["whatsapp"],
    ))
    print(f"[OK] created: {u['name']} / phone: {u['phone']} / role: {u['role']}")

conn.commit()
conn.close()

print("")
print("=" * 50)
print("  تم إنشاء المستخدمين بنجاح!")
print("=" * 50)
for u in USERS:
    print(f"  {u['name']}: {u['phone']} / كلمة المرور: {u['password']}")
print("=" * 50)
