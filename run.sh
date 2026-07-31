#!/usr/bin/env bash

# ==============================================================================
#  OPIc Exam Simulator - Auto Starter Script
#  Starts Django Backend & Vite Frontend, then opens browser
# ==============================================================================

set -e

# Color definitions
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

echo -e "${CYAN}=====================================================${NC}"
echo -e "${CYAN}   🚀 OPIc Exam Simulator - Launching Project...   ${NC}"
echo -e "${CYAN}=====================================================${NC}"

# Function to clean up background processes on exit
cleanup() {
    echo -e "\n${YELLOW}🛑 Shutting down servers...${NC}"
    if [ -n "$BACKEND_PID" ]; then
        kill "$BACKEND_PID" 2>/dev/null || true
    fi
    if [ -n "$FRONTEND_PID" ]; then
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi
    echo -e "${GREEN}✓ Project stopped cleanly.${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# 1. Start Django Backend
echo -e "${YELLOW}1. Starting Django Backend REST API (Port 8000)...${NC}"
cd "$BACKEND_DIR"
source venv/bin/activate
python manage.py migrate --noinput > /dev/null 2>&1
python manage.py runserver 127.0.0.1:8000 > "$ROOT_DIR/backend.log" 2>&1 &
BACKEND_PID=$!

echo -e "${GREEN}✓ Backend started in background (PID: $BACKEND_PID)${NC}"

# Wait brief moment for backend to initialize
sleep 2

# 2. Start Vite Frontend
echo -e "${YELLOW}2. Starting Vite Frontend Server (Base /opiclearning/)...${NC}"
cd "$FRONTEND_DIR"
npm run dev -- --host 127.0.0.1 --port 5173 > "$ROOT_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!

echo -e "${GREEN}✓ Frontend started in background (PID: $FRONTEND_PID)${NC}"

# Wait brief moment for frontend
sleep 2

# Target URL
TARGET_URL="http://localhost:5173/opiclearning/"

echo -e "\n${GREEN}=====================================================${NC}"
echo -e "${GREEN}  🎉 PROJECT IS RUNNING SUCCESSFULLY!              ${NC}"
echo -e "${GREEN}=====================================================${NC}"
echo -e "  👉 Base URL (Dev):  ${CYAN}http://localhost:5173/opiclearning/${NC}"
echo -e "  👉 Localhost Link:  ${CYAN}http://localhost/opiclearning${NC} (via proxy/port 80)"
echo -e "  👉 Backend API:     ${CYAN}http://127.0.0.1:8000/api/${NC}"
echo -e "${YELLOW}=====================================================${NC}"
echo -e "Press ${RED}Ctrl+C${NC} anytime to stop all servers.\n"

# Automatically open browser on macOS
if command -v open &> /dev/null; then
    open "$TARGET_URL" 2>/dev/null || true
elif command -v xdg-open &> /dev/null; then
    xdg-open "$TARGET_URL" 2>/dev/null || true
fi

# Keep script running to monitor processes
while true; do
    if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
        echo -e "${RED}❌ Backend process died unexpectedly! Check backend.log${NC}"
        exit 1
    fi
    if ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
        echo -e "${RED}❌ Frontend process died unexpectedly! Check frontend.log${NC}"
        exit 1
    fi
    sleep 3
done
