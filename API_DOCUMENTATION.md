# Standalone API Documentation: PulseChat API

**Base URL**: `https://frontend-task-chatapp.onrender.com`  
**API Version**: `1.0.0`  
**Specification Standard**: OpenAPI 3.0 / Swagger  

---

## 1. Overview & Authentication Strategy

The PulseChat API facilitates real-time user authentication, user search, 1-on-1 direct conversations, multi-participant group management, and message history indexing.

- **Zero-Friction Registration**: There is no separate `/auth/register` route. Passing a phone number to `/auth/login` checks the database. If the phone is new, a user account is automatically created and returned.
- **Session Identification**: Requests identify authenticated users via `Authorization: Bearer <token>` or `X-User-Id: <user_id>`.

---

## 2. API Endpoints

### 2.1 `POST /auth/login`
**Description**: Authenticates existing users or automatically registers new phone numbers.

- **Request Body** (`application/json`):
  ```json
  {
    "phone": "+15551234567",
    "name": "Ada Lovelace"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "user": {
      "id": "665f0c2a9b1e4a0012ab34cd",
      "phone": "+15551234567",
      "name": "Ada Lovelace",
      "createdAt": "2026-08-22T08:00:00.000Z"
    },
    "token": "ey..."
  }
  ```

---

### 2.2 `GET /auth/me`
**Description**: Fetches current authenticated user profile details.

- **Response** (`200 OK`):
  ```json
  {
    "id": "665f0c2a9b1e4a0012ab34cd",
    "phone": "+15551234567",
    "name": "Ada Lovelace"
  }
  ```

---

### 2.3 `GET /users/search`
**Description**: Search registered users by name or phone number.

- **Query Parameters**:
  - `q` (string, required): Search query string (e.g. `Ada` or `+1555`).
- **Response** (`200 OK`):
  ```json
  [
    {
      "id": "665f0c2a9b1e4a0012ab34cd",
      "phone": "+15551234567",
      "name": "Ada Lovelace"
    }
  ]
  ```

---

### 2.4 `GET /conversations`
**Description**: Lists all 1-on-1 and group conversations involving the authenticated user.

- **Response** (`200 OK`):
  ```json
  [
    {
      "id": "conv_123",
      "isGroup": false,
      "participantIds": ["665f0c2a9b1e4a0012ab34cd", "usr_99"],
      "lastMessage": {
        "id": "msg_001",
        "conversationId": "conv_123",
        "senderId": "usr_99",
        "text": "Hello Ada!",
        "createdAt": "2026-08-22T08:25:00.000Z"
      },
      "createdAt": "2026-08-22T08:00:00.000Z"
    }
  ]
  ```

---

### 2.5 `POST /conversations`
**Description**: Start a direct 1-to-1 conversation with another user.

- **Request Body** (`application/json`):
  ```json
  {
    "userId": "usr_99"
  }
  ```
- **Response** (`200 OK / 201 Created`):
  ```json
  {
    "id": "conv_123",
    "isGroup": false,
    "participantIds": ["665f0c2a9b1e4a0012ab34cd", "usr_99"],
    "createdAt": "2026-08-22T08:00:00.000Z"
  }
  ```

---

### 2.6 `POST /conversations/group`
**Description**: Create a new group conversation with multiple participants.

- **Request Body** (`application/json`):
  ```json
  {
    "name": "Frontend Engineering Team",
    "participantIds": ["usr_99", "usr_101"]
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "id": "group_conv_777",
    "isGroup": true,
    "name": "Frontend Engineering Team",
    "participantIds": ["665f0c2a9b1e4a0012ab34cd", "usr_99", "usr_101"],
    "adminIds": ["665f0c2a9b1e4a0012ab34cd"],
    "createdAt": "2026-08-22T08:30:00.000Z"
  }
  ```

---

### 2.7 `GET /conversations/{id}/messages`
**Description**: Retrieves conversation message history.

- **Path Parameters**: `id` (conversation ID)
- **Query Parameters**:
  - `limit` (integer, optional): Max messages per page (default: 50)
  - `before` (string, optional): Message ID cursor for pagination
- **Response** (`200 OK`):
  ```json
  [
    {
      "id": "msg_001",
      "conversationId": "group_conv_777",
      "senderId": "usr_99",
      "senderName": "Grace Hopper",
      "text": "Deployment built successfully!",
      "createdAt": "2026-08-22T08:31:00.000Z"
    }
  ]
  ```

---

### 2.8 `POST /messages`
**Description**: Sends a message to an active conversation.

- **Request Body** (`application/json`):
  ```json
  {
    "conversationId": "group_conv_777",
    "text": "Awesome! Pulling the latest changes now."
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "id": "msg_002",
    "conversationId": "group_conv_777",
    "senderId": "665f0c2a9b1e4a0012ab34cd",
    "text": "Awesome! Pulling the latest changes now.",
    "createdAt": "2026-08-22T08:32:00.000Z"
  }
  ```

---

### 2.9 Group Management Endpoints

- **`POST /conversations/{id}/participants`**: Add member user IDs.
- **`DELETE /conversations/{id}/participants/{userId}`**: Remove member or leave group.
- **`POST /conversations/{id}/admins`**: Promote member to admin.
- **`PATCH /conversations/{id}`**: Rename group title.
- **`GET /health`**: Server health check (`{"status": "ok"}`).
