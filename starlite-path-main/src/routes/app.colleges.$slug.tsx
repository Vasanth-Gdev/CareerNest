import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Heart, ArrowLeft, MapPin, TrendingUp, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/colleges/$slug")({
  head: () => ({ meta: [{ title: "College — Career Advisor AI" }] }),
  component: CollegeDetail,
});

interface College {
  id: string;
  slug: string;
  name: string;
  city: string | null;
  state: string;
  description: string | null;
  courses: string[];
  fees_min: number | null;
  fees_max: number | null;
  ranking: number | null;
  placement_rate: number | null;
  avg_package: number | null;
  top_recruiters: string[] | null;
  website: string | null;
}

function CollegeDetail() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const [college, setCollege] = useState<College | null>(null);
  const [fav, setFav] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("colleges").select("*").eq("slug", slug).maybeSingle();
      setCollege(data as College | null);
      if (user && data) {
        const { data: f } = await supabase
          .from("favorite_colleges")
          .select("id")
          .eq("user_id", user.id)
          .eq("college_id", data.id)
          .maybeSingle();
        setFav(!!f);
      }
      setLoading(false);
    })();
  }, [slug, user]);

  const toggleFav = async () => {
    if (!user || !college) return;
    if (fav) {
      await supabase
        .from("favorite_colleges")
        .delete()
        .eq("user_id", user.id)
        .eq("college_id", college.id);
      setFav(false);
      toast.success("Removed from favorites");
    } else {
      await supabase
        .from("favorite_colleges")
        .insert({ user_id: user.id, college_id: college.id });
      setFav(true);
      toast.success("Added to favorites");
    }
  };

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!college) {
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <h2 className="text-2xl font-bold">College not found</h2>
        <Button asChild className="mt-4">
          <Link to="/app/colleges">Back to colleges</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <Button asChild variant="ghost" size="sm">
        <Link to="/app/colleges">
          <ArrowLeft className="h-4 w-4" /> Back to colleges
        </Link>
      </Button>

      <Card className="glass-strong p-6 shadow-card">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{college.name}</h1>
            <div className="flex items-center gap-2 text-muted-foreground mt-2">
              <MapPin className="h-4 w-4" />
              {college.city ? `${college.city}, ` : ""}
              {college.state}
              {college.ranking && (
                <Badge variant="secondary" className="ml-2">
                  Rank #{college.ranking}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={toggleFav} variant={fav ? "default" : "outline"} size="sm">
              <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} />
              {fav ? "Favorited" : "Favorite"}
            </Button>
            {college.website && (
              <Button asChild variant="outline" size="sm">
                <a href={college.website} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-4 w-4" /> Website
                </a>
              </Button>
            )}
          </div>
        </div>
        {college.description && (
          <p className="text-muted-foreground mt-4">{college.description}</p>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {college.placement_rate !== null && (
          <Card className="glass p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" /> Placement rate
            </div>
            <div className="text-2xl font-bold mt-2">{college.placement_rate}%</div>
          </Card>
        )}
        {college.avg_package && (
          <Card className="glass p-5">
            <div className="text-sm text-muted-foreground">Avg package</div>
            <div className="text-2xl font-bold mt-2">
              ₹{(college.avg_package / 100000).toFixed(1)}L
            </div>
          </Card>
        )}
        {college.fees_min && college.fees_max && (
          <Card className="glass p-5">
            <div className="text-sm text-muted-foreground">Total fees</div>
            <div className="text-2xl font-bold mt-2">
              ₹{(college.fees_min / 1000).toFixed(0)}K–₹{(college.fees_max / 1000).toFixed(0)}K
            </div>
          </Card>
        )}
      </div>

      <Card className="glass p-5">
        <h3 className="font-semibold mb-3">Courses offered</h3>
        <div className="flex flex-wrap gap-2">
          {college.courses.map((c) => (
            <Badge key={c} variant="outline">
              {c}
            </Badge>
          ))}
        </div>
      </Card>

      {college.top_recruiters && college.top_recruiters.length > 0 && (
        <Card className="glass p-5">
          <h3 className="font-semibold mb-3">Top recruiters</h3>
          <div className="flex flex-wrap gap-2">
            {college.top_recruiters.map((r) => (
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
