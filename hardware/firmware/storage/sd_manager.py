"""ادارة التخزين المحلي على بطاقة SD"""
import ujson, os

class SDManager:
    FILE = "/sd/pending_readings.jsonl"
    MAX_SIZE = 2 * 1024 * 1024  # 2MB

    def save(self, reading: dict):
        try:
            with open(self.FILE, "a") as f:
                f.write(ujson.dumps(reading) + "\n")
        except Exception as e:
            print("خطا SD:", e)

    def has_pending(self) -> bool:
        try:
            return os.stat(self.FILE)[6] > 0
        except:
            return False

    def get_batch(self, max_records=50) -> list:
        batch = []
        try:
            with open(self.FILE, "r") as f:
                for line in f:
                    if len(batch) >= max_records:
                        break
                    try:
                        batch.append(ujson.loads(line.strip()))
                    except:
                        pass
        except:
            pass
        return batch

    def mark_uploaded(self, count: int):
        try:
            with open(self.FILE, "r") as f:
                lines = f.readlines()
            with open(self.FILE, "w") as f:
                f.writelines(lines[count:])
        except:
            pass
