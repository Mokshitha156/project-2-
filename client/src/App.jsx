import { useEffect, useMemo, useRef, useState } from 'react';

const API_BASE_URL = "/api";
const AUTO_SAVE_INTERVAL = 30000;
const DEFAULT_CANVAS_WIDTH = 900;
const DEFAULT_CANVAS_HEIGHT = 500;

const MOOD_PRESETS = {
  happy: '#ff8c42',
  sad: '#4a90e2',
  angry: '#d32f2f',
  calm: '#2e7d32',
  motivated: '#764BA2',
  random: '#000000',
};

const MOOD_THEMES = {
  happy: {
    gradient: 'linear-gradient(135deg, #FFD93D, #FF8400)',
    accent: '#ff8c42',
    glow: 'rgba(255, 140, 66, 0.3)',
    quote: '✨ Happiness grows when shared.',
    animation: 'confetti',
  },
  calm: {
    gradient: 'linear-gradient(135deg, #89CFF0, #6EE7B7)',
    accent: '#2e7d32',
    glow: 'rgba(46, 125, 50, 0.3)',
    quote: '🌊 Slow down. Everything is unfolding.',
    animation: 'waves',
  },
  angry: {
    gradient: 'linear-gradient(135deg, #d32f2f, #c62828)',
    accent: '#d32f2f',
    glow: 'rgba(211, 47, 47, 0.3)',
    quote: '⚡ Channel your power.',
    animation: 'shake',
  },
  sad: {
    gradient: 'linear-gradient(135deg, #607D8B, #455A64)',
    accent: '#4a90e2',
    glow: 'rgba(74, 144, 226, 0.3)',
    quote: '💙 It\'s okay to rest.',
    animation: 'rain',
  },
  motivated: {
    gradient: 'linear-gradient(135deg,#667EEA,#764BA2)',
    accent: '#764BA2',
    glow: 'rgba(118,75,162,.3)',
    quote: '🚀 Small progress is still progress.',
    animation: 'particles',
  },
  random: {
    gradient: 'linear-gradient(135deg, #9c27b0, #667EEA)',
    accent: '#9c27b0',
    glow: 'rgba(156, 39, 176, 0.3)',
    quote: '🎲 Embrace the chaos.',
    animation: 'sparkle',
  },
};

