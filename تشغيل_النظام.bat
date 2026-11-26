@echo off
title NABA - Smart Predictive Maintenance System for Diesel Generators

echo =======================================================
echo   NABA - Smart Predictive Maintenance System (Diesel)
echo =======================================================
echo.

REM Get short path
for /f "delims=" %%i in ('powershell -Command "(New-Object -ComObject Scripting.FileSystemObject).GetFolder('%~dp0').ShortPath"') do set PG_SHORT=%%i
set PG_BIN=%PG_SHORT%\pgsql\bin
set PG_DATA=%PG_SHORT%\pgsql\data
set PG_LOG=%PG_SHORT%\pgsql\logfile.log

echo [1/5] Checking PostgreSQL...
if not exist "%PG_BIN%\postgres.exe" (
    echo [ERROR] PostgreSQL not found!
    echo Please run setup_postgres.py first.
    pause
    exit /b 1
)

"%PG_BIN%\pg_ctl.exe" -D "%PG_DATA%" status >nul 2>&1
if errorlevel 1 (
    for /f "tokens=*" %%a in ('powershell -NoProfile -Command "$postgresPath = ((New-Object -ComObject Scripting.FileSystemObject).GetFile('%PG_BIN%\postgres.exe').ShortPath).Replace('\','/').ToLower(); Get-CimInstance Win32_Process -Filter \"Name = 'postgres.exe'\" ^| Where-Object { $_.CommandLine.ToLower() -like ('*' + $postgresPath + '*') } ^| Select-Object -ExpandProperty ProcessId"') do taskkill /PID %%a /F >nul 2>&1
)

netstat -ano | findstr ":5432 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 (
    echo [2/5] Starting PostgreSQL server...
    start "" /B "%PG_BIN%\pg_ctl.exe" -D "%PG_DATA%" -l "%PG_LOG%" start
    timeout /t 4 /nobreak >nul
) else (
    echo [2/5] PostgreSQL already running.
)

"%PG_BIN%\pg_isready.exe" -h 127.0.0.1 -p 5432 -U postgres >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Cannot connect to PostgreSQL. Check the PostgreSQL log and try again.
    pause
    exit /b 1
)

echo [3/5] Stopping any previous backend...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":8002 " ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)
timeout /t 1 /nobreak >nul

cd /d "%~dp0backend"
if not exist "venv\Scripts\activate.bat" (
    echo [ERROR] Python virtual environment not found.
    echo Please run: python -m venv venv ^&^& venv\Scripts\activate ^&^& pip install -r requirements.txt
    pause
    exit /b 1
)

echo [4/5] Starting Backend Server (port 8002)...
start "SPMSDG_Backend" /MIN cmd /c "call venv\Scripts\activate.bat && uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload"

echo [WAIT] Waiting for backend...
:wait_backend
timeout /t 2 /nobreak >nul
curl -s -o nul -w "%%{http_code}" http://localhost:8002/health 2>nul | findstr "200" >nul
if errorlevel 1 goto wait_backend
echo [OK] Backend is ready!

echo [5/5] Starting Frontend...
cd /d "%~dp0frontend"
start "SPMSDG_Frontend" /MIN cmd /c "npm run dev"

timeout /t 4 /nobreak >nul
start http://localhost:5173/login

echo.
echo =======================================================
echo  [OK] System started successfully!
echo.
echo  Accounts:
echo  - Admin (Waleed) : 773157823  / admin123
echo  - Eng (Farooq)   : 773599055  / admin123
echo  - Tech (Hamza)   : 775055370  / admin123
echo.
echo  Backend : http://localhost:8002/api/docs
echo  Frontend: http://localhost:5173
echo.
echo =======================================================
echo.
echo  [Type q and press Enter to stop all services]
:wait_exit
set /p user_input="> "
if /i not "%user_input%"=="q" goto wait_exit

echo Stopping services...
taskkill /FI "WINDOWTITLE eq SPMSDG_Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SPMSDG_Frontend*" /F >nul 2>&1
"%PG_BIN%\pg_ctl.exe" -D "%PG_DATA%" -m fast stop >nul 2>&1
echo Done.
