import os
import sys
import urllib.request
import zipfile
import subprocess
import time

PROJECT_DIR = r"e:\نظام الصيانة"
PG_DIR = os.path.join(PROJECT_DIR, "pgsql")
DATA_DIR = os.path.join(PG_DIR, "data")
ZIP_URL = "https://get.enterprisedb.com/postgresql/postgresql-16.4-1-windows-x64-binaries.zip"
ZIP_FILE = os.path.join(PROJECT_DIR, "postgresql.zip")

def download_progress(count, block_size, total_size):
    if total_size > 0:
        percent = int(count * block_size * 100 / total_size)
        if percent % 10 == 0:
            sys.stdout.write(f"\rDownloading PostgreSQL... {percent}%")
            sys.stdout.flush()

try:
    print("=======================================")
    print("  إعداد PostgreSQL كنسخة محمولة للمشروع")
    print("=======================================")

    if not os.path.exists(PG_DIR):
        print("\n1. Downloading PostgreSQL 16 binaries (~350MB)...")
        if not os.path.exists(ZIP_FILE):
            urllib.request.urlretrieve(ZIP_URL, ZIP_FILE, reporthook=download_progress)
            print("\nDownload complete.")
        else:
            print("Zip file already exists.")

        print("\n2. Extracting ZIP to project folder...")
        with zipfile.ZipFile(ZIP_FILE, 'r') as zip_ref:
            zip_ref.extractall(PROJECT_DIR)
        
        # Zip creates 'pgsql' folder inside e:\نظام الصيانة automatically
    else:
        print("\nPostgreSQL binaries already exist.")

    if not os.path.exists(DATA_DIR):
        print("\n3. Initializing Database (initdb)...")
        initdb_exe = os.path.join(PG_DIR, "bin", "initdb.exe")
        pw_file = os.path.join(PROJECT_DIR, "pg_pw.txt")
        with open(pw_file, "w") as f:
            f.write("lwma773157823")

        subprocess.run([initdb_exe, "-D", DATA_DIR, "-U", "postgres", "--pwfile", pw_file, "-E", "UTF8", "--auth=md5"], check=True)
        os.remove(pw_file)

        print("\n4. Starting PostgreSQL server temporarily...")
        pg_ctl = os.path.join(PG_DIR, "bin", "pg_ctl.exe")
        subprocess.run([pg_ctl, "-D", DATA_DIR, "-l", os.path.join(PG_DIR, "logfile.log"), "start"], check=True)
        time.sleep(4)

        print("\n5. Creating 'ppmis' database...")
        createdb = os.path.join(PG_DIR, "bin", "createdb.exe")
        subprocess.run([createdb, "-U", "postgres", "ppmis"], check=True)

        print("\n6. Stopping PostgreSQL server...")
        subprocess.run([pg_ctl, "-D", DATA_DIR, "stop"], check=True)
    else:
        print("\nDatabase data directory already initialized.")

    if os.path.exists(ZIP_FILE):
        print("\n7. Cleaning up zip file...")
        try:
            os.remove(ZIP_FILE)
        except Exception as e:
            print(f"Could not remove zip file (it's okay): {e}")

    print("\n[SUCCESS] PostgreSQL setup completed successfully!")

except Exception as e:
    print(f"\n[ERROR] Setup failed: {e}")
