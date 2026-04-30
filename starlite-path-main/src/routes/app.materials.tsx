import { createFileRoute } from "@tanstack/react-router";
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
import {
  Loader2,
  Search,
  Bookmark,
  ExternalLink,
  BookOpen,
  Youtube,
  FileText,
  Award,
  Wrench,
  GraduationCap,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/materials")({
  head: () => ({
    meta: [
      { title: "Open Course Materials — Career Advisor AI" },
      {
        name: "description",
        content:
          "Free, open-access learning materials across AI, data, web, design, business, healthcare, law and more.",
      },
    ],
  }),
  component: MaterialsPage,
});

interface Domain {
  slug: string;
  name: string;
  description: string | null;
}
interface Material {
  id: string;
  domain_slug: string;
  title: string;
  description: string | null;
  level: string;
  resource_type: string;
  url: string;
  provider: string | null;
  duration: string | null;
  tags: string[];
}

const TYPE_META: Record<string, { icon: typeof BookOpen; label: string }> = {
  course: { icon: BookOpen, label: "Course" },
  youtube: { icon: Youtube, label: "Video" },
  doc: { icon: FileText, label: "Docs" },
  certification: { icon: Award, label: "Certification" },
  project: { icon: Wrench, label: "Project" },
  book: { icon: GraduationCap, label: "Book" },
};

const LEVEL_COLOR: Record<string, string> = {
  beginner: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  intermediate: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  advanced: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30",
};

function MaterialsPage() {
  const { user } = useAuth();
  const [domains, setDomains] = useState<Domain[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState("all");
  const [level, setLevel] = useState("all");
  const [type, setType] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: d }, { data: m }] = await Promise.all([
        supabase.from("domains").select("slug,name,description").order("sort_order"),
        supabase
          .from("course_materials")
          .select("*")
          .order("domain_slug")
          .order("sort_order"),
      ]);
      setDomains((d ?? []) as Domain[]);
      setMaterials((m ?? []) as Material[]);
      if (user) {
        const { data: s } = await supabase
          .from("saved_materials")
          .select("material_id")
          .eq("user_id", user.id);
        setSavedIds(new Set((s ?? []).map((r) => r.material_id)));
      }
      setLoading(false);
    })();
  }, [user]);

  const toggleSave = async (id: string) => {
    if (!user) {
      toast.error("Sign in to bookmark materials");
      return;
    }
    if (savedIds.has(id)) {
      await supabase
        .from("saved_materials")
        .delete()
        .eq("user_id", user.id)
        .eq("material_id", id);
      setSavedIds((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
      toast.success("Removed bookmark");
    } else {
      await supabase.from("saved_materials").insert({ user_id: user.id, material_id: id });
      setSavedIds((s) => new Set(s).add(id));
      toast.success("Bookmarked");
    }
  };

  const filtered = useMemo(() => {
    return materials.filter((m) => {
      if (domain !== "all" && m.domain_slug !== domain) return false;
      if (level !== "all" && m.level !== level) return false;
      if (type !== "all" && m.resource_type !== type) return false;
      if (q) {
        const s = q.toLowerCase();
        if (
          !m.title.toLowerCase().includes(s) &&
          !(m.description ?? "").toLowerCase().includes(s) &&
          !(m.provider ?? "").toLowerCase().includes(s)
        )
          return false;
      }
      return true;
    });
  }, [materials, q, domain, level, type]);

  const grouped = useMemo(() => {
    const map = new Map<string, Material[]>();
    for (const m of filtered) {
      if (!map.has(m.domain_slug)) map.set(m.domain_slug, []);
      map.get(m.domain_slug)!.push(m);
    }
    return map;
  }, [filtered]);

  const domainName = (slug: string) =>
    domains.find((d) => d.slug === slug)?.name ?? slug;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Open access <span className="text-gradient">course materials</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Hand-picked free resources across {domains.length} domains — courses, docs,
          videos, certifications and project ideas.
        </p>
      </div>

      <Card className="glass p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search materials, providers, topics…"
            className="pl-9"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Select value={domain} onValueChange={setDomain}>
            <SelectTrigger>
              <SelectValue placeholder="Domain" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All domains</SelectItem>
              {domains.map((d) => (
                <SelectItem key={d.slug} value={d.slug}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger>
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All levels</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger>
              <SelectValue placeholder="Resource type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {Object.entries(TYPE_META).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v.label}
                </SelectItem>
              ))}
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
          No materials match your filters.
        </Card>
      ) : (
        <div className="space-y-8">
          {Array.from(grouped.entries()).map(([slug, items]) => (
            <section key={slug}>
              <div className="flex items-end justify-between mb-3">
                <h2 className="text-xl font-semibold">{domainName(slug)}</h2>
                <span className="text-xs text-muted-foreground">
                  {items.length} resource{items.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((m) => {
                  const TypeIcon = TYPE_META[m.resource_type]?.icon ?? BookOpen;
                  const saved = savedIds.has(m.id);
                  return (
                    <Card
                      key={m.id}
                      className="glass-strong p-5 shadow-card flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <TypeIcon className="h-3.5 w-3.5" />
                          {TYPE_META[m.resource_type]?.label ?? m.resource_type}
                        </div>
                        <button
                          onClick={() => toggleSave(m.id)}
                          aria-label={saved ? "Remove bookmark" : "Bookmark"}
                          className="p-1 rounded hover:bg-accent transition-colors"
                        >
                          <Bookmark
                            className={`h-4 w-4 ${saved ? "fill-primary text-primary" : "text-muted-foreground"}`}
                          />
                        </button>
                      </div>
                      <div>
                        <h3 className="font-semibold leading-snug">{m.title}</h3>
                        {m.provider && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {m.provider}
                            {m.duration ? ` · ${m.duration}` : ""}
                          </p>
                        )}
                      </div>
                      {m.description && m.description !== m.title && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {m.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant="outline"
                          className={`${LEVEL_COLOR[m.level] ?? ""} text-xs capitalize`}
                        >
                          {m.level}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          Free
                        </Badge>
                      </div>
                      <Button asChild size="sm" variant="outline" className="mt-auto">
                        <a href={m.url} target="_blank" rel="noreferrer">
                          Open <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
