// =====================
// API Configuration
// =====================
const API_BASE_URL = "/api";

// =====================
// State Management
// =====================
let authToken = localStorage.getItem('authToken');
let currentUser = null;
let autoSaveInterval = null;
const AUTO_SAVE_INTERVAL = 30000; // Auto-save every 30 seconds

// Load user from localStorage if token exists
if (authToken) {
  currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  startApp();
}

// =====================
// Authentication Functions
// =====================

function showAuthModal() {
  document.getElementById('auth-modal').style.display = 'flex';
}

function closeAuthModal() {
  document.getElementById('auth-modal').style.display = 'none';
}

function toggleAuthForm() {
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  loginForm.style.display = loginForm.style.display === 'none' ? 'block' : 'none';
  signupForm.style.display = signupForm.style.display === 'none' ? 'block' : 'none';
}

async function handleSignup(e) {
  e.preventDefault();
  const username = document.getElementById('signup-username').value;
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const errorDiv = document.getElementById('signup-error');

  try {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      errorDiv.textContent = data.message || 'Signup failed';
      return;
    }

    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    closeAuthModal();
    startApp();
    loadCanvases();
  } catch (error) {
    errorDiv.textContent = 'Error: ' + error.message;
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const errorDiv = document.getElementById('login-error');

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      errorDiv.textContent = data.message || 'Login failed';
      return;
    }

    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    closeAuthModal();
    startApp();
    loadCanvases();
  } catch (error) {
    errorDiv.textContent = 'Error: ' + error.message;
  }
}

function logout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  clearInterval(autoSaveInterval);
  location.reload();
}

// =====================
// Canvas Management
// =====================

async function saveCanvas() {
  if (!authToken) {
    alert('Please log in first');
    return;
  }

  const title = prompt('Enter canvas title:');
  if (!title) return;

  const description = prompt('Enter description (optional):') || '';
  const imageData = canvas.toDataURL('image/png');

  try {
    const response = await fetch(`${API_BASE_URL}/canvas/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title,
        description,
        imageData,
        mood: currentMood || 'random',
        features: {
          glow: document.getElementById('toggleGlow').checked,
          kaleidoscope: document.getElementById('toggleKaleido').checked,
          autoBlend: document.getElementById('toggleBlend').checked,
          sound: document.getElementById('toggleSound').checked,
          music: document.getElementById('toggleMusic').checked,
        },
        isAutoSaved: false,
      }),
    });

    const data = await response.json();
    if (response.ok) {
      alert('Canvas saved successfully!');
      loadCanvases();
    } else {
      alert(data.message || 'Failed to save canvas');
    }
  } catch (error) {
    alert('Error saving canvas: ' + error.message);
  }
}

async function autoSaveCanvas() {
  if (!authToken || !hasCanvasContent()) return;

  const imageData = canvas.toDataURL('image/png');

  try {
    await fetch(`${API_BASE_URL}/canvas/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        title: 'Auto-saved Canvas',
        description: 'Auto-saved at ' + new Date().toLocaleTimeString(),
        imageData,
        mood: currentMood || 'random',
        features: {},
        isAutoSaved: true,
      }),
    });
  } catch (error) {
    console.error('Auto-save error:', error);
  }
}

function hasCanvasContent() {
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return imageData.data.some(pixel => pixel !== 255 && pixel !== 0);
}

async function loadCanvases() {
  if (!authToken) return;

  try {
    const response = await fetch(`${API_BASE_URL}/canvas/list`, {
      headers: { 'Authorization': `Bearer ${authToken}` },
    });

    const data = await response.json();
    const canvasList = document.getElementById('canvas-list');
    canvasList.innerHTML = '';

    if (data.canvases.length === 0) {
      canvasList.innerHTML = '<p>No saved canvases yet. Start drawing!</p>';
      return;
    }

    data.canvases.forEach(canvas => {
      const item = document.createElement('div');
      item.className = 'canvas-item';
      item.innerHTML = `
        <h4>${canvas.title}</h4>
        <p>${canvas.description}</p>
        <p>Saved: ${new Date(canvas.createdAt).toLocaleString()}</p>
        <div class="canvas-item-actions">
          <button onclick="loadCanvas('${canvas._id}')">Load</button>
          <button onclick="deleteCanvas('${canvas._id}')">Delete</button>
        </div>
      `;
      canvasList.appendChild(item);
    });
  } catch (error) {
    console.error('Error loading canvases:', error);
  }
}

async function loadCanvas(canvasId) {
  if (!authToken) return;

  try {
    const response = await fetch(`${API_BASE_URL}/canvas/${canvasId}`, {
      headers: { 'Authorization': `Bearer ${authToken}` },
    });

    const data = await response.json();
    if (response.ok) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        toggleLoadModal();
      };
      img.src = data.canvas.imageData;
    } else {
      alert(data.message || 'Failed to load canvas');
    }
  } catch (error) {
    alert('Error loading canvas: ' + error.message);
  }
}

async function deleteCanvas(canvasId) {
  if (!confirm('Are you sure you want to delete this canvas?')) return;

  try {
    const response = await fetch(`${API_BASE_URL}/canvas/${canvasId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` },
    });

    const data = await response.json();
    if (response.ok) {
      loadCanvases();
    } else {
      alert(data.message || 'Failed to delete canvas');
    }
  } catch (error) {
    alert('Error deleting canvas: ' + error.message);
  }
}

