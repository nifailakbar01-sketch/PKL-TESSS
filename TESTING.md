# Task Management BFF - Testing Guide

## Manual Testing

### 1. API Testing with cURL

#### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'

# Response:
# {
#   "success": true,
#   "message": "Login successful",
#   "token": "eyJhbGciOiJIUzI1NiIs...",
#   "user": { ... }
# }
```

#### Get Tasks (with token)
```bash
TOKEN="your_token_here"

curl -X GET http://localhost:3001/api/tasks \
  -H "Authorization: Bearer $TOKEN"
```

#### Create Task
```bash
TOKEN="your_token_here"

curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Test Task",
    "description": "This is a test task",
    "assigned_to": 2,
    "priority": "HIGH",
    "due_date": "2026-02-15T23:59:59Z"
  }'
```

### 2. Frontend UI Testing

#### Test as Admin (GURU)
1. Login dengan `admin@example.com` / `admin123`
2. Verify menu menampilkan "Tasks" dan "Manage Users"
3. Click "Tasks"
   - Click "Create Task"
   - Isi form dan submit
   - Verify task muncul di list
   - Click edit icon
   - Update task dan verify
   - Click delete icon dan confirm
4. Click "Manage Users"
   - Click "Create User"
   - Isi form dan submit
   - Verify user muncul di table
   - Click edit dan update
   - Click delete dan confirm

#### Test as Student (MURID)
1. Login dengan `student@example.com` / `student123`
2. Verify menu hanya menampilkan "Tasks" (tanpa "Manage Users")
3. Click "Tasks"
   - Verify tidak ada button "Create Task"
   - Verify tidak ada edit/delete button di task card
   - Click status dropdown dan ubah status
   - Verify status berubah

### 3. Authorization Testing

#### Test GURU Access
- Login as GURU
- GET /api/users → Should succeed (200)
- POST /api/tasks → Should succeed (201)
- PUT /api/users/:id → Should succeed (200)

#### Test MURID Access
- Login as MURID
- GET /api/users → Should fail (403)
- POST /api/tasks → Should fail (403)
- PATCH /api/tasks/:id/status → Should succeed (200)
- DELETE /api/tasks/:id → Should fail (403)

### 4. Error Testing

#### Test Missing Token
```bash
curl http://localhost:3001/api/tasks
# Expected: 401 Unauthorized
```

#### Test Invalid Token
```bash
curl -H "Authorization: Bearer invalid_token" \
  http://localhost:3001/api/tasks
# Expected: 401 Unauthorized
```

#### Test Invalid Email
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"invalid@example.com","password":"wrong"}'
# Expected: 401 Unauthorized
```

#### Test Duplicate Email
```bash
TOKEN="your_token"

curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test",
    "email": "admin@example.com",
    "password": "test123",
    "role": "MURID"
  }'
# Expected: 409 Conflict (Email already exists)
```

## Test Checklist

### Authentication
- [ ] Login dengan email & password valid
- [ ] Login dengan email invalid → 401
- [ ] Login dengan password salah → 401
- [ ] Access protected endpoint tanpa token → 401
- [ ] Access protected endpoint dengan invalid token → 401

### User Management (GURU only)
- [ ] List users → 200 (GURU), 403 (MURID)
- [ ] Create user → 201 (GURU), 403 (MURID)
- [ ] Update user → 200 (GURU), 403 (MURID)
- [ ] Delete user → 200 (GURU), 403 (MURID)
- [ ] Create user dengan duplicate email → 409

### Task Management
- [ ] List tasks → 200 (GURU & MURID)
- [ ] Create task → 201 (GURU), 403 (MURID)
- [ ] Update task → 200 (GURU), 403 (MURID)
- [ ] Update task status → 200 (GURU & MURID)
- [ ] Delete task → 200 (GURU), 403 (MURID)
- [ ] Create task dengan invalid user → 404

### Frontend UI
- [ ] Login page accessible
- [ ] Dashboard accessible after login
- [ ] Logout clear token dan redirect to login
- [ ] Tasks list display correctly
- [ ] GURU bisa create/edit/delete tasks
- [ ] MURID hanya bisa ubah status
- [ ] GURU bisa access user management
- [ ] MURID tidak bisa access user management
- [ ] Update task status reflect di list
- [ ] Delete task remove dari list
- [ ] Create user visible di user list

## Performance Testing

### Database Queries
- List 100 tasks: < 500ms
- Create task: < 200ms
- Update task: < 200ms

### Frontend Load Time
- Login page: < 1s
- Dashboard: < 1s
- Tasks list: < 1s

## Security Testing

- [ ] Password di-hash di database
- [ ] JWT token tidak ada di localStorage plaintext
- [ ] CORS only allow localhost:3000
- [ ] SQL injection tidak possible (parameterized queries)
- [ ] XSS tidak possible (React sanitize)
- [ ] CSRF tidak ada (JWT token based)

## Regression Testing

Setelah membuat perubahan:
1. Run manual test checklist
2. Verify semua endpoint
3. Verify role-based access
4. Verify database relationships
5. Verify error handling
