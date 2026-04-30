import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { buildLocalRoadmap, type UserContext } from "@/lib/localAI";

export const Route = createFileRoute("/api/roadmap")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const SUPABASE_URL = process.env.SUPABASE_URL;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
        if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
          return new Response("Backend unavailable. Please try again.", { status: 500 });
        }

        const authHeader = request.headers.get("authorization");
        if (!authHeader?.startsWith("Bearer ")) {
          return new Response("Unauthorized", { status: 401 });
        }
        const token = authHeader.slice(7);
        const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false },
        });

        const { data: claims, error: cErr } = await supabase.auth.getClaims(token);
        if (cErr || !claims?.claims?.sub) {
          return new Response("Unauthorized", { status: 401 });
        }
        const userId = claims.claims.sub;

        let body: { careerId?: string; careerTitle: string };
        try {
          body = await request.json();
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }
        if (!body.careerTitle || typeof body.careerTitle !== "string") {
          return new Response("Missing careerTitle", { status: 400 });
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("education_level, field_of_study, skills, interests")
          .eq("user_id", userId)
          .maybeSingle();

        const ctx: UserContext = {
          education_level: profile?.education_level,
          field_of_study: profile?.field_of_study,
          skills: profile?.skills,
          interests: profile?.interests,
        };
        const plan = buildLocalRoadmap(body.careerTitle, ctx);

        const { data: inserted, error: insertErr } = await supabase
          .from("roadmaps")
          .insert({
            user_id: userId,
            career_id: body.careerId ?? null,
            career_title: body.careerTitle,
            title: `${body.careerTitle} roadmap`,
            plan: plan as unknown as Database["public"]["Tables"]["roadmaps"]["Insert"]["plan"],
          })
          .select("id")
          .single();

        if (insertErr || !inserted) {
          console.warn("[localAI.roadmap] insert error:", insertErr);
          return new Response("Failed to save roadmap", { status: 500 });
        }

        return Response.json({ roadmapId: inserted.id });
      },
    },
  },
});
