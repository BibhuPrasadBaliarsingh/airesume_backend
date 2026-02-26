// Common tech skills to detect
const TECH_SKILLS = [
  // Frontend
  'react', 'reactjs', 'vue', 'vuejs', 'angular', 'angularjs', 'javascript', 'js',
  'typescript', 'ts', 'html', 'css', 'sass', 'less', 'bootstrap', 'tailwind',
  'nextjs', 'next.js', 'nuxt', 'nuxtjs', 'jquery', 'redux', 'context api',
  
  // Backend
  'node', 'nodejs', 'express', 'expressjs', 'python', 'django', 'flask', 'fastapi',
  'java', 'spring', 'springboot', 'c#', 'csharp', '.net', 'asp.net', 'ruby', 'rails',
  'php', 'laravel', 'go', 'golang', 'rust', 'scala', 'kotlin',
  
  // Databases
  'mongodb', 'mysql', 'postgresql', 'postgres', 'redis', 'sqlite', 'oracle',
  'firebase', 'supabase', 'dynamodb', 'elasticsearch',
  
  // DevOps & Cloud
  'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'k8s',
  'jenkins', 'git', 'github', 'gitlab', 'ci/cd', 'terraform', 'ansible',
  
  // Data Science & ML
  'python', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas',
  'numpy', 'jupyter', 'machine learning', 'deep learning', 'nlp',
  'data analysis', 'data science', 'tableau', 'power bi',
  
  // Other
  'rest api', 'graphql', 'microservices', 'agile', 'scrum', 'jira',
  'linux', 'unix', 'bash', 'shell', 'restful', 'oop', 'dsa'
];

// Important skills that should be present
const IMPORTANT_SKILLS = [
  'javascript', 'python', 'java', 'react', 'nodejs', 'sql', 'git', 'docker'
];

// Section keywords for detection
const SECTION_KEYWORDS = {
  education: ['education', 'academic', 'degree', 'university', 'college', 'bachelor', 'master', 'phd', 'cgpa', 'gpa'],
  experience: ['experience', 'work', 'employment', 'internship', 'job', 'professional', 'company', 'role'],
  projects: ['projects', 'project', 'portfolio', 'personal', 'achievements'],
  skills: ['skills', 'technical skills', 'programming skills', 'competencies', 'technologies']
};

const analyzeResume = (text) => {
  // Convert to lowercase for analysis
  const lowerText = text.toLowerCase();
  
  // Word count
  const words = text.split(/\s+/).filter(word => word.length > 0);
  const wordCount = words.length;
  
  // Detect sections
  const sections = {
    education: false,
    experience: false,
    projects: false,
    skills: false
  };
  
  for (const [section, keywords] of Object.entries(SECTION_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        sections[section] = true;
        break;
      }
    }
  }
  
  // Detect skills
  const detectedSkills = [];
  for (const skill of TECH_SKILLS) {
    // Use word boundary matching for better accuracy
    const regex = new RegExp(`\\b${skill}\\b`, 'i');
    if (regex.test(lowerText)) {
      detectedSkills.push(skill.charAt(0).toUpperCase() + skill.slice(1).toLowerCase());
    }
  }
  
  // Remove duplicates
  const uniqueSkills = [...new Set(detectedSkills)];
  
  // Find missing skills
  const missingSkills = IMPORTANT_SKILLS.filter(skill => 
    !uniqueSkills.some(s => s.toLowerCase() === skill.toLowerCase())
  ).map(s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase());
  
  // Calculate resume score
  let score = 0;
  
  // Word count score (max 20)
  if (wordCount >= 300 && wordCount <= 800) score += 20;
  else if (wordCount >= 200 && wordCount <= 1000) score += 15;
  else if (wordCount >= 100) score += 10;
  
  // Sections score (max 30)
  const sectionCount = Object.values(sections).filter(Boolean).length;
  score += sectionCount * 7.5;
  
  // Skills score (max 25)
  if (uniqueSkills.length >= 5) score += 25;
  else if (uniqueSkills.length >= 3) score += 20;
  else if (uniqueSkills.length >= 1) score += 10;
  
  // Content quality indicators (max 25)
  const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(text);
  const hasPhone = /\b\d{10,}\b/.test(text) || /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/.test(text);
  const hasLinkedIn = /linkedin\.com\/in/i.test(text);
  
  if (hasEmail) score += 8;
  if (hasPhone) score += 7;
  if (hasLinkedIn) score += 5;
  if (wordCount > 0) score += 5;
  
  // Cap at 100
  score = Math.min(score, 100);
  
  // Generate suggestions
  const suggestions = [];
  
  if (wordCount < 300) {
    suggestions.push('Your resume seems short. Consider adding more details about your experience and projects.');
  } else if (wordCount > 800) {
    suggestions.push('Your resume is quite long. Consider condensing it to highlight the most relevant information.');
  }
  
  if (!sections.education) {
    suggestions.push('Add an Education section to highlight your academic background.');
  }
  
  if (!sections.experience) {
    suggestions.push('Add an Experience section to showcase your work history.');
  }
  
  if (!sections.projects) {
    suggestions.push('Add a Projects section to demonstrate your practical skills.');
  }
  
  if (!sections.skills) {
    suggestions.push('Add a Skills section to highlight your technical competencies.');
  }
  
  if (missingSkills.length > 0) {
    suggestions.push(`Consider adding these popular skills: ${missingSkills.slice(0, 3).join(', ')}.`);
  }
  
  if (!hasEmail) {
    suggestions.push('Add your email address to make it easy for recruiters to contact you.');
  }
  
  if (!hasPhone) {
    suggestions.push('Add your phone number for better contact options.');
  }
  
  if (uniqueSkills.length < 5) {
    suggestions.push('Expand your skills section with more relevant technologies.');
  }
  
  return {
    wordCount,
    sections,
    skills: uniqueSkills,
    missingSkills,
    suggestions,
    score: Math.round(score)
  };
};

const calculateATSScore = (text, skills) => {
  let atsScore = 50;
  
  const lowerText = text.toLowerCase();
  
  // Keywords for ATS
  const atsKeywords = [
    'leadership', 'team', 'managed', 'developed', 'created', 'implemented',
    'achieved', 'improved', 'increased', 'decreased', 'optimized', 'designed',
    'collaborated', 'communicated', 'analyzed', 'resolved'
  ];
  
  let keywordCount = 0;
  for (const keyword of atsKeywords) {
    if (lowerText.includes(keyword)) {
      keywordCount++;
    }
  }
  
  // Action verbs boost
  atsScore += Math.min(keywordCount * 3, 20);
  
  // Skills boost
  atsScore += Math.min(skills.length * 2, 15);
  
  // Formatting indicators
  const hasBullets = text.includes('•') || text.includes('-') || text.includes('*');
  const hasNumbers = /\d+/.test(text);
  
  if (hasBullets) atsScore += 5;
  if (hasNumbers) atsScore += 5;
  
  // Quantifiable achievements
  const hasPercent = /%/.test(text);
  const hasDollar = /\$/.test(text);
  
  if (hasPercent || hasDollar) atsScore += 5;
  
  return Math.min(atsScore, 100);
};

module.exports = {
  analyzeResume,
  calculateATSScore
};
