#!/bin/bash

echo "✦ InterviewAI Platform Setup"
echo "=============================="

echo ""
echo "📦 Installing backend dependencies..."
cd backend && npm install
echo "✅ Backend ready"

echo ""
echo "📦 Installing frontend dependencies..."
cd ../frontend && npm install
echo "✅ Frontend ready"

echo ""
echo "=============================="
echo "✦ Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Copy backend/.env.example to backend/.env"
echo "2. Fill in your MONGO_URI, JWT_SECRET, GEMINI_API_KEY"
echo "3. Run backend: cd backend && npm run dev"
echo "4. Run frontend: cd frontend && npm start"
echo ""
echo "App will be available at: http://localhost:3000"
