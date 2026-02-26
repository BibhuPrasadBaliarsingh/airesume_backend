const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  filename: {
    type: String,
    required: [true, 'Filename is required']
  },
  originalName: {
    type: String,
    required: [true, 'Original filename is required']
  },
  extractedText: {
    type: String,
    required: [true, 'Extracted text is required']
  },
  score: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  atsScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  skills: [{
    type: String,
    trim: true
  }],
  missingSkills: [{
    type: String,
    trim: true
  }],
  suggestions: [{
    type: String
  }],
  wordCount: {
    type: Number,
    default: 0
  },
  sections: {
    education: { type: Boolean, default: false },
    experience: { type: Boolean, default: false },
    projects: { type: Boolean, default: false },
    skills: { type: Boolean, default: false }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Resume', resumeSchema);
