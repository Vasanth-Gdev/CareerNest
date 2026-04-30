import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type SB = SupabaseClient<Database>;

export interface UserContext {
  full_name?: string | null;
  education_level?: string | null;
  field_of_study?: string | null;
  location?: string | null;
  interests?: string[] | null;
  skills?: string[] | null;
  preferred_industries?: string[] | null;
  topCareers?: { title: string; confidence: number }[];
}

// ---------- Generic helpers ----------
const lc = (s: string) => s.toLowerCase();
const hasAny = (text: string, words: string[]) =>
  words.some((w) => text.includes(w));

// ---------- Roadmap (rule-based) ----------
export interface MonthPlan {
  month: number;
  focus: string;
  topics: string[];
  tools: string[];
  projects: string[];
  certifications: string[];
}

export interface RoadmapPlan {
  summary: string;
  months: MonthPlan[];
  next_steps: string[];
}

interface DomainTemplate {
  tools: string[];
  certifications: string[];
  projects: string[];
  topics: [string, string[]][]; // [focusTitle, topics]
  interview_tips: string[];
  job_roles: string[];
}

const DOMAIN_TEMPLATES: Record<string, DomainTemplate> = {
  technology: {
    tools: ["Git & GitHub", "VS Code", "Postman", "Docker", "Linux CLI"],
    certifications: ["freeCodeCamp Responsive Web", "Google IT Automation", "AWS Cloud Practitioner"],
    projects: [
      "Personal portfolio website",
      "Full-stack todo app with auth",
      "REST API with database",
      "Open-source contribution (1 PR merged)",
      "Capstone: deploy a SaaS MVP",
    ],
    topics: [
      ["Foundations & tooling", ["HTML/CSS basics", "JavaScript fundamentals", "Git workflow", "Command line"]],
      ["Programming depth", ["Data structures", "Algorithms", "OOP & functional patterns", "Debugging"]],
      ["Frontend stack", ["React + components", "State management", "API integration", "Responsive design"]],
      ["Backend & databases", ["Node/Express", "REST & auth", "SQL basics", "ORMs"]],
      ["DevOps & deployment", ["Docker", "CI/CD", "Cloud hosting", "Monitoring"]],
      ["Capstone & portfolio", ["System design intro", "Code reviews", "Resume + GitHub polish", "Mock interviews"]],
    ],
    interview_tips: [
      "Practice 2 LeetCode problems daily (easy → medium)",
      "Build 3 portfolio projects with live demos",
      "Prepare STAR answers for behavioral questions",
      "Mock interview weekly with peers",
    ],
    job_roles: ["Software Engineer", "Frontend Developer", "Backend Developer", "Full-Stack Developer"],
  },
  data: {
    tools: ["Python", "Pandas", "NumPy", "SQL", "Jupyter", "Tableau / Power BI"],
    certifications: ["Google Data Analytics", "IBM Data Science", "Microsoft DA-100"],
    projects: [
      "EDA on a Kaggle dataset",
      "SQL dashboard for sales data",
      "Predictive ML model with sklearn",
      "End-to-end data pipeline",
      "Capstone: insights report + dashboard",
    ],
    topics: [
      ["Python & stats foundations", ["Python basics", "NumPy/Pandas", "Descriptive stats", "Probability"]],
      ["SQL & data wrangling", ["Joins & aggregates", "Window functions", "Data cleaning", "ETL basics"]],
      ["Visualization & storytelling", ["Matplotlib/Seaborn", "Tableau / Power BI", "Dashboards", "Stakeholder narratives"]],
      ["Machine learning intro", ["Regression", "Classification", "Model evaluation", "Feature engineering"]],
      ["Advanced ML & deployment", ["Tree models & boosting", "Cross-validation", "MLflow", "Deploying with Flask/FastAPI"]],
      ["Capstone & portfolio", ["End-to-end project", "Write up case study", "GitHub polish", "Mock interviews"]],
    ],
    interview_tips: [
      "Be ready to walk through a project end-to-end",
      "Practice SQL on StrataScratch / LeetCode",
      "Explain bias/variance, overfitting, and metrics in plain English",
    ],
    job_roles: ["Data Analyst", "Data Scientist", "BI Analyst", "ML Engineer"],
  },
  design: {
    tools: ["Figma", "Adobe XD", "Notion", "Miro", "Photoshop"],
    certifications: ["Google UX Design", "Interaction Design Foundation"],
    projects: [
      "Redesign a popular app screen",
      "Case study: end-to-end UX project",
      "Design system / component library",
      "Mobile app prototype with user testing",
      "Capstone: portfolio site with 3 case studies",
    ],
    topics: [
      ["Design fundamentals", ["Color, type, spacing", "Visual hierarchy", "Gestalt principles"]],
      ["UX research", ["User interviews", "Personas", "Journey maps", "Usability testing"]],
      ["Wireframing & prototyping", ["Figma deep dive", "Components & variants", "Auto layout", "Prototyping"]],
      ["Interaction & motion", ["Microinteractions", "Animation basics", "Accessibility (WCAG)"]],
      ["Design systems", ["Tokens", "Component libraries", "Documentation", "Handoff to devs"]],
      ["Portfolio & interviews", ["Case study writing", "Whiteboard practice", "Critique sessions"]],
    ],
    interview_tips: [
      "Prepare 3 strong case studies showing process, not just visuals",
      "Practice whiteboard design challenges",
      "Be able to defend every design decision",
    ],
    job_roles: ["UX Designer", "UI Designer", "Product Designer", "Interaction Designer"],
  },
  business: {
    tools: ["Excel", "Notion", "Trello / Jira", "Google Analytics", "HubSpot"],
    certifications: ["Google Project Management", "HubSpot Inbound", "PMI-CAPM"],
    projects: [
      "Market research report on a niche",
      "Business plan for a small startup",
      "Marketing campaign with metrics",
      "Mock product launch plan",
      "Capstone: case competition entry",
    ],
    topics: [
      ["Business foundations", ["Business models", "Finance basics", "Excel mastery", "Communication"]],
      ["Marketing & sales", ["4 Ps", "Digital marketing", "Funnels", "Content strategy"]],
      ["Product & strategy", ["Customer discovery", "Competitive analysis", "Roadmapping"]],
      ["Analytics & metrics", ["KPIs", "Google Analytics", "A/B tests", "Dashboards"]],
      ["Operations & PM", ["Agile/Scrum", "Project management", "Stakeholder mgmt"]],
      ["Capstone & interviews", ["Case interview practice", "Resume + LinkedIn", "Networking outreach"]],
    ],
    interview_tips: [
      "Practice case interviews (consulting + product)",
      "Quantify every achievement on your resume",
      "Build a story bank for behavioral rounds",
    ],
    job_roles: ["Business Analyst", "Product Manager", "Marketing Manager", "Consultant"],
  },
  healthcare: {
    tools: ["Anatomy atlases", "Medscape", "UpToDate", "EMR demos"],
    certifications: ["BLS / CPR", "First Aid", "NPTE / NEET (region-specific)"],
    projects: [
      "Volunteer at a hospital / clinic",
      "Health awareness campaign",
      "Literature review on a condition",
      "Shadow a clinician (journal it)",
      "Capstone: research poster",
    ],
    topics: [
      ["Biology & chemistry refresh", ["Cell biology", "Physiology", "Biochemistry"]],
      ["Anatomy & systems", ["Cardiovascular", "Nervous", "Respiratory", "Musculoskeletal"]],
      ["Clinical exposure", ["Patient communication", "Ethics", "Hospital workflows"]],
      ["Specialty exploration", ["Medicine", "Surgery", "Allied health roles"]],
      ["Exam prep", ["Entrance test prep", "Mock tests", "Time management"]],
      ["Capstone & next steps", ["College shortlist", "SOP / personal statement", "Interview prep"]],
    ],
    interview_tips: [
      "Be ready to explain why healthcare and a recent patient story",
      "Know basic ethical scenarios (autonomy, beneficence)",
      "Stay current on health news",
    ],
    job_roles: ["Doctor", "Nurse", "Physiotherapist", "Public Health Worker"],
  },
  arts: {
    tools: ["Adobe Creative Suite", "Procreate", "Notion", "Behance"],
    certifications: ["Domestika courses", "Skillshare specialisations"],
    projects: [
      "30-day daily creative challenge",
      "Themed portfolio series",
      "Collaboration with another creator",
      "Client / freelance gig",
      "Capstone: published portfolio",
    ],
    topics: [
      ["Foundations", ["Composition", "Color theory", "Typography", "Drawing fundamentals"]],
      ["Tool mastery", ["Photoshop / Illustrator", "Procreate", "Figma basics"]],
      ["Style development", ["Mood boards", "Style studies", "Personal voice"]],
      ["Storytelling", ["Narrative structure", "Visual storytelling", "Brief reading"]],
      ["Business of creative work", ["Contracts", "Client comms", "Self-promotion"]],
      ["Portfolio & launch", ["Behance / portfolio site", "Pitching", "Mock interviews"]],
    ],
    interview_tips: [
      "Curate your portfolio — quality over quantity",
      "Be able to talk through your process for each piece",
      "Show range but lead with a clear specialty",
    ],
    job_roles: ["Graphic Designer", "Illustrator", "Content Creator", "Art Director"],
  },
};

