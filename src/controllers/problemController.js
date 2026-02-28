const openai = require('../config/openai');
const Problem = require('../models/Problem');
const Progress = require('../models/Progress');
const User = require('../models/User');

// GET /api/problems?type=parsons&topic=arrays&difficulty=easy
const getProblems = async (req, res) => {
  try {
    const { type, topic, difficulty, language, limit = 10 } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (topic) filter.topic = topic;
    if (difficulty) filter.difficulty = difficulty;
    if (language) filter.language = language;

    const problems = await Problem.find(filter).limit(parseInt(limit));
    res.json({ problems });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/problems/:id
const getProblem = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    if (!problem) return res.status(404).json({ error: 'Problem not found' });
    res.json({ problem });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/problems/:id/submit
const submitAnswer = async (req, res) => {
  try {
    const { answer, timeSpent } = req.body;
    const userId = req.user._id;
    const problem = await Problem.findById(req.params.id);
    if (!problem) return res.status(404).json({ error: 'Problem not found' });

    let isCorrect = false;
    let score = 0;
    let feedback = '';

    // Evaluate based on problem type
    switch (problem.type) {
      case 'mcq':
        isCorrect = answer === problem.content.correctOption;
        score = isCorrect ? 100 : 0;
        feedback = isCorrect
          ? '✅ Correct! ' + (problem.explanation || '')
          : `❌ Not quite. The correct answer was option ${problem.content.correctOption + 1}. ${problem.explanation || ''}`;
        break;

      case 'parsons':
        // Check if order matches correctOrder
        const correctOrder = problem.content.correctOrder;
        isCorrect = JSON.stringify(answer) === JSON.stringify(correctOrder);
        const correctCount = answer.filter((val, idx) => val === correctOrder[idx]).length;
        score = Math.round((correctCount / correctOrder.length) * 100);
        feedback = isCorrect
          ? '✅ Perfect arrangement!'
          : `🔄 ${correctCount}/${correctOrder.length} lines in the right place. Keep trying!`;
        break;

      case 'debug':
        isCorrect = answer.lineNumber === problem.content.bugLine;
        score = isCorrect ? 100 : 0;
        feedback = isCorrect
          ? `✅ Found it! The bug was: ${problem.content.bugDescription}`
          : `❌ Not quite. Hint: Look at line ${problem.content.bugLine}.`;
        break;

      case 'predict_output':
        isCorrect = answer.trim() === problem.content.expectedOutput.trim();
        score = isCorrect ? 100 : 0;
        feedback = isCorrect
          ? '✅ Correct output!'
          : `❌ Expected: ${problem.content.expectedOutput}. You got: ${answer}`;
        break;

      default:
        score = 50;
        isCorrect = true;
    }

    // XP calculation
    const xpEarned = isCorrect ? Math.round(problem.xpReward * (1 + (100 - timeSpent / problem.timeLimit * 100) / 100)) : 0;

    // Update progress
    await Progress.findOneAndUpdate(
      { userId, problemId: problem._id },
      {
        $set: {
          completed: isCorrect,
          bestScore: Math.max(score, 0),
          timeSpent,
          xpEarned: isCorrect ? xpEarned : 0
        },
        $push: {
          mistakes: !isCorrect ? {
            type: problem.type,
            description: `Wrong answer on ${problem.title}`
          } : undefined
        },
        $inc: { attempts: 1 }
      },
      { upsert: true, new: true }
    );

    // Award XP to user
    if (isCorrect) {
      await User.findByIdAndUpdate(userId, {
        $inc: { totalXP: xpEarned, weeklyXP: xpEarned }
      });
    }

    res.json({ isCorrect, score, feedback, xpEarned: isCorrect ? xpEarned : 0 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/problems/generate — AI generates a new problem based on user weaknesses
const generateProblem = async (req, res) => {
  try {
    const { type, topic, difficulty } = req.body;
    const user = req.user;

    const targetTopic = topic || (user.weakAreas[0] || 'arrays');
    const targetDifficulty = difficulty || 'easy';

    const prompt = `Generate a ${type} programming problem about ${targetTopic} at ${targetDifficulty} level for a ${user.level} learner.

Return a JSON object:
{
  "title": "Problem title",
  "description": "Clear problem description",
  "type": "${type}",
  "topic": "${targetTopic}",
  "difficulty": "${targetDifficulty}",
  "language": "${user.preferredLanguage || 'python'}",
  "content": {
    ${type === 'mcq' ? `"question": "...", "options": ["a", "b", "c", "d"], "correctOption": 0` : ''}
    ${type === 'parsons' ? `"lines": ["shuffled code lines"], "correctOrder": [0, 1, 2], "indentation": [0, 1, 0]` : ''}
    ${type === 'debug' ? `"buggyCode": "code with 1 bug", "bugLine": 3, "bugDescription": "what the bug is", "fixedCode": "correct code"` : ''}
  },
  "explanation": "Why this is the answer",
  "realWorldContext": "Where this is used in real apps",
  "hints": ["hint1", "hint2"],
  "xpReward": 15
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 800,
      temperature: 0.7
    });

    const problemData = JSON.parse(completion.choices[0].message.content);
    problemData.isAIGenerated = true;

    const problem = await Problem.create(problemData);
    res.status(201).json({ problem });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getProblems, getProblem, submitAnswer, generateProblem };
