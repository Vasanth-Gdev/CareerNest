import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Bookmark, ArrowLeft, Sparkles, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/careers/$slug")({
  head: () => ({ meta: [{ title: "Career — Career Advisor AI" }] }),
  component: CareerDetail,
  errorComponent: ({ error }) => {
    const router = useRouter();
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <p className="text-muted-foreground">Failed to load: {error.message}</p>
        <Button onClick={() => router.invalidate()} className="mt-4">
          Retry
        </Button>
      </div>
    );
  },
  notFoundComponent: () => (
    <div className="max-w-xl mx-auto text-center py-12">
      <h2 className="text-2xl font-bold">Career not found</h2>
      <Button asChild className="mt-4">
        <Link to="/app/careers">Browse careers</Link>
      </Button>
    </div>
  ),
});

interface Career {
  id: string;
  slug: string;
  title: string;
  domain: string;
  summary: string;
  salary_range: string | null;
  demand_outlook: string | null;
  study_path: string | null;
  required_skills: string[] | null;
  certifications: string[] | null;
  related_roles: string[] | null;
}

function CareerDetail() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const [career, setCareer] = useState<Career | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("careers").select("*").eq("slug", slug).maybeSingle();
      setCareer(data as Career | null);
      if (user && data) {
        const { data: s } = await supabase
          .from("saved_careers")
          .select("id")
          .eq("user_id", user.id)
          .eq("career_id", data.id)
          .maybeSingle();
        setSaved(!!s);
      }
      setLoading(false);
    })();
  }, [slug, user]);

  const toggleSave = async () => {
    if (!user || !career) return;
    if (saved) {
      await supabase
        .from("saved_careers")
        .delete()
        .eq("user_id", user.id)
        .eq("career_id", career.id);
      setSaved(false);
      toast.success("Removed from saved");
    } else {
      await supabase.from("saved_careers").insert({ user_id: user.id, career_id: career.id });
      setSaved(true);
      toast.success("Saved to your bookmarks");
    }
  };

  const generateRoadmap = async () => {
    if (!user || !career) return;
    setGenerating(true);
    try {
      const { data: session } = await supabase.auth.getSession();
      const token = session.session?.access_token;
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ careerId: career.id, careerTitle: career.title }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { roadmapId } = await res.json();
      toast.success("Roadmap generated!");
      window.location.href = `/app/roadmaps/${roadmapId}`;
    } catch (e) {
      toast.error("Failed to generate roadmap");
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!career) {
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <h2 className="text-2xl font-bold">Career not found</h2>
        <Button asChild className="mt-4">
          <Link to="/app/careers">Browse careers</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <Button asChild variant="ghost" size="sm">
        <Link to="/app/careers">
          <ArrowLeft className="h-4 w-4" /> Back to careers
        </Link>
      </Button>

      <Card className="glass-strong p-6 shadow-card">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{career.title}</h1>
            <Badge variant="secondary" className="mt-2 capitalize">
              {career.domain}
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button onClick={toggleSave} variant={saved ? "default" : "outline"} size="sm">
              <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
              {saved ? "Saved" : "Save"}
            </Button>
            <Button
              onClick={generateRoadmap}
              disabled={generating}
              size="sm"
              className="bg-gradient-primary"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Generate roadmap
            </Button>
          </div>
        </div>
        <p className="text-muted-foreground mt-4">{career.summary}</p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {career.salary_range && (
          <Card className="glass p-5">
            <h3 className="font-semibold text-sm text-muted-foreground">Salary range</h3>
            <p className="mt-2">{career.salary_range}</p>
          </Card>
        )}
        {career.demand_outlook && (
          <Card className="glass p-5">
            <h3 className="font-semibold text-sm text-muted-foreground">Demand outlook</h3>
            <p className="mt-2">{career.demand_outlook}</p>
          </Card>
        )}
      </div>

      {career.study_path && (
        <Card className="glass p-5">
          <h3 className="font-semibold mb-2">Study path</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-line">{career.study_path}</p>
        </Card>
      )}

      {career.required_skills && career.required_skills.length > 0 && (
        <Card className="glass p-5">
          <h3 className="font-semibold mb-3">Required skills</h3>
          <div className="flex flex-wrap gap-2">
            {career.required_skills.map((s) => (
              <Badge key={s} variant="outline">
                {s}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {career.certifications && career.certifications.length > 0 && (
        <Card className="glass p-5">
          <h3 className="font-semibold mb-3">Recommended certifications</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {career.certifications.map((c) => (
              <li key={c} className="flex items-center gap-2">
                <ExternalLink className="h-3 w-3" /> {c}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {career.related_roles && career.related_roles.length > 0 && (
        <Card className="glass p-5">
          <h3 className="font-semibold mb-3">Related roles</h3>
          <div className="flex flex-wrap gap-2">
            {career.related_roles.map((r) => (
              <Badge key={r} variant="secondary">
                {r}
              </Badge>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
