require('dotenv').config();
const mongoose = require('mongoose');
const Problem = require('../src/models/Problem');
const Lesson = require('../src/models/Lesson');

const sampleProblems = [
  {
    title: 'Two Sum - Choose Your Approach',
    description: 'Given an array of integers and a target, find two numbers that add up to the target.',
    type: 'thinking',
    topic: 'hashing',
    difficulty: 'easy',
    language: 'python',
    content: {
      approaches: ['Brute Force (nested loops)', 'Hash Map (single pass)', 'Sort + Two Pointers'],
      correctApproach: 'Hash Map (single pass)',
      sampleCode: 'def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i'
    },
    explanation: 'Hash map allows O(n) lookup instead of O(n²) with brute force.',
    realWorldContext: 'Used in financial apps to find matching transaction pairs.',
    hints: ['Think about what you need to look up quickly', 'What data structure gives O(1) lookup?'],
    xpReward: 20,
    timeLimit: 300
  },
  {
    title: 'Fix the Loop Bug',
    description: 'This function should print numbers 1 to 5, but something is wrong.',
    type: 'debug',
    topic: 'loops',
    difficulty: 'easy',
    language: 'python',
    content: {
      buggyCode: 'def count_to_five():\n    i = 1\n    while i < 5:\n        print(i)\n        i += 1',
      bugLine: 2,
      bugDescription: 'The condition should be `i <= 5` not `i < 5`. It stops at 4.',
      fixedCode: 'def count_to_five():\n    i = 1\n    while i <= 5:\n        print(i)\n        i += 1'
    },
    explanation: 'Off-by-one errors are extremely common. Always double-check loop boundaries.',
    realWorldContext: 'Loop bugs cause issues in pagination, data processing, and game loops.',
    hints: ['What is the last value printed?', 'Check the comparison operator carefully'],
    xpReward: 10,
    timeLimit: 120
  },
  {
    title: 'Build a for loop',
    description: 'Arrange the lines to create a function that sums a list of numbers.',
    type: 'parsons',
    topic: 'loops',
    difficulty: 'easy',
    language: 'python',
    content: {
      lines: [
        'return total',
        'def sum_list(numbers):',
        'for num in numbers:',
        'total = 0',
        'total += num'
      ],
      correctOrder: [1, 3, 2, 4, 0],
      indentation: [0, 1, 1, 2, 1]
    },
    explanation: 'Functions need to be defined first, variables initialized, then the loop runs.',
    realWorldContext: 'Used in analytics dashboards, shopping carts, and data aggregation.',
    hints: ['What comes before a loop?', 'Where does the return statement go?'],
    xpReward: 10,
    timeLimit: 90
  },
  {
    title: 'What will this print?',
    description: 'Predict the output of this code snippet.',
    type: 'predict_output',
    topic: 'basics',
    difficulty: 'easy',
    language: 'python',
    content: {
      codeSnippet: 'x = [1, 2, 3]\ny = x\ny.append(4)\nprint(x)',
      expectedOutput: '[1, 2, 3, 4]'
    },
    explanation: 'In Python, `y = x` creates a reference, not a copy. Both point to the same list.',
    realWorldContext: 'Understanding references vs copies prevents major bugs in data processing.',
    hints: ['Is y a copy or a reference?', 'What happens when you modify a reference?'],
    xpReward: 15,
    timeLimit: 60
  },
  {
    title: 'What is a Hash Map?',
    description: 'Which of the following best describes a hash map?',
    type: 'mcq',
    topic: 'hashing',
    difficulty: 'easy',
    language: 'python',
    content: {
      question: 'Which of the following best describes a hash map (dictionary in Python)?',
      options: [
        'A sorted list of items',
        'A key-value store with O(1) average lookup',
        'A stack where items are added and removed from the top',
        'A queue where items are processed in order'
      ],
      correctOption: 1
    },
    explanation: 'Hash maps use a hash function to map keys to bucket indices, giving O(1) average time for get/set.',
    realWorldContext: 'Used in caches, databases, and any system needing fast lookups (Instagram user profiles, etc.)',
    xpReward: 5,
    timeLimit: 60
  }
];

const sampleLessons = [
  {
    title: 'Introduction to Loops',
    topic: 'loops',
    language: 'python',
    order: 1,
    level: 'beginner',
    description: 'Learn how to repeat actions using loops',
    explanation: 'Loops let you execute code multiple times without repeating yourself. Python has for loops and while loops.',
    examples: [
      'for i in range(5): print(i)  # Prints 0, 1, 2, 3, 4',
      'while condition: do_something()'
    ],
    analogy: 'A loop is like a washing machine cycle — it runs the same steps over and over until done.',
    realWorldUsage: 'Used in Instagram to load your feed, in Spotify to play songs in a playlist.',
    xpReward: 50,
    estimatedMinutes: 15
  },
  {
    title: 'Hash Maps & Dictionaries',
    topic: 'hashing',
    language: 'python',
    order: 2,
    level: 'beginner',
    description: 'Master the most useful data structure for problem solving',
    explanation: 'A dictionary (hash map) stores key-value pairs. Like a real dictionary where you look up a word (key) to get its definition (value).',
    examples: [
      "user = {'name': 'Alice', 'age': 25}",
      "print(user['name'])  # Alice"
    ],
    analogy: 'A hash map is like a phone book — you look up a name (key) to instantly find the number (value).',
    realWorldUsage: 'Used in caching (Redis), user sessions, database indexing, and counting word frequencies.',
    xpReward: 50,
    estimatedMinutes: 20
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Problem.deleteMany({});
    await Lesson.deleteMany({});

    const problems = await Problem.insertMany(sampleProblems);
    console.log(`✅ Inserted ${problems.length} problems`);

    // Link loop problems to the loops lesson
    const loopProblems = problems.filter(p => p.topic === 'loops').map(p => p._id);
    const hashProblems = problems.filter(p => p.topic === 'hashing').map(p => p._id);

    sampleLessons[0].problems = loopProblems;
    sampleLessons[1].problems = hashProblems;

    const lessons = await Lesson.insertMany(sampleLessons);
    console.log(`✅ Inserted ${lessons.length} lessons`);

    console.log('🌱 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
