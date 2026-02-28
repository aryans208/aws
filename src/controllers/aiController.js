const openai = require('../config/openai');

// POST /api/ai/explain
// AI explains a concept in simple language
const explainConcept = async (req, res) => {
  try {
    const { concept, userLevel, language } = req.body;

    const prompt = `Explain "${concept}" to a ${userLevel || 'beginner'} programmer who uses ${language || 'Python'}.

Use:
- Simple language, no jargon
- A real-world analogy
- A short code example
- Where this concept is used in real apps (Instagram, Netflix, etc.)

Keep it under 250 words and engaging.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
      temperature: 0.5
    });

    res.json({ explanation: completion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate explanation' });
  }
};

// POST /api/ai/analyze-code
// User pastes code, AI finds errors and explains them
const analyzeCode = async (req, res) => {
  try {
    const { code, language } = req.body;

    if (!code) return res.status(400).json({ error: 'Code is required' });
    if (code.length > 3000) return res.status(400).json({ error: 'Code too long (max 3000 chars)' });

    const prompt = `Analyze this ${language || 'Python'} code and find all errors.

Code:
\`\`\`${language || 'python'}
${code}
\`\`\`

Return JSON:
{
  "hasErrors": true/false,
  "errors": [
    {
      "line": "line number or null",
      "type": "SyntaxError/LogicError/RuntimeError/StyleIssue",
      "description": "What is wrong",
      "fix": "How to fix it"
    }
  ],
  "correctedCode": "fixed version of the code",
  "summary": "Brief overall assessment"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 800,
      temperature: 0.2
    });

    const result = JSON.parse(completion.choices[0].message.content);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to analyze code' });
  }
};

// POST /api/ai/feedback
// Get AI feedback on a wrong answer
const getMistakeFeedback = async (req, res) => {
  try {
    const { question, userAnswer, correctAnswer, topic } = req.body;

    const prompt = `A student got this wrong. Explain WHY in simple terms.

Question: ${question}
Student's answer: ${userAnswer}
Correct answer: ${correctAnswer}
Topic: ${topic}

Write 2-3 sentences explaining:
1. Why their answer is incorrect
2. The correct thinking process
3. A memory trick or tip

Be encouraging, not harsh.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 200,
      temperature: 0.4
    });

    res.json({ feedback: completion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate feedback' });
  }
};

// POST /api/ai/learning-path
// Generate personalized learning path for onboarding
const generateLearningPath = async (req, res) => {
  try {
    const { level, goals, dailyTimeMinutes, preferredLanguage } = req.body;

    const prompt = `Create a personalized DSA/programming learning path.

User profile:
- Level: ${level}
- Goals: ${goals}
- Daily time: ${dailyTimeMinutes} minutes
- Language: ${preferredLanguage}

Return JSON:
{
  "weeklyPlan": [
    { "week": 1, "focus": "topic", "topics": ["t1", "t2"], "estimatedMinutes": 30 }
  ],
  "startingTopic": "first topic to learn",
  "estimatedWeeksToGoal": 8,
  "encouragement": "Motivational message"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 600,
      temperature: 0.5
    });

    const path = JSON.parse(completion.choices[0].message.content);
    res.json(path);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate learning path' });
  }
};

module.exports = { explainConcept, analyzeCode, getMistakeFeedback, generateLearningPath };
