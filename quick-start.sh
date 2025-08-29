#!/bin/bash

echo "🚀 HTML to PDF API - Quick Start"
echo "================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
else
    echo "✅ Dependencies already installed"
fi

# Set up environment variables
if [ ! -f ".env" ]; then
    echo "🔑 Creating .env file with default API key..."
    echo "API_KEY=test-api-key-12345" > .env
    echo "✅ Created .env file with default API key"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "🎯 Next steps:"
echo "1. Start the server: npm start"
echo "2. In another terminal, test the API: npm test"
echo "3. The API will be available at http://localhost:3000"
echo ""
echo "📚 For more information, see README.md"
