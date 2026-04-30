import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, MessageSquare, RotateCw } from "lucide-react";
import { DOMAIN_LABELS, type Domain } from "@/lib/quiz";

export const Route = createFileRoute("/app/quiz/results")({
  head: () => ({ meta: [{ title: "Your Results — Career Advisor AI" }] }),
  component: Results,
});

interface Recommendation {
  slug: string;
  title: string;
  summary: string;
  domain: string;
  salary_range: string | null;
  confidence: number;
}

function Results() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [scores, setScores] = useState<Record<Domain, number>>({} as Record<Domain, number>);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("quiz_attempts")
        .select("recommendations, domain_scores")
        .eq("user_id", user.id)
        .eq("completed", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      setRecs((data?.recommendations as Recommendation[] | null) ?? []);
      setScores((data?.domain_scores as Record<Domain, number> | null) ?? ({} as Record<Domain, number>));
      setLoading(false);
    })();
  }, [user]);

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (recs.length === 0) {
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <h2 className="text-2xl font-bold">No results yet</h2>
        <p className="text-muted-foreground mt-2">Complete the quiz to see recommendations.</p>
        <Button asChild className="mt-6 bg-gradient-primary">
          <Link to="/app/quiz">Take quiz</Link>
        </Button>
      </div>
    );
  }

  const maxScore = Math.max(...Object.values(scores), 1);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Your top <span className="text-gradient">career matches</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Based on your interests, aptitude, personality, and work style.
        </p>
      </div>

      <Card className="glass p-6">
        <h3 className="font-semibold mb-4">Domain breakdown</h3>
        <div className="space-y-3">
          {(Object.entries(scores) as [Domain, number][])
            .sort((a, b) => b[1] - a[1])
            .map(([d, v]) => (
              <div key={d}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{DOMAIN_LABELS[d]}</span>
                  <span className="text-muted-foreground">{v} pts</span>
                </div>
                <Progress value={(v / maxScore) * 100} className="h-1.5" />
              </div>
            ))}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {recs.map((r) => (
          <Card key={r.slug} className="glass-strong p-6 shadow-card">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3 className="font-semibold text-lg">{r.title}</h3>
                <Badge variant="secondary" className="mt-1 text-xs">
                  {r.domain}
                </Badge>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gradient">{r.confidence}%</div>
                <div className="text-xs text-muted-foreground">match</div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">{r.summary}</p>
            {r.salary_range && (
              <div className="text-xs text-muted-foreground mt-3">
                Salary range: <span className="text-foreground">{r.salary_range}</span>
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild className="bg-gradient-primary">
          <Link to="/app/chat">
            <MessageSquare className="h-4 w-4" /> Discuss with AI counselor
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/app/quiz">
            <RotateCw className="h-4 w-4" /> Retake quiz
          </Link>
        </Button>
      </div>
    </div>
  );
}
