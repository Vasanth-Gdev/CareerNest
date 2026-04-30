/**
 * Career Assessment Quiz — 20 questions across 4 domains.
 * Each option contributes scores (0-3) per career domain.
 */

export type Domain = "tech" | "data" | "design" | "business" | "healthcare";

export interface QuizOption {
  label: string;
  scores: Partial<Record<Domain, number>>;
}

export interface QuizQuestion {
  id: string;
  category: "interests" | "aptitude" | "personality" | "workstyle";
  text: string;
  options: QuizOption[];
}

export const QUIZ: QuizQuestion[] = [
  // INTERESTS
  {
    id: "i1",
    category: "interests",
    text: "Which of these would you read about for fun?",
    options: [
      { label: "New programming languages", scores: { tech: 3, data: 1 } },
      { label: "Visual design trends", scores: { design: 3 } },
      { label: "Startups & business strategy", scores: { business: 3 } },
      { label: "Health & biology breakthroughs", scores: { healthcare: 3 } },
    ],
  },
  {
    id: "i2",
    category: "interests",
    text: "Pick a side project you'd genuinely enjoy:",
    options: [
      { label: "Build an app or website", scores: { tech: 3, design: 1 } },
      { label: "Analyze a public dataset", scores: { data: 3 } },
      { label: "Design a brand identity", scores: { design: 3 } },
      { label: "Launch a small online store", scores: { business: 3 } },
    ],
  },
  {
    id: "i3",
    category: "interests",
    text: "Which subject do you find most fascinating?",
    options: [
      { label: "Math & statistics", scores: { data: 3, tech: 1 } },
      { label: "Art & visual culture", scores: { design: 3 } },
      { label: "Economics & psychology", scores: { business: 2 } },
      { label: "Biology & medicine", scores: { healthcare: 3 } },
    ],
  },
  {
    id: "i4",
    category: "interests",
    text: "Your ideal hackathon project would be:",
    options: [
      { label: "An AI tool that automates work", scores: { tech: 2, data: 3 } },
      { label: "A beautiful productivity app", scores: { design: 3, tech: 1 } },
      { label: "A marketplace MVP", scores: { business: 3 } },
      { label: "A health-tracking wearable", scores: { healthcare: 3, tech: 1 } },
    ],
  },
  {
    id: "i5",
    category: "interests",
    text: "Which YouTube channel sounds most appealing?",
    options: [
      { label: "Coding tutorials", scores: { tech: 3 } },
      { label: "Data storytelling", scores: { data: 3 } },
      { label: "Design walkthroughs", scores: { design: 3 } },
      { label: "Founder interviews", scores: { business: 3 } },
    ],
  },

  // APTITUDE
  {
    id: "a1",
    category: "aptitude",
    text: "How do you feel about complex math problems?",
    options: [
      { label: "Love them — they're puzzles", scores: { data: 3, tech: 2 } },
      { label: "Comfortable when needed", scores: { tech: 1, business: 1, healthcare: 1 } },
      { label: "Prefer visual reasoning", scores: { design: 2 } },
      { label: "Avoid when possible", scores: { design: 1, business: 1 } },
    ],
  },
  {
    id: "a2",
    category: "aptitude",
    text: "How quickly do you learn new tools?",
    options: [
      { label: "Very fast — I dive in", scores: { tech: 3, design: 2 } },
      { label: "Steady, with documentation", scores: { data: 2, business: 2 } },
      { label: "I prefer structured courses", scores: { healthcare: 2 } },
    ],
  },
  {
    id: "a3",
    category: "aptitude",
    text: "When you see a chart, you instinctively:",
    options: [
      { label: "Spot the trend or anomaly", scores: { data: 3, business: 1 } },
      { label: "Critique the design", scores: { design: 3 } },
      { label: "Wonder what action to take", scores: { business: 3 } },
      { label: "Ask how it was built", scores: { tech: 2, data: 1 } },
    ],
  },
  {
    id: "a4",
    category: "aptitude",
    text: "Best descriptor of your writing style:",
    options: [
      { label: "Precise and technical", scores: { tech: 2, data: 2 } },
      { label: "Persuasive and clear", scores: { business: 3 } },
      { label: "Visual and concise", scores: { design: 3 } },
      { label: "Empathetic and detailed", scores: { healthcare: 2 } },
    ],
  },
  {
    id: "a5",
    category: "aptitude",
    text: "You debug a problem by:",
    options: [
      { label: "Tracing systematically", scores: { tech: 3, data: 2 } },
      { label: "Looking at the data", scores: { data: 3 } },
      { label: "Asking users what felt off", scores: { design: 3 } },
      { label: "Talking to stakeholders", scores: { business: 2 } },
    ],
  },

  // PERSONALITY
  {
    id: "p1",
    category: "personality",
    text: "In a group project you usually:",
    options: [
      { label: "Lead and organize", scores: { business: 3 } },
      { label: "Build the actual thing", scores: { tech: 3, design: 1 } },
      { label: "Make it look great", scores: { design: 3 } },
      { label: "Research deeply", scores: { data: 2, healthcare: 2 } },
    ],
  },
  {
    id: "p2",
    category: "personality",
    text: "What energizes you most?",
    options: [
      { label: "Solving hard problems alone", scores: { tech: 3, data: 2 } },
      { label: "Talking with people", scores: { business: 3, healthcare: 2 } },
      { label: "Creating something visual", scores: { design: 3 } },
      { label: "Helping someone heal", scores: { healthcare: 3 } },
    ],
  },
  {
    id: "p3",
    category: "personality",
    text: "How do you handle uncertainty?",
    options: [
      { label: "Make a hypothesis & test", scores: { data: 3, tech: 2 } },
      { label: "Prototype and iterate", scores: { design: 3, tech: 1 } },
      { label: "Take a calculated risk", scores: { business: 3 } },
      { label: "Stick to proven methods", scores: { healthcare: 2 } },
    ],
  },
  {
    id: "p4",
    category: "personality",
    text: "Pick a value that matters most:",
    options: [
      { label: "Innovation", scores: { tech: 2, design: 1, business: 1 } },
      { label: "Impact on people", scores: { healthcare: 3, business: 1 } },
      { label: "Truth & evidence", scores: { data: 3 } },
      { label: "Beauty & craft", scores: { design: 3 } },
    ],
  },
  {
    id: "p5",
    category: "personality",
    text: "Your friends would call you:",
    options: [
      { label: "The tinkerer", scores: { tech: 3 } },
      { label: "The analyst", scores: { data: 3 } },
      { label: "The creative", scores: { design: 3 } },
      { label: "The connector", scores: { business: 3 } },
      { label: "The carer", scores: { healthcare: 3 } },
    ],
  },

  // WORK STYLE
  {
    id: "w1",
    category: "workstyle",
    text: "Ideal work environment:",
    options: [
      { label: "Quiet deep work", scores: { tech: 3, data: 2 } },
      { label: "Studio collaboration", scores: { design: 3 } },
      { label: "Fast-paced meetings", scores: { business: 3 } },
      { label: "Hands-on with people", scores: { healthcare: 3 } },
    ],
  },
  {
    id: "w2",
    category: "workstyle",
    text: "You prefer feedback that is:",
    options: [
      { label: "Logical and direct", scores: { tech: 2, data: 2 } },
      { label: "Visual and detailed", scores: { design: 3 } },
      { label: "Outcome-focused", scores: { business: 3 } },
      { label: "Empathetic", scores: { healthcare: 2 } },
    ],
  },
  {
    id: "w3",
    category: "workstyle",
    text: "Your dream first job has lots of:",
    options: [
      { label: "Code reviews & shipping", scores: { tech: 3 } },
      { label: "Data exploration", scores: { data: 3 } },
      { label: "User research & mockups", scores: { design: 3 } },
      { label: "Pitches & growth metrics", scores: { business: 3 } },
      { label: "Patient or research work", scores: { healthcare: 3 } },
    ],
  },
  {
    id: "w4",
    category: "workstyle",
    text: "You're more motivated by:",
    options: [
      { label: "Building something that works", scores: { tech: 3 } },
      { label: "Discovering an insight", scores: { data: 3 } },
      { label: "Crafting an experience", scores: { design: 3 } },
      { label: "Closing a deal", scores: { business: 3 } },
      { label: "Saving a life", scores: { healthcare: 3 } },
    ],
  },
  {
    id: "w5",
    category: "workstyle",
    text: "How structured do you like your day?",
    options: [
      { label: "Very flexible", scores: { tech: 2, design: 2, business: 1 } },
      { label: "Mostly planned", scores: { data: 2, healthcare: 2 } },
      { label: "Fully scheduled", scores: { healthcare: 2, business: 1 } },
    ],
  },
];

export type Answers = Record<string, number>; // questionId -> option index

export function scoreQuiz(answers: Answers): Record<Domain, number> {
  const scores: Record<Domain, number> = {
    tech: 0,
    data: 0,
    design: 0,
    business: 0,
    healthcare: 0,
  };
  for (const q of QUIZ) {
    const idx = answers[q.id];
    if (idx === undefined) continue;
    const opt = q.options[idx];
    if (!opt) continue;
    for (const [d, v] of Object.entries(opt.scores)) {
      scores[d as Domain] += v ?? 0;
    }
  }
  return scores;
}

export const DOMAIN_LABELS: Record<Domain, string> = {
  tech: "Technology",
  data: "Data & AI",
  design: "Design",
  business: "Business",
  healthcare: "Healthcare",
};
