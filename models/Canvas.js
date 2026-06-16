import mongoose from 'mongoose';

const canvasSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide a canvas title'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    imageData: {
      type: String, // Base64 encoded PNG or canvas data URL
      required: [true, 'Canvas image data is required'],
    },
    mood: {
      type: String,
      enum: ['happy', 'sad', 'angry', 'calm', 'random'],
      default: 'random',
    },
    features: {
      glow: Boolean,
      kaleidoscope: Boolean,
      autoBlend: Boolean,
      sound: Boolean,
      music: Boolean,
    },
    isAutoSaved: {
      type: Boolean,
      default: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for faster queries
canvasSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('Canvas', canvasSchema);
