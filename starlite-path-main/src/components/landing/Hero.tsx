import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero.jpg";

export function Hero() {
  return (
    <section className="relative pt-36 pb-24 px-4 overflow-hidden">
      {/* glow orbs */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-primary/30 blur-[120px]" />
      <div className="pointer-events-none absolute top-40 right-10 h-[300px] w-[300px] rounded-full bg-accent/30 blur-[100px] animate-glow" />

      <div className="relative mx-auto max-w-6xl text-center">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-muted-foreground mb-6 animate-fade-in">
          <Sparkles className="h-3.5 w-3.5 text-primary-glow" />
          AI-powered career guidance for the next generation
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.05] animate-fade-up">
          Discover the career
          <br />
          <span className="text-gradient">built for you.</span>
        </h1>

        <p className="mt-6 max-w-2xl mx-auto text-base sm:text-lg text-muted-foreground animate-fade-up [animation-delay:120ms]">
          Take a smart assessment, get personalized career matches, generate AI roadmaps,
          and chat with your own counselor — all in one beautiful workspace.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-up [animation-delay:240ms]">
          <Button size="lg" className="bg-gradient-primary hover:opacity-90 shadow-glow group" asChild>
            <Link to="/auth" search={{ mode: "signup" }}>
              Start free assessment
              <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="glass border-border" asChild>
            <a href="#how">See how it works</a>
          </Button>
        </div>

        <div className="mt-16 relative animate-fade-up [animation-delay:360ms]">
          <div className="absolute inset-x-12 -bottom-6 h-24 bg-primary/40 blur-3xl rounded-full" />
          <div className="relative glass-strong rounded-3xl p-2 shadow-elegant">
            <img
              src={heroImg}
              alt="AI career guidance neural network visualization"
              width={1600}
              height={1024}
              className="rounded-2xl w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
