# Implementasi BFF Pattern

## Apa itu Backend for Frontend (BFF)?

Backend for Frontend adalah pola arsitektur dimana ada dedicated backend service yang dioptimalkan khusus untuk kebutuhan frontend. Backend ini berfungsi sebagai single entry point untuk semua komunikasi antara frontend dan backend services.

## Implementasi dalam Proyek Ini

### 1. Single Backend Service
```
Frontend (React) → Backend (Express) → Database
```

Frontend hanya berkomunikasi dengan **1 backend service**. Backend inilah yang menangani:
- Authentication & Authorization
- Business logic
- Database queries
- API contract management

### 2. REST API Contract

#### Konsistensi Response Format
Semua endpoint memakai format response yang sama:

```json
{
  "success": boolean,
  "data": object|array|null,
  "message": string
}
```

**Contoh Success Response:**
```json
{
  "success": true,
  "data": { "id": 1, "name": "Admin" },
  "message": "User created successfully"
}
```

**Contoh Error Response:**
```json
{
  "success": false,
  "message": "Email already exists"
}
```

#### HTTP Methods & Status Codes
- `GET` → 200 OK (atau 404 Not Found)
- `POST` → 201 Created (atau 400/409)
- `PUT/PATCH` → 200 OK (atau 400/404)
- `DELETE` → 200 OK (atau 404)

### 3. Request/Response Contracts

#### Example: Login
**Request Contract:**
```json
POST /api/auth/login
{
  "email": "string",
  "password": "string"
}
```

**Response Contract (Success 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "string (JWT)",
  "user": {
    "id": number,
    "name": "string",
    "email": "string",
    "role": "GURU|MURID"
  }
}
```

**Response Contract (Error 401):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### 4. Authentication & Authorization Middleware

#### Middleware Stack
```
Request → Authenticate → AuthorizeRole → Route Handler → Response
```

**authenticate.js** - Verifikasi JWT token
```javascript
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: '...' });
  
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = decoded;
  next();
};
```

**authorizeRole.js** - Validasi role user
```javascript
const authorizeRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: '...' });
    }
    next();
  };
};
```

#### Usage dalam Routes
```javascript
// GET /api/users (GURU only)
router.get('/', authenticate, authorizeRole(['GURU']), async (req, res) => {
  // Handler
});

// GET /api/tasks (GURU & MURID)
router.get('/', authenticate, authorizeRole(['GURU', 'MURID']), async (req, res) => {
  // Handler
});
```

### 5. API Endpoint Protection

**Authorization Rules:**

| Endpoint | Method | GURU | MURID |
|----------|--------|------|-------|
| /auth/login | POST | ✅ | ✅ |
| /users | GET | ✅ | ❌ |
| /users | POST | ✅ | ❌ |
| /users/:id | PUT | ✅ | ❌ |
| /users/:id | DELETE | ✅ | ❌ |
| /tasks | GET | ✅ | ✅ |
| /tasks | POST | ✅ | ❌ |
| /tasks/:id | PUT | ✅ | ❌ |
| /tasks/:id/status | PATCH | ✅ | ✅ |
| /tasks/:id | DELETE | ✅ | ❌ |

### 6. Frontend Integration

Frontend menggunakan API client dengan interceptor:

```javascript
// api.js
const apiClient = axios.create({
  baseURL: 'http://localhost:3001/api'
});

// Automatic token inclusion
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

Frontend Components menggunakan API:
```javascript
// TaskList.js
const response = await tasksAPI.getAll(); // GET /api/tasks
const response = await tasksAPI.create(data); // POST /api/tasks
const response = await tasksAPI.updateStatus(id, status); // PATCH /api/tasks/:id/status
```

### 7. Database Schema & Relationships

```sql
-- Users Table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'MURID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tasks Table with Foreign Keys
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  assigned_to INTEGER REFERENCES users(id),
  created_by INTEGER REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'TODO',
  -- ... other fields
);
```

## Keuntungan BFF Pattern

