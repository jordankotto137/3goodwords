# 3GoodWords - Docker Deployment Guide

## 🚀 One-Click Local Deployment

This Docker-based solution provides a complete, production-ready 3GoodWords application that runs locally with a single command.

## ✨ What You Get

- **Complete Application**: Frontend, Backend, and Database
- **One Command Setup**: `./start.sh` and you're running
- **Production-Ready**: Proper containerization and networking
- **Development Mode**: Hot reloading for both frontend and backend
- **Database Persistence**: Data survives container restarts
- **Health Checks**: Automatic service monitoring

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   PostgreSQL    │
│   (React)       │    │  (Node.js)      │    │   Database      │
│   Port: 3001    │◄──►│   Port: 3000    │◄──►│   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

- **Docker**: [Install Docker](https://docs.docker.com/get-docker/)
- **Docker Compose**: [Install Docker Compose](https://docs.docker.com/compose/install/)

## 🚀 Quick Start

1. **Clone/Download** the 3GoodWords project
2. **Navigate** to the project directory:
   ```bash
   cd 3goodwords
   ```
3. **Run** the startup script:
   ```bash
   ./start.sh
   ```
4. **Access** the application:
   - Frontend: http://localhost:3001
   - Backend API: http://localhost:3000
   - Database: localhost:5432

## 🛠️ Manual Docker Commands

If you prefer manual control:

```bash
# Start all services
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Complete reset (removes data)
docker-compose down -v
docker-compose up --build
```

## 🔧 Configuration

### Environment Variables

Edit `docker-compose.yml` to customize:

```yaml
# Database Configuration
POSTGRES_DB: 3goodwords
POSTGRES_USER: 3goodwords_user
POSTGRES_PASSWORD: 3goodwords_password

# Backend Configuration
NODE_ENV: development
DATABASE_URL: postgresql://3goodwords_user:3goodwords_password@database:5432/3goodwords
STRIPE_SECRET_KEY: sk_test_your_key_here
STRIPE_PUBLISHABLE_KEY: pk_test_your_key_here
STRIPE_WEBHOOK_SECRET: whsec_your_secret_here
FRONTEND_URL: http://localhost:3001
JWT_SECRET: your-jwt-secret-key

# Frontend Configuration
VITE_API_URL: http://localhost:3000
VITE_STRIPE_PUBLISHABLE_KEY: pk_test_your_key_here
```

### Stripe Configuration

1. **Get Test Keys**: Sign up at [Stripe](https://stripe.com) and get test keys
2. **Update Keys**: Replace the test keys in `docker-compose.yml`
3. **Webhook Setup**: Use ngrok or similar for webhook testing:
   ```bash
   ngrok http 3000
   # Then set webhook URL to: https://your-ngrok-url.ngrok.io/api/stripe/webhook
   ```

## 📊 Service Details

### Frontend Container
- **Framework**: React + Vite
- **Port**: 3001
- **Features**: Hot reloading, responsive design
- **Health Check**: HTTP GET to root

### Backend Container
- **Framework**: Node.js + Express
- **Port**: 3000
- **Features**: API endpoints, Stripe integration, security middleware
- **Health Check**: HTTP GET to /

### Database Container
- **Database**: PostgreSQL 15
- **Port**: 5432
- **Features**: Automatic schema initialization, data persistence
- **Health Check**: pg_isready command

## 🔍 Monitoring & Debugging

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f database
```

### Service Status
```bash
# Check running containers
docker-compose ps

# Check service health
docker-compose exec backend curl http://localhost:3000/
docker-compose exec database pg_isready -U 3goodwords_user -d 3goodwords
```

### Database Access
```bash
# Connect to database
docker-compose exec database psql -U 3goodwords_user -d 3goodwords

# View tables
\dt

# Query data
SELECT * FROM users;
SELECT * FROM codes;
```

## 🧪 Testing the Application

### 1. Send Money Flow
1. Go to http://localhost:3001
2. Enter amount ($1-$200)
3. Fill in sender details
4. Click "Generate Code"
5. Copy the 3-word code

### 2. Redeem Code Flow
1. Click "Redeem" tab
2. Enter the 3-word code
3. Fill in recipient details
4. Complete Stripe onboarding (if first time)
5. Receive payment confirmation

### 3. Admin Dashboard
1. Click "Admin" tab
2. View statistics and transactions
3. Monitor code status and user activity

## 🔒 Security Features

- **Rate Limiting**: Prevents abuse
- **Input Validation**: Sanitizes all inputs
- **Code Hashing**: bcrypt encryption
- **CORS Protection**: Configured for frontend domain
- **Audit Logging**: Complete event tracking

## 📈 Production Considerations

### For Production Deployment:

1. **Environment Variables**:
   - Use production Stripe keys
   - Set strong JWT secrets
   - Configure production database

2. **Security**:
   - Enable HTTPS
   - Use production-grade database
   - Set up proper monitoring

3. **Scaling**:
   - Use container orchestration (Kubernetes)
   - Set up load balancing
   - Configure database clustering

## 🛠️ Customization

### Adding New Features
1. **Backend**: Add routes in `backend/routes/`
2. **Frontend**: Add components in `frontend/src/components/`
3. **Database**: Update schema in `backend/database.sql`

### Modifying Configuration
1. **Ports**: Change in `docker-compose.yml`
2. **Environment**: Update environment variables
3. **Dependencies**: Modify `package.json` files

## 🆘 Troubleshooting

### Common Issues

**Port Already in Use**:
```bash
# Find and kill process using port
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
lsof -ti:5432 | xargs kill -9
```

**Database Connection Issues**:
```bash
# Reset database
docker-compose down -v
docker-compose up database -d
# Wait for database to be ready, then start other services
```

**Frontend Not Loading**:
```bash
# Rebuild frontend
docker-compose build frontend
docker-compose up frontend -d
```

**Backend API Errors**:
```bash
# Check backend logs
docker-compose logs backend
# Restart backend
docker-compose restart backend
```

## 📞 Support

If you encounter issues:
1. Check the logs: `docker-compose logs -f`
2. Verify all services are running: `docker-compose ps`
3. Test individual components
4. Check network connectivity between containers

## 🎯 Benefits of This Solution

✅ **No Manual Setup**: Everything automated
✅ **Production Ready**: Proper containerization
✅ **Development Friendly**: Hot reloading enabled
✅ **Portable**: Runs anywhere Docker runs
✅ **Scalable**: Easy to extend and modify
✅ **Documented**: Comprehensive guides included
✅ **Testable**: Complete application ready to use

This Docker solution eliminates the need for manual deployment while providing a robust, production-ready application that you can run, test, and customize locally.

