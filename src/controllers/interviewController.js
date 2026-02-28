const openai = require('../config/openai');
const User = require('../models/User');

// ─────────────────────────────────────────────
// INTERVIEW QUESTION BANK (seeded locally too)
// ─────────────────────────────────────────────
const QUESTION_BANK = {
  arrays: [
    'What is the difference between an array and a linked list?',
    'How do you find duplicates in an array in O(n)?',
    'Explain the two-pointer technique with an example.',
    'What is a sliding window and when do you use it?',
    'How would you rotate an array by k positions?'
  ],
  strings: [
    'How do you check if a string is a palindrome?',
    'What is the difference between mutable and immutable strings?',
    'How do you find all permutations of a string?',
    'Explain KMP algorithm in simple terms.',
    'How do you check if two strings are anagrams?'
  ],
  hashing: [
    'What is a hash collision and how is it resolved?',
    'When would you use a hash map over an array?',
    'Explain consistent hashing in simple terms.',
    'What is the time complexity of HashMap operations?',
    'How would you implement an LRU Cache?'
  ],
  trees: [
    'What is the difference between BFS and DFS?',
    'When would you use a BST over a hash map?',
    'What is a balanced binary tree and why does it matter?',
    'Explain tree traversal: inorder, preorder, postorder.',
    'How do you find the lowest common ancestor of two nodes?'
  ],
  dp: [
    'What is memoization and how does it differ from tabulation?',
    'How do you identify if a problem can be solved with DP?',
    'Explain the Fibonacci problem using both recursion and DP.',
    'What is the knapsack problem?',
    'How would you approach the coin change problem?'
  ],
  sorting: [
    'What is the best sorting algorithm and why does it depend?',
    'Explain merge sort with time and space complexity.',
    'What is QuickSort\'s worst case and how do you avoid it?',
    'When would you use counting sort over comparison sort?',
    'What is the difference between stable and unstable sorting?'
  ],
  system_design: [
    'How would you design a URL shortener like bit.ly?',
    'Design a notification system for a social media app.',
    'How would you design a rate limiter?',
    'Explain horizontal vs vertical scaling.',
    'What is CAP theorem?'
  ],
  behavioral: [
    'Tell me about a time you debugged a difficult problem.',
    'How do you handle disagreements with teammates?',
    'Describe a project you are most proud of.',
    'How do you prioritize tasks when everything feels urgent?',
    'Tell me about a time you failed and what you learned.'
  ],
  os: [
    'What is the difference between a process and a thread?',
    'Explain deadlock and how to prevent it.',
    'What is virtual memory?',
    'How does garbage collection work in Java/Python?',
    'What is the difference between mutex and semaphore?'
  ],
  javascript: [
    'What is the event loop in JavaScript?',
    'Explain closures with an example.',
    'What is the difference between == and === in JavaScript?',
    'What is a Promise and how does async/await work?',
    'Explain prototype inheritance.'
  ]
};

// ────────────────────────────────────────────────────────────────
// POST /api/interview/ask
// User sends a question (or picks from bank), AI answers it
// ────────────────────────────────────────────────────────────────
const askQuestion = async (req, res) => {
  try {
    const { question, topic, mode = 'explain', userLevel } = req.body;
    // mode: 'explain' (learn), 'mock' (interview simulation), 'followup'

    if (!question) return res.status(400).json({ error: 'question is required' });

    const level = userLevel || req.user?.level || 'beginner';

    let systemPrompt = '';
    let userPrompt = '';

    if (mode === 'mock') {
      // Simulate a real interviewer — doesn't give the answer directly
      systemPrompt = `You are a friendly but challenging technical interviewer at a top tech company.
You are conducting a mock interview. When the candidate asks a question:
1. Ask them to explain what they already know first
2. Give them a hint if they're stuck
3. Then provide the ideal answer with explanation
4. End with a follow-up question to go deeper
Keep it conversational, not lecture-style.`;

      userPrompt = `Interview question: "${question}"
Candidate level: ${level}
Provide: brief hint, then ideal answer (3-5 sentences), then one follow-up question.`;

    } else if (mode === 'explain') {
      // Full educational explanation
      systemPrompt = `You are an expert DSA and programming tutor helping a ${level} student prepare for tech interviews.
Give clear, structured answers that actually stick. Always include:
- The core concept (1-2 sentences)
- Real example or analogy
- Code snippet if relevant (Python or the language asked)
- Time/space complexity if applicable
- Common mistake to avoid
- When to use this in real interviews`;

      userPrompt = `Interview question: "${question}"
Topic: ${topic || 'general'}
Student level: ${level}

Answer this interview question comprehensively but concisely.`;

    } else if (mode === 'followup') {
      systemPrompt = `You are a technical interviewer. Generate 3 follow-up questions based on the original question to go deeper.`;
      userPrompt = `Original question: "${question}"\nGenerate 3 progressively harder follow-up questions.`;
    }

    const completion = await openai.chat.completions.create({
      model: mode === 'explain' ? 'gpt-4' : 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: mode === 'explain' ? 700 : 400,
      temperature: mode === 'mock' ? 0.6 : 0.3
    });

    const answer = completion.choices[0].message.content;

    res.json({
      question,
      answer,
      mode,
      topic: topic || 'general',
      tokensUsed: completion.usage?.total_tokens || 0
    });

  } catch (error) {
    console.error('Interview AI error:', error);
    res.status(500).json({ error: 'Failed to get AI answer. Check your OpenAI key.' });
  }
};

