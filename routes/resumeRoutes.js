const express = require('express');
const router = express.Router();
const { 
  uploadResume, 
  getAnalysisById, 
  getResumeHistory, 
  deleteResume 
} = require('../controllers/resumeController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// @route   POST /api/resume/upload
// @desc    Upload and analyze resume
// @access  Private
router.post('/upload', authMiddleware, upload.single('resume'), uploadResume);

// @route   GET /api/resume/analyze/:id
// @desc    Get analysis by ID
// @access  Private
router.get('/analyze/:id', authMiddleware, getAnalysisById);

// @route   GET /api/resume/history
// @desc    Get user's resume history
// @access  Private
router.get('/history', authMiddleware, getResumeHistory);

// @route   DELETE /api/resume/:id
// @desc    Delete resume
// @access  Private
router.delete('/:id', authMiddleware, deleteResume);

module.exports = router;
