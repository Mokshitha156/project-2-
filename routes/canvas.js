import express from 'express';
import Canvas from '../models/Canvas.js';

const router = express.Router();

// Save canvas
router.post('/save', async (req, res) => {
  try {
    const { title, description, imageData, mood, features, isAutoSaved } = req.body;
    const userId = req.user.userId;

    if (!title || !imageData) {
      return res.status(400).json({ message: 'Title and image data are required' });
    }

    // If it's auto-save, check if we should update the latest auto-save instead of creating new
    let canvas;
    if (isAutoSaved) {
      canvas = await Canvas.findOneAndUpdate(
        { userId, isAutoSaved: true, title: 'Auto-saved Canvas' },
        {
          title: 'Auto-saved Canvas',
          description: description || '',
          imageData,
          mood: mood || 'random',
          features: features || {},
          isAutoSaved: true,
          updatedAt: new Date(),
        },
        { upsert: true, new: true }
      );
    } else {
      canvas = new Canvas({
        userId,
        title,
        description: description || '',
        imageData,
        mood: mood || 'random',
        features: features || {},
        isAutoSaved: false,
      });
      await canvas.save();
    }

    res.status(201).json({
      success: true,
      message: 'Canvas saved successfully',
      canvas,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all canvases for user
router.get('/list', async (req, res) => {
  try {
    const userId = req.user.userId;
    const canvases = await Canvas.find({ userId }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: canvases.length,
      canvases,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get latest auto-saved canvas
router.get('/autosave', async (req, res) => {
  try {
    const userId = req.user.userId;
    const canvas = await Canvas.findOne({
      userId,
      isAutoSaved: true,
      title: 'Auto-saved Canvas',
    });

    if (!canvas) {
      return res.json({
        success: true,
        canvas: null,
        message: 'No auto-saved canvas found',
      });
    }

    res.json({
      success: true,
      canvas,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get specific canvas
router.get('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const canvas = await Canvas.findOne({ _id: req.params.id, userId });

    if (!canvas) {
      return res.status(404).json({ message: 'Canvas not found' });
    }

    res.json({
      success: true,
      canvas,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update canvas
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { title, description, imageData, mood, features } = req.body;

    const canvas = await Canvas.findOneAndUpdate(
      { _id: req.params.id, userId },
      {
        title,
        description,
        imageData,
        mood,
        features,
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!canvas) {
      return res.status(404).json({ message: 'Canvas not found' });
    }

    res.json({
      success: true,
      message: 'Canvas updated successfully',
      canvas,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete canvas
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const canvas = await Canvas.findOneAndDelete({ _id: req.params.id, userId });

    if (!canvas) {
      return res.status(404).json({ message: 'Canvas not found' });
    }

    res.json({
      success: true,
      message: 'Canvas deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
