#!/bin/bash

# GeevaAI Development Startup Script
# This script starts both the Express server and React client

echo "🚀 Starting GeevaAI Development Environment..."

# Function to cleanup background processes
cleanup() {
    echo "🛑 Shutting down development servers..."
    kill $SERVER_PID $CLIENT_PID 2>/dev/null
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Check if server directory exists
if [ ! -d "server" ]; then
    echo "❌ Server directory not found!"
    exit 1
fi

# Check if node_modules exists in server
if [ ! -d "server/node_modules" ]; then
    echo "📦 Installing server dependencies..."
    cd server
    npm install
    cd ..
fi

# Check if node_modules exists in root
if [ ! -d "node_modules" ]; then
    echo "📦 Installing client dependencies..."
    npm install
fi

# Start the server
echo "🔧 Starting Express server on port 5000..."
cd server
npm run dev &
SERVER_PID=$!
cd ..

# Wait a moment for server to start
sleep 3

# Start the client
echo "⚛️  Starting React client on port 3000..."
npm run dev &
CLIENT_PID=$!

echo "✅ Development environment started!"
echo "📱 Client: http://localhost:3000"
echo "🔧 Server: http://localhost:5000"
echo "🏥 Health: http://localhost:5000/health"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for background processes
wait
