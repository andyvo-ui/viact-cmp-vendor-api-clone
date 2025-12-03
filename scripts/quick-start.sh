#!/bin/bash

# Viact CMP Provider - Quick Start Script
# This script helps you get started quickly with the project

set -e

echo "🚀 Viact CMP Provider - Quick Start"
echo "===================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js >= 18.0.0"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ] || [ "$NODE_VERSION" -ge 23 ]; then
    echo "❌ Node.js version must be >= 18.0.0 and < 23.0.0 (supports Node 18-22). Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "⚠️  pnpm is not installed. Installing pnpm..."
    corepack enable
    corepack prepare pnpm@latest --activate
fi

echo "✅ pnpm $(pnpm -v) detected"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

echo ""
echo "✅ Dependencies installed"
echo ""

# Setup environment file
if [ ! -f .development.env ]; then
    echo "⚙️  Setting up development environment..."
    if [ -f .development.env.example ]; then
        cp .development.env.example .development.env
        echo "✅ Created .development.env from example"
        echo ""
        echo "⚠️  Please update the following in .development.env:"
        echo "   - DB_HOST (default: localhost)"
        echo "   - DB_USERNAME (default: root)"
        echo "   - DB_PASSWORD (default: root)"
        echo "   - DB_DATABASE (default: viact_cmp)"
        echo ""
    else
        echo "❌ .development.env.example not found"
        exit 1
    fi
else
    echo "✅ .development.env already exists"
    echo ""
fi

# Check if Docker is installed
if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo "🐳 Docker detected. Would you like to start MySQL and Redis with Docker? (y/n)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        echo ""
        echo "🐳 Starting MySQL and Redis containers..."
        docker-compose up -d mysql redis
        echo ""
        echo "✅ MySQL and Redis are starting..."
        echo "   MySQL: localhost:3306"
        echo "   Redis: localhost:6379"
        echo ""
        echo "⏳ Waiting for MySQL to be ready..."
        sleep 10
    fi
else
    echo "⚠️  Docker not detected. Please ensure MySQL is running:"
    echo "   Host: localhost"
    echo "   Port: 3306"
    echo "   Database: viact_cmp"
    echo ""
fi

# Ask if user wants to start the application
echo "🎯 Setup complete! Would you like to start the application now? (y/n)"
read -r response
if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
    echo ""
    echo "🚀 Starting application in development mode..."
    echo ""
    echo "📝 Access points:"
    echo "   API: http://localhost:3000/api/v1"
    echo "   Swagger: http://localhost:3000/api/v1/swagger-docs"
    echo "   Health: http://localhost:3000/api/v1/health"
    echo ""
    pnpm run start:dev
else
    echo ""
    echo "✅ Setup complete!"
    echo ""
    echo "To start the application, run:"
    echo "   pnpm run start:dev"
    echo ""
    echo "📚 Documentation:"
    echo "   README.md - Project overview"
    echo "   SETUP.md - Detailed setup guide"
    echo "   API_EXAMPLES.md - API usage examples"
    echo ""
    echo "🌐 Once started, access:"
    echo "   API: http://localhost:3000/api/v1"
    echo "   Swagger: http://localhost:3000/api/v1/swagger-docs"
    echo ""
fi


