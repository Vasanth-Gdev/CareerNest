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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Plus, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/quiz")({
  component: AdminQuiz,
});

const DOMAINS = ["tech", "data", "design", "business", "healthcare"] as const;
type DomainKey = (typeof DOMAINS)[number];

interface QOption {
  id: string;
  question_id: string;
  label: string;
  scores: Partial<Record<DomainKey, number>>;
  sort_order: number;
}
interface QQuestion {
  id: string;
  category: string;
  text: string;
  sort_order: number;
  active: boolean;
  options: QOption[];
}

const CATEGORIES = ["interests", "aptitude", "personality", "workstyle"];

function AdminQuiz() {
  const [questions, setQuestions] = useState<QQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);
  const [editingQ, setEditingQ] = useState<Partial<QQuestion> | null>(null);
  const [editingO, setEditingO] = useState<{
    qid: string;
    opt: Partial<QOption>;
  } | null>(null);

  const load = async () => {
    setLoading(true);
    const { data: qs } = await supabase
      .from("quiz_questions")
      .select("*")
      .order("sort_order");
    const { data: os } = await supabase
      .from("quiz_options")
      .select("*")
      .order("sort_order");
    const merged: QQuestion[] = (qs ?? []).map((q) => ({
      id: q.id,
      category: q.category,
      text: q.text,
      sort_order: q.sort_order,
      active: q.active,
      options: (os ?? [])
        .filter((o) => o.question_id === q.id)
        .map((o) => ({
          id: o.id,
          question_id: o.question_id,
          label: o.label,
          scores: (o.scores as Partial<Record<DomainKey, number>>) ?? {},
          sort_order: o.sort_order,
        })),
    }));
    setQuestions(merged);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const saveQuestion = async () => {
    if (!editingQ) return;
    if (!editingQ.text?.trim()) {
      toast.error("Question text is required");
      return;
    }
    const payload = {
      text: editingQ.text,
      category: editingQ.category ?? "interests",
      sort_order: editingQ.sort_order ?? questions.length + 1,
      active: editingQ.active ?? true,
    };
    const { error } = editingQ.id
      ? await supabase.from("quiz_questions").update(payload).eq("id", editingQ.id)
      : await supabase.from("quiz_questions").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setEditingQ(null);
    load();
  };

  const deleteQuestion = async (id: string) => {
    if (!confirm("Delete this question and all its options?")) return;
    const { error } = await supabase.from("quiz_questions").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  const saveOption = async () => {
    if (!editingO) return;
    if (!editingO.opt.label?.trim()) {
      toast.error("Option label is required");
      return;
    }
    const payload = {
      question_id: editingO.qid,
      label: editingO.opt.label,
      scores: editingO.opt.scores ?? {},
      sort_order: editingO.opt.sort_order ?? 0,
    };
    const { error } = editingO.opt.id
      ? await supabase.from("quiz_options").update(payload).eq("id", editingO.opt.id)
      : await supabase.from("quiz_options").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setEditingO(null);
    load();
  };

  const deleteOption = async (id: string) => {
    if (!confirm("Delete this option?")) return;
    const { error } = await supabase.from("quiz_options").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Quiz Questions</h1>
          <p className="text-sm text-muted-foreground">
            {questions.length} questions · drives the career assessment
          </p>
        </div>
        <Button
          onClick={() =>
            setEditingQ({ category: "interests", active: true, sort_order: questions.length + 1 })
          }
        >
          <Plus className="h-4 w-4" /> New question
        </Button>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => {
            const isOpen = open === q.id;
            return (
              <Card key={q.id} className="glass p-4">
                <div className="flex items-start justify-between gap-3">
                  <button
                    className="flex-1 text-left"
                    onClick={() => setOpen(isOpen ? null : q.id)}
                  >
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="outline" className="text-[10px]">
                        #{q.sort_order}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px]">
                        {q.category}
                      </Badge>
                      {!q.active && (
                        <Badge variant="destructive" className="text-[10px]">
                          inactive
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {q.options.length} options
                      </span>
                    </div>
                    <div className="font-medium">{q.text}</div>
                  </button>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" onClick={() => setEditingQ(q)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteQuestion(q.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setOpen(isOpen ? null : q.id)}
                    >
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 pl-4 border-l border-border/50 space-y-2">
                    {q.options.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-3 text-sm rounded-md bg-card/40 px-3 py-2"
                      >
                        <div className="flex-1">
                          <div>{o.label}</div>
                          <div className="text-[10px] text-muted-foreground mt-0.5 flex flex-wrap gap-2">
                            {Object.entries(o.scores).map(([d, v]) => (
                              <span key={d}>
                                {d}: <span className="text-foreground">+{v}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setEditingO({ qid: q.id, opt: o })}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteOption(o.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setEditingO({
                          qid: q.id,
                          opt: { scores: {}, sort_order: q.options.length + 1 },
                        })
                      }
                    >
                      <Plus className="h-3.5 w-3.5" /> Add option
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Question dialog */}
      <Dialog open={!!editingQ} onOpenChange={(o) => !o && setEditingQ(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingQ?.id ? "Edit" : "Add"} question</DialogTitle>
          </DialogHeader>
          {editingQ && (
            <div className="space-y-3">
              <div>
                <Label>Question text</Label>
                <Textarea
                  rows={3}
                  value={editingQ.text ?? ""}
                  onChange={(e) => setEditingQ({ ...editingQ, text: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Category</Label>
                  <Select
                    value={editingQ.category ?? "interests"}
                    onValueChange={(v) => setEditingQ({ ...editingQ, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Sort order</Label>
                  <Input
                    type="number"
                    value={editingQ.sort_order ?? 0}
                    onChange={(e) =>
                      setEditingQ({ ...editingQ, sort_order: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editingQ.active ?? true}
                  onChange={(e) => setEditingQ({ ...editingQ, active: e.target.checked })}
                />
                Active (show in quiz)
              </label>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingQ(null)}>
              Cancel
            </Button>
            <Button onClick={saveQuestion}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Option dialog */}
      <Dialog open={!!editingO} onOpenChange={(o) => !o && setEditingO(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingO?.opt.id ? "Edit" : "Add"} option</DialogTitle>
          </DialogHeader>
          {editingO && (
            <div className="space-y-3">
              <div>
                <Label>Option label</Label>
                <Input
                  value={editingO.opt.label ?? ""}
                  onChange={(e) =>
                    setEditingO({ ...editingO, opt: { ...editingO.opt, label: e.target.value } })
                  }
                />
              </div>
              <div>
                <Label>Sort order</Label>
                <Input
                  type="number"
                  value={editingO.opt.sort_order ?? 0}
                  onChange={(e) =>
                    setEditingO({
                      ...editingO,
                      opt: { ...editingO.opt, sort_order: Number(e.target.value) },
                    })
                  }
                />
              </div>
              <div>
                <Label className="mb-2 block">Domain score weights (0–3)</Label>
                <div className="grid grid-cols-2 gap-2">
                  {DOMAINS.map((d) => (
                    <div key={d} className="flex items-center gap-2">
                      <span className="text-xs w-20 capitalize text-muted-foreground">{d}</span>
                      <Input
                        type="number"
                        min={0}
                        max={5}
                        value={editingO.opt.scores?.[d] ?? 0}
                        onChange={(e) => {
                          const next = { ...(editingO.opt.scores ?? {}) };
                          const v = Number(e.target.value);
                          if (v) next[d] = v;
                          else delete next[d];
                          setEditingO({
                            ...editingO,
                            opt: { ...editingO.opt, scores: next },
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingO(null)}>
              Cancel
            </Button>
            <Button onClick={saveOption}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}