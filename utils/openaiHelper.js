const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const getAISuggestions = async (resumeText, detectedSkills) => {
  try {
    const prompt = `You are an expert resume reviewer and career counselor. Analyze the following resume and provide improvement suggestions.

Resume Text:
${resumeText.substring(0, 3000)}

Detected Skills: ${detectedSkills.join(', ')}

Please provide:
1. Overall feedback on the resume
2. Specific improvements for each section (Education, Experience, Skills, Projects)
3. Keywords that should be added for ATS optimization
4. Format and structure recommendations
5. Action verbs that could strengthen the content

Provide your response as a JSON array of strings, each string being a suggestion.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert resume reviewer. Provide helpful, constructive feedback in JSON format."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    // Parse the response
    try {
      const suggestions = JSON.parse(completion.choices[0].message.content);
      return suggestions;
    } catch {
      // If JSON parsing fails, return the raw text as a single suggestion
      return [completion.choices[0].message.content];
    }
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    return null;
  }
};

const generateSummary = async (resumeText, detectedSkills) => {
  try {
    const prompt = `Generate a professional summary for a resume with these skills: ${detectedSkills.join(', ')}. 
Resume excerpt: ${resumeText.substring(0, 1000)}

Generate a 2-3 sentence professional summary. Return just the summary text.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert career counselor. Generate concise, impactful professional summaries."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 200,
      temperature: 0.7
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    return null;
  }
};

module.exports = {
  getAISuggestions,
  generateSummary
};
