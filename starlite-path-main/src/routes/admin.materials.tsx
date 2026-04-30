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
import { Pencil, Trash2, Plus, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/materials")({
  component: AdminMaterials,
});

interface MatRow {
  id: string;
  domain_slug: string;
  title: string;
  description: string | null;
  level: string;
  resource_type: string;
  url: string;
  provider: string | null;
  duration: string | null;
}

function AdminMaterials() {
  const [rows, setRows] = useState<MatRow[]>([]);
  const [domains, setDomains] = useState<{ slug: string; name: string }[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<MatRow> | null>(null);

  const load = async () => {
    setLoading(true);
    const [{ data: m }, { data: d }] = await Promise.all([
      supabase.from("course_materials").select("*").order("domain_slug").limit(1000),
      supabase.from("domains").select("slug,name").order("sort_order"),
    ]);
    setRows((m ?? []) as MatRow[]);
    setDomains((d ?? []) as { slug: string; name: string }[]);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const filtered = rows.filter(
    (r) =>
      !q ||
      r.title.toLowerCase().includes(q.toLowerCase()) ||
      r.domain_slug.toLowerCase().includes(q.toLowerCase()) ||
      (r.provider ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  const remove = async (id: string) => {
    if (!confirm("Delete this material?")) return;
    await supabase.from("course_materials").delete().eq("id", id);
    toast.success("Deleted");
    load();
  };

  const save = async () => {
    if (!editing) return;
    const payload = { ...editing };
    if (!payload.level) payload.level = "beginner";
    if (!payload.resource_type) payload.resource_type = "course";
    const { error } = editing.id
      ? await supabase.from("course_materials").update(payload as never).eq("id", editing.id)
      : await supabase.from("course_materials").insert(payload as never);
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
          <h1 className="text-2xl font-bold">Course materials</h1>
          <p className="text-sm text-muted-foreground">{rows.length} total</p>
        </div>
        <Button
          onClick={() =>
            setEditing({ level: "beginner", resource_type: "course", domain_slug: "ai" })
          }
        >
          <Plus className="h-4 w-4" /> New material
        </Button>
      </div>

      <Card className="glass p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search…"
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
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.slice(0, 300).map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium max-w-xs truncate">{r.title}</TableCell>
                    <TableCell className="text-xs">{r.domain_slug}</TableCell>
                    <TableCell className="text-xs capitalize">{r.level}</TableCell>
                    <TableCell className="text-xs">{r.resource_type}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{r.provider}</TableCell>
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
          </div>
        )}
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit" : "Add"} material</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-3">
              <div>
                <Label>Title</Label>
                <Input
                  value={editing.title ?? ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                  <Label>Level</Label>
                  <Select
                    value={editing.level}
                    onValueChange={(v) => setEditing({ ...editing, level: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Type</Label>
                  <Select
                    value={editing.resource_type}
                    onValueChange={(v) => setEditing({ ...editing, resource_type: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="course">Course</SelectItem>
                      <SelectItem value="youtube">Video</SelectItem>
                      <SelectItem value="doc">Docs</SelectItem>
                      <SelectItem value="certification">Certification</SelectItem>
                      <SelectItem value="project">Project</SelectItem>
                      <SelectItem value="book">Book</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Provider</Label>
                  <Input
                    value={editing.provider ?? ""}
                    onChange={(e) => setEditing({ ...editing, provider: e.target.value })}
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
                <Label>URL</Label>
                <Input
                  value={editing.url ?? ""}
                  onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  rows={3}
                  value={editing.description ?? ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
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
