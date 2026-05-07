# Projects and Tasks REST API Documentation

## Overview
This API provides CRUD operations for Projects and Tasks with proper authentication, authorization, and data validation.

## Authentication(only register, signin, profile)
All endpoints require a JWT token in the `Authorization` header:
```
Authorization: Bearer <token>
```

Get a token by logging in:
```
POST /api/auth/login
```

---

## Projects Endpoints

### 1. Create Project
**POST** `/api/projects`

**Request Body:**
```json
{
  "name": "My Project",
  "description": "Optional project description"
}
```

**Validation Rules:**
- `name` (required): Non-empty string, max 255 characters
- `description` (optional): String

**Response (201):**
```json
{
  "message": "Project created successfully",
  "project": {
    "id": "uuid",
    "name": "My Project",
    "description": "Optional project description",
    "ownerId": "user-id",
    "owner": {
      "id": "user-id",
      "email": "user@example.com"
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 2. Get All Projects
**GET** `/api/projects`

**Response (200):**
```json
{
  "message": "Projects retrieved successfully",
  "count": 2,
  "projects": [
    {
      "id": "uuid",
      "name": "Project 1",
      "description": "Description",
      "ownerId": "user-id",
      "owner": {
        "id": "user-id",
        "email": "user@example.com"
      },
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z",
      "_count": {
        "tasks": 5
      }
    }
  ]
}
```

---

### 3. Get Project by ID
**GET** `/api/projects/:projectId`

**URL Parameters:**
- `projectId` (required): Project UUID

**Response (200):**
```json
{
  "message": "Project retrieved successfully",
  "project": {
    "id": "uuid",
    "name": "My Project",
    "description": "Description",
    "ownerId": "user-id",
    "owner": {
      "id": "user-id",
      "email": "user@example.com"
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z",
    "tasks": [
      {
        "id": "task-uuid",
        "title": "Task Title",
        "description": "Task Description",
        "status": "todo",
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-15T10:30:00Z"
      }
    ],
    "_count": {
      "tasks": 1
    }
  }
}
```

**Error Responses:**
- `401`: Unauthorized (no token)
- `403`: Access denied (not project owner)
- `404`: Project not found

---

### 4. Delete Project
**DELETE** `/api/projects/:projectId`

**URL Parameters:**
- `projectId` (required): Project UUID

**Authorization:**
- Only the project owner can delete the project

**Response (200):**
```json
{
  "message": "Project deleted successfully"
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: Only project owner can delete
- `404`: Project not found

---

## Tasks Endpoints

### 1. Create Task
**POST** `/api/projects/:projectId/tasks`

**URL Parameters:**
- `projectId` (required): Project UUID

**Request Body:**
```json
{
  "title": "Task Title",
  "description": "Optional task description"
}
```

**Validation Rules:**
- `title` (required): Non-empty string, max 255 characters
- `description` (optional): String
- Default status: "todo"

**Response (201):**
```json
{
  "message": "Task created successfully",
  "task": {
    "id": "task-uuid",
    "title": "Task Title",
    "description": "Optional task description",
    "status": "todo",
    "projectId": "project-uuid",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: You can only create tasks in your own projects
- `404`: Project not found

---

### 2. Get Tasks by Project
**GET** `/api/projects/:projectId/tasks`

**URL Parameters:**
- `projectId` (required): Project UUID

**Response (200):**
```json
{
  "message": "Tasks retrieved successfully",
  "projectId": "project-uuid",
  "count": 3,
  "tasks": [
    {
      "id": "task-uuid",
      "title": "Task 1",
      "description": "Description",
      "status": "todo",
      "projectId": "project-uuid",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: Access denied (not project owner)
- `404`: Project not found

---

### 3. Update Task Status
**PATCH** `/api/projects/:projectId/tasks/:taskId/status`

**URL Parameters:**
- `projectId` (required): Project UUID
- `taskId` (required): Task UUID

**Request Body:**
```json
{
  "status": "in-progress"
}
```

**Valid Status Values:**
- `"todo"`
- `"in-progress"`
- `"done"`

**Response (200):**
```json
{
  "message": "Task status updated successfully",
  "task": {
    "id": "task-uuid",
    "title": "Task Title",
    "description": "Description",
    "status": "in-progress",
    "projectId": "project-uuid",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:35:00Z"
  }
}
```

**Validation Rules:**
- `status` (required): Must be one of: "todo", "in-progress", "done"

**Error Responses:**
- `400`: Invalid status value
- `401`: Unauthorized
- `403`: Access denied
- `404`: Project or Task not found

---

### 4. Delete Task
**DELETE** `/api/projects/:projectId/tasks/:taskId`

**URL Parameters:**
- `projectId` (required): Project UUID
- `taskId` (required): Task UUID

**Authorization:**
- User must be the project owner

**Response (200):**
```json
{
  "message": "Task deleted successfully"
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: Access denied
- `404`: Project or Task not found

---

## Database Schema

### Project Model
```
- id: UUID (primary key)
- name: String (required, max 255)
- description: Text (optional)
- ownerId: UUID (foreign key to User)
- owner: User relationship
- tasks: Task[] relationship
- createdAt: DateTime
- updatedAt: DateTime
```

### Task Model
```
- id: UUID (primary key)
- title: String (required, max 255)
- description: Text (optional)
- status: String (default: "todo")
  Valid values: "todo", "in-progress", "done"
- projectId: UUID (foreign key to Project)
- project: Project relationship
- createdAt: DateTime
- updatedAt: DateTime
```

---

## Error Handling

All endpoints return errors in the following format:

**4xx Error:**
```json
{
  "message": "Error description",
  "errors": ["Additional error details (if validation)"]
}
```

**5xx Error:**
```json
{
  "message": "Internal server error"
}
```

---

## Implementation Notes

1. **Authentication**: All endpoints use JWT tokens from authentication
2. **Authorization**: Project operations are restricted to project owners
3. **Cascading Delete**: Deleting a project automatically deletes all associated tasks
4. **DTO Validation**: All inputs are validated before processing
5. **Relationships**: Proper foreign key constraints maintain data integrity
6. **Response Consistency**: All successful responses include descriptive messages and data

---

## Example Workflow

1. **Register & Login**
   ```bash
   POST /api/auth/login
   ```
   Save the returned token

2. **Create a Project**
   ```bash
   POST /api/projects
   Authorization: Bearer <token>
   Body: { "name": "My Project", "description": "..." }
   ```
   Save the returned `project.id`

3. **Create Tasks**
   ```bash
   POST /api/projects/:projectId/tasks
   Authorization: Bearer <token>
   Body: { "title": "Task 1", "description": "..." }
   ```

4. **Update Task Status**
   ```bash
   PATCH /api/projects/:projectId/tasks/:taskId/status
   Authorization: Bearer <token>
   Body: { "status": "in-progress" }
   ```

5. **Get Project with Tasks**
   ```bash
   GET /api/projects/:projectId
   Authorization: Bearer <token>
   ```

6. **Delete Operations**
   ```bash
   DELETE /api/projects/:projectId/tasks/:taskId
   DELETE /api/projects/:projectId
   Authorization: Bearer <token>
   ```
