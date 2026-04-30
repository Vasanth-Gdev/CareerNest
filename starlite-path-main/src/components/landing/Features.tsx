import {
  Brain,
  Compass,
  GraduationCap,
  MessagesSquare,
  Rocket,
  Trophy,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Smart assessment",
    desc: "A multi-step quiz that learns your interests, strengths, and work style.",
  },
  {
    icon: Compass,
    title: "Career matches",
    desc: "Get ranked careers with salary outlook, demand, and skill requirements.",
  },
  {
    icon: Rocket,
    title: "AI roadmaps",
    desc: "Personalized monthly plans from beginner to job-ready, with projects.",
  },
  {
    icon: GraduationCap,
    title: "College discovery",
    desc: "Filter colleges by course, fees, ranking and save your favourites.",
  },
  {
    icon: MessagesSquare,
    title: "AI counselor chat",
    desc: "Talk to a context-aware advisor that knows your profile and progress.",
  },
  {
    icon: Trophy,
    title: "Track everything",
    desc: "Dashboard for quiz scores, saved careers, and roadmap progress.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-primary-glow mb-3">
            Everything you need
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
            One platform for your <span className="text-gradient">entire journey</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="group glass rounded-2xl p-6 hover:bg-white/[0.07] transition-smooth shadow-card animate-fade-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="h-11 w-11 rounded-xl bg-gradient-primary grid place-items-center shadow-glow mb-5 group-hover:scale-110 transition-smooth">
                <f.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-1.5">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
