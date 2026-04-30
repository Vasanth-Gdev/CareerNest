import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Download } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/roadmaps/$id")({
  head: () => ({ meta: [{ title: "Roadmap — Career Advisor AI" }] }),
  component: RoadmapDetail,
});

interface MonthPlan {
  month: number;
  focus: string;
  topics: string[];
  tools: string[];
  projects: string[];
  certifications: string[];
}

interface Plan {
  summary: string;
  months: MonthPlan[];
  next_steps: string[];
}

interface Roadmap {
  id: string;
  title: string;
  career_title: string;
  plan: Plan;
  created_at: string;
}

function RoadmapDetail() {
  const { id } = Route.useParams();
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("roadmaps").select("*").eq("id", id).maybeSingle();
      setRoadmap(data as Roadmap | null);
      setLoading(false);
    })();
  }, [id]);

  const exportPdf = async () => {
    if (!roadmap) return;
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const margin = 40;
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      let y = margin;

      const writeLine = (text: string, size = 11, bold = false, gap = 14) => {
        if (y > pageH - margin) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(size);
        const lines = doc.splitTextToSize(text, pageW - margin * 2);
        for (const ln of lines) {
          if (y > pageH - margin) {
            doc.addPage();
            y = margin;
          }
          doc.text(ln, margin, y);
          y += gap;
        }
      };

      writeLine(roadmap.title, 20, true, 26);
      writeLine(`Career: ${roadmap.career_title}`, 11, false, 16);
      writeLine(`Created: ${new Date(roadmap.created_at).toLocaleDateString()}`, 10, false, 20);
      if (roadmap.plan.summary) writeLine(roadmap.plan.summary, 11, false, 16);
      y += 8;

      for (const m of roadmap.plan.months ?? []) {
        writeLine(`Month ${m.month} — ${m.focus}`, 14, true, 18);
        if (m.topics?.length) writeLine(`Topics: ${m.topics.join(", ")}`);
        if (m.tools?.length) writeLine(`Tools: ${m.tools.join(", ")}`);
        if (m.projects?.length) {
          writeLine("Projects:", 11, true);
          m.projects.forEach((p) => writeLine(`  • ${p}`));
        }
        if (m.certifications?.length) {
          writeLine("Certifications:", 11, true);
          m.certifications.forEach((c) => writeLine(`  • ${c}`));
        }
        y += 6;
      }

      if (roadmap.plan.next_steps?.length) {
        writeLine("Next steps", 14, true, 18);
        roadmap.plan.next_steps.forEach((s) => writeLine(`  • ${s}`));
      }

      doc.save(`${roadmap.title.replace(/\s+/g, "-")}.pdf`);
      toast.success("PDF downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Failed to export PDF");
    }
  };

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <h2 className="text-2xl font-bold">Roadmap not found</h2>
        <Button asChild className="mt-4">
          <Link to="/app/roadmaps">Back to roadmaps</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/app/roadmaps">
            <ArrowLeft className="h-4 w-4" /> All roadmaps
          </Link>
        </Button>
        <Button onClick={exportPdf} className="bg-gradient-primary" size="sm">
          <Download className="h-4 w-4" /> Export PDF
        </Button>
      </div>

      <Card className="glass-strong p-6 shadow-card">
        <h1 className="text-3xl font-bold tracking-tight">{roadmap.title}</h1>
        <p className="text-muted-foreground mt-2">{roadmap.plan.summary}</p>
      </Card>

      <div className="grid gap-4">
        {(roadmap.plan.months ?? []).map((m) => (
          <Card key={m.month} className="glass p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-primary grid place-items-center shadow-glow text-primary-foreground font-semibold text-sm shrink-0">
                M{m.month}
              </div>
              <h3 className="font-semibold">{m.focus}</h3>
            </div>
            {m.topics?.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-muted-foreground mb-1">Topics</p>
                <div className="flex flex-wrap gap-1.5">
                  {m.topics.map((t) => (
                    <Badge key={t} variant="secondary" className="text-xs">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {m.tools?.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-muted-foreground mb-1">Tools</p>
                <div className="flex flex-wrap gap-1.5">
                  {m.tools.map((t) => (
                    <Badge key={t} variant="outline" className="text-xs">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {m.projects?.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-muted-foreground mb-1">Projects</p>
                <ul className="text-sm space-y-1">
                  {m.projects.map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              </div>
            )}
            {m.certifications?.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Certifications</p>
                <ul className="text-sm space-y-1">
                  {m.certifications.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        ))}
      </div>

      {roadmap.plan.next_steps?.length > 0 && (
        <Card className="glass p-5">
          <h3 className="font-semibold mb-3">Next steps</h3>
          <ul className="space-y-2 text-sm">
            {roadmap.plan.next_steps.map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
