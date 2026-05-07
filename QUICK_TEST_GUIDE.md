# Projects & Tasks API - Quick Test Guide

## 🧪 Test These Endpoints in Postman/Thunder Client

### 1️⃣ Authentication (Get Token)
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```
**Response**: Copy the `token` value for the next requests

---

### 2️⃣ PROJECT ENDPOINTS

#### Create Project
```
POST http://localhost:5000/api/projects
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "name": "My Project",
  "description": "This is a test project"
}
```
**Expected**: 201 status, save the `project.id`

#### Get All Projects
```
GET http://localhost:5000/api/projects
Authorization: Bearer YOUR_TOKEN_HERE
```
**Expected**: 200 status, array of projects

#### Get Project by ID
```
GET http://localhost:5000/api/projects/{projectId}
Authorization: Bearer YOUR_TOKEN_HERE
```
**Expected**: 200 status, project with nested tasks array

#### Delete Project
```
DELETE http://localhost:5000/api/projects/{projectId}
Authorization: Bearer YOUR_TOKEN_HERE
```
**Expected**: 200 status, success message

---

### 3️⃣ TASK ENDPOINTS

#### Create Task
```
POST http://localhost:5000/api/projects/{projectId}/tasks
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "title": "Build login form",
  "description": "Create responsive login form with validation"
}
```
**Expected**: 201 status, save the `task.id`

#### Get All Tasks for Project
```
GET http://localhost:5000/api/projects/{projectId}/tasks
Authorization: Bearer YOUR_TOKEN_HERE
```
**Expected**: 200 status, array of tasks

#### Update Task Status
```
PATCH http://localhost:5000/api/projects/{projectId}/tasks/{taskId}/status
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "status": "in-progress"
}
```
**Valid statuses**: "todo", "in-progress", "done"
**Expected**: 200 status, updated task

#### Delete Task
```
DELETE http://localhost:5000/api/projects/{projectId}/tasks/{taskId}
Authorization: Bearer YOUR_TOKEN_HERE
```
**Expected**: 200 status, success message

---

## 🔄 Complete Workflow Test

1. **Login**
   ```
   POST /api/auth/login
   → Get token
   ```

2. **Create Project**
   ```
   POST /api/projects
   → Get projectId
   ```

3. **Create Task 1**
   ```
   POST /api/projects/{projectId}/tasks
   → Title: "Design mockups"
   → Get taskId1
   ```

4. **Create Task 2**
   ```
   POST /api/projects/{projectId}/tasks
   → Title: "Implement backend"
   ```

5. **Get Project with Tasks**
   ```
   GET /api/projects/{projectId}
   → Should show project with 2 tasks
   ```

6. **Update Task 1 Status**
   ```
   PATCH /api/projects/{projectId}/tasks/{taskId1}/status
   → status: "in-progress"
   ```

7. **Get Tasks by Project**
   ```
   GET /api/projects/{projectId}/tasks
   → Should show task1 as "in-progress"
   ```

8. **Delete Task 2**
   ```
   DELETE /api/projects/{projectId}/tasks/{taskId2}
   ```

9. **Get Project Again**
   ```
   GET /api/projects/{projectId}
   → Should now show only 1 task
   ```

10. **Delete Project**
    ```
    DELETE /api/projects/{projectId}
    → Should also delete remaining task
    ```

---

## ✅ Validation Test Cases

### Invalid Project Name
```json
{
  "name": "",
  "description": "Test"
}
```
**Expected**: 400 error - "Project name is required"

### Missing Task Title
```json
{
  "description": "Test task"
}
```
**Expected**: 400 error - "Task title is required"

### Invalid Task Status
```json
{
  "status": "pending"
}
```
**Expected**: 400 error - "Task status must be one of: todo, in-progress, done"

### Missing Authorization Header
```
GET /api/projects
(No Authorization header)
```
**Expected**: 401 error - "No token provided"

### Invalid Token
```
GET /api/projects
Authorization: Bearer invalid_token_here
```
**Expected**: 401 error - "Invalid token"

### Unauthorized Access (another user's project)
```
DELETE /api/projects/{someone_else_project_id}
Authorization: Bearer YOUR_TOKEN
```
**Expected**: 403 error - "Access denied" or "Only project owner can delete"

---

## 🎯 Response Examples

### Success Response
```json
{
  "message": "Project created successfully",
  "project": {
    "id": "12345678-1234-1234-1234-123456789012",
    "name": "My Project",
    "description": "Test project",
    "ownerId": "user-id-here",
    "owner": {
      "id": "user-id-here",
      "email": "user@example.com"
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Error Response
```json
{
  "message": "Validation error",
  "errors": [
    "Project name is required and must be a non-empty string",
    "Project name must not exceed 255 characters"
  ]
}
```

### Validation Error Response
```json
{
  "message": "Validation error",
  "errors": ["Task status must be one of: todo, in-progress, done"]
}
```

---

## 🚨 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| 401 Unauthorized | Check token is copied correctly from login response |
| 403 Access Denied | Verify you're the project owner |
| 404 Not Found | Check projectId and taskId are correct |
| 400 Invalid Status | Use only: "todo", "in-progress", or "done" |
| 500 Server Error | Check server logs, ensure Prisma migration ran |
| Token expired | Login again to get new token |

---

## 📝 Notes

- Replace `{projectId}` and `{taskId}` with actual UUIDs from responses
- Replace `YOUR_TOKEN_HERE` with actual token from login
- All requests require proper JSON Content-Type header
- Task status defaults to "todo" when created
- Deleting a project cascades delete to all tasks
- Timestamps are in ISO 8601 format (UTC)

---

## 🔗 Related Files

- Full API Documentation: `API_DOCUMENTATION.md`
- Implementation Summary: `IMPLEMENTATION_SUMMARY.md`
- Database Schema: `prisma/schema.prisma`
- Controllers: `controllers/projectController.js`, `controllers/taskController.js`
- Routes: `routes/projectRoutes.js`, `routes/taskRoutes.js`
