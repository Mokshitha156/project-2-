# MindCanvas - Full-Stack Drawing Application

A full-stack drawing application with user authentication and persistent canvas storage using Node.js, Express, MongoDB, and vanilla JavaScript.

## Features

### ✨ User Authentication
- **Sign Up / Login** - Create new accounts with email and password
- **JWT Authentication** - Secure token-based authentication
- **User Profiles** - Store user information in MongoDB

### 🎨 Drawing Features
- Draw with customizable brushes (size, shape, color)
- Mood-based color palettes and background music
- Brush glow effect
- Kaleidoscope mode for symmetrical drawing
- Auto color blending
- Sound effects and ambient music
- Undo/Redo functionality
- Eraser tool
- Drawing replay feature

### 💾 Canvas Persistence
- **Save Canvases** - Save drawings with custom titles and descriptions
- **Load Previous Drawings** - Access all saved canvases anytime
- **Auto-Save** - Automatic saving every 30 seconds
- **Resume from Last Session** - Load last auto-saved canvas on login
- **Delete Canvases** - Remove unwanted drawings

## Project Structure

```
project/
├── server.js                 # Express server entry point
├── package.json             # Dependencies and scripts
├── .env                     # Environment variables
├── .gitignore              # Git ignore file
│
├── models/
│   ├── User.js             # User schema and authentication
│   └── Canvas.js           # Canvas schema for persistence
│
├── routes/
│   ├── auth.js             # Authentication endpoints
│   └── canvas.js           # Canvas CRUD endpoints
│
├── middleware/
│   ├── auth.js             # JWT authentication middleware
│   └── errorHandler.js     # Error handling middleware
│
├── index.html              # Frontend UI
├── script.js               # Frontend JavaScript with API integration
└── style.css               # Styling
```

## Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **jsonwebtoken (JWT)** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - Modern single-page application
- **Vite** - Fast build and development tooling
- **HTML5 Canvas API** - Drawing functionality
- **Fetch API** - HTTP requests to backend
- **LocalStorage** - Client-side token storage

## React Client Setup
From the project root:

```bash
npm install --prefix client
npm run client:dev
```

To build the client for production:

```bash
npm run client:build
npm start
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Install Dependencies

```bash
cd c:\Users\moksh\Downloads\samplerepo\project
npm install
```

### 2. Configure Environment Variables

Edit `.env` file:

```env
# MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/mindcanvas

# JWT secret (change in production!)
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# JWT expiration time
JWT_EXPIRE=7d

# Server port
PORT=5000

# Environment
NODE_ENV=development
```

### 3. MongoDB Setup

**Option A: Local MongoDB**
```bash
# Windows
mongod

# Or if using MongoDB service, ensure it's running
```

**Option B: MongoDB Atlas (Cloud)**
Update `MONGODB_URI` in `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mindcanvas
```

### 4. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Server will be running at `http://localhost:5000`

## API Endpoints

### Authentication (`/api/auth`)

#### Sign Up
```
POST /api/auth/signup
Body: { username, email, password }
Response: { token, user: { id, username, email } }
```

#### Login
```
POST /api/auth/login
Body: { email, password }
Response: { token, user: { id, username, email } }
```

### Canvas (`/api/canvas`) - Requires Authentication

#### Save Canvas
```
POST /api/canvas/save
Headers: Authorization: Bearer <token>
Body: { title, description, imageData, mood, features, isAutoSaved }
Response: { canvas: { _id, title, ... } }
```

#### Get All Canvases
```
GET /api/canvas/list
Headers: Authorization: Bearer <token>
Response: { canvases: [...], count }
```

#### Get Auto-saved Canvas
```
GET /api/canvas/autosave
Headers: Authorization: Bearer <token>
Response: { canvas: {...} or null }
```

#### Load Canvas
```
GET /api/canvas/:id
Headers: Authorization: Bearer <token>
Response: { canvas: {...} }
```

#### Update Canvas
```
PUT /api/canvas/:id
Headers: Authorization: Bearer <token>
Body: { title, description, imageData, mood, features }
Response: { canvas: {...} }
```

#### Delete Canvas
```
DELETE /api/canvas/:id
Headers: Authorization: Bearer <token>
Response: { message: "Canvas deleted successfully" }
```

## Usage Guide

### First Time Users
1. Click "Start Drawing" on splash screen
2. Choose "Sign Up" and create an account
3. Fill in username, email, and password
4. Click "Sign Up"

### Existing Users
1. Click "Start Drawing"
2. Click "Login"
3. Enter email and password
4. Click "Login"

### Drawing
1. Select a mood (Happy, Sad, Angry, Calm, Random)
2. Customize brush settings (size, color, shape)
3. Toggle features as desired (glow, kaleidoscope, etc.)
4. Draw on the canvas
5. Use Undo/Redo for corrections

### Saving & Loading
- **Save Canvas**: Click "💾 Save Canvas" to save with a title
- **Load Canvas**: Click "📂 Load Canvas" to view all saved drawings
- **Auto-Save**: Your work is automatically saved every 30 seconds
- **Clear**: Click "🗑️ Clear Canvas" to start fresh
- **Logout**: Click "Logout" to exit

## Auto-Save Feature

- **Timing**: Every 30 seconds of inactivity
- **Auto-save Canvas**: Stored with title "Auto-saved Canvas"
- **Resume**: On next login, you'll be asked if you want to load the auto-saved canvas
- **No Manual Action Required**: Works silently in the background

## Security Features

- **Password Hashing**: Bcrypt with salt rounds
- **JWT Authentication**: Token-based security
- **Protected Routes**: Canvas endpoints require valid JWT
- **User Isolation**: Users can only access their own canvases
- **CORS Protection**: Configured for specific origins

## Data Models

### User
```javascript
{
  _id: ObjectId,
  username: String (unique, 3+ chars),
  email: String (unique, valid email),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Canvas
```javascript
{
  _id: ObjectId,
  userId: ObjectId (references User),
  title: String,
  description: String,
  imageData: String (base64 PNG),
  mood: String (happy|sad|angry|calm|random),
  features: {
    glow: Boolean,
    kaleidoscope: Boolean,
    autoBlend: Boolean,
    sound: Boolean,
    music: Boolean
  },
  isAutoSaved: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires support for:
- HTML5 Canvas API
- Fetch API
- LocalStorage
- ES6 JavaScript

## Troubleshooting

### "Cannot connect to MongoDB"
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Verify connection string format

### "CORS error"
- Backend must be running on `http://localhost:5000`
- Ensure CORS middleware is enabled in `server.js`

### "Token expired"
- Clear browser localStorage
- Log out and log back in
- Token expires after 7 days by default

### "Canvas not loading"
- Check browser console for errors (F12)
- Ensure backend API is running
- Verify network tab shows API requests

## Performance Tips

- Browser supports drawing up to 900x500 canvas size
- Auto-save is optimized to not interfere with drawing
- Image data is compressed to base64 PNG format
- Database indexes on userId and createdAt for fast queries

## Future Enhancements

- [ ] Drawing collaboration (real-time sync)
- [ ] Advanced brush effects
- [ ] Canvas versioning and history
- [ ] Social sharing features
- [ ] Drawing contests and gallery
- [ ] Mobile app (React Native)
- [ ] Progressive Web App (PWA)
- [ ] Drawing tutorials and tips
- [ ] Mood analysis from drawings
- [ ] Cloud storage integration

## License

MIT License

## Support

For issues, questions, or suggestions, please refer to the documentation or create an issue in the repository.

---

**Happy Drawing! 🎨**

Create your masterpiece with MindCanvas - where your emotions become art.
