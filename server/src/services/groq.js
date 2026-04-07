import axios from 'axios';

const API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

const getGroqApiKey = () => {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === 'your-groq-api-key') {
    throw new Error('Groq API key is missing. Set a valid GROQ_API_KEY in server/.env.');
  }
  return apiKey;
};

const mapGroqError = (error) => {
  const status = error.response?.status;
  const apiMessage = error.response?.data?.error?.message;

  if (status === 401) {
    return new Error('Groq API key is invalid. Update GROQ_API_KEY in server/.env and restart the server.');
  }
  if (status === 429) {
    return new Error('Groq rate limit exceeded. Try again after a short wait.');
  }
  if (apiMessage) {
    return new Error(`Groq API error: ${apiMessage}`);
  }
  return new Error(error.message || 'Groq request failed.');
};

const groqPost = async (messages, temperature = 0.7, max_tokens = 2000) => {
  try {
    const res = await axios.post(API_URL,
      { model: MODEL, messages, temperature, max_tokens },
      { headers: { Authorization: `Bearer ${getGroqApiKey()}` } }
    );
    return res.data.choices[0].message.content;
  } catch (error) {
    throw mapGroqError(error);
  }
};

export const generateQuizQuestions = async (topic, difficulty, count) => {
  const prompt = `Generate exactly ${count} multiple choice questions about "${topic}" at ${difficulty} difficulty.
Return ONLY a JSON array, no markdown, no explanation:
[{"text":"Question?","optionA":"A","optionB":"B","optionC":"C","optionD":"D","correctOption":"A","explanation":"Why A is correct"}]
Rules: correctOption must be A/B/C/D, all options distinct, questions clear.`;

  const content = await groqPost([
    { role: 'system', content: 'You are a quiz generator. Return valid JSON array only, no markdown code blocks.' },
    { role: 'user', content: prompt }
  ]);

  let cleaned = content.trim();
  if (cleaned.startsWith('```')) {
    const firstNewline = cleaned.indexOf('\n');
    cleaned = cleaned.slice(firstNewline + 1);
  }
  if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, cleaned.lastIndexOf('```'));
  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    const match = cleaned.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Failed to parse quiz questions: ' + cleaned.slice(0, 200));
  }
};

export const generateCodingProblem = async (topic, difficulty) => {
  const prompt = `Generate a coding problem about "${topic}" at ${difficulty} difficulty.
Return ONLY valid JSON, no markdown, no explanation:
{"title":"","description":"","constraints":"","sampleInput":"","sampleOutput":"","testCases":[{"input":"","expectedOutput":"","isHidden":false},{"input":"","expectedOutput":"","isHidden":true}]}`;

  const content = await groqPost([
    { role: 'system', content: 'You are a competitive programming problem setter. Return valid JSON only, no markdown code blocks.' },
    { role: 'user', content: prompt }
  ], 0.7, 1500);

  let cleaned = content.trim();
  // Strip markdown code fences if present
  if (cleaned.startsWith('```')) {
    const firstNewline = cleaned.indexOf('\n');
    cleaned = cleaned.slice(firstNewline + 1);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, cleaned.lastIndexOf('```'));
  }
  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Try to extract JSON object from response
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Failed to parse AI response as JSON: ' + cleaned.slice(0, 200));
  }
};

export const getCodingHint = (title, description, code, language, level) =>
  groqPost([{ role: 'user', content: `You are a coding mentor. Problem: ${title}\n${description}\nStudent code (${language}):\n${code}\nGive hint level ${level}/3. Level 1=subtle, 2=direct, 3=strong. No full solution.` }], 0.5, 400);

export const reviewCode = (title, code, language) =>
  groqPost([{ role: 'user', content: `Review this ${language} solution for "${title}":\n\`\`\`${language}\n${code}\n\`\`\`\nCover: 1.Time/Space complexity 2.Code quality 3.Edge cases 4.One improvement. Use markdown.` }], 0.4, 600);

export const executeCode = async (code, language, stdin) => {
  const prompt = `Execute this ${language} code with the given input. Return ONLY stdout output, nothing else. If error, return: ERROR: <message>\n\nCode:\n\`\`\`${language}\n${code}\n\`\`\`\nInput:\n${stdin}\n\nOutput:`;
  const result = await groqPost([
    { role: 'system', content: 'You are a precise code execution simulator. Return only the exact program output.' },
    { role: 'user', content: prompt }
  ], 0.0, 512);

  const trimmed = result.trim();
  if (trimmed.toUpperCase().startsWith('ERROR:'))
    return { output: '', error: trimmed.slice(6).trim() };
  return { output: trimmed, error: null };
};

export const askDoubt = (question, context) =>
  groqPost([{ role: 'user', content: `You are a helpful tutor.\nContext: ${context}\nQuestion: ${question}` }], 0.6, 500);