function pickDomainKey(careerTitle: string, hint?: string): keyof typeof DOMAIN_TEMPLATES {
  const t = lc(`${careerTitle} ${hint ?? ""}`);
  if (hasAny(t, ["data", "analyst", "scientist", "ml", "machine learning", "ai"])) return "data";
  if (hasAny(t, ["design", "ux", "ui", "product designer"])) return "design";
  if (hasAny(t, ["doctor", "nurse", "medical", "health", "physio", "pharma"])) return "healthcare";
  if (hasAny(t, ["business", "manager", "marketing", "sales", "consult", "product manager", "finance", "account"])) return "business";
  if (hasAny(t, ["artist", "illustrator", "design", "creator", "writer", "music", "film"])) return "arts";
  return "technology";
}

export function buildLocalRoadmap(careerTitle: string, ctx: UserContext = {}): RoadmapPlan {
  const domainKey = pickDomainKey(careerTitle, ctx.field_of_study ?? undefined);
  const tpl = DOMAIN_TEMPLATES[domainKey];
  const months: MonthPlan[] = tpl.topics.map(([focus, topics], i) => {
    const isLast = i === tpl.topics.length - 1;
    return {
      month: i + 1,
      focus,
      topics,
      tools: tpl.tools.slice(i, i + 3).length ? tpl.tools.slice(i, i + 3) : tpl.tools.slice(0, 2),
      projects: [tpl.projects[i] ?? tpl.projects[tpl.projects.length - 1]],
      certifications: isLast ? tpl.certifications.slice(0, 2) : i === 2 ? tpl.certifications.slice(0, 1) : [],
    };
  });

  const skillsLine = ctx.skills?.length
    ? ` You already know ${ctx.skills.slice(0, 4).join(", ")}, so you can move faster through early months.`
    : "";

  return {
    summary: `A practical 6-month plan to grow into a ${careerTitle}. Each month builds on the previous one with topics, tools, and a hands-on project.${skillsLine}`,
    months,
    next_steps: [
      `Pick one project from Month 1 and start this week.`,
      `Block 1 hour daily for focused study and 2 hours on weekends for projects.`,
      `Share progress publicly (LinkedIn / GitHub / portfolio) at least monthly.`,
      ...tpl.interview_tips.slice(0, 2),
    ],
  };
}

