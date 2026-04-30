import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { answerLocally, streamTextAsSSE, type UserContext } from "@/lib/localAI";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const SUPABASE_URL = process.env.SUPABASE_URL;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
        if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
          // Even DB missing — return a friendly fallback so users never see a technical error.
          return new Response(
            streamTextAsSSE(
              "I can help with careers, skills, roadmaps, colleges, and materials. Please ask a career-guidance question.",
            ),
            {
              headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache, no-transform",
                Connection: "keep-alive",
              },
            },
          );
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

        let body: { messages: Array<{ role: string; content: string }> };
        try {
          body = await request.json();
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        if (!Array.isArray(body.messages) || body.messages.length === 0) {
          return new Response("Missing messages", { status: 400 });
        }
        const messages = body.messages.slice(-30);
        const lastUser = [...messages].reverse().find((m) => m.role === "user");
        const question = lastUser?.content ?? "";

        // Fetch user context: profile + latest quiz
        const [{ data: profile }, { data: attempt }] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name, education_level, field_of_study, location, interests, skills, preferred_industries, bio")
            .eq("user_id", userId)
            .maybeSingle(),
          supabase
            .from("quiz_attempts")
            .select("domain_scores, recommendations")
            .eq("user_id", userId)
            .eq("completed", true)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
        ]);

        const ctx: UserContext = {
          full_name: profile?.full_name,
          education_level: profile?.education_level,
          field_of_study: profile?.field_of_study,
          location: profile?.location,
          interests: profile?.interests,
          skills: profile?.skills,
          preferred_industries: profile?.preferred_industries,
          topCareers: Array.isArray(attempt?.recommendations)
            ? (attempt!.recommendations as Array<{ title: string; confidence: number }>)
            : undefined,
        };

        let answer: string;
        try {
          answer = await answerLocally(supabase, question, ctx);
        } catch (e) {
          console.warn("[localAI.chat] error:", e);
          answer =
            "I can help with careers, skills, roadmaps, colleges, materials, and project ideas. Please ask related to career guidance.";
        }

        return new Response(streamTextAsSSE(answer), {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});
