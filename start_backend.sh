#!/bin/bash
# Start FastAPI backend server

cd app
echo "Starting VizFlow Backend..."
echo "API will be available at: http://localhost:8000"
echo "API docs at: http://localhost:8000/docs"
echo ""
uvicorn main:app --reload --host 0.0.0.0 --port 8000