// ---------- Chatbot (rule-based) ----------

function bullets(items: string[], limit = 6) {
  return items.slice(0, limit).map((i) => `- ${i}`).join("\n");
}

async function fetchCareers(supabase: SB) {
  const { data } = await supabase
    .from("careers")
    .select("title, slug, summary, domain, salary_range, required_skills, certifications, related_roles");
  return data ?? [];
}

async function fetchColleges(supabase: SB, course?: string) {
  let q = supabase.from("colleges").select("name, city, state, courses, fees_range, ranking").limit(8);
  if (course) q = q.contains("courses", [course]);
  const { data } = await q;
  return data ?? [];
}

async function fetchMaterials(supabase: SB, domainSlug?: string) {
  let q = supabase.from("course_materials").select("title, provider, url, level, domain_slug, resource_type").limit(8);
  if (domainSlug) q = q.eq("domain_slug", domainSlug);
  const { data } = await q;
  return data ?? [];
}

function findCareerByText(careers: Awaited<ReturnType<typeof fetchCareers>>, text: string) {
  const t = lc(text);
  return careers.find((c) => t.includes(lc(c.title))) ??
    careers.find((c) => t.includes(lc(c.domain)));
}

const GREETINGS = ["hi", "hello", "hey", "namaste", "good morning", "good evening"];
const FAREWELLS = ["bye", "goodbye", "thanks", "thank you"];

const FALLBACK =
  "I can help with **careers, skills, roadmaps, colleges, course materials, and project ideas**. Try asking things like:\n\n" +
  "- *What career suits me?*\n" +
  "- *Roadmap for AI developer*\n" +
  "- *Skills needed for web developer*\n" +
  "- *Salary of data analyst*\n" +
  "- *Colleges for computer science*\n" +
  "- *Project ideas for cybersecurity*";

