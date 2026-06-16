# Quick Start Guide

Get MindCanvas up and running in 5 minutes!

## Step 1: Install Dependencies
```bash
npm install
```

## Step 2: Set Up MongoDB

### Option A: Using Local MongoDB
Make sure MongoDB is running on your system (default: `mongodb://localhost:27017`)

### Option B: Using MongoDB Atlas (Cloud)
1. Go to [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a free account
3. Create a cluster
4. Get your connection string
5. Update `.env` file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mindcanvas
   ```

## Step 3: Configure Environment

The `.env` file is already configured with defaults:
```env
MONGODB_URI=mongodb://localhost:27017/mindcanvas
JWT_SECRET=your_super_secret_jwt_key_change_in_production
PORT=5000
NODE_ENV=development
```

For production, update:
- `JWT_SECRET` - Generate a strong random string
- `MONGODB_URI` - Use your production database
- `NODE_ENV=production`

## Step 4: Start the Server

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

You should see:
```
MongoDB connected
Server running on port 5000
```

## Step 5: Open the Application

1. Open browser to `http://localhost:5000`
2. Click "Start Drawing"
3. Sign up with email and password
4. Start drawing!

## Quick Test

### Create a Test Account
- Username: `testuser`
- Email: `test@example.com`
- Password: `password123`

### Test Drawing & Saving
1. Select a mood
2. Draw something on the canvas
3. Click "💾 Save Canvas"
4. Refresh the page
5. Login again to see your saved drawing in "📂 Load Canvas"

## Common Issues & Solutions

| Problem | Solution |
|---------|----------|
| "Cannot connect to MongoDB" | Ensure MongoDB is running or check your Atlas connection string |
| "Port 5000 already in use" | Change PORT in `.env` to another number (e.g., 5001) |
| "CORS error when drawing" | Ensure backend is running at `http://localhost:5000` |
| "Canvas won't load" | Check browser console (F12) for JavaScript errors |

## File Structure
```
project/
├── server.js           # Main server file
├── models/             # Database schemas
├── routes/             # API endpoints
├── middleware/         # Auth & error handling
├── index.html          # Frontend UI
├── script.js           # Frontend logic
├── style.css           # Styling
├── package.json        # Dependencies
├── .env               # Configuration
└── README.md          # Full documentation
```

## Available Features

### Drawing Tools
- 🎨 **Color Picker** - Choose any color
- 🖌️ **Brush Size** - Adjust brush diameter (1-40px)
- ✨ **Brush Shape** - Round or Square
- 🧼 **Eraser** - Clear specific areas
- ↩️ **Undo/Redo** - Correct mistakes
- ▶️ **Replay** - Watch your drawing being created

### Effects & Moods
- 😊 **Happy** - Bright colors + upbeat music
- 😢 **Sad** - Cool tones + melancholic music
- 😡 **Angry** - Dark colors + intense music
- 😌 **Calm** - Soft tones + ambient music
- 🎲 **Random** - Surprise yourself!

### Feature Toggles
- ✨ **Brush Glow** - Glowing effect around brush
- 🔄 **Kaleidoscope Mode** - Mirror your strokes
- 🌈 **Auto Color Blend** - Random colors per stroke
- 🔊 **Sound FX** - Drawing sounds
- 🎵 **Background Music** - Mood-based tracks

### Canvas Management
- 💾 **Save Canvas** - Store with title & description
- 📂 **Load Canvas** - Retrieve previous drawings
- 🗑️ **Clear Canvas** - Start fresh
- 💾 **Auto-Save** - Every 30 seconds (automatic)
- 📥 **Auto-Load** - Resume last session

## MongoDB Collections

### Users Collection
Stores user accounts with:
- Username, Email
- Hashed Password
- Account creation date

### Canvases Collection
Stores drawings with:
- Canvas image data (base64)
- Title & Description
- Mood & Features used
- Timestamps (creation & last update)
- Auto-save flag

## Next Steps

After getting it running:
1. Create an account
2. Draw something and save it
3. Refresh and load it back
4. Invite others to create accounts
5. Check `POST /api/canvas/list` to see the data

## API Testing

### Using cURL or Postman

**Sign Up:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Save Canvas:**
```bash
curl -X POST http://localhost:5000/api/canvas/save \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"My Drawing","description":"Test","imageData":"data:image/png;...","mood":"happy","isAutoSaved":false}'
```

## Support & Help

- Check `README.md` for detailed documentation
- Review `.env` file for configuration options
- Check browser console (F12) for error messages
- Verify MongoDB connection in server logs

---

**Ready to create? Happy drawing! 🎨**