function toggleLoadModal() {
  const modal = document.getElementById('load-modal');
  if (modal.style.display === 'none') {
    modal.style.display = 'flex';
    loadCanvases();
  } else {
    modal.style.display = 'none';
  }
}

// =====================
// Drawing Functions (Original)
// =====================
const canvas = document.getElementById("mindCanvas");
const ctx = canvas.getContext("2d");
let isDrawing = false;
let lastX, lastY;
let brushSize = 6;
let currentColor = "#000000";
let brushShape = "round";
let kaleidoMode = false;
let blendMode = false;
let strokeHistory = [];
let redoStack = [];
let drawingPath = [];
let currentMood = 'random';

const colorPicker = document.getElementById("colorPicker");
const sizeSlider = document.getElementById("size");
const shapePicker = document.getElementById("shapePicker");
const drawSound = document.getElementById("drawSound");
const moodVideo = document.getElementById("moodVideo");

// Mood background music links (REMOVED)
const moodAudio = {};

// Mood video links (optional)
const moodVideos = {
  sad: "https://www.videvo.net/videvo_files/converted/2015_08/preview/Rainy_Window_2_Videvo.mp428157.webm",
  happy: "",
  angry: "",
  calm: "",
  random: ""
};

function setMood(mood) {
  currentMood = mood;
  // Color
  currentColor = colorPicker.value;

  // Music toggle
  if (document.getElementById("toggleMusic").checked && moodAudio[mood]) {
    moodMusic.src = moodAudio[mood];
    moodMusic.volume = 0.5; // Set volume to 50%
    const playPromise = moodMusic.play();
    document.getElementById("user-display").textContent = `${currentUser.username}`;

    // Start auto-save
    if (autoSaveInterval) clearInterval(autoSaveInterval);
    autoSaveInterval = setInterval(autoSaveCanvas, AUTO_SAVE_INTERVAL);

    // Load previous auto-saved canvas
    loadAutoSavedCanvas();
  }

  async function loadAutoSavedCanvas() {
    if (!authToken) return;

    try {
      const response = await fetch(`${API_BASE_URL}/canvas/autosave`, {
        headers: { 'Authorization': `Bearer ${authToken}` },
      });

      const data = await response.json();
      if (data.canvas) {
        const shouldLoad = confirm('You have an auto-saved canvas. Load it?');
        if (shouldLoad) {
          const img = new Image();
          img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
          };
          img.src = data.canvas.imageData;
        }
      }
    } catch (error) {
      console.error('Error loading auto-saved canvas:', error);
    }
  }

  function clearCanvas() {
    if (confirm('Clear the entire canvas?')) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokeHistory = [];
      redoStack = [];
    }
  }

  // Start Drawing
  canvas.addEventListener("mousedown", (e) => {
    isDrawing = true;
    [lastX, lastY] = [e.offsetX, e.offsetY];
    strokeHistory.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    drawingPath = [];
  });

  canvas.addEventListener("mousemove", (e) => {
    if (!isDrawing) return;

    if (document.getElementById("toggleSound").checked) {
      drawSound.currentTime = 0;
      drawSound.play();
    }

    brushSize = sizeSlider.value;
    brushShape = shapePicker.value;
    kaleidoMode = document.getElementById("toggleKaleido").checked;
    blendMode = document.getElementById("toggleBlend").checked;

    ctx.lineWidth = brushSize;
    ctx.lineJoin = "round";
    ctx.lineCap = brushShape;
    ctx.strokeStyle = blendMode ? randomColor() : currentColor;

    if (document.getElementById("toggleGlow").checked) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = ctx.strokeStyle;
    } else {
      ctx.shadowBlur = 0;
    }

    drawStroke(e.offsetX, e.offsetY);
    drawingPath.push([e.offsetX, e.offsetY]);
  });

  canvas.addEventListener("mouseup", () => {
    isDrawing = false;
  });

  canvas.addEventListener("mouseout", () => {
    isDrawing = false;
  });

  function drawStroke(x, y) {
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (kaleidoMode) {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const dx = x - cx;
      const dy = y - cy;
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx - lastX + cx, cy - lastY + cy);
      ctx.stroke();
    }
    [lastX, lastY] = [x, y];
  }

  function randomColor() {
    return `hsl(${Math.floor(Math.random() * 360)}, 100%, 50%)`;
  }

  function setEraser() {
    currentColor = "#ffffff";
  }

  function undo() {
    if (strokeHistory.length > 0) {
      redoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      const last = strokeHistory.pop();
      ctx.putImageData(last, 0, 0);
    }
  }

  function redo() {
    if (redoStack.length > 0) {
      strokeHistory.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      const redoImg = redoStack.pop();
      ctx.putImageData(redoImg, 0, 0);
    }
  }

  function downloadCanvas() {
    const link = document.createElement("a");
    const moodNote = document.getElementById("moodNote").value;
    const time = new Date().toISOString().slice(0, 19).replace(/:/g, "-");
    link.download = `MindCanvas-${time}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function replayDrawing() {
    let i = 0;
    const interval = setInterval(() => {
      if (i >= drawingPath.length - 1) {
        clearInterval(interval);
        return;
      }
      const [x, y] = drawingPath[i];
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
      [lastX, lastY] = [x, y];
      i++;
    }, 20);
  }

}
