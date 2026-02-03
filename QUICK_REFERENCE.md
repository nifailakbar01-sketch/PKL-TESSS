# Quick Reference Guide

## 🚀 Start Development in 3 Commands

```bash
# Terminal 1: Backend
cd backend && npm install && npm run init-db && npm run dev

# Terminal 2: Frontend
cd frontend && npm install && npm start

# Open http://localhost:3000
```

## 📝 Quick Commands

### Backend Commands
```bash
cd backend

# Install dependencies
npm install

# Initialize database with sample data
npm run init-db

# Start development server (with auto-reload)
npm run dev

# Start production server
npm start
```

### Frontend Commands
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Test
npm test
```

## 🔐 Test Credentials

| User | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |
| Student | student@example.com | student123 |

## 🌐 API Base URL

```
http://localhost:3001/api
```

## 📚 Key Files

### Backend
| File | Purpose |
|------|---------|
| `server.js` | Express app setup |
| `db.js` | Database connection |
| `routes/auth.js` | Login endpoint |
| `routes/users.js` | User management |
| `routes/tasks.js` | Task management |
| `middleware/authenticate.js` | JWT verification |
| `middleware/authorizeRole.js` | Role validation |
| `schema.sql` | Database schema |
| `init-db.js` | Database initialization |

### Frontend
| File | Purpose |
|------|---------|
| `App.js` | Main app component |
| `api.js` | API client |
| `components/Login.js` | Login page |
| `components/Dashboard.js` | Main dashboard |
| `components/TaskList.js` | Task management |
| `components/UserList.js` | User management |

## 🔌 API Endpoints

### Auth
```
POST /api/auth/login
```

### Users (GURU Only)
```
GET    /api/users
POST   /api/users
PUT    /api/users/:id
DELETE /api/users/:id
```

### Tasks
```
GET           /api/tasks
POST          /api/tasks (GURU only)
PUT           /api/tasks/:id (GURU only)
PATCH         /api/tasks/:id/status (GURU & MURID)
DELETE        /api/tasks/:id (GURU only)
```

## 🛠️ Common Tasks

### Create New Task via API
```bash
TOKEN="your_jwt_token"

curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "My Task",
    "description": "Description here",
    "assigned_to": 2,
    "priority": "HIGH",
    "due_date": "2026-02-15"
  }'
```

### Get All Tasks
```bash
TOKEN="your_jwt_token"

curl http://localhost:3001/api/tasks \
  -H "Authorization: Bearer $TOKEN"
```

### Update Task Status
```bash
TOKEN="your_jwt_token"
TASK_ID=1

curl -X PATCH http://localhost:3001/api/tasks/$TASK_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "IN_PROGRESS"}'
```

## 🐛 Common Issues & Solutions

### Backend Won't Start
```bash
# Check if port 3001 is in use
netstat -an | grep 3001

# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Check .env file exists
ls -la backend/.env
```

### Database Connection Error
```bash
# Test database connection
psql -U postgres -d task_management -c "SELECT COUNT(*) FROM users"

# Verify .env has correct credentials
cat backend/.env
```

### Frontend Can't Connect to Backend
```bash
# Check backend is running
curl http://localhost:3001/api/health

# Check CORS is enabled
# (should return 200)

# Clear browser cache
# Ctrl+Shift+Delete in browser
```

### Token Invalid Error
```bash
# Clear localStorage
# In browser console:
localStorage.clear()

# Login again
```

## 📱 Frontend Routes

| Route | Component | Access |
|-------|-----------|--------|
| `/` | Login | Public |
| `/dashboard` | Dashboard | Private |
| `/tasks` | TaskList | Private |
| `/users` | UserList | Private (GURU) |

## 👥 Role Permissions

### GURU (Teacher)
- ✅ View all tasks
- ✅ Create new tasks
- ✅ Edit tasks
- ✅ Delete tasks
- ✅ Update task status
- ✅ View all users
- ✅ Create users
- ✅ Edit users
- ✅ Delete users

### MURID (Student)
- ✅ View all tasks
- ✅ Update task status
- ❌ Create tasks
- ❌ Edit tasks
- ❌ Delete tasks
- ❌ View users
- ❌ Manage users

## 🔄 Request/Response Cycle

```
Frontend
   ↓
[1. User Input]
   ↓
[2. API Call with Token]
   ↓
Backend
   ↓
[3. Authenticate (verify token)]
   ↓
[4. Authorize (check role)]
   ↓
[5. Validate Input]
   ↓
[6. Query Database]
   ↓
[7. Return Response]
   ↓
Frontend
   ↓
[8. Update UI]
   ↓
User Sees Result
```

## 📊 Database Tables

### users
```sql
id | name | email | password | role | created_at | updated_at
```

### tasks
```sql
id | title | description | assigned_to | status | priority | 
due_date | created_by | created_at | updated_at
```

## 🔐 Authentication Flow

```
1. User enters email/password
   ↓
2. POST /api/auth/login
   ↓
3. Backend hashes password & compares
   ↓
4. Generate JWT token
   ↓
5. Return token to frontend
   ↓
6. Frontend stores token in localStorage
   ↓
7. Include token in all future requests
   ↓
8. Backend verifies token via middleware
```

## 📋 Checklist for New Feature

- [ ] Create API endpoint in backend
- [ ] Add authentication middleware if needed
- [ ] Add authorization middleware if needed
- [ ] Create frontend component
- [ ] Add CSS styling
- [ ] Add API call in frontend
- [ ] Test with both GURU and MURID
- [ ] Update documentation

## 🎯 Project Goals Status

- [x] BFF Pattern implemented
- [x] REST API contract defined
- [x] Role-based access control
- [x] Authentication with JWT
- [x] All CRUD operations
- [x] Database relationships
- [x] Error handling
- [x] Documentation complete
- [x] Ready for deployment

## 📖 Documentation Files

| File | Description |
|------|-------------|
| README.md | Overview & quick start |
| SETUP.md | Detailed setup guide |
| API_DOCUMENTATION.md | Complete API reference |
| BFF_PATTERN.md | Pattern explanation |
| TESTING.md | Testing guide |
| DEPLOYMENT_GUIDE.md | Production deployment |
| PROJECT_SUMMARY.md | Project overview |

## 💡 Pro Tips

1. **Always include token in API calls**
   ```javascript
   headers: { 'Authorization': `Bearer ${token}` }
   ```

2. **Check .env file for correct settings**
   ```bash
   cat backend/.env
   ```

3. **Use nodemon for auto-reload**
   ```bash
   npm run dev  # Already configured
   ```

4. **Test endpoints with cURL before frontend**
   ```bash
   curl http://localhost:3001/api/health
   ```

5. **Keep CORS origin in sync**
   ```javascript
   // backend: http://localhost:3000
   // or https://yourdomain.com in production
   ```

## 🚨 Important Notes

- ⚠️ Change JWT_SECRET before production
- ⚠️ Change database password before production
- ⚠️ Don't commit .env file to git
- ⚠️ Use HTTPS in production
- ⚠️ Keep node_modules out of version control
- ⚠️ Test all endpoints after deployment
- ⚠️ Regular database backups

## 🎓 Learning Points

This project teaches:
- Backend for Frontend (BFF) pattern
- REST API design
- JWT authentication
- Role-based authorization
- React component architecture
- Express.js middleware
- PostgreSQL relationships
- CORS configuration
- Error handling
- Security best practices

## ✨ Ready to Use!

The application is production-ready. All you need to do is:

1. Set up environment variables
2. Initialize database
3. Run backend and frontend
4. Test with credentials provided
5. Customize as needed for your use case

Enjoy! 🚀
