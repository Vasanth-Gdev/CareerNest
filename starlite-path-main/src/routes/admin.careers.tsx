import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Plus, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/careers")({
  component: AdminCareers,
});

interface CareerRow {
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

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const csv = (a: string[] | null | undefined) => (a ?? []).join(", ");
const parseCsv = (s: string) =>
  s.split(",").map((x) => x.trim()).filter(Boolean);

function AdminCareers() {
  const [rows, setRows] = useState<CareerRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<CareerRow> | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("careers")
      .select("*")
      .order("title");
    setRows((data ?? []) as CareerRow[]);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const filtered = rows.filter(
    (r) =>
      !q ||
      r.title.toLowerCase().includes(q.toLowerCase()) ||
      r.domain.toLowerCase().includes(q.toLowerCase()),
  );

  const remove = async (id: string) => {
    if (!confirm("Delete this career?")) return;
    const { error } = await supabase.from("careers").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.title?.trim()) return toast.error("Title required");
    if (!editing.summary?.trim()) return toast.error("Summary required");
    if (!editing.domain?.trim()) return toast.error("Domain required");
    const payload = {
      title: editing.title,
      slug: editing.slug?.trim() ? editing.slug : slugify(editing.title),
      domain: editing.domain,
      summary: editing.summary,
      salary_range: editing.salary_range ?? null,
      demand_outlook: editing.demand_outlook ?? null,
      study_path: editing.study_path ?? null,
      required_skills: editing.required_skills ?? [],
      certifications: editing.certifications ?? [],
      related_roles: editing.related_roles ?? [],
    };
    const { error } = editing.id
      ? await supabase.from("careers").update(payload).eq("id", editing.id)
      : await supabase.from("careers").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setEditing(null);
    load();
  };

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Careers</h1>
          <p className="text-sm text-muted-foreground">{rows.length} total</p>
        </div>
        <Button onClick={() => setEditing({ domain: "tech", required_skills: [], certifications: [], related_roles: [] })}>
          <Plus className="h-4 w-4" /> New career
        </Button>
      </div>

      <Card className="glass p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title or domain…"
            className="pl-9"
          />
        </div>
      </Card>

      <Card className="glass-strong p-0 overflow-hidden">
        {loading ? (
          <div className="grid place-items-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Salary</TableHead>
                <TableHead>Outlook</TableHead>
                <TableHead className="w-24"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[10px]">
                      {r.domain}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">{r.salary_range ?? "—"}</TableCell>
                  <TableCell className="text-xs">{r.demand_outlook ?? "—"}</TableCell>
                  <TableCell className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => setEditing(r)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(r.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit" : "Add"} career</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Title</Label>
                <Input
                  value={editing.title ?? ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div>
                <Label>Slug (auto if blank)</Label>
                <Input
                  value={editing.slug ?? ""}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </div>
              <div>
                <Label>Domain</Label>
                <Input
                  value={editing.domain ?? ""}
                  onChange={(e) => setEditing({ ...editing, domain: e.target.value })}
                  placeholder="tech / data / design / business / healthcare"
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Summary</Label>
                <Textarea
                  rows={3}
                  value={editing.summary ?? ""}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                />
              </div>
              <div>
                <Label>Salary range</Label>
                <Input
                  value={editing.salary_range ?? ""}
                  onChange={(e) => setEditing({ ...editing, salary_range: e.target.value })}
                />
              </div>
              <div>
                <Label>Demand outlook</Label>
                <Input
                  value={editing.demand_outlook ?? ""}
                  onChange={(e) => setEditing({ ...editing, demand_outlook: e.target.value })}
                  placeholder="High / Medium / Low"
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Study path</Label>
                <Textarea
                  rows={2}
                  value={editing.study_path ?? ""}
                  onChange={(e) => setEditing({ ...editing, study_path: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Required skills (comma-separated)</Label>
                <Input
                  value={csv(editing.required_skills)}
                  onChange={(e) =>
                    setEditing({ ...editing, required_skills: parseCsv(e.target.value) })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Certifications (comma-separated)</Label>
                <Input
                  value={csv(editing.certifications)}
                  onChange={(e) =>
                    setEditing({ ...editing, certifications: parseCsv(e.target.value) })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Related roles (comma-separated)</Label>
                <Input
                  value={csv(editing.related_roles)}
                  onChange={(e) =>
                    setEditing({ ...editing, related_roles: parseCsv(e.target.value) })
                  }
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}