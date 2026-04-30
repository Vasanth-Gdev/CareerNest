import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  ClipboardList,
  MessageSquare,
  User,
  Bookmark,
  TrendingUp,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Dashboard — Career Advisor AI" }] }),
  component: Dashboard,
});

interface ProfileRow {
  full_name: string | null;
  education_level: string | null;
  field_of_study: string | null;
  location: string | null;
  bio: string | null;
  interests: string[] | null;
  skills: string[] | null;
  preferred_industries: string[] | null;
  budget_range: string | null;
}

function calcCompleteness(p: ProfileRow | null): number {
  if (!p) return 0;
  const fields = [
    p.full_name,
    p.education_level,
    p.field_of_study,
    p.location,
    p.bio,
    p.budget_range,
    p.interests?.length ? "x" : null,
    p.skills?.length ? "x" : null,
    p.preferred_industries?.length ? "x" : null,
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}

function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [savedCount, setSavedCount] = useState(0);
  const [latestScore, setLatestScore] = useState<number | null>(null);
  const [topCareer, setTopCareer] = useState<string | null>(null);
  const [chatCount, setChatCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: prof }, { count: saved }, { data: attempt }, { count: chats }] =
        await Promise.all([
          supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
          supabase
            .from("saved_careers")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id),
          supabase
            .from("quiz_attempts")
            .select("domain_scores, recommendations, completed")
            .eq("user_id", user.id)
            .eq("completed", true)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from("chat_conversations")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id),
        ]);
      setProfile(prof as ProfileRow | null);
      setSavedCount(saved ?? 0);
      setChatCount(chats ?? 0);
      if (attempt) {
        const scores = (attempt.domain_scores as Record<string, number>) || {};
        const vals = Object.values(scores);
        if (vals.length) {
          const avg = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10);
          setLatestScore(avg);
        }
        const recs = attempt.recommendations as Array<{ title?: string }> | null;
        if (recs?.[0]?.title) setTopCareer(recs[0].title);
      }
    })();
  }, [user]);

  const completeness = calcCompleteness(profile);
  const greeting = profile?.full_name?.split(" ")[0] || "there";

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Hey <span className="text-gradient">{greeting}</span> 👋
        </h1>
        <p className="text-muted-foreground mt-1">Here's where you stand on your career journey.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="glass p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Profile</span>
            <User className="h-4 w-4 text-primary-glow" />
          </div>
          <div className="text-2xl font-bold">{completeness}%</div>
          <Progress value={completeness} className="mt-3 h-1.5" />
        </Card>

        <Card className="glass p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Quiz score</span>
            <TrendingUp className="h-4 w-4 text-primary-glow" />
          </div>
          <div className="text-2xl font-bold">{latestScore !== null ? `${latestScore}%` : "—"}</div>
          <p className="text-xs text-muted-foreground mt-2">
            {topCareer ? `Top match: ${topCareer}` : "Take the quiz to see"}
          </p>
        </Card>

        <Card className="glass p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Saved careers</span>
            <Bookmark className="h-4 w-4 text-primary-glow" />
          </div>
          <div className="text-2xl font-bold">{savedCount}</div>
          <p className="text-xs text-muted-foreground mt-2">Bookmarked paths</p>
        </Card>

        <Card className="glass p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Chats</span>
            <MessageSquare className="h-4 w-4 text-primary-glow" />
          </div>
          <div className="text-2xl font-bold">{chatCount}</div>
          <p className="text-xs text-muted-foreground mt-2">With AI counselor</p>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="glass-strong p-6 shadow-card">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-primary grid place-items-center shadow-glow shrink-0">
              <ClipboardList className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">Career Assessment</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Answer 20 questions across interests, aptitude, personality, and work style to
                discover careers tailored to you.
              </p>
              <Button asChild className="bg-gradient-primary">
                <Link to="/app/quiz">{latestScore !== null ? "Retake quiz" : "Start quiz"}</Link>
              </Button>
            </div>
          </div>
        </Card>

        <Card className="glass-strong p-6 shadow-card">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-primary grid place-items-center shadow-glow shrink-0">
              <Sparkles className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">AI Career Counselor</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Get personalized advice on careers, colleges, and learning paths. Your chatbot knows
                your profile and quiz results.
              </p>
              <Button asChild className="bg-gradient-primary">
                <Link to="/app/chat">Open chat</Link>
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {completeness < 100 && (
        <Card className="glass p-5 flex items-center justify-between">
          <div>
            <div className="font-medium">Complete your profile for better recommendations</div>
            <div className="text-sm text-muted-foreground">
              Skills, interests, and preferences help us match you accurately.
            </div>
          </div>
          <Button variant="outline" asChild>
            <Link to="/app/profile">Edit profile</Link>
          </Button>
        </Card>
      )}
    </div>
  );
}
