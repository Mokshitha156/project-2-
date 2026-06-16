# Developer Cheat Sheet

Quick reference for MindCanvas development.

## Startup Commands

```bash
# Install dependencies
npm install

# Development mode (auto-reload)
npm run dev

# Production mode
npm start

# Debug mode
node --inspect server.js
```

## API Quick Reference

### Authentication
```bash
# Sign Up
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"john","email":"john@example.com","password":"pass123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"pass123"}'
```

### Canvas Operations
```bash
# Save Canvas
curl -X POST http://localhost:5000/api/canvas/save \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"title":"My Art","imageData":"data:image/png;...","mood":"happy"}'

# List Canvases
curl http://localhost:5000/api/canvas/list \
  -H "Authorization: Bearer TOKEN"

# Load Canvas
curl http://localhost:5000/api/canvas/CANVAS_ID \
  -H "Authorization: Bearer TOKEN"

# Delete Canvas
curl -X DELETE http://localhost:5000/api/canvas/CANVAS_ID \
  -H "Authorization: Bearer TOKEN"
```

## Environment Variables

```env
MONGODB_URI=mongodb://localhost:27017/mindcanvas
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
```

## Directory Structure

```
project/
├── server.js                # Entry point
├── models/                  # Database schemas
│   ├── User.js
│   └── Canvas.js
├── routes/                  # API endpoints
│   ├── auth.js
│   └── canvas.js
├── middleware/              # Express middleware
│   ├── auth.js
│   └── errorHandler.js
├── package.json            # Dependencies
├── .env                    # Config
└── Frontend files (HTML/CSS/JS)
```

## Common Code Snippets

### Middleware Usage
```javascript
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('./'));
app.use(authenticateToken); // Before protected routes
```

### Database Query
```javascript
// Find canvases
const canvases = await Canvas.find({ userId }).sort({ createdAt: -1 });

// Create canvas
const canvas = await Canvas.create({ userId, title, imageData });

// Update canvas
const updated = await Canvas.findByIdAndUpdate(id, updates, { new: true });

// Delete canvas
await Canvas.findByIdAndDelete(id);
```

### API Error Response
```javascript
res.status(400).json({
  success: false,
  message: "Error description"
});
```

### Success Response
```javascript
res.json({
  success: true,
  message: "Success message",
  data: { /* data */ }
});
```

## Frontend API Integration

```javascript
// Make API request with token
const response = await fetch(`${API_BASE_URL}/endpoint`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${authToken}`
  },
  body: JSON.stringify(data)
});

const result = await response.json();
if (response.ok) {
  // Success
} else {
  // Error
}
```

## Canvas Drawing API

```javascript
// Get canvas context
const ctx = canvas.getContext('2d');

// Clear canvas
ctx.clearRect(0, 0, canvas.width, canvas.height);

// Draw
ctx.beginPath();
ctx.moveTo(x1, y1);
ctx.lineTo(x2, y2);
ctx.stroke();

// Save as image
const imageData = canvas.toDataURL('image/png');

// Load image
const img = new Image();
img.src = imageData;
ctx.drawImage(img, 0, 0);
```

## Database Indexes

```javascript
// User indexes (in schema)
unique: ['username', 'email']

// Canvas index
canvasSchema.index({ userId: 1, createdAt: -1 });
```

## Keyboard Shortcuts

| Action | Key |
|--------|-----|
| Clear console | Ctrl+L |
| Open DevTools | F12 |
| Inspect | Ctrl+Shift+C |
| Network tab | Ctrl+Shift+E |
| Console tab | Ctrl+Shift+K |

## MongoDB Operations

```bash
# Connect local
mongo

# Connect Atlas
mongo "mongodb+srv://user:pass@cluster.mongodb.net/mindcanvas"

# List databases
show dbs

# Use database
use mindcanvas

# List collections
show collections

# Find documents
db.users.find()
db.canvases.find()

# Find specific
db.canvases.find({ userId: ObjectId("...") })

# Count
db.canvases.count()

# Delete
db.canvases.deleteOne({ _id: ObjectId("...") })
```

## Development Workflow

1. **Setup**
   ```bash
   npm install
   node server.js
   ```

2. **Code Changes**
   - Edit server.js, models, routes
   - Restart server or use npm run dev
   - Check console for errors

3. **Testing**
   - Use Postman or curl for API
   - Test in browser (F12 console)
   - Check MongoDB for data

4. **Debugging**
   - Add console.log() statements
   - Use `node --inspect` for Node debugger
   - Check network tab in browser
   - Review MongoDB logs

5. **Commit**
   ```bash
   git add .
   git commit -m "Feature: description"
   git push
   ```

## Performance Tips

- Use indexes for frequently queried fields
- Limit image data size (50MB max)
- Cache JWT verification
- Use async/await properly
- Minimize database queries
- Use pagination for large datasets

## Security Checklist

- [ ] JWT_SECRET is strong (32+ chars)
- [ ] Passwords are hashed
- [ ] Routes are protected
- [ ] CORS is restricted
- [ ] Input validation exists
- [ ] Errors don't leak data
- [ ] Tokens expire
- [ ] HTTPS enabled (production)

## Debugging Tips

```javascript
// Log requests
console.log('Request:', req.method, req.path);

// Log database operations
console.log('Creating canvas:', title);

// Test authentication
console.log('User ID:', req.user.userId);

// Error handling
console.error('Error:', error.message);
```

## File Size Reference

- Base64 canvas image: ~300KB for 900x500px
- 50MB limit = ~150 stored canvases per user
- JWT token: ~500 bytes
- Database index overhead: ~1% of data

## Common Issues

| Issue | Solution |
|-------|----------|
| CORS error | Check API_BASE_URL matches server |
| Token invalid | Re-login to get new token |
| Image huge | Compress canvas or limit size |
| Memory leak | Check event listeners cleanup |
| Slow queries | Add database indexes |
| Port in use | Change PORT in .env |

## Resources

- [Express.js](https://expressjs.com)
- [Mongoose](https://mongoosejs.com)
- [MongoDB](https://mongodb.com)
- [JWT](https://jwt.io)
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

## Useful VS Code Extensions

- ES7+ React/Redux/React-Native snippets
- MongoDB for VS Code
- REST Client (test APIs directly)
- Prettier (code formatter)
- ESLint (code quality)
- Thunder Client (API testing)

## Git Commands

```bash
# Clone
git clone https://github.com/user/mindcanvas.git
cd mindcanvas

# Create branch
git checkout -b feature/new-feature

# Commit
git add .
git commit -m "Description"

# Push
git push origin feature/new-feature

# Pull latest
git pull origin main
```

## Deployment Quick Check

```bash
# Before deploy:
npm run dev        # Test locally
npm test          # Run tests
npm build         # Build if needed
git status        # Check uncommitted changes
```

## Monitoring Commands

```bash
# Check Node processes
ps aux | grep node

# Monitor memory
top

# MongoDB status
mongosh --eval "db.adminCommand('ping')"

# API health check
curl http://localhost:5000/api/health
```

---

**Tip:** Save this cheat sheet and refer back during development!
