import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Search, Heart, MapPin, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/app/colleges")({
  head: () => ({ meta: [{ title: "Colleges — Career Advisor AI" }] }),
  component: CollegesLayout,
});

interface College {
  id: string;
  slug: string;
  name: string;
  city: string | null;
  state: string;
  courses: string[];
  fees_min: number | null;
  fees_max: number | null;
  ranking: number | null;
}

function CollegesLayout() {
  const location = useLocation();
  if (location.pathname !== "/app/colleges") return <Outlet />;
  return <CollegesList />;
}

function CollegesList() {
  const { user } = useAuth();
  const [colleges, setColleges] = useState<College[]>([]);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [state, setState] = useState("all");
  const [course, setCourse] = useState("all");
  const [maxFees, setMaxFees] = useState<string>("any");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("colleges")
        .select("id, slug, name, city, state, courses, fees_min, fees_max, ranking")
        .order("ranking", { ascending: true });
      setColleges((data ?? []) as College[]);
      if (user) {
        const { data: favs } = await supabase
          .from("favorite_colleges")
          .select("college_id")
          .eq("user_id", user.id);
        setFavIds(new Set((favs ?? []).map((f) => f.college_id)));
      }
      setLoading(false);
    })();
  }, [user]);

  const states = useMemo(
    () => Array.from(new Set(colleges.map((c) => c.state))).sort(),
    [colleges],
  );
  const courses = useMemo(() => {
    const set = new Set<string>();
    colleges.forEach((c) => c.courses.forEach((co) => set.add(co)));
    return Array.from(set).sort();
  }, [colleges]);

  const toggleFav = async (id: string) => {
    if (!user) return;
    if (favIds.has(id)) {
      await supabase
        .from("favorite_colleges")
        .delete()
        .eq("user_id", user.id)
        .eq("college_id", id);
      setFavIds((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
    } else {
      await supabase.from("favorite_colleges").insert({ user_id: user.id, college_id: id });
      setFavIds((s) => new Set(s).add(id));
    }
  };

  const filtered = colleges.filter((c) => {
    if (q && !`${c.name} ${c.city ?? ""}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (state !== "all" && c.state !== state) return false;
    if (course !== "all" && !c.courses.includes(course)) return false;
    if (maxFees !== "any" && c.fees_max && c.fees_max > parseInt(maxFees)) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Discover <span className="text-gradient">colleges</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Filter by course, state, and fees. Favorite the ones you'd like to apply to.
        </p>
      </div>

      <Card className="glass p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by college name or city…"
            className="pl-9"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Select value={state} onValueChange={setState}>
            <SelectTrigger>
              <SelectValue placeholder="State" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All states</SelectItem>
              {states.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={course} onValueChange={setCourse}>
            <SelectTrigger>
              <SelectValue placeholder="Course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All courses</SelectItem>
              {courses.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={maxFees} onValueChange={setMaxFees}>
            <SelectTrigger>
              <SelectValue placeholder="Max fees" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any fees</SelectItem>
              <SelectItem value="100000">Under ₹1L</SelectItem>
              <SelectItem value="500000">Under ₹5L</SelectItem>
              <SelectItem value="1000000">Under ₹10L</SelectItem>
              <SelectItem value="2500000">Under ₹25L</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {loading ? (
        <div className="grid place-items-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="glass p-10 text-center text-muted-foreground">
          No colleges match your filters.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const fav = favIds.has(c.id);
            return (
              <Card key={c.id} className="glass-strong p-5 shadow-card flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{c.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <MapPin className="h-3 w-3" />
                      {c.city ? `${c.city}, ` : ""}
                      {c.state}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleFav(c.id)}
                    aria-label={fav ? "Remove favorite" : "Favorite college"}
                    className="p-2 rounded-md hover:bg-accent transition-colors"
                  >
                    <Heart
                      className={`h-4 w-4 ${fav ? "fill-primary text-primary" : "text-muted-foreground"}`}
                    />
                  </button>
                </div>

                {c.ranking && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-3">
                    <TrendingUp className="h-3 w-3" /> Rank #{c.ranking}
                  </div>
                )}

                <div className="flex flex-wrap gap-1 mt-3">
                  {c.courses.slice(0, 3).map((co) => (
                    <Badge key={co} variant="secondary" className="text-xs">
                      {co}
                    </Badge>
                  ))}
                  {c.courses.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{c.courses.length - 3}
                    </Badge>
                  )}
                </div>

                {c.fees_min && c.fees_max && (
                  <div className="text-xs text-muted-foreground mt-3">
                    Fees: ₹{(c.fees_min / 1000).toFixed(0)}K – ₹{(c.fees_max / 1000).toFixed(0)}K
                  </div>
                )}

                <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                  <Link to="/app/colleges/$slug" params={{ slug: c.slug }}>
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
