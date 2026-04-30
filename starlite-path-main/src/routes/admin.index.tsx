import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import {
  GraduationCap,
  BookOpen,
  Map,
  Library,
  Users,
  Sparkles,
  Briefcase,
  HelpCircle,
  Activity,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const [stats, setStats] = useState({
    colleges: 0,
    materials: 0,
    roadmaps: 0,
    domains: 0,
    users: 0,
    careers: 0,
    quizQuestions: 0,
    quizAttempts: 0,
  });
  const [recentColleges, setRecentColleges] = useState<
    { name: string; created_at: string }[]
  >([]);
  const [recentUsers, setRecentUsers] = useState<
    { full_name: string | null; email: string | null; created_at: string }[]
  >([]);
  const [recentMaterials, setRecentMaterials] = useState<
    { title: string; domain_slug: string; created_at: string }[]
  >([]);

  useEffect(() => {
    (async () => {
      const [c, m, r, d, p, ca, qq, qa, recC, recU, recM] = await Promise.all([
        supabase.from("colleges").select("*", { count: "exact", head: true }),
        supabase.from("course_materials").select("*", { count: "exact", head: true }),
        supabase.from("roadmap_templates").select("*", { count: "exact", head: true }),
        supabase.from("domains").select("*", { count: "exact", head: true }),
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("careers").select("*", { count: "exact", head: true }),
        supabase.from("quiz_questions").select("*", { count: "exact", head: true }),
        supabase.from("quiz_attempts").select("*", { count: "exact", head: true }),
        supabase
          .from("colleges")
          .select("name, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("profiles")
          .select("full_name, email, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("course_materials")
          .select("title, domain_slug, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);
      setStats({
        colleges: c.count ?? 0,
        materials: m.count ?? 0,
        roadmaps: r.count ?? 0,
        domains: d.count ?? 0,
        users: p.count ?? 0,
        careers: ca.count ?? 0,
        quizQuestions: qq.count ?? 0,
        quizAttempts: qa.count ?? 0,
      });
      setRecentColleges(recC.data ?? []);
      setRecentUsers(recU.data ?? []);
      setRecentMaterials(recM.data ?? []);
    })();
  }, []);

  const cards = [
    { label: "Users", value: stats.users, icon: Users, accent: "from-emerald-500 to-teal-500" },
    { label: "Careers", value: stats.careers, icon: Briefcase, accent: "from-amber-500 to-orange-500" },
    { label: "Colleges", value: stats.colleges, icon: GraduationCap, accent: "from-violet-500 to-fuchsia-500" },
    { label: "Quiz questions", value: stats.quizQuestions, icon: HelpCircle, accent: "from-pink-500 to-rose-500" },
    { label: "Quiz attempts", value: stats.quizAttempts, icon: Activity, accent: "from-rose-500 to-red-500" },
    { label: "Materials", value: stats.materials, icon: BookOpen, accent: "from-indigo-500 to-violet-500" },
    { label: "Roadmaps", value: stats.roadmaps, icon: Map, accent: "from-fuchsia-500 to-pink-500" },
    { label: "Domains", value: stats.domains, icon: Library, accent: "from-sky-500 to-indigo-500" },
  ];

  const quickActions = [
    { label: "Add career", to: "/admin/careers", icon: Briefcase },
    { label: "Add college", to: "/admin/colleges", icon: GraduationCap },
    { label: "Add quiz question", to: "/admin/quiz", icon: HelpCircle },
    { label: "Add material", to: "/admin/materials", icon: BookOpen },
  ] as const;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-up">
      <div>
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground mb-2">
          <Sparkles className="h-3 w-3" /> Admin overview
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Manage <span className="text-gradient">everything</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Live counts of all content across the user-facing app.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <Card key={label} className="glass-strong p-5 shadow-card">
            <div
              className={`h-10 w-10 rounded-lg bg-gradient-to-br ${accent} grid place-items-center mb-3`}
            >
              <Icon className="h-5 w-5 text-white" />
            </div>
            <div className="text-2xl font-bold">{value.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </Card>
        ))}
      </div>

      <Card className="glass p-5">
        <h2 className="font-semibold mb-3">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((a) => (
            <Button key={a.to} asChild variant="outline" size="sm">
              <Link to={a.to}>
                <Plus className="h-3.5 w-3.5" />
                <a.icon className="h-3.5 w-3.5" />
                <span className="ml-1">{a.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass p-5">
          <h2 className="font-semibold mb-3 text-sm">Recent users</h2>
          <RecentList
            empty="No users yet"
            items={recentUsers.map((u) => ({
              primary: u.full_name || u.email || "—",
              secondary: u.created_at,
            }))}
          />
        </Card>
        <Card className="glass p-5">
          <h2 className="font-semibold mb-3 text-sm">Recent colleges</h2>
          <RecentList
            empty="No colleges yet"
            items={recentColleges.map((c) => ({
              primary: c.name,
              secondary: c.created_at,
            }))}
          />
        </Card>
        <Card className="glass p-5">
          <h2 className="font-semibold mb-3 text-sm">Recent materials</h2>
          <RecentList
            empty="No materials yet"
            items={recentMaterials.map((m) => ({
              primary: m.title,
              secondary: m.created_at,
            }))}
          />
        </Card>
      </div>
    </div>
  );
}

function RecentList({
  items,
  empty,
}: {
  items: { primary: string; secondary: string }[];
  empty: string;
}) {
  if (items.length === 0)
    return <p className="text-xs text-muted-foreground">{empty}</p>;
  return (
    <ul className="space-y-2 text-sm">
      {items.map((it, i) => (
        <li
          key={i}
          className="flex items-center justify-between gap-2 border-b border-border/40 pb-2 last:border-0"
        >
          <span className="truncate">{it.primary}</span>
          <span className="text-[10px] text-muted-foreground shrink-0">
            {new Date(it.secondary).toLocaleDateString()}
          </span>
        </li>
      ))}
    </ul>
  );
}