### 1. **Single Responsibility**
- Backend focus pada API contract
- Frontend focus pada UI/UX
- Separation of concerns yang jelas

### 2. **Security**
- Token management terpusat di backend
- Authorization logic di backend
- Password tidak pernah expose ke frontend

### 3. **Performance**
- Backend dapat optimize data yang dikirim
- Caching dapat dilakukan di backend
- Kompresi data optimal

### 4. **Scalability**
- Mudah menambah fitur baru
- Middleware dapat digunakan ulang
- Endpoint dapat di-extend tanpa breaking changes

### 5. **Maintainability**
- API contract yang jelas
- Error handling konsisten
- Response format yang uniform

## Struktur Direktori (BFF Pattern)

```
backend/
├── middleware/              # Authentication & Authorization
│   ├── authenticate.js
│   └── authorizeRole.js
├── routes/                  # Endpoint handlers
│   ├── auth.js
│   ├── users.js
│   └── tasks.js
├── db.js                    # Database connection
└── server.js                # Express app setup

frontend/
├── components/              # React components
│   ├── Login.js
│   ├── Dashboard.js
│   ├── TaskList.js
│   └── UserList.js
├── api.js                   # API client
└── App.js                   # Main component
```

## Testing BFF Implementation

### 1. Test Authentication
```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### 2. Test Authorization
```bash
# Get users as GURU (should succeed)
curl -X GET http://localhost:3001/api/users \
  -H "Authorization: Bearer <token>"

# Get users as MURID (should fail with 403)
```

### 3. Test Role-Based Access
- Login as GURU → Full access
- Login as MURID → Limited access (view tasks, update status only)

## Flow Diagram

```
┌─────────────────────────────────────┐
│         Frontend (React)             │
│  ┌─────────────────────────────────┐ │
│  │  Login Component                │ │
│  │  - Submit email/password        │ │
│  └─────────────────────────────────┘ │
└─────────────┬───────────────────────┘
              │ POST /api/auth/login
              ▼
┌─────────────────────────────────────┐
│         Backend (Express)            │
│  ┌─────────────────────────────────┐ │
│  │  Route: POST /api/auth/login    │ │
│  │  - Check email & password       │ │
│  │  - Generate JWT token          │ │
│  │  - Return token & user info    │ │
│  └─────────────────────────────────┘ │
└─────────────┬───────────────────────┘
              │ { token, user }
              ▼
┌─────────────────────────────────────┐
│    Frontend (React) - Dashboard      │
│  - Store token in localStorage      │
│  - Include token in all requests    │
└─────────────┬───────────────────────┘
              │ GET /api/tasks
              │ Header: Authorization: Bearer <token>
              ▼
┌─────────────────────────────────────┐
│         Backend (Express)            │
│  ┌─────────────────────────────────┐ │
│  │  Middleware: authenticate()     │ │
│  │  - Verify JWT token            │ │
│  │  - Decode user info            │ │
│  └─────────────────────────────────┘ │
│  ┌─────────────────────────────────┐ │
│  │  Middleware: authorizeRole()    │ │
│  │  - Check user.role             │ │
│  │  - Allow/deny based on role    │ │
│  └─────────────────────────────────┘ │
│  ┌─────────────────────────────────┐ │
│  │  Route Handler: GET /tasks      │ │
│  │  - Query database               │ │
│  │  - Return tasks list            │ │
│  └─────────────────────────────────┘ │
└─────────────┬───────────────────────┘
              │ { success, data }
              ▼
┌─────────────────────────────────────┐
│    Frontend (React) - TaskList       │
│  - Render tasks data                │
│  - Allow status update if authorized│
└─────────────────────────────────────┘
```

## Kesimpulan

Implementasi BFF dalam proyek ini mengikuti best practices:
- ✅ Single backend service sebagai entry point
- ✅ REST API dengan contract yang jelas
- ✅ Middleware untuk authentication & authorization
- ✅ Role-based access control
- ✅ Consistent response format
- ✅ Error handling yang proper
- ✅ Security practices (JWT, password hashing)