// ──────────────────────────────────────────────────────
// GET /api/interview/questions?topic=arrays&count=5
// Returns questions from the local bank (no AI cost)
// ──────────────────────────────────────────────────────
const getQuestions = async (req, res) => {
  try {
    const { topic, count = 5 } = req.query;

    if (topic && QUESTION_BANK[topic]) {
      const questions = QUESTION_BANK[topic].slice(0, parseInt(count));
      return res.json({ topic, questions });
    }

    // Return all topics with sample question
    const overview = Object.entries(QUESTION_BANK).map(([t, qs]) => ({
      topic: t,
      totalQuestions: qs.length,
      sample: qs[0]
    }));

    res.json({ topics: overview });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ──────────────────────────────────────────────────────────────
// GET /api/interview/topics
// Returns all available interview topics
// ──────────────────────────────────────────────────────────────
const getTopics = async (req, res) => {
  const topics = Object.keys(QUESTION_BANK).map(t => ({
    id: t,
    label: t.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()),
    count: QUESTION_BANK[t].length
  }));
  res.json({ topics });
};

// ──────────────────────────────────────────────────────────────────────────
// POST /api/interview/evaluate-answer
// User types THEIR answer to a question, AI grades it like a real interviewer
// ──────────────────────────────────────────────────────────────────────────
const evaluateAnswer = async (req, res) => {
  try {
    const { question, userAnswer, topic } = req.body;

    if (!question || !userAnswer) {
      return res.status(400).json({ error: 'question and userAnswer are required' });
    }

    const prompt = `You are a technical interviewer evaluating a candidate's answer.

Question: "${question}"
Candidate's Answer: "${userAnswer}"
Topic: ${topic || 'general'}

Evaluate and return JSON:
{
  "score": (0-10),
  "grade": "Strong/Good/Needs Work/Incomplete",
  "strengths": ["what they got right"],
  "improvements": ["what was missing or wrong"],
  "idealAnswer": "2-3 sentence ideal answer",
  "verdict": "Would pass/borderline/would not pass in a real interview"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 500,
      temperature: 0.3
    });

    const evaluation = JSON.parse(completion.choices[0].message.content);
    res.json(evaluation);

  } catch (error) {
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
};

// ──────────────────────────────────────────────────────────────────────────
// POST /api/interview/mock-session
// Generates a full mock interview session (5 questions for a topic/role)
// ──────────────────────────────────────────────────────────────────────────
const startMockSession = async (req, res) => {
  try {
    const { role = 'Frontend Developer', topics = ['arrays', 'javascript'], level } = req.body;
    const userLevel = level || req.user?.level || 'beginner';

    const prompt = `Generate a mock technical interview for a ${userLevel} ${role} candidate.

Topics to cover: ${topics.join(', ')}

Return JSON:
{
  "sessionTitle": "Mock Interview: ${role}",
  "estimatedMinutes": 30,
  "questions": [
    {
      "id": 1,
      "question": "...",
      "topic": "...",
      "difficulty": "easy/medium/hard",
      "timeLimit": 120,
      "hint": "subtle hint if stuck"
    }
  ],
  "tips": ["interview tip 1", "interview tip 2"]
}

Generate exactly 5 questions, mix of difficulty levels.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 800,
      temperature: 0.6
    });

    const session = JSON.parse(completion.choices[0].message.content);
    res.json(session);

  } catch (error) {
    res.status(500).json({ error: 'Failed to generate mock session' });
  }
};

module.exports = {
  askQuestion,
  getQuestions,
  getTopics,
  evaluateAnswer,
  startMockSession
};
