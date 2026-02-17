import { MBTIType } from '../types/models';

/**
 * MBTI Personality Test Questions
 * 70 questions covering 4 dimensions:
 * - E/I (Extraversion/Introversion): Questions 1-18
 * - S/N (Sensing/Intuition): Questions 19-36
 * - T/F (Thinking/Feeling): Questions 37-53
 * - J/P (Judging/Perceiving): Questions 54-70
 */

type MBTIDimension = 'EI' | 'SN' | 'TF' | 'JP';
type MBTIScore = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P';

export interface MBTIQuestion {
  id: number;
  dimension: MBTIDimension;
  question: string;
  answerA: string;
  answerB: string;
  scoreA: MBTIScore;
  scoreB: MBTIScore;
}

export interface MBTIResponse {
  questionId: number;
  answer: 'A' | 'B';
}

export const mbtiQuestions: MBTIQuestion[] = [
  // E/I Dimension (Extraversion vs Introversion) - Questions 1-18
  {
    id: 1,
    dimension: 'EI',
    question: 'At a party, do you:',
    answerA: 'Interact with many people, including strangers',
    answerB: 'Interact with a few close friends',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 2,
    dimension: 'EI',
    question: 'Do you prefer to work:',
    answerA: 'In a team with others',
    answerB: 'Alone or with one other person',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 3,
    dimension: 'EI',
    question: 'After a long day, do you feel energized by:',
    answerA: 'Going out and socializing',
    answerB: 'Staying in and relaxing alone',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 4,
    dimension: 'EI',
    question: 'When meeting new people, do you:',
    answerA: 'Find it easy and enjoyable',
    answerB: 'Find it awkward or draining',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 5,
    dimension: 'EI',
    question: 'Do you prefer to:',
    answerA: 'Think out loud and discuss ideas',
    answerB: 'Think things through privately first',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 6,
    dimension: 'EI',
    question: 'In social situations, are you more likely to:',
    answerA: 'Start conversations with others',
    answerB: 'Wait for others to approach you',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 7,
    dimension: 'EI',
    question: 'Do you have:',
    answerA: 'A wide circle of acquaintances',
    answerB: 'A small group of close friends',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 8,
    dimension: 'EI',
    question: 'When working on a project, do you prefer to:',
    answerA: 'Collaborate and brainstorm with others',
    answerB: 'Work independently and share when complete',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 9,
    dimension: 'EI',
    question: 'Are you more comfortable:',
    answerA: 'Being the center of attention',
    answerB: 'Staying in the background',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 10,
    dimension: 'EI',
    question: 'Do you prefer to communicate:',
    answerA: 'By talking in person or on the phone',
    answerB: 'By text or email',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 11,
    dimension: 'EI',
    question: 'In a group discussion, do you:',
    answerA: 'Speak up readily',
    answerB: 'Listen more than you speak',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 12,
    dimension: 'EI',
    question: 'Do you gain energy from:',
    answerA: 'Being around people',
    answerB: 'Being alone',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 13,
    dimension: 'EI',
    question: 'When making decisions, do you prefer to:',
    answerA: 'Discuss with others first',
    answerB: 'Reflect on your own first',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 14,
    dimension: 'EI',
    question: 'At work or school, do you prefer:',
    answerA: 'Open office or group settings',
    answerB: 'Private space or quiet areas',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 15,
    dimension: 'EI',
    question: 'Do you find it easier to:',
    answerA: 'Express your thoughts verbally',
    answerB: 'Express your thoughts in writing',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 16,
    dimension: 'EI',
    question: 'On weekends, would you rather:',
    answerA: 'Attend social events',
    answerB: 'Have quiet time at home',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 17,
    dimension: 'EI',
    question: 'When solving a problem, do you prefer to:',
    answerA: 'Talk it through with someone',
    answerB: 'Work it out in your head',
    scoreA: 'E',
    scoreB: 'I'
  },
  {
    id: 18,
    dimension: 'EI',
    question: 'Do you generally:',
    answerA: 'Jump into new social situations easily',
    answerB: 'Need time to warm up to new situations',
    scoreA: 'E',
    scoreB: 'I'
  },

  // S/N Dimension (Sensing vs Intuition) - Questions 19-36
  {
    id: 19,
    dimension: 'SN',
    question: 'Do you focus more on:',
    answerA: 'Facts and details',
    answerB: 'Ideas and possibilities',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 20,
    dimension: 'SN',
    question: 'Are you more interested in:',
    answerA: 'What is actual and real',
    answerB: 'What is possible and imaginative',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 21,
    dimension: 'SN',
    question: 'When learning something new, do you prefer:',
    answerA: 'Step-by-step instructions',
    answerB: 'Understanding the big picture first',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 22,
    dimension: 'SN',
    question: 'Do you tend to:',
    answerA: 'Focus on the present',
    answerB: 'Think about the future',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 23,
    dimension: 'SN',
    question: 'Are you more:',
    answerA: 'Realistic and practical',
    answerB: 'Imaginative and innovative',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 24,
    dimension: 'SN',
    question: 'When reading, do you prefer:',
    answerA: 'Literal descriptions',
    answerB: 'Figurative language and metaphors',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 25,
    dimension: 'SN',
    question: 'Do you trust:',
    answerA: 'Your experience and what you know works',
    answerB: 'Your intuition and hunches',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 26,
    dimension: 'SN',
    question: 'In conversations, do you prefer to discuss:',
    answerA: 'Concrete facts and real events',
    answerB: 'Abstract concepts and theories',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 27,
    dimension: 'SN',
    question: 'Do you prefer work that is:',
    answerA: 'Routine and stable',
    answerB: 'Varied and innovative',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 28,
    dimension: 'SN',
    question: 'When given instructions, do you:',
    answerA: 'Follow them exactly as stated',
    answerB: 'See them as general guidelines',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 29,
    dimension: 'SN',
    question: 'Are you more comfortable with:',
    answerA: 'Established methods',
    answerB: 'New approaches',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 30,
    dimension: 'SN',
    question: 'Do you pay more attention to:',
    answerA: 'The specific details',
    answerB: 'The overall pattern or meaning',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 31,
    dimension: 'SN',
    question: 'Do you prefer to:',
    answerA: 'Deal with things as they are',
    answerB: 'Imagine how things could be',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 32,
    dimension: 'SN',
    question: 'Are you more drawn to:',
    answerA: 'Sensible, down-to-earth people',
    answerB: 'Creative, original people',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 33,
    dimension: 'SN',
    question: 'When explaining something, do you use:',
    answerA: 'Real-life examples',
    answerB: 'Analogies and comparisons',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 34,
    dimension: 'SN',
    question: 'Do you value:',
    answerA: 'Common sense',
    answerB: 'Inspiration',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 35,
    dimension: 'SN',
    question: 'In problem-solving, do you rely on:',
    answerA: 'Past experience',
    answerB: 'New possibilities',
    scoreA: 'S',
    scoreB: 'N'
  },
  {
    id: 36,
    dimension: 'SN',
    question: 'Do you focus more on:',
    answerA: 'What is',
    answerB: 'What could be',
    scoreA: 'S',
    scoreB: 'N'
  },

  // T/F Dimension (Thinking vs Feeling) - Questions 37-53
  {
    id: 37,
    dimension: 'TF',
    question: 'When making decisions, do you prioritize:',
    answerA: 'Logic and objectivity',
    answerB: 'Personal values and feelings',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 38,
    dimension: 'TF',
    question: 'In disagreements, is it more important to be:',
    answerA: 'Right',
    answerB: 'Tactful',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 39,
    dimension: 'TF',
    question: 'When someone has a problem, do you:',
    answerA: 'Offer solutions',
    answerB: 'Offer emotional support',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 40,
    dimension: 'TF',
    question: 'Are you more impressed by:',
    answerA: 'Principles and consistency',
    answerB: 'Compassion and empathy',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 41,
    dimension: 'TF',
    question: 'When evaluating ideas, do you focus on:',
    answerA: 'Whether they make logical sense',
    answerB: 'How they affect people',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 42,
    dimension: 'TF',
    question: 'Do you prefer to be seen as:',
    answerA: 'Competent and capable',
    answerB: 'Warm and caring',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 43,
    dimension: 'TF',
    question: 'In conflicts, do you:',
    answerA: 'Stay objective and detached',
    answerB: "Consider everyone's feelings",
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 44,
    dimension: 'TF',
    question: 'When giving feedback, do you:',
    answerA: "Tell the truth even if it's harsh",
    answerB: "Consider the person's feelings first",
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 45,
    dimension: 'TF',
    question: 'Do you value:',
    answerA: 'Justice and fairness',
    answerB: 'Mercy and forgiveness',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 46,
    dimension: 'TF',
    question: 'Are you more interested in:',
    answerA: 'What makes sense',
    answerB: 'What feels right',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 47,
    dimension: 'TF',
    question: 'When analyzing a situation, do you focus on:',
    answerA: 'Pros and cons',
    answerB: 'Impact on people involved',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 48,
    dimension: 'TF',
    question: 'Do you find it more important to be:',
    answerA: 'Consistent and rational',
    answerB: 'Understanding and accommodating',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 49,
    dimension: 'TF',
    question: 'In work or school, do you prefer:',
    answerA: 'Objective criteria for evaluation',
    answerB: 'Consideration of individual circumstances',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 50,
    dimension: 'TF',
    question: 'When someone is upset, do you first:',
    answerA: 'Try to understand what happened',
    answerB: 'Try to comfort them',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 51,
    dimension: 'TF',
    question: 'Do you make decisions based more on:',
    answerA: 'Your head',
    answerB: 'Your heart',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 52,
    dimension: 'TF',
    question: 'Are you more likely to:',
    answerA: 'Critique ideas to improve them',
    answerB: 'Encourage and support ideas',
    scoreA: 'T',
    scoreB: 'F'
  },
  {
    id: 53,
    dimension: 'TF',
    question: "Do you believe it's more important to be:",
    answerA: 'Truthful',
    answerB: 'Considerate',
    scoreA: 'T',
    scoreB: 'F'
  },

  // J/P Dimension (Judging vs Perceiving) - Questions 54-70
  {
    id: 54,
    dimension: 'JP',
    question: 'Do you prefer to:',
    answerA: 'Plan ahead and stick to the plan',
    answerB: 'Be spontaneous and flexible',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 55,
    dimension: 'JP',
    question: 'Is your living or working space typically:',
    answerA: 'Organized and tidy',
    answerB: 'Casual and relaxed',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 56,
    dimension: 'JP',
    question: 'When starting a project, do you prefer to:',
    answerA: 'Make a detailed plan first',
    answerB: 'Jump in and figure it out as you go',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 57,
    dimension: 'JP',
    question: 'Do you feel more comfortable:',
    answerA: 'When things are decided',
    answerB: 'Keeping your options open',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 58,
    dimension: 'JP',
    question: 'Do you prefer to:',
    answerA: 'Get work done before playing',
    answerB: 'Mix work and play',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 59,
    dimension: 'JP',
    question: 'When working on a deadline, do you:',
    answerA: 'Finish early to avoid stress',
    answerB: 'Work best under pressure',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 60,
    dimension: 'JP',
    question: 'Do you prefer to make decisions:',
    answerA: 'Quickly and move on',
    answerB: 'After gathering more information',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 61,
    dimension: 'JP',
    question: 'Are you more likely to:',
    answerA: 'Follow a schedule',
    answerB: 'Go with the flow',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 62,
    dimension: 'JP',
    question: 'When packing for a trip, do you:',
    answerA: 'Make a list and pack in advance',
    answerB: 'Pack at the last minute',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 63,
    dimension: 'JP',
    question: 'Do you prefer to:',
    answerA: 'Have things settled',
    answerB: 'Leave things open-ended',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 64,
    dimension: 'JP',
    question: 'In your daily life, do you:',
    answerA: 'Follow routines',
    answerB: 'Adapt to what comes up',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 65,
    dimension: 'JP',
    question: 'When shopping, do you:',
    answerA: 'Know what you want and buy it',
    answerB: 'Browse and see what catches your eye',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 66,
    dimension: 'JP',
    question: 'Do you prefer:',
    answerA: 'Structure and order',
    answerB: 'Freedom and flexibility',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 67,
    dimension: 'JP',
    question: 'When making plans with friends, do you prefer:',
    answerA: 'Confirming details in advance',
    answerB: 'Figuring it out as you go',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 68,
    dimension: 'JP',
    question: 'Are you more comfortable with:',
    answerA: 'Clear rules and expectations',
    answerB: 'Informal guidelines',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 69,
    dimension: 'JP',
    question: 'Do you prefer to:',
    answerA: 'Complete tasks one at a time',
    answerB: 'Work on multiple tasks simultaneously',
    scoreA: 'J',
    scoreB: 'P'
  },
  {
    id: 70,
    dimension: 'JP',
    question: 'When facing a decision, do you feel:',
    answerA: "Relieved once it's made",
    answerB: 'Restricted by making it too soon',
    scoreA: 'J',
    scoreB: 'P'
  }
];

