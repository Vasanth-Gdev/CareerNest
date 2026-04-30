import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Map, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/roadmaps")({
  head: () => ({ meta: [{ title: "Roadmaps — Career Advisor AI" }] }),
  component: RoadmapsLayout,
});

interface RoadmapRow {
  id: string;
  title: string;
  career_title: string;
  created_at: string;
}

function RoadmapsLayout() {
  const location = useLocation();
  if (location.pathname !== "/app/roadmaps") return <Outlet />;
  return <RoadmapsList />;
}

function RoadmapsList() {
  const { user } = useAuth();
  const [items, setItems] = useState<RoadmapRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("roadmaps")
        .select("id, title, career_title, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setItems((data ?? []) as RoadmapRow[]);
      setLoading(false);
    })();
  }, [user]);

  const remove = async (id: string) => {
    if (!confirm("Delete this roadmap?")) return;
    await supabase.from("roadmaps").delete().eq("id", id);
    setItems((it) => it.filter((r) => r.id !== id));
    toast.success("Roadmap deleted");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Your <span className="text-gradient">roadmaps</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            6-month plans generated from your saved careers.
          </p>
        </div>
        <Button asChild className="bg-gradient-primary">
          <Link to="/app/careers">Browse careers</Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid place-items-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : items.length === 0 ? (
        <Card className="glass p-10 text-center">
          <Map className="h-10 w-10 mx-auto text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">
            No roadmaps yet. Open a career and click <strong>Generate roadmap</strong>.
          </p>
          <Button asChild className="mt-4 bg-gradient-primary">
            <Link to="/app/careers">Find a career</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((r) => (
            <Card key={r.id} className="glass-strong p-5 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{r.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(r.created_at).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => remove(r.id)}
                  className="p-2 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                  aria-label="Delete roadmap"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                <Link to="/app/roadmaps/$id" params={{ id: r.id }}>
                  Open
                </Link>
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
