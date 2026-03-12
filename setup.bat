@echo off
chcp 65001 >nul
title GFCF Monitor - Setup Database & Start
echo.
echo ============================================
echo   GFCF Edukasi ^& Monitor - Setup Otomatis
echo ============================================
echo.

:: Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js belum terinstall!
    echo Download di: https://nodejs.org/
    echo.
    pause
    exit /b 1
)
echo [OK] Node.js terdeteksi: 
node -v

:: Check if MySQL/MariaDB is running on port 3306
echo.
echo [INFO] Mengecek MySQL/MariaDB di port 3306...
netstat -an | findstr ":3306" | findstr "LISTENING" >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] MySQL/MariaDB belum berjalan!
    echo Pastikan XAMPP sudah nyala dan MySQL sudah di-Start.
    echo.
    pause
    exit /b 1
)
echo [OK] MySQL/MariaDB berjalan di port 3306

:: Copy .env if not exists
echo.
if not exist "backend\.env" (
    echo [INFO] Membuat file backend\.env dari .env.example...
    copy "backend\.env.example" "backend\.env" >nul
    echo [OK] File .env berhasil dibuat
) else (
    echo [OK] File backend\.env sudah ada
)

:: Install frontend dependencies
echo.
echo [INFO] Install dependensi frontend...
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Gagal install dependensi frontend!
    pause
    exit /b 1
)
echo [OK] Dependensi frontend berhasil di-install

:: Install backend dependencies
echo.
echo [INFO] Install dependensi backend...
cd backend
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Gagal install dependensi backend!
    pause
    exit /b 1
)
echo [OK] Dependensi backend berhasil di-install

:: Run database migration
echo.
echo [INFO] Menjalankan migrasi database...
echo        (Membuat database, tabel, dan akun admin default)
node src/migrate.js
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Migrasi database gagal!
    echo Pastikan XAMPP MySQL sudah running.
    pause
    exit /b 1
)
echo [OK] Database berhasil di-setup!

cd ..

echo.
echo ============================================
echo   SETUP SELESAI!
echo ============================================
echo.
echo   Akun Admin Default:
echo   Email    : admin@gfcf.com
echo   Password : admin123
echo.
echo   Jalankan aplikasi dengan mengetik:
echo     start-app.bat
echo.
echo   Atau manual:
echo     Terminal 1: cd backend ^&^& npm start
echo     Terminal 2: npm run dev
echo.
echo   Buka browser: http://localhost:3000
echo ============================================
echo.
pause
