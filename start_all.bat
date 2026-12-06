@echo off
echo =========================================================================
echo  MENJALANKAN SISTEM PAKAR KIDNOVA (LOGIKA FUZZY MAMDANI UAS)
echo =========================================================================
echo.

echo [1/3] Menjalankan Microservice Python Fuzzy KidNova (Port 8001)...
if exist "fuzzy-service\.venv\Scripts\python.exe" (
    start "Python KidNova Service" cmd /k "cd fuzzy-service && .venv\Scripts\python.exe main.py"
) else (
    start "Python KidNova Service" cmd /k "cd fuzzy-service && python main.py"
)

timeout /t 2 /nobreak >nul

echo [2/3] Menjalankan Backend Laravel KidNova (Port 8000)...
start "Laravel KidNova Backend" cmd /k "php artisan serve --port=8000"

timeout /t 2 /nobreak >nul

echo [3/3] Menjalankan Frontend React KidNova (Port 5173)...
start "React KidNova Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo =========================================================================
echo  SEMUA LAYANAN BERHASIL DIJALANKAN!
echo   - Frontend React  : http://localhost:5173
echo   - Backend Laravel : http://localhost:8000
echo   - Fuzzy Service   : http://localhost:8001/docs
echo =========================================================================
pause
