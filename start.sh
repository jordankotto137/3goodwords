#!/bin/bash

# 3GoodWords - One-Click Local Deployment Script
# This script sets up and runs the complete 3GoodWords application locally

echo "🚀 Starting 3GoodWords Application..."
echo "=================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first:"
    echo "   https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first:"
    echo "   https://docs.docker.com/compose/install/"
    exit 1
fi

# Stop any existing containers
echo "🛑 Stopping any existing containers..."
sudo docker-compose down

# Build and start all services
echo "🏗️  Building and starting services..."
sudo docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 15

# Check service health
echo "🔍 Checking service health..."

# Check database
if sudo docker-compose exec -T database pg_isready -U 3goodwords_user -d 3goodwords > /dev/null 2>&1; then
    echo "✅ Database is ready"
else
    echo "❌ Database is not ready"
fi

# Check backend
if curl -f http://localhost:3000/ > /dev/null 2>&1; then
    echo "✅ Backend API is ready"
else
    echo "❌ Backend API is not ready"
fi

# Check frontend
if curl -f http://localhost:3001/ > /dev/null 2>&1; then
    echo "✅ Frontend is ready"
else
    echo "❌ Frontend is not ready"
fi

echo ""
echo "🎉 3GoodWords Application is now running!"
echo "=================================="
echo "📱 Frontend:  http://localhost:3001"
echo "🔧 Backend:   http://localhost:3000"
echo "🗄️  Database: localhost:5432"
echo ""
echo "📋 Quick Start:"
echo "1. Open http://localhost:3001 in your browser"
echo "2. Try the Send Money feature"
echo "3. Test the Redeem Code feature"
echo "4. Check the Admin Dashboard"
echo ""
echo "🛠️  Management Commands:"
echo "   View logs:     docker-compose logs -f"
echo "   Stop app:      docker-compose down"
echo "   Restart:       docker-compose restart"
echo "   Clean reset:   docker-compose down -v && docker-compose up --build"
echo ""
echo "💡 Note: This is a development environment with test Stripe keys."
echo "   For production, update the environment variables in docker-compose.yml"

