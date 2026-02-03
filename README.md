# Task Management BFF

Aplikasi Manajemen Task sederhana dengan arsitektur Backend for Frontend (BFF) menggunakan Express.js, React.js, dan PostgreSQL.

## 🎯 Fitur Minimum

### Autentikasi
- ✅ Login dengan JWT token

### Manajemen User
- ✅ List User (hanya GURU)
- ✅ Create User (hanya GURU)
- ✅ Update User (hanya GURU)
- ✅ Delete User (hanya GURU)

### Manajemen Task
- ✅ List Task (GURU dan MURID)
- ✅ Create Task (hanya GURU)
- ✅ Update Detail Task (hanya GURU)
- ✅ Update Status Task (GURU dan MURID)
- ✅ Delete Task (hanya GURU)

## 🏗️ Arsitektur BFF Pattern

### Backend for Frontend (BFF) Pattern
Aplikasi ini menerapkan BFF pattern dengan:
- **Dedicated Backend Service**: Express.js backend yang dioptimalkan untuk kebutuhan frontend
- **REST API Contract**: Komunikasi via REST API dengan request/response yang terdefinisi
- **Single Entry Point**: Frontend hanya berkomunikasi dengan 1 backend service
- **Role-Based Authorization**: Kontrol akses berbasis role (GURU/MURID)

```
┌─────────────┐
│   Frontend  │
│ (React.js)  │
└──────┬──────┘
       │ REST API
       │ (JWT Auth)
       ▼
┌─────────────┐
│  Backend    │
│  (Express)  │
└──────┬──────┘
       │ SQL
       ▼
┌─────────────┐
│ PostgreSQL  │
└─────────────┘
```

## 🚀 Quick Start

### 1. Setup Database

```bash
# Pastikan PostgreSQL sudah terinstall dan berjalan
# Buat database baru
createdb task_management

# Navigasi ke folder backend
cd backend

# Jalankan skema database
psql -d task_management -f schema.sql

# Inisialisasi data default
npm install
npm run init-db
```

### 2. Konfigurasi Environment

Edit file `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_management
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret_key_here_change_in_production
PORT=3001
NODE_ENV=development
```

### 3. Install Dependencies & Run

```bash
# Terminal 1: Backend
cd backend
npm install
npm run dev
# Backend berjalan di http://localhost:3001

# Terminal 2: Frontend
cd frontend
npm install
npm start
# Frontend berjalan di http://localhost:3000
```

### 4. Test User Credentials

Database sudah diinisialisasi dengan user default:

**Admin (GURU)**
- Email: `admin@example.com`
- Password: `admin123`

**Student (MURID)**
- Email: `student@example.com`
- Password: `student123`

## 📋 API Endpoints

### Authentication
```
POST /api/auth/login
Request:  { email: string, password: string }
Response: { success: boolean, token: string, user: { id, name, email, role } }
```

### Users (GURU only)
```
GET    /api/users           - List semua user
POST   /api/users           - Create user baru
PUT    /api/users/:id       - Update user
DELETE /api/users/:id       - Delete user
```

### Tasks
```
GET           /api/tasks              - List tasks (GURU & MURID)
POST          /api/tasks              - Create task (GURU only)
PUT           /api/tasks/:id          - Update task (GURU only)
PATCH         /api/tasks/:id/status   - Update status (GURU & MURID)
DELETE        /api/tasks/:id          - Delete task (GURU only)
```

## 🔐 Authorization Rules

### Role: GURU (Teacher)
- ✅ Akses penuh ke user management
- ✅ Akses penuh ke task management
- ✅ Bisa create, read, update, delete tasks
- ✅ Bisa manage users

### Role: MURID (Student)
- ✅ Bisa view semua tasks
- ✅ Bisa update status tasks
- ❌ Tidak bisa create, edit, delete tasks
- ❌ Tidak bisa manage users

## 📁 Struktur Proyek

