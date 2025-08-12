@echo off
echo 🚀 GeevaAI Deployment Script
echo ================================

REM Check if PowerShell is available
powershell -Command "Write-Host 'PowerShell is available'" >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PowerShell is not available. Please install PowerShell.
    pause
    exit /b 1
)

REM Run the PowerShell deployment script
echo Running deployment script...
powershell -ExecutionPolicy Bypass -File "deploy.ps1"

echo.
echo Deployment script completed!
pause
