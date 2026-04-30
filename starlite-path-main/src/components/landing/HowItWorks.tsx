const steps = [
  {
    n: "01",
    title: "Take the assessment",
    desc: "A 5-minute quiz captures your interests, strengths, and aspirations.",
  },
  {
    n: "02",
    title: "Get matched",
    desc: "Our AI ranks careers with confidence scores and clear explanations.",
  },
  {
    n: "03",
    title: "Follow your roadmap",
    desc: "Generate a step-by-step plan and chat with your AI counselor.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative py-24 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-primary-glow mb-3">
            How it works
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
            From confused to <span className="text-gradient">confident</span>
          </h2>
        </div>

        <div className="relative grid md:grid-cols-3 gap-5">
          <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          {steps.map((s) => (
            <div key={s.n} className="relative glass-strong rounded-2xl p-7 shadow-card">
              <div className="text-5xl font-bold text-gradient mb-4">{s.n}</div>
              <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