const MOOD_EMOJIS = {
  happy: '😊',
  sad: '😢',
  angry: '😡',
  calm: '😌',
  motivated: '🚀',
  random: '🎲',
};
function MoodAnimation({ mood }) {
  return (
    <div className={`mood-animation ${MOOD_THEMES[mood]?.animation}`}>
      {[...Array(30)].map((_, i) => (
        <span
          key={i}
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 8}s`,
          }}
        />
      ))}
    </div>
  );
}
function App() {
  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem('currentUser');
    return stored ? JSON.parse(stored) : null;
  });
  const [authMode, setAuthMode] = useState('login');
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [savedCanvases, setSavedCanvases] = useState([]);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [currentMood, setCurrentMood] = useState('random');
  const [moodNote, setMoodNote] = useState('');
  const [brushColor, setBrushColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(6);
  const [brushShape, setBrushShape] = useState('round');
  const [toggleGlow, setToggleGlow] = useState(true);
  const [toggleKaleido, setToggleKaleido] = useState(false);
  const [toggleBlend, setToggleBlend] = useState(false);
  const [toggleSound, setToggleSound] = useState(false);
  const [canvasSaved, setCanvasSaved] = useState(false);
  const [moodEffect, setMoodEffect] = useState(null);

  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef([0, 0]);
  const strokeHistoryRef = useRef([]);
  const redoStackRef = useRef([]);
  const drawingPathRef = useRef([]);
  const autoSaveRef = useRef(null);
  const soundRef = useRef(null);

  const authHeaders = useMemo(
    () => ({ Authorization: authToken ? `Bearer ${authToken}` : '' }),
    [authToken]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = DEFAULT_CANVAS_WIDTH;
    canvas.height = DEFAULT_CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    contextRef.current = ctx;
  }, []);

  useEffect(() => {
    if (!contextRef.current) return;
    contextRef.current.lineWidth = brushSize;
    contextRef.current.lineCap = brushShape;
  }, [brushSize, brushShape]);

  useEffect(() => {
    if (!contextRef.current) return;
    contextRef.current.strokeStyle = toggleBlend ? getRandomColor() : brushColor;
  }, [brushColor, toggleBlend]);

  useEffect(() => {
    if (!authToken) return;

    loadAutoSavedCanvas();
    autoSaveRef.current = setInterval(autoSaveCanvas, AUTO_SAVE_INTERVAL);
    return () => clearInterval(autoSaveRef.current);
  }, [authToken]);

  const updateForm = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const persistUser = (token, user) => {
    setAuthToken(token);
    setCurrentUser(user);
    localStorage.setItem('authToken', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setMessage('');
  };

  const handleResponse = async response => {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Request failed');
    }
    return data;
  };

  const handleSignup = async event => {
    event.preventDefault();
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await handleResponse(response);
      persistUser(data.token, data.user);
      setMessage('Signup successful!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLogin = async event => {
    event.preventDefault();
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });
      const data = await handleResponse(response);
      persistUser(data.token, data.user);
      setMessage('Login successful!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    clearInterval(autoSaveRef.current);
    setMessage('Logged out.');
  };

  const saveCanvas = async () => {
    if (!authToken) {
      setMessage('Please log in first.');
      return;
    }

    const title = window.prompt('Enter canvas title:', 'My MindCanvas');
    if (!title) return;

    const description = window.prompt('Enter description (optional):', '') || '';
    const canvas = canvasRef.current;
    const imageData = canvas.toDataURL('image/png');

    try {
      const response = await fetch(`${API_BASE_URL}/canvas/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          title,
          description,
          imageData,
          mood: currentMood,
          features: {
            glow: toggleGlow,
            kaleidoscope: toggleKaleido,
            autoBlend: toggleBlend,
            sound: toggleSound,
          },
          isAutoSaved: false,
        }),
      });
      await handleResponse(response);
      setCanvasSaved(true);
      setMessage('Canvas saved successfully.');
      loadCanvases();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const autoSaveCanvas = async () => {
    if (!authToken || !hasCanvasContent()) return;

    const canvas = canvasRef.current;
    const imageData = canvas.toDataURL('image/png');
    try {
      await fetch(`${API_BASE_URL}/canvas/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          title: 'Auto-saved Canvas',
          description: `Auto-saved at ${new Date().toLocaleTimeString()}`,
          imageData,
          mood: currentMood,
          features: {},
          isAutoSaved: true,
        }),
      });
    } catch (error) {
      console.error('Auto-save error:', error);
    }
  };

  const loadCanvases = async () => {
    if (!authToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/canvas/list`, {
        headers: authHeaders,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to load canvases');
      }
      setSavedCanvases(data.canvases || []);
    } catch (error) {
      setMessage(error.message);
      console.error(error);
    }
  };

  const loadCanvas = async canvasId => {
    if (!authToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/canvas/${canvasId}`, {
        headers: authHeaders,
      });
      const data = await handleResponse(response);
      const img = new Image();
      img.onload = () => {
        const ctx = contextRef.current;
        ctx.clearRect(0, 0, DEFAULT_CANVAS_WIDTH, DEFAULT_CANVAS_HEIGHT);
        ctx.drawImage(img, 0, 0);
        setIsLoadModalOpen(false);
      };
      img.src = data.canvas.imageData;
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteCanvas = async canvasId => {
    if (!window.confirm('Delete this canvas?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/canvas/${canvasId}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      await handleResponse(response);
      loadCanvases();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const loadAutoSavedCanvas = async () => {
    if (!authToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/canvas/autosave`, {
        headers: authHeaders,
      });
      const data = await handleResponse(response);
      if (data.canvas) {
        const shouldLoad = window.confirm('You have an auto-saved canvas. Load it?');
        if (shouldLoad) {
          const img = new Image();
          img.onload = () => {
            const ctx = contextRef.current;
            ctx.clearRect(0, 0, DEFAULT_CANVAS_WIDTH, DEFAULT_CANVAS_HEIGHT);
            ctx.drawImage(img, 0, 0);
          };
          img.src = data.canvas.imageData;
        }
      }
    } catch (error) {
      console.error('Error loading auto-saved canvas:', error);
    }
  };

  const hasCanvasContent = () => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) return false;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return imageData.data.some(value => value !== 255 && value !== 0);
  };

  const clearCanvas = () => {
    if (!window.confirm('Clear the entire canvas?')) return;
    const ctx = contextRef.current;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, DEFAULT_CANVAS_WIDTH, DEFAULT_CANVAS_HEIGHT);
    strokeHistoryRef.current = [];
    redoStackRef.current = [];
    drawingPathRef.current = [];
    setCanvasSaved(false);
  };

  const getCanvasCoordinates = event => {
    const canvas = canvasRef.current;
    if (!canvas) return [0, 0];
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    return [x, y];
  };

  const handlePointerDown = event => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawingRef.current = true;
    const [x, y] = getCanvasCoordinates(event);
    const ctx = contextRef.current;
    strokeHistoryRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    drawingPathRef.current = [[x, y]];
    lastPointRef.current = [x, y];
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = event => {
    if (!drawingRef.current) return;
    const [x, y] = getCanvasCoordinates(event);
    const ctx = contextRef.current;

    if (toggleSound && soundRef.current) {
      soundRef.current.currentTime = 0;
      soundRef.current.play().catch(() => { });
    }

    ctx.lineWidth = brushSize;
    ctx.lineJoin = 'round';
    ctx.lineCap = brushShape;
    ctx.strokeStyle = toggleBlend ? getRandomColor() : brushColor;
    ctx.shadowBlur = toggleGlow ? 10 : 0;
    ctx.shadowColor = ctx.strokeStyle;

    drawStroke(x, y);
    drawingPathRef.current.push([x, y]);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const drawStroke = (x, y) => {
    const ctx = contextRef.current;
    const [lastX, lastY] = lastPointRef.current;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (toggleKaleido) {
      const cx = DEFAULT_CANVAS_WIDTH / 2;
      const cy = DEFAULT_CANVAS_HEIGHT / 2;
      const dx = x - cx;
      const dy = y - cy;
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx - lastX + cx, cy - lastY + cy);
      ctx.stroke();
    }
    lastPointRef.current = [x, y];
  };

  const getRandomColor = () => `hsl(${Math.floor(Math.random() * 360)}, 100%, 50%)`;

  const setEraser = () => {
    setBrushColor('#ffffff');
  };

  const undo = () => {
    if (strokeHistoryRef.current.length === 0) return;
    const ctx = contextRef.current;
    redoStackRef.current.push(ctx.getImageData(0, 0, DEFAULT_CANVAS_WIDTH, DEFAULT_CANVAS_HEIGHT));
    const previous = strokeHistoryRef.current.pop();
    ctx.putImageData(previous, 0, 0);
  };

  const redo = () => {
    if (redoStackRef.current.length === 0) return;
    const ctx = contextRef.current;
    strokeHistoryRef.current.push(ctx.getImageData(0, 0, DEFAULT_CANVAS_WIDTH, DEFAULT_CANVAS_HEIGHT));
    const next = redoStackRef.current.pop();
    ctx.putImageData(next, 0, 0);
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    const time = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    link.download = `MindCanvas-${time}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const replayDrawing = () => {
    const path = drawingPathRef.current.slice();
    if (path.length < 2) return;
    const ctx = contextRef.current;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, DEFAULT_CANVAS_WIDTH, DEFAULT_CANVAS_HEIGHT);
    let i = 1;
    const interval = setInterval(() => {
      if (i >= path.length) {
        clearInterval(interval);
        return;
      }
      const [x1, y1] = path[i - 1];
      const [x2, y2] = path[i];
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      i += 1;
    }, 16);
  };

  const handleMoodSelection = mood => {
    setCurrentMood(mood);
    setMoodEffect(mood);
    setTimeout(() => setMoodEffect(null), 600);
    if (mood !== 'random') {
      setBrushColor(MOOD_PRESETS[mood]);
    }
  };

  const toggleCanvasModal = () => {
    setIsLoadModalOpen(prev => !prev);
    if (!isLoadModalOpen) {
      loadCanvases();
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>MindCanvas</h1>
          <p>React + Express + MongoDB</p>
        </div>
        {currentUser && (
          <div className="header-user">
            <span>{currentUser.username || currentUser.email}</span>
            <button className="secondary" onClick={logout}>
              Logout
            </button>
          </div>
        )}
      </header>

      {!authToken ? (
        <main className="auth-card">
          <div className="auth-switch">
            <button
              className={authMode === 'login' ? 'active' : ''}
              onClick={() => setAuthMode('login')}
            >
              Login
            </button>
            <button
              className={authMode === 'signup' ? 'active' : ''}
              onClick={() => setAuthMode('signup')}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={authMode === 'login' ? handleLogin : handleSignup} className="auth-form">
            {authMode === 'signup' && (
              <label>
                Username
                <input
                  type="text"
                  value={formData.username}
                  onChange={e => updateForm('username', e.target.value)}
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={formData.email}
                onChange={e => updateForm('email', e.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={formData.password}
                onChange={e => updateForm('password', e.target.value)}
                required
              />
            </label>
            <button type="submit">{authMode === 'login' ? 'Login' : 'Sign Up'}</button>
          </form>
          <p className="auth-hint">
            {authMode === 'login'
              ? 'New here? Switch to Sign Up to create an account.'
              : 'Already have an account? Switch to Login.'}
          </p>
          <p className="message">{message}</p>
        </main>
      ) : (
        <main
          className={`app-content mood-${currentMood}${moodEffect ? ` mood-activated-${moodEffect}` : ''
            }`}
          style={{
            background: MOOD_THEMES[currentMood].gradient,
            transition: 'all 1s ease',
          }}
        >
          <MoodAnimation mood={currentMood} />
          <section className="controls-grid">
            <div className="control-panel">
              <h2>🎨 Mood & Brush</h2>
              <div className="mood-buttons">
                {Object.keys(MOOD_PRESETS).map(mood => (
                  <button
                    key={mood}
                    className={currentMood === mood ? 'active' : ''}
                    onClick={() => handleMoodSelection(mood)}
                    title={`Feel ${mood}`}
                  >
                    <span className="mood-emoji">{MOOD_EMOJIS[mood]}</span>
                    <span className="mood-label">{mood}</span>
                  </button>
                ))}
              </div>
              <div className="mood-quote">
                <p>{MOOD_THEMES[currentMood]?.quote || 'Express yourself.'}</p>
              </div>
              <div className="toggle-group">
                <label>
                  <input
                    type="checkbox"
                    checked={toggleGlow}
                    onChange={e => setToggleGlow(e.target.checked)}
                  />
                  Brush Glow
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={toggleKaleido}
                    onChange={e => setToggleKaleido(e.target.checked)}
                  />
                  Kaleidoscope
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={toggleBlend}
                    onChange={e => setToggleBlend(e.target.checked)}
                  />
                  Auto Blend
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={toggleSound}
                    onChange={e => setToggleSound(e.target.checked)}
                  />
                  Sound
                </label>
              </div>
              <div className="slider-group">
                <label>
                  Brush Size
                  <input
                    type="range"
                    min="1"
                    max="40"
                    value={brushSize}
                    onChange={e => setBrushSize(Number(e.target.value))}
                  />
                </label>
                <label>
                  Brush Color
                  <input
                    type="color"
                    value={brushColor}
                    onChange={e => setBrushColor(e.target.value)}
                  />
                </label>
                <label>
                  Shape
                  <select value={brushShape} onChange={e => setBrushShape(e.target.value)}>
                    <option value="round">Round</option>
                    <option value="square">Square</option>
                  </select>
                </label>
              </div>
              <div className="action-buttons">
                <button onClick={setEraser}>Eraser</button>
                <button onClick={undo}>Undo</button>
                <button onClick={redo}>Redo</button>
                <button onClick={downloadCanvas}>Download</button>
                <button onClick={replayDrawing}>Replay</button>
              </div>
            </div>

            <div className="canvas-panel">
              <div className="canvas-toolbar">
                <button onClick={saveCanvas}>Save Canvas</button>
                <button onClick={toggleCanvasModal}>Load Canvas</button>
                <button onClick={clearCanvas}>Clear</button>
              </div>
              <canvas
                ref={canvasRef}
                className="drawing-canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
              />
              <label className="mood-note">
                Mood Journal
                <textarea
                  value={moodNote}
                  onChange={e => setMoodNote(e.target.value)}
                  placeholder="How are you feeling today?"
                />
              </label>
              <p className="message">{message}</p>
              {canvasSaved && <p className="success">Canvas saved successfully.</p>}
            </div>
          </section>

          {isLoadModalOpen && (
            <div className="modal-overlay" onClick={toggleCanvasModal}>
              <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Load Saved Canvases</h3>
                  <button onClick={toggleCanvasModal}>&times;</button>
                </div>
                <div className="canvas-list">
                  {savedCanvases.length === 0 ? (
                    <p>No saved canvases yet.</p>
                  ) : (
                    savedCanvases.map(canvas => (
                      <div className="canvas-item" key={canvas._id}>
                        <div>
                          <strong>{canvas.title}</strong>
                          <p>{canvas.description}</p>
                          <small>{new Date(canvas.createdAt).toLocaleString()}</small>
                        </div>
                        <div className="canvas-item-actions">
                          <button onClick={() => loadCanvas(canvas._id)}>Load</button>
                          <button className="danger" onClick={() => deleteCanvas(canvas._id)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      )}
      <audio ref={soundRef} src="https://cdn.pixabay.com/download/audio/2022/03/15/audio_45c9c2e8e2.mp3?filename=marker-drawing-34284.mp3" />
    </div>
  );
}

export default App;