```
task-management-bff/
├── backend/
│   ├── middleware/
│   │   ├── authenticate.js        # JWT authentication
│   │   └── authorizeRole.js       # Role-based authorization
│   ├── routes/
│   │   ├── auth.js                # Authentication endpoints
│   │   ├── users.js               # User management endpoints
│   │   └── tasks.js               # Task management endpoints
│   ├── db.js                      # Database connection
│   ├── schema.sql                 # Database schema
│   ├── init-db.js                 # Database initialization
│   ├── server.js                  # Express server
│   ├── package.json
│   ├── .env                       # Environment variables
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js           # Login page
│   │   │   ├── Dashboard.js       # Main dashboard
│   │   │   ├── TaskList.js        # Task management
│   │   │   └── UserList.js        # User management
│   │   ├── styles/
│   │   │   ├── index.css
│   │   │   ├── App.css
│   │   │   ├── Login.css
│   │   │   ├── Dashboard.css
│   │   │   ├── TaskList.css
│   │   │   └── UserList.css
│   │   ├── api.js                 # API client
│   │   ├── App.js                 # Main App component
│   │   └── index.js               # React entry point
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── .gitignore
│
└── README.md
```

## 🛠️ Database Schema

### Users Table
```sql
- id (SERIAL PRIMARY KEY)
- name (VARCHAR)
- email (VARCHAR UNIQUE)
- password (VARCHAR encrypted)
- role (VARCHAR: 'GURU' | 'MURID')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Tasks Table
```sql
- id (SERIAL PRIMARY KEY)
- title (VARCHAR)
- description (TEXT)
- assigned_to (INTEGER FK -> users.id)
- status (VARCHAR: 'TODO' | 'IN_PROGRESS' | 'DONE')
- priority (VARCHAR: 'LOW' | 'MEDIUM' | 'HIGH')
- due_date (TIMESTAMP)
- created_by (INTEGER FK -> users.id)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

## 🔄 Request & Response Contract

### Login Request
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

### Login Response (Success)
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@example.com",
    "role": "GURU"
  }
}
```

### Create Task Request
```json
{
  "title": "Complete project",
  "description": "Finish the frontend implementation",
  "assigned_to": 2,
  "priority": "HIGH",
  "due_date": "2026-02-15T23:59:59Z"
}
```

### Get Tasks Response
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Complete project",
      "description": "Finish the frontend implementation",
      "status": "IN_PROGRESS",
      "priority": "HIGH",
      "due_date": "2026-02-15T23:59:59Z",
      "created_at": "2026-02-02T10:00:00Z",
      "updated_at": "2026-02-02T10:00:00Z",
      "assigned_to": {
        "id": 2,
        "name": "John Doe",
        "email": "student@example.com"
      },
      "created_by": {
        "id": 1,
        "name": "Admin"
      }
    }
  ]
}
```

## 🧪 Testing

### Login sebagai GURU
1. Masuk dengan `admin@example.com` / `admin123`
2. Akses penuh ke semua fitur
3. Bisa manage users dan tasks

### Login sebagai MURID
1. Masuk dengan `student@example.com` / `student123`
2. Hanya bisa lihat tasks dan ubah status
3. Menu user management tidak tersedia

## 🔧 Troubleshooting

### Error: "connect ECONNREFUSED 127.0.0.1:5432"
- Pastikan PostgreSQL berjalan
- Periksa konfigurasi `.env`

### Error: "role postgres does not exist"
- Ganti DB_USER di `.env` dengan user PostgreSQL yang valid
- Atau buat user baru: `createuser postgres`

### Frontend tidak bisa connect ke backend
1. Pastikan backend berjalan di port 3001
2. Periksa CORS settings di `backend/server.js`
3. Restart kedua server

### Token error di frontend
- Hapus localStorage: Buka DevTools → Storage → Local Storage → Clear
- Login ulang

## 📝 Catatan Implementasi

### BFF Pattern Implementation
- ✅ Backend sebagai single entry point untuk frontend
- ✅ REST API contract yang jelas (request/response format)
- ✅ Middleware untuk authentication & authorization
- ✅ Token-based authentication (JWT)
- ✅ Role-based access control

### Security
- ✅ Password di-hash menggunakan bcryptjs
- ✅ JWT token untuk session management
- ✅ CORS configured untuk frontend origin
- ✅ Role-based endpoint protection

### Code Quality
- ✅ Minimal AI usage (manual implementation)
- ✅ Clear API contracts
- ✅ Middleware separation of concerns
- ✅ Error handling di setiap endpoint

## 🤝 Contributing

Untuk kontribusi atau feedback, silakan buat issue atau pull request di GitHub repository.

## 📄 License

MIT
"# PKL-TEST" 
