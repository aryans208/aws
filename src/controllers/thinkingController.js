const openai = require('../config/openai');
const Progress = require('../models/Progress');
const Problem = require('../models/Problem');
const User = require('../models/User');

// POST /api/thinking/evaluate
// Evaluates user's approach and reasoning before unlocking the code editor
const evaluateThinking = async (req, res) => {
  try {
    const { problemId, selectedApproach, reasoning } = req.body;
    const userId = req.user._id;

    if (!problemId || !selectedApproach || !reasoning) {
      return res.status(400).json({ error: 'problemId, selectedApproach, and reasoning are required' });
    }

    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Craft the AI evaluation prompt
    const systemPrompt = `You are an expert programming tutor evaluating a student's thinking BEFORE they code.
Your job is to assess if their reasoning shows understanding of the problem.
Be encouraging but honest. Focus on THINKING quality, not syntax.

Return a JSON object with:
{
  "score": (0-100),
  "passed": (true if score >= 60),
  "feedback": "2-3 sentences of helpful feedback",
  "hint": "Optional: a hint if they're close but not quite there",
  "approved_approach": "the correct/best approach name"
}`;

    const userPrompt = `Problem: "${problem.title}"
Description: ${problem.description}
Topic: ${problem.topic}

Student selected approach: "${selectedApproach}"
Student's reasoning: "${reasoning}"

Available approaches were: ${problem.content?.approaches?.join(', ') || 'Brute Force, Optimized'}
Best approach: ${problem.content?.correctApproach || 'Not specified'}

Evaluate if the student's reasoning demonstrates understanding. Even if they didn't pick the optimal approach, reward good reasoning about their chosen approach.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',  // Use 3.5 for cost efficiency
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
      max_tokens: 400,
      temperature: 0.3
    });

    const evaluation = JSON.parse(completion.choices[0].message.content);

    // Save evaluation to progress
    await Progress.findOneAndUpdate(
      { userId, problemId },
      {
        $push: {
          thinkingEvaluations: {
            approach: selectedApproach,
            reasoning,
            aiScore: evaluation.score,
            aiFeedback: evaluation.feedback,
            passed: evaluation.passed
          }
        },
        $inc: { attempts: 1 }
      },
      { upsert: true, new: true }
    );

    // Track weak areas if failed
    if (!evaluation.passed) {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { weakAreas: problem.topic }
      });
    }

    res.json({
      score: evaluation.score,
      passed: evaluation.passed,
      feedback: evaluation.feedback,
      hint: evaluation.hint || null,
      approvedApproach: evaluation.approved_approach,
      codeEditorUnlocked: evaluation.passed
    });

  } catch (error) {
    console.error('Thinking evaluation error:', error);
    res.status(500).json({ error: 'Failed to evaluate thinking. Please try again.' });
  }
};

module.exports = { evaluateThinking };
