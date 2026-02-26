const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getAISuggestions = async (resumeText, detectedSkills) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are an expert resume reviewer and career counselor. Analyze the following resume and provide improvement suggestions.

Resume Text:
${resumeText.substring(0, 3000)}

Detected Skills: ${detectedSkills.join(', ')}

Please provide exactly 5 suggestions, one per line, starting with a dash. Just plain text, no JSON.`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    // Parse suggestions - split by newlines and filter
    const suggestions = response.split('\n')
      .map(s => s.replace(/^[-•*]\s*/, '').trim())
      .filter(s => s.length > 20 && s.length < 300);
    
    return suggestions.length > 0 ? suggestions.slice(0, 5) : ['Review your resume for better formatting'];
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    return null;
  }
};

const generateSummary = async (resumeText, detectedSkills) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `Generate a professional summary for a resume with these skills: ${detectedSkills.join(', ')}. 
Resume excerpt: ${resumeText.substring(0, 1000)}

Generate a 2-3 sentence professional summary. Return just the summary text.`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    return null;
  }
};

module.exports = {
  getAISuggestions,
  generateSummary
};
