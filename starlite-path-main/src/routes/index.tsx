import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Testimonials } from "@/components/landing/Testimonials";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Career Advisor AI — Discover the career built for you" },
      {
        name: "description",
        content:
          "AI-powered career guidance for students: smart assessment, personalized roadmaps, college discovery, and a context-aware AI counselor.",
      },
      { property: "og:title", content: "Career Advisor AI" },
      {
        property: "og:description",
        content:
          "Smart assessment, personalized AI roadmaps, and a context-aware career counselor.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