export async function answerLocally(
  supabase: SB,
  question: string,
  ctx: UserContext = {},
): Promise<string> {
  const q = lc(question.trim());
  if (!q) return FALLBACK;

  if (GREETINGS.some((g) => q === g || q.startsWith(g + " "))) {
    const name = ctx.full_name ? `, ${ctx.full_name.split(" ")[0]}` : "";
    return `Hi${name}! 👋 I'm your career counselor. Ask me about careers, roadmaps, skills, colleges, or course materials.`;
  }
  if (FAREWELLS.some((g) => q.startsWith(g))) {
    return "You're welcome! Best of luck on your career journey. 🚀";
  }

  // Best career for me / what should I do
  if (
    hasAny(q, ["best career", "which career", "what career", "career suits", "career for me", "suggest a career", "recommend a career"])
  ) {
    if (ctx.topCareers?.length) {
      return (
        `Based on your quiz results, your strongest matches are:\n\n` +
        bullets(ctx.topCareers.slice(0, 3).map((c) => `**${c.title}** — ${c.confidence}% match`)) +
        `\n\nOpen the Careers page to explore each one and generate a 6-month roadmap. *General guidance, not a guarantee.*`
      );
    }
    if (ctx.interests?.length) {
      const careers = await fetchCareers(supabase);
      const matches = careers
        .filter((c) => ctx.interests!.some((i) => lc(`${c.domain} ${c.title} ${c.summary}`).includes(lc(i))))
        .slice(0, 4);
      if (matches.length) {
        return (
          `Based on your interests (${ctx.interests.join(", ")}), explore:\n\n` +
          bullets(matches.map((c) => `**${c.title}** — ${c.summary}`))
        );
      }
    }
    return (
      "To recommend the best career, I need a bit more info. Could you share:\n\n" +
      "- 2–3 subjects you enjoy\n- Skills you already have\n- Whether you prefer creative, analytical, or people-focused work\n\n" +
      "Or take the **Quiz** from the sidebar — it gives personalized matches in 5 minutes."
    );
  }

  // Roadmap
  if (hasAny(q, ["roadmap", "learning path", "how to become", "how do i become", "study plan"])) {
    const careers = await fetchCareers(supabase);
    const career = findCareerByText(careers, q);
    const careerTitle =
      career?.title ??
      (question.replace(/.*(roadmap for|how to become a?n?|study plan for)/i, "").trim() || "your target role");
    const plan = buildLocalRoadmap(careerTitle, ctx);
    const monthLines = plan.months
      .map((m) => `**Month ${m.month} — ${m.focus}**\n  - Topics: ${m.topics.join(", ")}\n  - Project: ${m.projects[0]}`)
      .join("\n");
    return (
      `### 6-month roadmap: ${careerTitle}\n\n${plan.summary}\n\n${monthLines}\n\n` +
      `Want this saved? Open the **Roadmaps** page → *Generate roadmap* on the career.`
    );
  }

  // Skills needed
  if (hasAny(q, ["skills needed", "skills required", "what skills", "skills for"])) {
    const careers = await fetchCareers(supabase);
    const career = findCareerByText(careers, q);
    if (career?.required_skills?.length) {
      return `Key skills for **${career.title}**:\n\n${bullets(career.required_skills)}\n\nStart with the first 2–3 — depth beats breadth early on.`;
    }
    return "Tell me which role (e.g. *skills for web developer*) and I'll pull the exact skill list.";
  }

  // Salary
  if (hasAny(q, ["salary", "pay", "earn", "income", "package"])) {
    const careers = await fetchCareers(supabase);
    const career = findCareerByText(careers, q);
    if (career) {
      return `Typical salary for **${career.title}**: ${career.salary_range ?? "varies by region & experience"}.\n\n*General guidance, not a guarantee — actuals depend on location, company, and skill level.*`;
    }
    return "Which role's salary would you like to know? E.g. *salary of data analyst*.";
  }

  // Colleges
  if (hasAny(q, ["college", "university", "institute", "admission"])) {
    // try to extract a course keyword
    const courseMatch = q.match(/(computer science|engineering|medicine|design|business|commerce|arts|data science|mba|ai)/);
    const colleges = await fetchColleges(supabase, courseMatch?.[1]);
    if (colleges.length) {
      return (
        `Top colleges${courseMatch ? ` for **${courseMatch[1]}**` : ""}:\n\n` +
        bullets(colleges.map((c) => `**${c.name}** — ${c.city ?? c.state}${c.fees_range ? ` · ${c.fees_range}` : ""}`)) +
        `\n\nOpen the **Colleges** page for filters by state, fees, and ranking.`
      );
    }
    return "I couldn't find matching colleges. Try the **Colleges** page for full search and filters.";
  }

  // Materials / courses / resources
  if (hasAny(q, ["material", "course", "resource", "tutorial", "learn", "study material"])) {
    const domainMatch = q.match(/(python|javascript|web|data|ai|cyber|design|business|math)/);
    const materials = await fetchMaterials(supabase, domainMatch?.[1]);
    if (materials.length) {
      return (
        `Free / open materials${domainMatch ? ` for **${domainMatch[1]}**` : ""}:\n\n` +
        materials
          .slice(0, 6)
          .map((m) => `- [${m.title}](${m.url})${m.provider ? ` — ${m.provider}` : ""} *(${m.level})*`)
          .join("\n") +
        `\n\nMore on the **Materials** page.`
      );
    }
    return "Browse the **Materials** page — it has free, domain-wise resources from beginner to advanced.";
  }

  // Project ideas
  if (hasAny(q, ["project", "build", "portfolio idea"])) {
    const careers = await fetchCareers(supabase);
    const career = findCareerByText(careers, q);
    const domainKey = pickDomainKey(career?.title ?? q, ctx.field_of_study ?? undefined);
    const tpl = DOMAIN_TEMPLATES[domainKey];
    return `Project ideas${career ? ` for **${career.title}**` : ""}:\n\n${bullets(tpl.projects)}\n\nPick one, scope it small, and ship a public version on GitHub or your portfolio.`;
  }

  // Compare
  if (hasAny(q, ["compare", "vs", "versus", "difference between"])) {
    const careers = await fetchCareers(supabase);
    const matches = careers.filter((c) => q.includes(lc(c.title))).slice(0, 2);
    if (matches.length === 2) {
      const [a, b] = matches;
      return (
        `### ${a.title} vs ${b.title}\n\n` +
        `**${a.title}** — ${a.summary}\n  - Salary: ${a.salary_range ?? "varies"}\n  - Skills: ${(a.required_skills ?? []).slice(0, 4).join(", ")}\n\n` +
        `**${b.title}** — ${b.summary}\n  - Salary: ${b.salary_range ?? "varies"}\n  - Skills: ${(b.required_skills ?? []).slice(0, 4).join(", ")}\n\n` +
        `Pick based on whether you enjoy the day-to-day skills more — both have strong demand.`
      );
    }
    return "Tell me the two roles you want to compare, e.g. *compare data scientist and software engineer*.";
  }

  // Interview prep
  if (hasAny(q, ["interview", "prepare", "preparation"])) {
    const careers = await fetchCareers(supabase);
    const career = findCareerByText(careers, q);
    const domainKey = pickDomainKey(career?.title ?? q, ctx.field_of_study ?? undefined);
    const tpl = DOMAIN_TEMPLATES[domainKey];
    return `Interview tips${career ? ` for **${career.title}**` : ""}:\n\n${bullets(tpl.interview_tips)}\n\nSchedule one mock interview every week — it compounds quickly.`;
  }

  // Certifications
  if (hasAny(q, ["certification", "certificate", "certif"])) {
    const careers = await fetchCareers(supabase);
    const career = findCareerByText(careers, q);
    if (career?.certifications?.length) {
      return `Useful certifications for **${career.title}**:\n\n${bullets(career.certifications)}`;
    }
    const domainKey = pickDomainKey(q);
    return `Useful certifications:\n\n${bullets(DOMAIN_TEMPLATES[domainKey].certifications)}`;
  }

  // Direct career name lookup
  const careers = await fetchCareers(supabase);
  const direct = findCareerByText(careers, q);
  if (direct) {
    return (
      `### ${direct.title}\n\n${direct.summary}\n\n` +
      (direct.salary_range ? `**Salary:** ${direct.salary_range}\n\n` : "") +
      (direct.required_skills?.length ? `**Key skills:** ${direct.required_skills.slice(0, 6).join(", ")}\n\n` : "") +
      (direct.related_roles?.length ? `**Related roles:** ${direct.related_roles.join(", ")}\n\n` : "") +
      `Open the **Careers** page for details and to generate a roadmap.`
    );
  }

  return FALLBACK;
}

// SSE streaming helper — mimics OpenAI delta format so the existing client parser works untouched.
export function streamTextAsSSE(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  // chunk into ~12-char pieces for a "typing" feel
  const chunks: string[] = [];
  const size = 14;
  for (let i = 0; i < text.length; i += size) chunks.push(text.slice(i, i + size));

  return new ReadableStream({
    async start(controller) {
      for (const c of chunks) {
        const payload = JSON.stringify({ choices: [{ delta: { content: c } }] });
        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        // small delay
        await new Promise((r) => setTimeout(r, 12));
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
}