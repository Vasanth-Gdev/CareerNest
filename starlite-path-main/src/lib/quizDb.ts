import { supabase } from "@/integrations/supabase/client";

export type Domain = "tech" | "data" | "design" | "business" | "healthcare";

export interface QuizOption {
  id: string;
  label: string;
  scores: Partial<Record<Domain, number>>;
}

export interface QuizQuestion {
  id: string;
  category: string;
  text: string;
  options: QuizOption[];
}

export type Answers = Record<string, number>; // questionId -> option index

export const DOMAIN_LABELS: Record<Domain, string> = {
  tech: "Technology",
  data: "Data & AI",
  design: "Design",
  business: "Business",
  healthcare: "Healthcare",
};

export async function fetchQuiz(): Promise<QuizQuestion[]> {
  const { data: questions, error: qErr } = await supabase
    .from("quiz_questions")
    .select("id, category, text, sort_order, active")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (qErr) throw qErr;
  if (!questions?.length) return [];

  const ids = questions.map((q) => q.id);
  const { data: options, error: oErr } = await supabase
    .from("quiz_options")
    .select("id, question_id, label, scores, sort_order")
    .in("question_id", ids)
    .order("sort_order", { ascending: true });
  if (oErr) throw oErr;

  return questions.map((q) => ({
    id: q.id,
    category: q.category,
    text: q.text,
    options: (options ?? [])
      .filter((o) => o.question_id === q.id)
      .map((o) => ({
        id: o.id,
        label: o.label,
        scores: (o.scores as Partial<Record<Domain, number>>) ?? {},
      })),
  }));
}

export function scoreQuiz(
  quiz: QuizQuestion[],
  answers: Answers,
): Record<Domain, number> {
  const scores: Record<Domain, number> = {
    tech: 0,
    data: 0,
    design: 0,
    business: 0,
    healthcare: 0,
  };
  for (const q of quiz) {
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