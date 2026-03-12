@echo off
chcp 65001 >nul
title GFCF Monitor - Running
echo.
echo ============================================
echo   GFCF Edukasi ^& Monitor - Start App
echo ============================================
echo.

:: Check MySQL
netstat -an | findstr ":3306" | findstr "LISTENING" >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] MySQL/MariaDB belum berjalan!
    echo Nyalakan XAMPP dan Start MySQL dulu.
    pause
    exit /b 1
)

echo [INFO] Menjalankan Backend (port 3001)...
start "GFCF Backend" cmd /k "cd backend && npm start"

:: Wait 2 seconds for backend to initialize
timeout /t 2 /nobreak >nul

echo [INFO] Menjalankan Frontend (port 3000)...
start "GFCF Frontend" cmd /k "npm run dev"

echo.
echo ============================================
echo   Aplikasi sedang berjalan!
echo.
echo   Frontend : http://localhost:3000
echo   Backend  : http://localhost:3001
echo.
echo   Akun Admin:
echo   Email    : admin@gfcf.com
echo   Password : admin123
echo.
echo   Tekan tombol apa saja untuk menutup
echo   window ini (app tetap berjalan).
echo ============================================
echo.
pause
