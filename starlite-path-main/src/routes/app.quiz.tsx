import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  fetchQuiz,
  scoreQuiz,
  type Answers,
  type Domain,
  type QuizQuestion,
} from "@/lib/quizDb";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/quiz")({
  head: () => ({ meta: [{ title: "Career Quiz — Career Advisor AI" }] }),
  component: QuizPage,
});

function QuizPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchQuiz()
      .then((data) => {
        if (active) {
          setQuiz(data);
          setLoading(false);
        }
      })
      .catch((e) => {
        toast.error(e.message ?? "Failed to load quiz");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid place-items-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (quiz.length === 0) {
    return (
      <Card className="glass-strong p-8 text-center max-w-xl mx-auto">
        <p className="text-muted-foreground">
          No quiz questions are available right now. Please check back soon.
        </p>
      </Card>
    );
  }

  const q = quiz[step];
  const progress = ((step + 1) / quiz.length) * 100;
  const selected = answers[q.id];

  const next = () => setStep((s) => Math.min(s + 1, quiz.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const submit = async () => {
    if (!user) return;
    setSubmitting(true);
    const scores = scoreQuiz(quiz, answers);
    const sorted = (Object.entries(scores) as [Domain, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const topDomains = sorted.map(([d]) => d);
    const { data: careers } = await supabase
      .from("careers")
      .select("slug,title,summary,domain,salary_range")
      .in("domain", topDomains);

    const maxDomainScore = Math.max(...sorted.map(([, s]) => s), 1);
    const recommendations = sorted.flatMap(([d, score]) =>
      (careers ?? [])
        .filter((c) => c.domain === d)
        .map((c) => ({
          slug: c.slug,
          title: c.title,
          summary: c.summary,
          domain: c.domain,
          salary_range: c.salary_range,
          confidence: Math.min(100, Math.round((score / maxDomainScore) * 95)),
        })),
    );

    const { error } = await supabase.from("quiz_attempts").insert({
      user_id: user.id,
      answers: answers as unknown as Record<string, number>,
      domain_scores: scores as unknown as Record<string, number>,
      recommendations,
      completed: true,
    });

    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Results ready!");
    navigate({ to: "/app/quiz/results" });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Career Assessment</h1>
        <p className="text-muted-foreground mt-1">
          Question {step + 1} of {quiz.length} — {q.category}
        </p>
        <Progress value={progress} className="mt-4 h-1.5" />
      </div>

      <Card className="glass-strong p-6 md:p-8">
        <h2 className="text-xl font-semibold leading-snug">{q.text}</h2>
        <div className="mt-6 space-y-3">
          {q.options.map((opt, idx) => {
            const isSel = selected === idx;
            return (
              <button
                key={idx}
                onClick={() => setAnswers({ ...answers, [q.id]: idx })}
                className={`w-full text-left p-4 rounded-xl border transition-smooth ${
                  isSel
                    ? "border-primary bg-primary/10 shadow-glow"
                    : "border-border hover:border-primary/50 hover:bg-card/60"
                }`}
              >
                <span className="text-sm md:text-base">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-8">
          <Button variant="ghost" onClick={prev} disabled={step === 0}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>

          {step === quiz.length - 1 ? (
            <Button
              onClick={submit}
              disabled={selected === undefined || submitting}
              className="bg-gradient-primary"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "See results"}
            </Button>
          ) : (
            <Button
              onClick={next}
              disabled={selected === undefined}
              className="bg-gradient-primary"
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
