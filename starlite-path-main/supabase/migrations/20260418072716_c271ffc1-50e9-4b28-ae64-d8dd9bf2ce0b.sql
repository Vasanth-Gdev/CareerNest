-- Roadmaps table
CREATE TABLE public.roadmaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  career_id uuid REFERENCES public.careers(id) ON DELETE SET NULL,
  career_title text NOT NULL,
  title text NOT NULL DEFAULT 'My Roadmap',
  plan jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own roadmaps" ON public.roadmaps FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own roadmaps" ON public.roadmaps FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own roadmaps" ON public.roadmaps FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own roadmaps" ON public.roadmaps FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_roadmaps_updated_at
BEFORE UPDATE ON public.roadmaps
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Colleges table
CREATE TABLE public.colleges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  city text,
  state text NOT NULL,
  description text,
  courses text[] NOT NULL DEFAULT '{}',
  fees_min integer,
  fees_max integer,
  ranking integer,
  placement_rate numeric,
  avg_package numeric,
  top_recruiters text[] DEFAULT '{}',
  website text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.colleges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Colleges are public" ON public.colleges FOR SELECT USING (true);
CREATE POLICY "Admins manage colleges" ON public.colleges FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Favorite colleges
CREATE TABLE public.favorite_colleges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  college_id uuid NOT NULL REFERENCES public.colleges(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, college_id)
);

ALTER TABLE public.favorite_colleges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own favorite colleges" ON public.favorite_colleges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own favorite colleges" ON public.favorite_colleges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own favorite colleges" ON public.favorite_colleges FOR DELETE USING (auth.uid() = user_id);