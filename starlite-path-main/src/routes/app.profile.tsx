import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profile — Career Advisor AI" }] }),
  component: ProfilePage,
});

interface ProfileForm {
  full_name: string;
  education_level: string;
  field_of_study: string;
  location: string;
  bio: string;
  budget_range: string;
  interests: string[];
  skills: string[];
  preferred_industries: string[];
}

const empty: ProfileForm = {
  full_name: "",
  education_level: "",
  field_of_study: "",
  location: "",
  bio: "",
  budget_range: "",
  interests: [],
  skills: [],
  preferred_industries: [],
};

function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState<ProfileForm>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        setForm({
          full_name: data.full_name ?? "",
          education_level: data.education_level ?? "",
          field_of_study: data.field_of_study ?? "",
          location: data.location ?? "",
          bio: data.bio ?? "",
          budget_range: data.budget_range ?? "",
          interests: data.interests ?? [],
          skills: data.skills ?? [],
          preferred_industries: data.preferred_industries ?? [],
        });
      }
      setLoading(false);
    })();
  }, [user]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update(form)
      .eq("user_id", user.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Profile saved");
  };

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Your profile</h1>
        <p className="text-muted-foreground mt-1">
          The more we know, the better your career matches.
        </p>
      </div>

      <Card className="glass-strong p-6 space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Full name">
            <Input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />
          </Field>
          <Field label="Location">
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="City, Country"
            />
          </Field>
          <Field label="Education level">
            <Input
              value={form.education_level}
              onChange={(e) => setForm({ ...form, education_level: e.target.value })}
              placeholder="High school, Undergraduate, etc."
            />
          </Field>
          <Field label="Field of study">
            <Input
              value={form.field_of_study}
              onChange={(e) => setForm({ ...form, field_of_study: e.target.value })}
              placeholder="Computer Science, Biology…"
            />
          </Field>
          <Field label="Budget range (study)">
            <Input
              value={form.budget_range}
              onChange={(e) => setForm({ ...form, budget_range: e.target.value })}
              placeholder="$5k-$20k / year"
            />
          </Field>
        </div>

        <Field label="Short bio">
          <Textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell us about your goals…"
          />
        </Field>

        <TagInput
          label="Interests"
          items={form.interests}
          onChange={(v) => setForm({ ...form, interests: v })}
          placeholder="e.g. AI, design, climate"
        />
        <TagInput
          label="Skills"
          items={form.skills}
          onChange={(v) => setForm({ ...form, skills: v })}
          placeholder="e.g. Python, Figma, public speaking"
        />
        <TagInput
          label="Preferred industries"
          items={form.preferred_industries}
          onChange={(v) => setForm({ ...form, preferred_industries: v })}
          placeholder="e.g. tech, healthcare, finance"
        />

        <div className="pt-2">
          <Button onClick={save} disabled={saving} className="bg-gradient-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save profile"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function TagInput({
  label,
  items,
  onChange,
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [val, setVal] = useState("");
  const add = () => {
    const t = val.trim();
    if (!t || items.includes(t)) return;
    onChange([...items, t]);
    setVal("");
  };
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
        />
        <Button type="button" variant="outline" onClick={add}>
          Add
        </Button>
      </div>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {items.map((t) => (
            <Badge key={t} variant="secondary" className="gap-1">
              {t}
              <button
                onClick={() => onChange(items.filter((x) => x !== t))}
                className="hover:text-destructive"
                aria-label={`Remove ${t}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
