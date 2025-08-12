@echo off
REM GeevaAI Development Startup Script for Windows
REM This script starts both the Express server and React client

echo 🚀 Starting GeevaAI Development Environment...

REM Check if server directory exists
if not exist "server" (
    echo ❌ Server directory not found!
    pause
    exit /b 1
)

REM Check if node_modules exists in server
if not exist "server\node_modules" (
    echo 📦 Installing server dependencies...
    cd server
    call npm install
    cd ..
)

REM Check if node_modules exists in root
if not exist "node_modules" (
    echo 📦 Installing client dependencies...
    call npm install
)

REM Start the server
echo 🔧 Starting Express server on port 5000...
start "GeevaAI Server" cmd /k "cd server && npm run dev"

REM Wait a moment for server to start
timeout /t 3 /nobreak >nul

REM Start the client
echo ⚛️ Starting React client on port 3000...
start "GeevaAI Client" cmd /k "npm run dev"

echo ✅ Development environment started!
echo 📱 Client: http://localhost:3000
echo 🔧 Server: http://localhost:5000
echo 🏥 Health: http://localhost:5000/health
echo.
echo Press any key to close this window...
pause >nul
