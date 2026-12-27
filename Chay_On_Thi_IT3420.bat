@echo off
chcp 65001 >nul
title IT3420 Quiz Studio - On Thi Dien Tu cho CNTT (HUST)

cd /d "%~dp0"

if not exist "node_modules" (
    echo Dang cai dat thu vien lan dau (can ket noi Internet)...
    call npm.cmd install
    if errorlevel 1 (
        echo [LOI] Cai dat thu vien that bai. Hay kiem tra da cai Node.js chua: https://nodejs.org/
        pause
        exit /b 1
    )
)

echo ============================================================
echo   IT3420 / IT3421 - Ung dung Luyen Thi Dien Tu cho CNTT
echo   Dang khoi chay tai: http://localhost:5173/
echo   Nhan Ctrl + C hoac dong cua so nay de tat ung dung.
echo ============================================================
echo.

call npm.cmd run dev -- --port 5173 --open
pause
