# API Documentation

Complete API reference for MindCanvas backend.

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Authentication Endpoints

#### POST /auth/signup
Create a new user account.

**Request:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

**Error (409):**
```json
{
  "message": "Username or email already exists"
}
```

**Validation Rules:**
- username: 3-50 characters, unique
- email: valid email format, unique
- password: minimum 6 characters

---

#### POST /auth/login
Authenticate and get JWT token.

**Request:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

**Error (401):**
```json
{
  "message": "Invalid email or password"
}
```

---

### Canvas Endpoints

All canvas endpoints require authentication.

#### POST /canvas/save
Save a new canvas or update auto-save.

**Request:**
```json
{
  "title": "My Beautiful Drawing",
  "description": "A sunset at the beach",
  "imageData": "data:image/png;base64,iVBORw0KGgoAAAANS...",
  "mood": "calm",
  "features": {
    "glow": true,
    "kaleidoscope": false,
    "autoBlend": true,
    "sound": false,
    "music": true
  },
  "isAutoSaved": false
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Canvas saved successfully",
  "canvas": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "title": "My Beautiful Drawing",
    "description": "A sunset at the beach",
    "mood": "calm",
    "isAutoSaved": false,
    "createdAt": "2024-06-16T10:30:00.000Z",
    "updatedAt": "2024-06-16T10:30:00.000Z"
  }
}
```

**Auto-save Behavior:**
- If `isAutoSaved: true`, updates the existing auto-save instead of creating new
- Auto-save canvas always has title "Auto-saved Canvas"
- Only one auto-save per user at a time

---

#### GET /canvas/list
Retrieve all canvases for the authenticated user.

**Request:**
```
GET /canvas/list
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "count": 3,
  "canvases": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "title": "My Beautiful Drawing",
      "description": "A sunset at the beach",
      "mood": "calm",
      "isAutoSaved": false,
      "createdAt": "2024-06-16T10:30:00.000Z",
      "updatedAt": "2024-06-16T10:30:00.000Z"
    }
  ]
}
```

**Sorting:** Newest first (by createdAt, descending)

---

#### GET /canvas/autosave
Get the most recent auto-saved canvas.

**Request:**
```
GET /canvas/autosave
Authorization: Bearer <token>
```

**Response (200) - With Auto-save:**
```json
{
  "success": true,
  "canvas": {
    "_id": "507f1f77bcf86cd799439013",
    "userId": "507f1f77bcf86cd799439012",
    "title": "Auto-saved Canvas",
    "imageData": "data:image/png;base64,...",
    "mood": "random",
    "isAutoSaved": true,
    "createdAt": "2024-06-16T10:25:00.000Z",
    "updatedAt": "2024-06-16T10:35:00.000Z"
  }
}
```

**Response (200) - No Auto-save:**
```json
{
  "success": true,
  "canvas": null,
  "message": "No auto-saved canvas found"
}
```

---

#### GET /canvas/:id
Get a specific canvas by ID.

**Request:**
```
GET /canvas/507f1f77bcf86cd799439011
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "canvas": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "title": "My Beautiful Drawing",
    "description": "A sunset at the beach",
    "imageData": "data:image/png;base64,...",
    "mood": "calm",
    "features": {
      "glow": true,
      "kaleidoscope": false,
      "autoBlend": true,
      "sound": false,
      "music": true
    },
    "isAutoSaved": false,
    "createdAt": "2024-06-16T10:30:00.000Z",
    "updatedAt": "2024-06-16T10:30:00.000Z"
  }
}
```

**Error (404):**
```json
{
  "message": "Canvas not found"
}
```

---

#### PUT /canvas/:id
Update an existing canvas.

**Request:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "imageData": "data:image/png;base64,...",
  "mood": "happy",
  "features": {
    "glow": false,
    "kaleidoscope": true
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Canvas updated successfully",
  "canvas": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "title": "Updated Title",
    "description": "Updated description",
    "mood": "happy",
    "updatedAt": "2024-06-16T10:45:00.000Z"
  }
}
```

**Error (404):**
```json
{
  "message": "Canvas not found"
}
```

---

#### DELETE /canvas/:id
Delete a canvas.

**Request:**
```
DELETE /canvas/507f1f77bcf86cd799439011
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Canvas deleted successfully"
}
```

**Error (404):**
```json
{
  "message": "Canvas not found"
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Token expired or invalid |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate email/username |
| 500 | Server Error - Internal server error |

---

## Image Data Format

Canvas images are stored as base64 PNG data URLs:
```
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...
```

To convert canvas to this format:
```javascript
const imageData = canvas.toDataURL('image/png');
```

To load back to canvas:
```javascript
const img = new Image();
img.onload = () => {
  ctx.drawImage(img, 0, 0);
};
img.src = imageData;
```

---

## JWT Token

Tokens are JWT format with payload:
```json
{
  "userId": "507f1f77bcf86cd799439012",
  "iat": 1623900000,
  "exp": 1624504800
}
```

**Token expiration:** 7 days from creation
**Refresh:** Re-login to get a new token

---

## Rate Limiting

No rate limiting currently implemented. For production, consider adding:
- Login attempts: 5 per minute
- API requests: 100 per minute per user
- File uploads: 10MB limit (already configured)

---

## Error Handling

All errors return JSON format:
```json
{
  "success": false,
  "message": "Error description"
}
```

---

## Example Flow

### 1. Sign Up
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "artist123",
    "email": "artist@example.com",
    "password": "mysecurepass"
  }'
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "...", "username": "artist123" }
}
```

### 2. Save a Drawing
```bash
curl -X POST http://localhost:5000/api/canvas/save \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "title": "Sunset",
    "description": "Beautiful evening",
    "imageData": "data:image/png;base64,...",
    "mood": "calm",
    "isAutoSaved": false
  }'
```

### 3. List All Canvases
```bash
curl http://localhost:5000/api/canvas/list \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 4. Load a Canvas
```bash
curl http://localhost:5000/api/canvas/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Database Schema

### User
```javascript
{
  _id: ObjectId,
  username: String,           // Unique, 3-50 chars
  email: String,             // Unique, valid email
  password: String,          // Hashed with bcrypt
  createdAt: Date,
  updatedAt: Date
}
```

### Canvas
```javascript
{
  _id: ObjectId,
  userId: ObjectId,          // References User
  title: String,             // Required
  description: String,       // Optional
  imageData: String,         // Base64 PNG
  mood: String,              // happy|sad|angry|calm|random
  features: Object,          // { glow, kaleidoscope, ... }
  isAutoSaved: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- Canvas: `{ userId: 1, createdAt: -1 }` for fast retrieval

---

## Security Notes

1. **Password Hashing:** bcrypt with 10 salt rounds
2. **JWT Secret:** Should be 32+ characters in production
3. **HTTPS:** Use in production (not HTTP)
4. **CORS:** Configured for development, restrict in production
5. **Input Validation:** All inputs validated server-side
6. **Token Storage:** Keep tokens in httpOnly cookies (recommended for production)

---

## Development Tools

### Postman Collection

Import this collection for easy API testing:
```json
{
  "info": {
    "name": "MindCanvas API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  }
}
```

### MongoDB Compass
View/edit MongoDB data visually:
1. Connect to `mongodb://localhost:27017`
2. Navigate to `mindcanvas` database
3. View `users` and `canvases` collections

---

## Support

For API issues or questions:
1. Check server logs: `node server.js`
2. Verify MongoDB connection
3. Check Authorization header format
4. Review request payload against schema
5. Check browser console for client-side errors

---

**API Version:** 1.0.0  
**Last Updated:** June 2024
