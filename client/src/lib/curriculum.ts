import curriculumData from "../assets/gr_curriculum.json";

export interface Topic {
  name: string;
  explanation: string;
  details: string;
}

export interface Equation {
  name: string;
  latex: string;
  description: string;
}

export interface Exercise {
  id: string;
  question: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  solution: string;
  hint: string;
  options?: string[];
  correctIndex?: number;
}

export interface ExamQuestion {
  id: string;
  question: string;
  solution: string;
  options?: string[];
  correctIndex?: number;
}

export interface Lecture {
  id: number;
  title: string;
  subtitle: string;
  topics: Topic[];
  key_equations: Equation[];
  exercises: Exercise[];
  exam_questions: ExamQuestion[];
}

export interface Curriculum {
  lectures: Lecture[];
}

// Process and enrich the curriculum
function buildExamOptions(q: ExamQuestion, seed: number): ExamQuestion {
  if (q.options && q.correctIndex !== undefined) return q;
  // Generate plausible wrong answers
  const distractors = [
    "The metric tensor vanishes identically",
    "The Riemann curvature tensor is zero",
    "The Christoffel symbols are not symmetric",
    "The covariant derivative of the metric is non-zero",
    "The Bianchi identity is violated",
    "The stress-energy tensor has no trace",
    "Geodesics are not timelike",
    "The Schwarzschild radius is infinite",
    "Gravitational waves carry no energy",
    "The equivalence principle fails at all scales",
  ];
  const correct = q.solution.length > 100
    ? q.solution.substring(0, 80).trim() + "..."
    : q.solution;
  const opts = [correct];
  let di = seed % distractors.length;
  while (opts.length < 4) {
    const d = distractors[di % distractors.length];
    if (!opts.includes(d)) opts.push(d);
    di++;
  }
  // Shuffle keeping correct at correctIndex = 0 initially, then shuffle
  const shuffled = [...opts];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = (seed + i) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return {
    ...q,
    options: shuffled,
    correctIndex: shuffled.indexOf(correct),
  };
}

export const curriculum: Curriculum = {
  lectures: (curriculumData as Curriculum).lectures.map((lec, li) => ({
    ...lec,
    exam_questions: lec.exam_questions.map((q, qi) =>
      buildExamOptions(q, li * 7 + qi * 3)
    ),
  })),
};

export function getLecture(id: number): Lecture | undefined {
  return curriculum.lectures.find((l) => l.id === id);
}

// Build final exam from 2 questions per lecture
export function buildFinalExam(): ExamQuestion[] {
  const questions: ExamQuestion[] = [];
  for (const lec of curriculum.lectures) {
    questions.push(...lec.exam_questions.slice(0, 2));
  }
  return questions;
}
