import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Bookmark } from "lucide-react";

export const Route = createFileRoute("/app/careers")({
  head: () => ({ meta: [{ title: "Careers — Career Advisor AI" }] }),
  component: CareersLayout,
});

interface Career {
  id: string;
  slug: string;
  title: string;
  domain: string;
  summary: string;
  salary_range: string | null;
}

const DOMAINS = ["all", "tech", "data", "design", "business", "healthcare"];

function CareersLayout() {
  const location = useLocation();
  // If a child route is active, render only the outlet
  if (location.pathname !== "/app/careers") {
    return <Outlet />;
  }
  return <CareersList />;
}

function CareersList() {
  const { user } = useAuth();
  const [careers, setCareers] = useState<Career[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [domain, setDomain] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("careers")
        .select("id, slug, title, domain, summary, salary_range")
        .order("title");
      setCareers((data ?? []) as Career[]);
      if (user) {
        const { data: saved } = await supabase
          .from("saved_careers")
          .select("career_id")
          .eq("user_id", user.id);
        setSavedIds(new Set((saved ?? []).map((s) => s.career_id)));
      }
      setLoading(false);
    })();
  }, [user]);

  const toggleSave = async (careerId: string) => {
    if (!user) return;
    if (savedIds.has(careerId)) {
      await supabase
        .from("saved_careers")
        .delete()
        .eq("user_id", user.id)
        .eq("career_id", careerId);
      setSavedIds((s) => {
        const n = new Set(s);
        n.delete(careerId);
        return n;
      });
    } else {
      await supabase.from("saved_careers").insert({ user_id: user.id, career_id: careerId });
      setSavedIds((s) => new Set(s).add(careerId));
    }
  };

  const filtered = careers.filter((c) => {
    if (domain !== "all" && c.domain !== domain) return false;
    if (q && !`${c.title} ${c.summary}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Explore <span className="text-gradient">careers</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Browse curated paths and bookmark the ones that catch your eye.
        </p>
      </div>

      <Card className="glass p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search careers…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {DOMAINS.map((d) => (
            <Button
              key={d}
              size="sm"
              variant={domain === d ? "default" : "outline"}
              onClick={() => setDomain(d)}
              className={domain === d ? "bg-gradient-primary" : ""}
            >
              {d === "all" ? "All" : d.charAt(0).toUpperCase() + d.slice(1)}
            </Button>
          ))}
        </div>
      </Card>

      {loading ? (
        <div className="grid place-items-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="glass p-10 text-center text-muted-foreground">
          No careers match your filters.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const saved = savedIds.has(c.id);
            return (
              <Card key={c.id} className="glass-strong p-5 shadow-card flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{c.title}</h3>
                    <Badge variant="secondary" className="mt-1 text-xs capitalize">
                      {c.domain}
                    </Badge>
                  </div>
                  <button
                    onClick={() => toggleSave(c.id)}
                    aria-label={saved ? "Remove bookmark" : "Bookmark career"}
                    className="p-2 rounded-md hover:bg-accent transition-colors"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${saved ? "fill-primary text-primary" : "text-muted-foreground"}`}
                    />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground mt-3 line-clamp-3 flex-1">
                  {c.summary}
                </p>
                {c.salary_range && (
                  <div className="text-xs text-muted-foreground mt-3">
                    Salary: <span className="text-foreground">{c.salary_range}</span>
                  </div>
                )}
                <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                  <Link to="/app/careers/$slug" params={{ slug: c.slug }}>
                    View details
                  </Link>
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
