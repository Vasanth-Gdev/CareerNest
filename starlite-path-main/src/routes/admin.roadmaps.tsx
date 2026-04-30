import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Pencil, Trash2, Plus, Loader2, GripVertical } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/roadmaps")({
  component: AdminRoadmaps,
});

interface RM {
  id: string;
  slug: string;
  domain_slug: string;
  title: string;
  overview: string | null;
  duration: string | null;
  job_roles: string[];
  certifications: string[];
  tools: string[];
  projects: string[];
  interview_tips: string[];
  beginner: unknown;
  intermediate: unknown;
  advanced: unknown;
  featured: boolean;
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function AdminRoadmaps() {
  const [rows, setRows] = useState<RM[]>([]);
  const [domains, setDomains] = useState<{ slug: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<RM> | null>(null);

  const load = async () => {
    setLoading(true);
    const [{ data: r }, { data: d }] = await Promise.all([
      supabase.from("roadmap_templates").select("*").order("title"),
      supabase.from("domains").select("slug,name").order("sort_order"),
    ]);
    setRows((r ?? []) as RM[]);
    setDomains((d ?? []) as { slug: string; name: string }[]);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    if (!confirm("Delete this roadmap?")) return;
    await supabase.from("roadmap_templates").delete().eq("id", id);
    toast.success("Deleted");
    load();
  };

  const save = async () => {
    if (!editing) return;
    const payload: Record<string, unknown> = { ...editing };
    if (!payload.slug && payload.title) payload.slug = slugify(payload.title as string);
    for (const k of ["job_roles", "certifications", "tools", "projects", "interview_tips"]) {
      if (typeof payload[k] === "string") {
        payload[k] = (payload[k] as string).split(",").map((s) => s.trim()).filter(Boolean);
      }
    }
    for (const k of ["beginner", "intermediate", "advanced"]) {
      if (typeof payload[k] === "string") {
        try {
          payload[k] = JSON.parse(payload[k] as string);
        } catch {
          toast.error(`${k} must be valid JSON array`);
          return;
        }
      }
    }
    const { error } = editing.id
      ? await supabase.from("roadmap_templates").update(payload as never).eq("id", editing.id)
      : await supabase.from("roadmap_templates").insert(payload as never);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Saved");
    setEditing(null);
    load();
  };

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Roadmap templates</h1>
          <p className="text-sm text-muted-foreground">{rows.length} published</p>
        </div>
        <Button
          onClick={() =>
            setEditing({
              domain_slug: "ai",
              beginner: [],
              intermediate: [],
              advanced: [],
              job_roles: [],
              certifications: [],
              tools: [],
              projects: [],
              interview_tips: [],
            })
          }
        >
          <Plus className="h-4 w-4" /> New roadmap
        </Button>
      </div>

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
                <TableHead>Duration</TableHead>
                <TableHead className="w-24"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.title}</TableCell>
                  <TableCell className="text-xs">{r.domain_slug}</TableCell>
                  <TableCell className="text-xs">{r.duration}</TableCell>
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
            <DialogTitle>{editing?.id ? "Edit" : "Add"} roadmap</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={editing.title ?? ""}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Domain</Label>
                  <Select
                    value={editing.domain_slug}
                    onValueChange={(v) => setEditing({ ...editing, domain_slug: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {domains.map((d) => (
                        <SelectItem key={d.slug} value={d.slug}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Slug</Label>
                  <Input
                    value={editing.slug ?? ""}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Duration</Label>
                  <Input
                    value={editing.duration ?? ""}
                    onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>Overview</Label>
                <Textarea
                  rows={2}
                  value={editing.overview ?? ""}
                  onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                />
              </div>
              <ArrField
                label="Job roles (comma)"
                v={editing.job_roles}
                on={(v) => setEditing({ ...editing, job_roles: v })}
              />
              <ArrField
                label="Certifications (comma)"
                v={editing.certifications}
                on={(v) => setEditing({ ...editing, certifications: v })}
              />
              <ArrField
                label="Tools (comma)"
                v={editing.tools}
                on={(v) => setEditing({ ...editing, tools: v })}
              />
              <ArrField
                label="Projects (comma)"
                v={editing.projects}
                on={(v) => setEditing({ ...editing, projects: v })}
              />
              <ArrField
                label="Interview tips (comma)"
                v={editing.interview_tips}
                on={(v) => setEditing({ ...editing, interview_tips: v })}
              />
              <StageEditor
                label="Beginner stage"
                v={editing.beginner}
                on={(v) => setEditing({ ...editing, beginner: v })}
              />
              <StageEditor
                label="Intermediate stage"
                v={editing.intermediate}
                on={(v) => setEditing({ ...editing, intermediate: v })}
              />
              <StageEditor
                label="Advanced stage"
                v={editing.advanced}
                on={(v) => setEditing({ ...editing, advanced: v })}
              />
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

function ArrField({
  label,
  v,
  on,
}: {
  label: string;
  v: string[] | undefined;
  on: (v: string[]) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input
        value={(v ?? []).join(", ")}
        onChange={(e) =>
          on(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))
        }
      />
    </div>
  );
}

interface Step {
  step: string;
  topics: string[];
}

function toSteps(v: unknown): Step[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((s) => {
      if (s && typeof s === "object") {
        const o = s as Record<string, unknown>;
        return {
          step: typeof o.step === "string" ? o.step : "",
          topics: Array.isArray(o.topics)
            ? o.topics.filter((t): t is string => typeof t === "string")
            : [],
        };
      }
      return { step: "", topics: [] };
    })
    .filter((s) => s.step || s.topics.length);
}

function StageEditor({
  label,
  v,
  on,
}: {
  label: string;
  v: unknown;
  on: (v: unknown) => void;
}) {
  const steps = toSteps(v);

  const update = (next: Step[]) => on(next);

  const addStep = () =>
    update([...steps, { step: `Step ${steps.length + 1}`, topics: [] }]);

  const removeStep = (i: number) =>
    update(steps.filter((_, idx) => idx !== i));

  const setStep = (i: number, patch: Partial<Step>) =>
    update(steps.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= steps.length) return;
    const next = [...steps];
    [next[i], next[j]] = [next[j], next[i]];
    update(next);
  };

  return (
    <div className="rounded-lg border border-border/60 p-3 bg-card/40">
      <div className="flex items-center justify-between mb-2">
        <Label className="text-sm font-semibold">{label}</Label>
        <Button size="sm" variant="outline" onClick={addStep} type="button">
          <Plus className="h-3.5 w-3.5" /> Add step
        </Button>
      </div>
      {steps.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">
          No steps yet. Click “Add step” to begin.
        </p>
      ) : (
        <div className="space-y-2">
          {steps.map((s, i) => (
            <div
              key={i}
              className="rounded-md border border-border/50 p-2 bg-background/40"
            >
              <div className="flex items-center gap-2 mb-2">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <Input
                  className="h-8 text-sm"
                  placeholder="Step title"
                  value={s.step}
                  onChange={(e) => setStep(i, { step: e.target.value })}
                />
                <Button
                  size="icon"
                  variant="ghost"
                  type="button"
                  className="h-7 w-7"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                >
                  ↑
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  type="button"
                  className="h-7 w-7"
                  onClick={() => move(i, 1)}
                  disabled={i === steps.length - 1}
                >
                  ↓
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  type="button"
                  className="h-7 w-7"
                  onClick={() => removeStep(i)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
              <Input
                className="h-8 text-xs"
                placeholder="Topics (comma-separated)"
                value={s.topics.join(", ")}
                onChange={(e) =>
                  setStep(i, {
                    topics: e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
