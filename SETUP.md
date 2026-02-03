# Setup Instructions

## Prerequisites

Pastikan sudah terinstall:
- **Node.js** v14+ (download dari https://nodejs.org)
- **PostgreSQL** (download dari https://www.postgresql.org/download/)
- **npm** (biasanya sudah terinstall dengan Node.js)

## Step-by-Step Setup

### Step 1: Database Setup

#### 1.1 Pastikan PostgreSQL Running
```bash
# Windows: PostgreSQL service biasanya auto-start
# macOS: brew services start postgresql
# Linux: sudo systemctl start postgresql
```

#### 1.2 Buat Database Baru
```bash
# Buka PostgreSQL console
psql -U postgres

# Dalam console psql:
CREATE DATABASE task_management;
\q
```

#### 1.3 Import Schema
```bash
cd backend
psql -U postgres -d task_management -f schema.sql
```

### Step 2: Backend Setup

#### 2.1 Navigate ke Backend
```bash
cd backend
```

#### 2.2 Update .env File
Edit `backend/.env` dan sesuaikan dengan kredensial PostgreSQL Anda:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_management
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your_secret_key_change_in_production
PORT=3001
NODE_ENV=development
```

#### 2.3 Install Dependencies
```bash
npm install
```

#### 2.4 Initialize Database dengan Sample Data
```bash
npm run init-db
```

Output yang diharapkan:
```
✓ Schema created successfully
✓ Default admin user created
✓ Sample student user created
✅ Database initialization completed successfully!
```

#### 2.5 Start Backend Server
```bash
npm run dev
```

Jika berhasil, akan muncul:
```
🚀 Backend server running on http://localhost:3001
```

### Step 3: Frontend Setup

#### 3.1 Open New Terminal & Navigate ke Frontend
```bash
cd frontend
```

#### 3.2 Install Dependencies
```bash
npm install
```

#### 3.3 Start Frontend Server
```bash
npm start
```

Frontend akan otomatis membuka browser di `http://localhost:3000`

## Testing the Application

### Test Credentials

**Admin Account (Full Access):**
- Email: `admin@example.com`
- Password: `admin123`

**Student Account (Limited Access):**
- Email: `student@example.com`
- Password: `student123`

### Test Flow

#### 1. Login Page
1. Buka http://localhost:3000
2. Masukkan admin email dan password
3. Click "Login"

#### 2. Dashboard
1. Lihat welcome message dengan role Anda
2. Lihat menu navigation

#### 3. Tasks Management (as Admin)
1. Click "Tasks" menu
2. Lihat semua tasks (initially empty)
3. Click "Create Task"
4. Isi form dan assign ke student
5. Click "Create Task" button
6. Task akan muncul di list

#### 4. User Management (Admin Only)
1. Click "Manage Users" menu
2. Lihat semua users
3. Click "Create User"
4. Isi form dengan user baru
5. Click "Create User" button

#### 5. Test Student Account
1. Logout dari admin
2. Login sebagai student
3. Lihat tasks (tidak ada create/edit/delete button)
4. Test ubah status task

## Verifying Installation

### Verify Backend
```bash
# Test health check endpoint
curl http://localhost:3001/api/health

# Expected response:
# {"success":true,"message":"Backend API is running","timestamp":"2026-02-02T..."}
```

### Verify Frontend
```bash
# Frontend should be accessible at
http://localhost:3000

# Test login dengan demo credentials
```

### Verify Database
```bash
psql -U postgres -d task_management

# Check tables
\dt

# Check sample users
SELECT * FROM users;

# Exit
\q
```

## Troubleshooting

### Issue: "connect ECONNREFUSED 127.0.0.1:5432"
**Solution:**
1. Pastikan PostgreSQL running
   ```bash
   # macOS
   brew services list
   
   # Windows
   Services → PostgreSQL
   ```
2. Cek port: `netstat -an | grep 5432`
3. Restart PostgreSQL service

### Issue: "role postgres does not exist"
**Solution:**
```bash
# Create superuser
createuser -s postgres

# Or edit .env with existing user
DB_USER=your_existing_user
```

### Issue: "relation "users" does not exist"
**Solution:**
```bash
cd backend
psql -U postgres -d task_management -f schema.sql
npm run init-db
```

### Issue: "CORS error" di frontend
**Solution:**
1. Pastikan backend berjalan di port 3001
2. Check CORS setting di `backend/server.js`
3. Restart kedua server

### Issue: Frontend tidak konek ke backend
**Solution:**
1. Verify backend berjalan: `curl http://localhost:3001/api/health`
2. Check browser console untuk error message
3. Restart frontend: `npm start`

### Issue: Token invalid atau expired
**Solution:**
1. Logout dengan click logout button
2. Clear localStorage:
   - Buka DevTools (F12)
   - Storage → Local Storage → http://localhost:3000
   - Delete all
3. Login ulang

## Development Mode

### Running Frontend in Development
```bash
cd frontend
npm start
```
- Auto-reload pada file change
- Dev server di http://localhost:3000

### Running Backend in Development
```bash
cd backend
npm run dev
```
- Auto-reload menggunakan nodemon
- Server di http://localhost:3001

### Making Code Changes
1. Edit file di `src/`
2. Save file
3. Browser auto-reload (frontend) atau restart (backend jika pakai dev dependency)

## Production Deployment Notes

### Before Deploying:
1. Update `.env` dengan production values
2. Change JWT_SECRET ke string yang secure
3. Change DB credentials
4. Set NODE_ENV=production
5. Build frontend: `npm run build`

### Security Checklist:
- [ ] Change default credentials
- [ ] Update JWT_SECRET
- [ ] Enable HTTPS
- [ ] Update CORS origin ke domain production
- [ ] Set database password yang strong
- [ ] Backup database sebelum deploy

## Additional Resources

- Backend API Documentation: [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- BFF Pattern Explanation: [BFF_PATTERN.md](BFF_PATTERN.md)
- PostgreSQL Documentation: https://www.postgresql.org/docs/
- Express.js Documentation: https://expressjs.com/
- React Documentation: https://react.dev/
