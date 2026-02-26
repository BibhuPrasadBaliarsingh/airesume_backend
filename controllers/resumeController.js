const pdf = require('pdf-parse');
const fs = require('fs');
const path = require('path');
const Resume = require('../models/Resume');
const { analyzeResume, calculateATSScore } = require('../utils/resumeAnalysis');
const { getAISuggestions } = require('../utils/geminiHelper');

// @desc    Upload and analyze resume
// @route   POST /api/resume/upload
// @access  Private
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF file'
      });
    }

    // Read PDF file
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer);
    const extractedText = pdfData.text;

    // Check if text was extracted
    if (!extractedText || extractedText.trim().length === 0) {
      // Delete the uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from PDF. Please ensure the PDF contains text.'
      });
    }

    // Analyze the resume
    const analysis = analyzeResume(extractedText);
    const atsScore = calculateATSScore(extractedText, analysis.skills);

    // Create resume record
    const resume = await Resume.create({
      userId: req.userId,
      filename: req.file.filename,
      originalName: req.file.originalname,
      extractedText,
      score: analysis.score,
      atsScore,
      skills: analysis.skills,
      missingSkills: analysis.missingSkills,
      suggestions: analysis.suggestions,
      wordCount: analysis.wordCount,
      sections: analysis.sections
    });

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully',
      resume: {
        id: resume._id,
        filename: resume.filename,
        originalName: resume.originalName,
        score: resume.score,
        atsScore: resume.atsScore,
        wordCount: resume.wordCount,
        skills: resume.skills,
        missingSkills: resume.missingSkills,
        suggestions: resume.suggestions,
        sections: resume.sections,
        createdAt: resume.createdAt
      }
    });
  } catch (error) {
    // Clean up uploaded file if error
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Error deleting file:', err);
      }
    }
    next(error);
  }
};

// @desc    Get analysis by ID
// @route   GET /api/resume/analyze/:id
// @access  Private
const getAnalysisById = async (req, res, next) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check if resume belongs to user
    if (resume.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this resume'
      });
    }

    // Try to get AI suggestions if available
    let aiSuggestions = null;
    let useAI = req.query.ai === 'true';
    
    const geminiKey = process.env.GEMINI_API_KEY;
    
    if (useAI) {
      if (!geminiKey) {
        console.log('AI Feedback: No Gemini API key configured');
      } else {
        try {
          aiSuggestions = await getAISuggestions(resume.extractedText, resume.skills);
          if (aiSuggestions && aiSuggestions.length > 0) {
            // Add AI suggestions to existing suggestions
            const newSuggestions = aiSuggestions.filter(s => 
              !resume.suggestions.some(existing => existing === s)
            );
            if (newSuggestions.length > 0) {
              resume.suggestions = [...resume.suggestions, ...newSuggestions];
              await resume.save();
            }
          }
        } catch (aiError) {
          console.error('AI Suggestion Error:', aiError.message);
        }
      }
    }

    res.json({
      success: true,
      resume: {
        id: resume._id,
        filename: resume.filename,
        originalName: resume.originalName,
        extractedText: resume.extractedText,
        score: resume.score,
        atsScore: resume.atsScore,
        wordCount: resume.wordCount,
        skills: resume.skills,
        missingSkills: resume.missingSkills,
        suggestions: resume.suggestions,
        sections: resume.sections,
        createdAt: resume.createdAt
      },
      aiSuggestions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's resume history
// @route   GET /api/resume/history
// @access  Private
const getResumeHistory = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.userId })
      .select('-extractedText')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: resumes.length,
      resumes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete resume
// @route   DELETE /api/resume/:id
// @access  Private
const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Check if resume belongs to user
    if (resume.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this resume'
      });
    }

    // Delete the file
    const filePath = path.join(__dirname, '../uploads', resume.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await resume.deleteOne();

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadResume,
  getAnalysisById,
  getResumeHistory,
  deleteResume
};
