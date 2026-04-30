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
import { Pencil, Trash2, Plus, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/colleges")({
  component: AdminColleges,
});

interface CollegeRow {
  id: string;
  slug: string;
  name: string;
  city: string | null;
  district: string | null;
  state: string;
  category: string | null;
  rating: number | null;
  hostel: boolean | null;
  placement_support: boolean | null;
  fees_range: string | null;
  fees_min: number | null;
  fees_max: number | null;
  accreditation: string | null;
  ranking: number | null;
  website: string | null;
  description: string | null;
  courses: string[];
  facilities: string[] | null;
  address: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
  eligibility: string | null;
  admission_details: string | null;
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function AdminColleges() {
  const [rows, setRows] = useState<CollegeRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<CollegeRow> | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("colleges")
      .select("*")
      .order("name")
      .limit(1000);
    setRows((data ?? []) as CollegeRow[]);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const filtered = rows.filter(
    (r) =>
      !q ||
      r.name.toLowerCase().includes(q.toLowerCase()) ||
      (r.city ?? "").toLowerCase().includes(q.toLowerCase()) ||
      (r.category ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  const remove = async (id: string) => {
    if (!confirm("Delete this college?")) return;
    await supabase.from("colleges").delete().eq("id", id);
    toast.success("Deleted");
    load();
  };

  const save = async () => {
    if (!editing) return;
    const payload: Record<string, unknown> = { ...editing };
    if (!payload.slug && payload.name) payload.slug = slugify(payload.name as string);
    if (typeof payload.courses === "string")
      payload.courses = (payload.courses as string).split(",").map((s) => s.trim()).filter(Boolean);
    if (typeof payload.facilities === "string")
      payload.facilities = (payload.facilities as string).split(",").map((s) => s.trim()).filter(Boolean);
    if (!payload.state) payload.state = "Tamil Nadu";

    const { error } = editing.id
      ? await supabase.from("colleges").update(payload as never).eq("id", editing.id)
      : await supabase.from("colleges").insert(payload as never);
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
          <h1 className="text-2xl font-bold">Colleges</h1>
          <p className="text-sm text-muted-foreground">{rows.length} total</p>
        </div>
        <Button onClick={() => setEditing({ state: "Tamil Nadu", courses: [], facilities: [] })}>
          <Plus className="h-4 w-4" /> New college
        </Button>
      </div>

      <Card className="glass p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, city, category…"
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
                  <TableHead>Name</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Fees</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.slice(0, 200).map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>{r.city}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{r.category}</TableCell>
                    <TableCell>{r.rating ?? "—"}</TableCell>
                    <TableCell className="text-xs">{r.fees_range}</TableCell>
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
            {filtered.length > 200 && (
              <p className="text-xs text-muted-foreground p-3 text-center">
                Showing 200 of {filtered.length}. Refine your search.
              </p>
            )}
          </div>
        )}
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit" : "Add"} college</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name" v={editing.name} on={(v) => setEditing({ ...editing, name: v })} />
              <Field label="Slug" v={editing.slug} on={(v) => setEditing({ ...editing, slug: v })} />
              <Field label="City" v={editing.city ?? ""} on={(v) => setEditing({ ...editing, city: v })} />
              <Field
                label="District"
                v={editing.district ?? ""}
                on={(v) => setEditing({ ...editing, district: v })}
              />
              <Field
                label="State"
                v={editing.state ?? "Tamil Nadu"}
                on={(v) => setEditing({ ...editing, state: v })}
              />
              <Field
                label="Category"
                v={editing.category ?? ""}
                on={(v) => setEditing({ ...editing, category: v })}
              />
              <Field
                label="Rating (0–5)"
                v={String(editing.rating ?? "")}
                on={(v) => setEditing({ ...editing, rating: v ? Number(v) : null })}
              />
              <Field
                label="Ranking"
                v={String(editing.ranking ?? "")}
                on={(v) => setEditing({ ...editing, ranking: v ? Number(v) : null })}
              />
              <Field
                label="Fees range (e.g. 100000-200000)"
                v={editing.fees_range ?? ""}
                on={(v) => setEditing({ ...editing, fees_range: v })}
              />
              <Field
                label="Accreditation"
                v={editing.accreditation ?? ""}
                on={(v) => setEditing({ ...editing, accreditation: v })}
              />
              <Field
                label="Latitude"
                v={String(editing.latitude ?? "")}
                on={(v) => setEditing({ ...editing, latitude: v ? Number(v) : null })}
              />
              <Field
                label="Longitude"
                v={String(editing.longitude ?? "")}
                on={(v) => setEditing({ ...editing, longitude: v ? Number(v) : null })}
              />
              <Field
                label="Website"
                v={editing.website ?? ""}
                on={(v) => setEditing({ ...editing, website: v })}
              />
              <Field
                label="Image URL"
                v={editing.image_url ?? ""}
                on={(v) => setEditing({ ...editing, image_url: v })}
              />
              <Field
                label="Phone"
                v={editing.contact_phone ?? ""}
                on={(v) => setEditing({ ...editing, contact_phone: v })}
              />
              <Field
                label="Email"
                v={editing.contact_email ?? ""}
                on={(v) => setEditing({ ...editing, contact_email: v })}
              />
              <div className="sm:col-span-2 grid grid-cols-2 gap-3">
                <Toggle
                  label="Hostel"
                  v={editing.hostel ?? false}
                  on={(v) => setEditing({ ...editing, hostel: v })}
                />
                <Toggle
                  label="Placement support"
                  v={editing.placement_support ?? false}
                  on={(v) => setEditing({ ...editing, placement_support: v })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Courses (comma-separated)</Label>
                <Input
                  value={(editing.courses ?? []).join(", ")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      courses: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Facilities (comma-separated)</Label>
                <Input
                  value={(editing.facilities ?? []).join(", ")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      facilities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Address</Label>
                <Input
                  value={editing.address ?? ""}
                  onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Description</Label>
                <Textarea
                  rows={3}
                  value={editing.description ?? ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Eligibility</Label>
                <Textarea
                  rows={2}
                  value={editing.eligibility ?? ""}
                  onChange={(e) => setEditing({ ...editing, eligibility: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Admission details</Label>
                <Textarea
                  rows={2}
                  value={editing.admission_details ?? ""}
                  onChange={(e) => setEditing({ ...editing, admission_details: e.target.value })}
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

function Field({
  label,
  v,
  on,
}: {
  label: string;
  v: string | undefined;
  on: (v: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input value={v ?? ""} onChange={(e) => on(e.target.value)} />
    </div>
  );
}

function Toggle({
  label,
  v,
  on,
}: {
  label: string;
  v: boolean;
  on: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 rounded-md border border-border/60 p-2 text-sm">
      <span>{label}</span>
      <input type="checkbox" checked={v} onChange={(e) => on(e.target.checked)} />
    </label>
  );
}
