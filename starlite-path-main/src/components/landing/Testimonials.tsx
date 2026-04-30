const testimonials = [
  {
    name: "Sikkanthar bathusha",
    role: "Project Lead",
    quote:
      "I turn the project idea into a working product.",
  },
  {
    name: "Vasanth A",
    role: "Backend Developer",
    quote:
      "I make the platform reliable behind the scenes.",
  },
  {
    name: "Guhan K R",
    role: "Frontend Developer",
    quote:
      "I make the platform easy to use and visually clear.",
  },
  {
    name: "Naveen Kumar",
    role: "Documentation Lead",
    quote:
      "I make sure the platform works correctly and is easy to explain.",
  },
];

export function Testimonials() {
  return (
    <section className="relative py-24 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-primary-glow mb-3">
            Developed by TEAM 5
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
            Built for the next <span className="text-gradient">generation</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <figure key={t.name} className="glass rounded-2xl p-6 shadow-card">
              <blockquote className="text-sm leading-relaxed text-foreground/90">
                "{t.quote}"
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gradient-primary grid place-items-center text-sm font-semibold text-primary-foreground">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