/**
 * Calculate MBTI type from user responses
 * @param responses - Array of {questionId, answer: 'A' or 'B'}
 * @returns 4-letter MBTI type (e.g., 'INTJ')
 */
export function calculateMBTI(responses: MBTIResponse[]): MBTIType {
  const scores: Record<MBTIScore, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

  responses.forEach(response => {
    const question = mbtiQuestions.find(q => q.id === response.questionId);
    if (!question) return;

    const selectedScore = response.answer === 'A' ? question.scoreA : question.scoreB;
    scores[selectedScore]++;
  });

  // Determine type by comparing scores for each dimension
  const mbtiType = (
    (scores.E >= scores.I ? 'E' : 'I') +
    (scores.S >= scores.N ? 'S' : 'N') +
    (scores.T >= scores.F ? 'T' : 'F') +
    (scores.J >= scores.P ? 'J' : 'P')
  ) as MBTIType;

  return mbtiType;
}

/**
 * Get all 16 MBTI types
 */
export function getAllMBTITypes(): MBTIType[] {
  return [
    'INTJ', 'INTP', 'ENTJ', 'ENTP',
    'INFJ', 'INFP', 'ENFJ', 'ENFP',
    'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
    'ISTP', 'ISFP', 'ESTP', 'ESFP'
  ];
}
