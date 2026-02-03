# API Documentation

## Overview
REST API untuk Task Management System dengan BFF pattern. Semua request memerlukan JWT token di header kecuali endpoint login.

## Base URL
```
http://localhost:3001/api
```

## Headers
```
Content-Type: application/json
Authorization: Bearer <token>
```

## Status Codes
- `200 OK` - Request successful
- `201 Created` - Resource created
- `400 Bad Request` - Invalid request
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Access denied (insufficient permission)
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `500 Internal Server Error` - Server error

---

## Authentication

### POST /auth/login
Login dan dapatkan JWT token.

**Request:**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@example.com",
    "role": "GURU"
  }
}
```

**Response (401):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

## Users Management

### GET /users
List semua users. **Hanya GURU.**

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Admin",
      "email": "admin@example.com",
      "role": "GURU",
      "created_at": "2026-02-02T10:00:00Z"
    },
    {
      "id": 2,
      "name": "John Doe",
      "email": "student@example.com",
      "role": "MURID",
      "created_at": "2026-02-02T10:05:00Z"
    }
  ]
}
```

**Response (403):**
```json
{
  "success": false,
  "message": "Access denied. Required role: GURU"
}
```

---

### POST /users
Create user baru. **Hanya GURU.**

**Request:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "MURID"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": 3,
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "MURID",
    "created_at": "2026-02-02T10:10:00Z"
  }
}
```

**Response (409):**
```json
{
  "success": false,
  "message": "Email already exists"
}
```

---

### PUT /users/:id
Update user. **Hanya GURU.**

**Request:**
```json
{
  "name": "Jane Updated",
  "role": "GURU"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "id": 3,
    "name": "Jane Updated",
    "email": "jane@example.com",
    "role": "GURU",
    "created_at": "2026-02-02T10:10:00Z",
    "updated_at": "2026-02-02T10:15:00Z"
  }
}
```

---

### DELETE /users/:id
Delete user. **Hanya GURU.**

**Response (200):**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

## Tasks Management

### GET /tasks
List semua tasks. **GURU & MURID.**

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Complete project",
      "description": "Finish the implementation",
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

---

### POST /tasks
Create task baru. **Hanya GURU.**

**Request:**
```json
{
  "title": "Write documentation",
  "description": "Write API documentation",
  "assigned_to": 2,
  "priority": "MEDIUM",
  "due_date": "2026-02-10T23:59:59Z"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 2,
    "title": "Write documentation",
    "description": "Write API documentation",
    "status": "TODO",
    "priority": "MEDIUM",
    "due_date": "2026-02-10T23:59:59Z",
    "created_at": "2026-02-02T10:20:00Z",
    "updated_at": "2026-02-02T10:20:00Z",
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
}
```

---

### PUT /tasks/:id
Update task detail. **Hanya GURU.**

**Request:**
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "priority": "HIGH"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": 2,
    "title": "Updated title",
    "description": "Updated description",
    "status": "TODO",
    "priority": "HIGH",
    "due_date": "2026-02-10T23:59:59Z",
    "created_at": "2026-02-02T10:20:00Z",
    "updated_at": "2026-02-02T10:25:00Z",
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
}
```

---

### PATCH /tasks/:id/status
Update task status. **GURU & MURID.**

**Request:**
```json
{
  "status": "IN_PROGRESS"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task status updated successfully",
  "data": {
    "id": 2,
    "title": "Updated title",
    "description": "Updated description",
    "status": "IN_PROGRESS",
    "priority": "HIGH",
    "due_date": "2026-02-10T23:59:59Z",
    "created_at": "2026-02-02T10:20:00Z",
    "updated_at": "2026-02-02T10:30:00Z",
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
}
```

---

### DELETE /tasks/:id
Delete task. **Hanya GURU.**

**Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No authorization token provided"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Required role: GURU"
}
```

### 400 Bad Request
```json
{
  "success": false,
  "message": "Title is required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Server error while fetching users"
}
```

---

## Task Status Options
- `TODO` - Task belum dimulai
- `IN_PROGRESS` - Task sedang dikerjakan
- `DONE` - Task selesai

## Task Priority Options
- `LOW` - Prioritas rendah
- `MEDIUM` - Prioritas sedang
- `HIGH` - Prioritas tinggi

## User Roles
- `GURU` - Teacher (Full access)
- `MURID` - Student (Limited access)
